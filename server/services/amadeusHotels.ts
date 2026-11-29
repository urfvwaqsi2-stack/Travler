import type { HotelBookInput, HotelSearchInput } from '../../shared/schemas.js';
import { env } from '../config/env.js';
import { AppError, ProviderNotConfiguredError } from '../middleware/errorHandler.js';

export interface NormalizedHotelOffer {
  offerId: string;
  hotelId: string;
  hotelName: string;
  cityCode: string;
  countryCode?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  roomType: string;
  roomDescription: string;
  boardType?: string;
  checkInDate: string;
  checkOutDate: string;
  totalAmount: number;
  currency: string;
  cancellationPolicy: string;
  cancellationDeadline?: string;
  isRefundable: boolean;
  available: boolean;
}

let cachedToken: { token: string; expiresAt: number } | null = null;

export function isAmadeusConfigured(): boolean {
  return Boolean(env.amadeusClientId && env.amadeusClientSecret);
}

function assertAmadeusConfigured(): void {
  if (!isAmadeusConfigured()) {
    throw new ProviderNotConfiguredError(
      'amadeus',
      ['AMADEUS_CLIENT_ID', 'AMADEUS_CLIENT_SECRET'],
      'Live hotel search requires Amadeus Self-Service Hotel API credentials (AMADEUS_CLIENT_ID and AMADEUS_CLIENT_SECRET). Sample hotels shown on destination pages are for design preview only.',
    );
  }
}

