import { Router } from 'express';
import { hotelBookSchema, hotelSearchSchema } from '../../shared/schemas.js';
import { recordAuditLog } from '../lib/audit.js';
import { getSupabaseAdmin } from '../lib/supabaseAdmin.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { bookingRateLimiter, searchRateLimiter } from '../middleware/rateLimit.js';
import {
  createHotelBooking,
  revalidateHotelOffer,
  searchLiveHotels,
} from '../services/amadeusHotels.js';

export const hotelsRouter = Router();

hotelsRouter.post('/search', searchRateLimiter, async (req, res, next) => {
  try {
    const input = hotelSearchSchema.parse(req.body);
    const offers = await searchLiveHotels(input);
    res.json({
      provider: 'amadeus',
      count: offers.length,
      offers,
    });
  } catch (err) {
    next(err);
  }
});

hotelsRouter.get('/offers/:offerId/revalidate', searchRateLimiter, async (req, res, next) => {
  try {
    const offerId = String(req.params.offerId || '').trim();
    if (!offerId) {
      throw new AppError('Hotel offer ID is required', 400, 'INVALID_OFFER_ID');
    }
    const offer = await revalidateHotelOffer(offerId);
    res.json({ provider: 'amadeus', offer });
  } catch (err) {
    next(err);
  }
});

hotelsRouter.post('/book', requireAuth, bookingRateLimiter, async (req: AuthenticatedRequest, res, next) => {
  try {
    const input = hotelBookSchema.parse(req.body);
    const admin = getSupabaseAdmin();
    if (!admin) {
      throw new AppError('Database is not configured on the server.', 503, 'SUPABASE_NOT_CONFIGURED');
    }

    const verifiedOffer = await revalidateHotelOffer(input.offerId);
    if (!verifiedOffer.available) {
      throw new AppError('This hotel room is no longer available.', 409, 'HOTEL_UNAVAILABLE');
    }

    const reservation = await createHotelBooking(input);

    const { data: bookingRow, error } = await admin
      .from('bookings')
      .insert({
        user_id: req.user!.id,
        booking_type: 'hotel',
        status: 'pending_payment',
        provider: 'amadeus',
        provider_booking_id: reservation.providerBookingId,
        provider_reference: reservation.confirmationReference,
        title: `${verifiedOffer.hotelName} (${verifiedOffer.cityCode})`,
        summary: `${verifiedOffer.roomType} · ${verifiedOffer.checkInDate} to ${verifiedOffer.checkOutDate}`,
        travel_start_date: verifiedOffer.checkInDate,
        travel_end_date: verifiedOffer.checkOutDate,
        total_amount: verifiedOffer.totalAmount,
        currency: verifiedOffer.currency,
        cancellation_policy: verifiedOffer.cancellationPolicy,
        cancellation_deadline: verifiedOffer.cancellationDeadline || null,
        metadata: {
          hotel_id: verifiedOffer.hotelId,
          offer_id: verifiedOffer.offerId,
          city_code: verifiedOffer.cityCode,
          room_type: verifiedOffer.roomType,
          address: verifiedOffer.address,
          guest: {
            fullName: `${input.guest.title} ${input.guest.firstName} ${input.guest.lastName}`.trim(),
            email: input.guest.email,
            phone: input.guest.phone,
          },
        },
      })
      .select()
      .single();

    if (error) {
      throw new AppError(`Failed to save hotel booking: ${error.message}`, 500, 'DB_ERROR');
    }

    await recordAuditLog({
      actorId: req.user!.id,
      actorEmail: req.user!.email,
      action: 'booking.hotel_created',
      resourceType: 'booking',
      resourceId: bookingRow.id,
      details: {
        provider: 'amadeus',
        provider_reference: reservation.confirmationReference,
        total_amount: verifiedOffer.totalAmount,
        currency: verifiedOffer.currency,
      },
      ipAddress: req.ip,
    });

    res.status(201).json({ booking: bookingRow });
  } catch (err) {
    next(err);
  }
});
