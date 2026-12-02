import { Router } from 'express';
import { calculateCancellationBreakdown } from '../../shared/bankCatalog.js';
import { recordAuditLog } from '../lib/audit.js';
import { getSupabaseAdmin } from '../lib/supabaseAdmin.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { bookingRateLimiter } from '../middleware/rateLimit.js';
import { cancelFlightOrder } from '../services/duffel.js';

export const bookingsRouter = Router();

bookingsRouter.use(requireAuth);

bookingsRouter.get('/', async (req: AuthenticatedRequest, res, next) => {
  try {
    const admin = getSupabaseAdmin();
    if (!admin) {
      throw new AppError('Database not configured', 503, 'SUPABASE_NOT_CONFIGURED');
    }

    const { data, error } = await admin
      .from('bookings')
      .select('*, payments(id, status, gateway, merchant_payment_id, gateway_payment_id, amount, currency, paid_at, signature_verified, raw_payload)')
      .eq('user_id', req.user!.id)
      .order('created_at', { ascending: false });

    if (error) {
      throw new AppError(error.message, 500, 'DB_ERROR');
    }

    res.json({ bookings: data || [] });
  } catch (err) {
    next(err);
  }
});

bookingsRouter.get('/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const admin = getSupabaseAdmin();
    if (!admin) {
      throw new AppError('Database not configured', 503, 'SUPABASE_NOT_CONFIGURED');
    }

    const { data: booking, error } = await admin
      .from('bookings')
      .select('*, payments(id, status, gateway, merchant_payment_id, gateway_payment_id, amount, currency, paid_at, signature_verified, raw_payload)')
      .eq('id', req.params.id)
      .maybeSingle();

    if (error) {
      throw new AppError(error.message, 500, 'DB_ERROR');
    }
    if (!booking) {
      throw new AppError('Booking not found', 404, 'BOOKING_NOT_FOUND');
    }
    if (booking.user_id !== req.user!.id && req.user!.role !== 'admin') {
      throw new AppError('You do not have permission to view this booking.', 403, 'FORBIDDEN');
    }

    res.json({ booking });
  } catch (err) {
    next(err);
  }
});

bookingsRouter.post('/:id/cancel', bookingRateLimiter, async (req: AuthenticatedRequest, res, next) => {
  try {
    const admin = getSupabaseAdmin();
    if (!admin) {
      throw new AppError('Database not configured', 503, 'SUPABASE_NOT_CONFIGURED');
    }

    const { data: booking, error } = await admin
      .from('bookings')
      .select('*')
      .eq('id', req.params.id)
      .maybeSingle();

    if (error) {
      throw new AppError(error.message, 500, 'DB_ERROR');
    }
    if (!booking) {
      throw new AppError('Booking not found', 404, 'BOOKING_NOT_FOUND');
    }
    if (booking.user_id !== req.user!.id && req.user!.role !== 'admin') {
      throw new AppError('You do not have permission to cancel this booking.', 403, 'FORBIDDEN');
    }
    if (booking.status === 'cancelled' || booking.status === 'refunded') {
      throw new AppError('This booking has already been cancelled.', 409, 'ALREADY_CANCELLED');
    }

    let nextStatus = 'cancellation_requested';
    let nextRefundStatus: string = 'none';
    let providerCancellation: Record<string, unknown> = {};

    if (booking.status === 'pending_payment') {
      // Unpaid local booking can be cancelled directly
      nextStatus = 'cancelled';
      nextRefundStatus = 'not_eligible';
    } else if (booking.provider === 'duffel' && booking.provider_booking_id) {
      const result = await cancelFlightOrder(booking.provider_booking_id);
      providerCancellation = result;
      if (result.confirmed) {
        nextStatus = 'cancelled';
        nextRefundStatus = Number(result.refundAmount) > 0 ? 'processing' : 'not_eligible';
      }
    } else if (booking.provider === 'amadeus') {
      // Check deadline rule; do not promise refund unless provider confirms
      const deadline = booking.cancellation_deadline ? new Date(booking.cancellation_deadline) : null;
      const beforeDeadline = deadline ? new Date() < deadline : false;
      nextStatus = 'cancellation_requested';
      nextRefundStatus = beforeDeadline ? 'requested' : 'not_eligible';
    }

    const feeBreakdown = calculateCancellationBreakdown(
      Number(booking.total_amount || 0),
      booking.travel_start_date,
    );

    const { data: updated, error: updateErr } = await admin
      .from('bookings')
      .update({
        status: nextStatus,
        refund_status: nextRefundStatus,
        metadata: {
          ...(booking.metadata || {}),
          cancellation: {
            requested_at: new Date().toISOString(),
            requested_by: req.user!.id,
            deduction_percent: feeBreakdown.deductionPercent,
            refund_percent: feeBreakdown.refundPercent,
            deduction_amount: feeBreakdown.deductionAmount,
            refund_net_amount: feeBreakdown.refundNetAmount,
            policy_reason: feeBreakdown.policyReason,
            provider_result: providerCancellation,
          },
        },
      })
      .eq('id', booking.id)
      .select()
      .single();

    if (updateErr) {
      throw new AppError(updateErr.message, 500, 'DB_ERROR');
    }

    await recordAuditLog({
      actorId: req.user!.id,
      actorEmail: req.user!.email,
      action: 'booking.cancellation_requested',
      resourceType: 'booking',
      resourceId: booking.id,
      details: { nextStatus, nextRefundStatus, providerCancellation },
      ipAddress: req.ip,
    });

    res.json({ booking: updated });
  } catch (err) {
    next(err);
  }
});
