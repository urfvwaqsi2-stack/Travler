import type { FlightBookInput, FlightSearchInput } from '../../shared/schemas.js';
import { env } from '../config/env.js';
import { AppError, ProviderNotConfiguredError } from '../middleware/errorHandler.js';

export interface NormalizedFlightSegment {
  airlineName: string;
  airlineCode: string;
  flightNumber: string;
  originIata: string;
  originCity: string;
  destinationIata: string;
  destinationCity: string;
  departingAt: string;
  arrivingAt: string;
  duration: string;
  aircraft?: string;
}

export interface NormalizedFlightSlice {
  originIata: string;
  destinationIata: string;
  duration: string;
  stops: number;
  segments: NormalizedFlightSegment[];
}

export interface NormalizedFlightOffer {
  id: string;
  provider: 'duffel';
  totalAmount: number;
  currency: string;
  expiresAt: string;
  ownerName: string;
  ownerCode: string;
  cabinClass: string;
  baggageSummary: string;
  refundable: boolean;
  changeable: boolean;
  cancellationSummary: string;
  requiresInstantPayment: boolean;
  passengerIds: string[];
  slices: NormalizedFlightSlice[];
}

export function isDuffelConfigured(): boolean {
  return Boolean(env.duffelApiToken);
}

function assertDuffelConfigured(): void {
  if (!isDuffelConfigured()) {
    throw new ProviderNotConfiguredError(
      'duffel',
      ['DUFFEL_API_TOKEN'],
      'Live flight search requires Duffel API credentials. Configure DUFFEL_API_TOKEN on the backend server to search and book real airline offers.',
    );
  }
}

async function duffelRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  assertDuffelConfigured();
  const response = await fetch(`${env.duffelBaseUrl}${path}`, {
    ...init,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      'Duffel-Version': 'v2',
      Authorization: `Bearer ${env.duffelApiToken}`,
      ...(init.headers || {}),
    },
  });

  const body = (await response.json().catch(() => ({}))) as {
    data?: T;
    errors?: Array<{ message?: string; title?: string; code?: string }>;
  };

  if (!response.ok) {
    const firstErr = body.errors?.[0];
    throw new AppError(
      firstErr?.message || firstErr?.title || `Duffel API error (${response.status})`,
      response.status >= 500 ? 502 : response.status,
      'DUFFEL_API_ERROR',
    );
  }

  return body.data as T;
}

function summarizeBaggage(offer: any): string {
  const firstSegmentPassengers = offer?.slices?.[0]?.segments?.[0]?.passengers || [];
  const baggages = firstSegmentPassengers[0]?.baggages || [];
  if (!Array.isArray(baggages) || baggages.length === 0) {
    return 'Baggage allowance not specified by carrier';
  }
  return baggages
    .map((b: { type?: string; quantity?: number }) => `${b.quantity ?? 0}x ${b.type || 'bag'}`)
    .join(', ');
}

function normalizeOffer(offer: any, fallbackCabin: string): NormalizedFlightOffer {
  const slices: NormalizedFlightSlice[] = (offer.slices || []).map((slice: any) => {
    const segments: NormalizedFlightSegment[] = (slice.segments || []).map((seg: any) => ({
      airlineName: seg.marketing_carrier?.name || offer.owner?.name || 'Airline',
      airlineCode: seg.marketing_carrier?.iata_code || offer.owner?.iata_code || '',
      flightNumber: `${seg.marketing_carrier?.iata_code || ''}${seg.marketing_carrier_flight_number || ''}`,
      originIata: seg.origin?.iata_code || '',
      originCity: seg.origin?.city_name || seg.origin?.name || '',
      destinationIata: seg.destination?.iata_code || '',
      destinationCity: seg.destination?.city_name || seg.destination?.name || '',
      departingAt: seg.departing_at || '',
      arrivingAt: seg.arriving_at || '',
      duration: seg.duration || '',
      aircraft: seg.aircraft?.name || undefined,
    }));
    return {
      originIata: slice.origin?.iata_code || segments[0]?.originIata || '',
      destinationIata: slice.destination?.iata_code || segments[segments.length - 1]?.destinationIata || '',
      duration: slice.duration || '',
      stops: Math.max(0, segments.length - 1),
      segments,
    };
  });

  const refundCondition = offer.conditions?.refund_before_departure;
  const changeCondition = offer.conditions?.change_before_departure;
  const refundable = Boolean(refundCondition?.allowed);
  const changeable = Boolean(changeCondition?.allowed);

  let cancellationSummary = 'Cancellation terms provided by airline at booking.';
  if (refundCondition) {
    cancellationSummary = refundable
      ? `Refundable before departure${refundCondition.penalty_amount ? ` (penalty ${refundCondition.penalty_amount} ${refundCondition.penalty_currency})` : ''}.`
      : 'Non-refundable fare per airline tariff rules.';
  }

  return {
    id: offer.id,
    provider: 'duffel',
    totalAmount: Number(offer.total_amount),
    currency: offer.total_currency || 'USD',
    expiresAt: offer.expires_at || '',
    ownerName: offer.owner?.name || slices[0]?.segments[0]?.airlineName || 'Airline',
    ownerCode: offer.owner?.iata_code || '',
    cabinClass:
      offer.slices?.[0]?.segments?.[0]?.passengers?.[0]?.cabin_class_marketing_name || fallbackCabin,
    baggageSummary: summarizeBaggage(offer),
    refundable,
    changeable,
    cancellationSummary,
    requiresInstantPayment: Boolean(offer.payment_requirements?.requires_instant_payment),
    passengerIds: (offer.passengers || []).map((p: { id: string }) => p.id),
    slices,
  };
}

