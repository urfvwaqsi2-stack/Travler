import { Router } from 'express';
import { flightBookSchema, flightSearchSchema } from '../../shared/schemas.js';
import { recordAuditLog } from '../lib/audit.js';
import { getSupabaseAdmin } from '../lib/supabaseAdmin.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { bookingRateLimiter, searchRateLimiter } from '../middleware/rateLimit.js';
import {
  createFlightOrder,
  revalidateFlightOffer,
  searchFlightOffers,
} from '../services/duffel.js';

export const flightsRouter = Router();

flightsRouter.post('/search', searchRateLimiter, async (req, res, next) => {
  try {
    const input = flightSearchSchema.parse(req.body);
    const offers = await searchFlightOffers(input);
    res.json({
      provider: 'duffel',
      count: offers.length,
      offers,
    });
  } catch (err) {
    next(err);
  }
});

flightsRouter.get('/offers/:offerId/revalidate', searchRateLimiter, async (req, res, next) => {
  try {
    const offerId = String(req.params.offerId || '').trim();
    if (!offerId) {
      throw new AppError('Offer ID is required', 400, 'INVALID_OFFER_ID');
    }
    const offer = await revalidateFlightOffer(offerId);
    res.json({ provider: 'duffel', offer });
  } catch (err) {
    next(err);
  }
});

flightsRouter.post('/book', requireAuth, bookingRateLimiter, async (req: AuthenticatedRequest, res, next) => {
  try {
    const input = flightBookSchema.parse(req.body);
    const admin = getSupabaseAdmin();
    if (!admin) {
      throw new AppError('Database is not configured on the server.', 503, 'SUPABASE_NOT_CONFIGURED');
    }

    // Revalidate live offer before booking
    const verifiedOffer = await revalidateFlightOffer(input.offerId);
    const order = await createFlightOrder(input, verifiedOffer);

    const firstSlice = verifiedOffer.slices[0];
    const lastSegment = firstSlice?.segments[firstSlice.segments.length - 1];
    const firstSegment = firstSlice?.segments[0];
    const returnSlice = verifiedOffer.slices[1];

    const departureAt = firstSegment?.departingAt || new Date().toISOString();
    const arrivalAt = lastSegment?.arrivingAt || departureAt;
    const travelStartDate = departureAt.slice(0, 10);
    const travelEndDate = (
      returnSlice?.segments[returnSlice.segments.length - 1]?.arrivingAt || arrivalAt
    ).slice(0, 10);

    const { data: flightRow, error: flightErr } = await admin
      .from('flights')
      .insert({
        user_id: req.user!.id,
        provider: 'duffel',
        provider_offer_id: verifiedOffer.id,
        airline_name: verifiedOffer.ownerName,
        airline_code: verifiedOffer.ownerCode,
        flight_number: firstSegment?.flightNumber || '',
        origin_iata: firstSlice?.originIata || 'XXX',
        destination_iata: firstSlice?.destinationIata || 'XXX',
        departure_at: departureAt,
        arrival_at: arrivalAt,
        return_departure_at: returnSlice?.segments[0]?.departingAt || null,
        return_arrival_at:
          returnSlice?.segments[returnSlice.segments.length - 1]?.arrivingAt || null,
        cabin_class: verifiedOffer.cabinClass.toLowerCase().includes('business')
          ? 'business'
          : verifiedOffer.cabinClass.toLowerCase().includes('first')
            ? 'first'
            : verifiedOffer.cabinClass.toLowerCase().includes('premium')
              ? 'premium_economy'
              : 'economy',
        passengers_count: input.passengers.length,
        baggage_summary: verifiedOffer.baggageSummary,
        total_amount: verifiedOffer.totalAmount,
        currency: verifiedOffer.currency,
        raw_offer: verifiedOffer,
      })
      .select()
      .single();

    if (flightErr) {
      throw new AppError(`Failed to save flight reference: ${flightErr.message}`, 500, 'DB_ERROR');
    }

    const { data: bookingRow, error: bookingErr } = await admin
      .from('bookings')
      .insert({
        user_id: req.user!.id,
        booking_type: 'flight',
        status: order.status === 'confirmed' ? 'confirmed' : 'pending_payment',
        provider: 'duffel',
        provider_booking_id: order.providerBookingId,
        provider_reference: order.bookingReference,
        title: `${verifiedOffer.ownerName}: ${firstSlice?.originIata} → ${firstSlice?.destinationIata}`,
        summary: `${input.passengers.length} passenger(s) · ${verifiedOffer.cabinClass} · ${verifiedOffer.baggageSummary}`,
        travel_start_date: travelStartDate,
        travel_end_date: travelEndDate >= travelStartDate ? travelEndDate : travelStartDate,
        total_amount: verifiedOffer.totalAmount,
        currency: verifiedOffer.currency,
        cancellation_policy: verifiedOffer.cancellationSummary,
        metadata: {
          flight_id: flightRow.id,
          offer_id: verifiedOffer.id,
          slices: verifiedOffer.slices,
          origin_iata: firstSlice?.originIata || '',
          destination_iata: firstSlice?.destinationIata || '',
          departure_at: departureAt,
          arrival_at: arrivalAt,
          passengers: input.passengers.map((p) => ({
            fullName: `${p.title.toUpperCase()} ${p.givenName} ${p.familyName}`.trim(),
            email: p.email,
            phone: p.phoneNumber,
            bornOn: p.bornOn,
            gender: p.gender,
          })),
        },
      })
      .select()
      .single();

    if (bookingErr) {
      throw new AppError(`Failed to persist booking: ${bookingErr.message}`, 500, 'DB_ERROR');
    }

    await recordAuditLog({
      actorId: req.user!.id,
      actorEmail: req.user!.email,
      action: 'booking.flight_created',
      resourceType: 'booking',
      resourceId: bookingRow.id,
      details: {
        provider: 'duffel',
        provider_reference: order.bookingReference,
        total_amount: verifiedOffer.totalAmount,
        currency: verifiedOffer.currency,
      },
      ipAddress: req.ip,
    });

    res.status(201).json({
      booking: bookingRow,
      flight: flightRow,
    });
  } catch (err) {
    next(err);
  }
});