async function getAccessToken(): Promise<string> {
  assertAmadeusConfigured();
  if (cachedToken && Date.now() < cachedToken.expiresAt) {
    return cachedToken.token;
  }

  const form = new URLSearchParams({
    grant_type: 'client_credentials',
    client_id: env.amadeusClientId,
    client_secret: env.amadeusClientSecret,
  });

  const resp = await fetch(`${env.amadeusBaseUrl}/v1/security/oauth2/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form.toString(),
  });

  const data = (await resp.json().catch(() => ({}))) as {
    access_token?: string;
    expires_in?: number;
    error_description?: string;
  };

  if (!resp.ok || !data.access_token) {
    throw new AppError(
      data.error_description || 'Failed to authenticate with Amadeus hotel API',
      502,
      'AMADEUS_AUTH_ERROR',
    );
  }

  cachedToken = {
    token: data.access_token,
    expiresAt: Date.now() + Math.max(60, (data.expires_in ?? 1799) - 60) * 1000,
  };
  return cachedToken.token;
}

async function amadeusRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await getAccessToken();
  const resp = await fetch(`${env.amadeusBaseUrl}${path}`, {
    ...init,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(init.headers || {}),
    },
  });

  const payload = (await resp.json().catch(() => ({}))) as {
    data?: T;
    errors?: Array<{ detail?: string; title?: string }>;
  };

  if (!resp.ok) {
    const first = payload.errors?.[0];
    throw new AppError(
      first?.detail || first?.title || `Amadeus hotel API error (${resp.status})`,
      resp.status >= 500 ? 502 : resp.status,
      'AMADEUS_API_ERROR',
    );
  }

  return payload.data as T;
}

function extractCancellationInfo(offer: any): {
  cancellationPolicy: string;
  cancellationDeadline?: string;
  isRefundable: boolean;
} {
  const policies = offer?.policies;
  const firstCancel = policies?.cancellations?.[0];
  const policyType = policies?.refundable?.cancellationRefund;
  const isRefundable = policyType !== 'NON_REFUNDABLE' && Boolean(firstCancel?.deadline);

  if (firstCancel?.description?.text) {
    return {
      cancellationPolicy: firstCancel.description.text,
      cancellationDeadline: firstCancel.deadline,
      isRefundable,
    };
  }
  if (firstCancel?.deadline) {
    return {
      cancellationPolicy: `Free cancellation or provider penalty applies before ${firstCancel.deadline}.`,
      cancellationDeadline: firstCancel.deadline,
      isRefundable,
    };
  }
  return {
    cancellationPolicy:
      policyType === 'NON_REFUNDABLE'
        ? 'Non-refundable rate per accommodation provider.'
        : 'Refer to hotel rate rules at confirmation.',
    isRefundable,
  };
}

export async function searchLiveHotels(input: HotelSearchInput): Promise<NormalizedHotelOffer[]> {
  const hotelsList = await amadeusRequest<Array<{ hotelId: string }>>(
    `/v1/reference-data/locations/hotels/by-city?cityCode=${encodeURIComponent(input.cityCode)}&radius=15&radiusUnit=KM&hotelSource=ALL`,
  );

  const hotelIds = (hotelsList || []).slice(0, 20).map((h) => h.hotelId);
  if (hotelIds.length === 0) {
    return [];
  }

  const params = new URLSearchParams({
    hotelIds: hotelIds.join(','),
    adults: String(input.adults),
    checkInDate: input.checkInDate,
    checkOutDate: input.checkOutDate,
    roomQuantity: String(input.rooms),
    bestRateOnly: 'true',
  });

  const offersData = await amadeusRequest<any[]>(`/v3/shopping/hotel-offers?${params.toString()}`);

  const results: NormalizedHotelOffer[] = [];
  for (const item of offersData || []) {
    if (!item?.available || !Array.isArray(item.offers) || item.offers.length === 0) continue;
    const hotel = item.hotel || {};
    const offer = item.offers[0];
    const cancel = extractCancellationInfo(offer);

    results.push({
      offerId: offer.id,
      hotelId: hotel.hotelId || '',
      hotelName: hotel.name || 'Hotel',
      cityCode: hotel.cityCode || input.cityCode,
      countryCode: hotel.address?.countryCode,
      address: Array.isArray(hotel.address?.lines) ? hotel.address.lines.join(', ') : undefined,
      latitude: hotel.latitude,
      longitude: hotel.longitude,
      roomType: offer.room?.typeEstimated?.category || offer.room?.type || 'Standard Room',
      roomDescription: offer.room?.description?.text || 'Room rate provided by Amadeus',
      boardType: offer.boardType,
      checkInDate: offer.checkInDate || input.checkInDate,
      checkOutDate: offer.checkOutDate || input.checkOutDate,
      totalAmount: Number(offer.price?.total || 0),
      currency: offer.price?.currency || 'USD',
      cancellationPolicy: cancel.cancellationPolicy,
      cancellationDeadline: cancel.cancellationDeadline,
      isRefundable: cancel.isRefundable,
      available: true,
    });
  }

  return results.sort((a, b) => a.totalAmount - b.totalAmount);
}

export async function revalidateHotelOffer(offerId: string): Promise<NormalizedHotelOffer> {
  const data = await amadeusRequest<any>(`/v3/shopping/hotel-offers/${encodeURIComponent(offerId)}`);
  const hotel = data?.hotel || {};
  const offer = data?.offers?.[0];
  if (!offer) {
    throw new AppError('Hotel offer is no longer available.', 410, 'HOTEL_OFFER_UNAVAILABLE');
  }
  const cancel = extractCancellationInfo(offer);

  return {
    offerId: offer.id,
    hotelId: hotel.hotelId || '',
    hotelName: hotel.name || 'Hotel',
    cityCode: hotel.cityCode || '',
    countryCode: hotel.address?.countryCode,
    address: Array.isArray(hotel.address?.lines) ? hotel.address.lines.join(', ') : undefined,
    roomType: offer.room?.typeEstimated?.category || offer.room?.type || 'Standard Room',
    roomDescription: offer.room?.description?.text || '',
    boardType: offer.boardType,
    checkInDate: offer.checkInDate,
    checkOutDate: offer.checkOutDate,
    totalAmount: Number(offer.price?.total || 0),
    currency: offer.price?.currency || 'USD',
    cancellationPolicy: cancel.cancellationPolicy,
    cancellationDeadline: cancel.cancellationDeadline,
    isRefundable: cancel.isRefundable,
    available: Boolean(data.available ?? true),
  };
}

export async function createHotelBooking(input: HotelBookInput): Promise<{
  providerBookingId: string;
  confirmationReference: string;
  rawBooking: unknown;
}> {
  const payload = {
    data: {
      type: 'hotel-order',
      guests: [
        {
          tid: 1,
          title: input.guest.title,
          firstName: input.guest.firstName,
          lastName: input.guest.lastName,
          phone: input.guest.phone,
          email: input.guest.email,
        },
      ],
      travelAgent: {
        contact: {
          email: input.guest.email,
        },
      },
      roomAssociations: [
        {
          guestReferences: [{ guestReference: '1' }],
          hotelOfferId: input.offerId,
        },
      ],
    },
  };

  const result = await amadeusRequest<any>('/v2/booking/hotel-orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  const booking = result?.hotelBookings?.[0];
  const providerBookingId = result?.id || booking?.id || '';
  const confirmationReference =
    booking?.hotelProviderInformation?.[0]?.confirmationNumber || providerBookingId;

  return {
    providerBookingId,
    confirmationReference,
    rawBooking: result,
  };
}