export async function searchFlightOffers(input: FlightSearchInput): Promise<NormalizedFlightOffer[]> {
  const slices: Array<{ origin: string; destination: string; departure_date: string }> = [
    {
      origin: input.origin,
      destination: input.destination,
      departure_date: input.departureDate,
    },
  ];

  if (input.tripType === 'round_trip' && input.returnDate) {
    slices.push({
      origin: input.destination,
      destination: input.origin,
      departure_date: input.returnDate,
    });
  }

  const passengers = Array.from({ length: input.passengers }, () => ({ type: 'adult' }));

  const data = await duffelRequest<any>('/air/offer_requests?return_offers=true', {
    method: 'POST',
    body: JSON.stringify({
      data: {
        slices,
        passengers,
        cabin_class: input.cabinClass,
      },
    }),
  });

  const rawOffers: any[] = Array.isArray(data?.offers) ? data.offers : [];
  const normalized = rawOffers
    .map((offer) => normalizeOffer(offer, input.cabinClass))
    .sort((a, b) => a.totalAmount - b.totalAmount);

  const preferred = input.preferredAirline?.trim().toUpperCase();
  if (preferred) {
    const matching = normalized.filter(
      (offer) =>
        offer.ownerCode.toUpperCase() === preferred ||
        offer.slices.some((slice) =>
          slice.segments.some((seg) => seg.airlineCode.toUpperCase() === preferred),
        ),
    );
    return matching.slice(0, 25);
  }

  return normalized.slice(0, 25);
}

export async function revalidateFlightOffer(offerId: string): Promise<NormalizedFlightOffer> {
  const offer = await duffelRequest<any>(`/air/offers/${encodeURIComponent(offerId)}`, {
    method: 'GET',
  });
  return normalizeOffer(offer, 'economy');
}

export async function createFlightOrder(
  input: FlightBookInput,
  verifiedOffer: NormalizedFlightOffer,
): Promise<{
  providerBookingId: string;
  bookingReference: string;
  status: string;
  rawOrder: unknown;
}> {
  if (input.passengers.length !== verifiedOffer.passengerIds.length) {
    throw new AppError(
      `Offer requires exactly ${verifiedOffer.passengerIds.length} passenger(s), received ${input.passengers.length}.`,
      400,
      'PASSENGER_COUNT_MISMATCH',
    );
  }

  const mappedPassengers = input.passengers.map((p, index) => ({
    id: verifiedOffer.passengerIds[index],
    title: p.title,
    gender: p.gender,
    given_name: p.givenName,
    family_name: p.familyName,
    born_on: p.bornOn,
    email: p.email,
    phone_number: p.phoneNumber,
  }));

  const orderPayload: Record<string, unknown> = {
    type: verifiedOffer.requiresInstantPayment ? 'instant' : 'hold',
    selected_offers: [verifiedOffer.id],
    passengers: mappedPassengers,
  };

  if (verifiedOffer.requiresInstantPayment) {
    orderPayload.payments = [
      {
        type: 'balance',
        currency: verifiedOffer.currency,
        amount: verifiedOffer.totalAmount.toFixed(2),
      },
    ];
  }

  const order = await duffelRequest<any>('/air/orders', {
    method: 'POST',
    body: JSON.stringify({ data: orderPayload }),
  });

  return {
    providerBookingId: order.id,
    bookingReference: order.booking_reference || order.id,
    status: order.payment_status?.awaiting_payment ? 'pending_payment' : 'confirmed',
    rawOrder: order,
  };
}

export async function cancelFlightOrder(providerOrderId: string): Promise<{
  cancellationId: string;
  refundAmount: string;
  refundCurrency: string;
  confirmed: boolean;
}> {
  const created = await duffelRequest<any>('/air/order_cancellations', {
    method: 'POST',
    body: JSON.stringify({ data: { order_id: providerOrderId } }),
  });

  const confirmed = await duffelRequest<any>(
    `/air/order_cancellations/${encodeURIComponent(created.id)}/actions/confirm`,
    { method: 'POST' },
  );

  return {
    cancellationId: confirmed.id,
    refundAmount: confirmed.refund_amount || '0.00',
    refundCurrency: confirmed.refund_currency || 'USD',
    confirmed: Boolean(confirmed.confirmed_at),
  };
}
