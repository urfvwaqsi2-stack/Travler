import crypto from 'crypto';
import { Router } from 'express';
import { bankPaymentSchema, paymentInitiateSchema } from '../../shared/schemas.js';
import { env } from '../config/env.js';
import { recordAuditLog } from '../lib/audit.js';
import { getSupabaseAdmin } from '../lib/supabaseAdmin.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { bookingRateLimiter } from '../middleware/rateLimit.js';
import {
  buildPayFastCheckoutForm,
  confirmPayFastItnWithGateway,
  verifyPayFastSignature,
} from '../services/payfast.js';

export const paymentsRouter = Router();

paymentsRouter.post(
  '/payfast/initiate',
  requireAuth,
  bookingRateLimiter,
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const { bookingId } = paymentInitiateSchema.parse(req.body);
      const admin = getSupabaseAdmin();
      if (!admin) {
        throw new AppError('Database not configured', 503, 'SUPABASE_NOT_CONFIGURED');
      }

      const { data: booking, error: bookingErr } = await admin
        .from('bookings')
        .select('*')
        .eq('id', bookingId)
        .maybeSingle();

      if (bookingErr) {
        throw new AppError(bookingErr.message, 500, 'DB_ERROR');
      }
      if (!booking) {
        throw new AppError('Booking not found', 404, 'BOOKING_NOT_FOUND');
      }
      if (booking.user_id !== req.user!.id) {
        throw new AppError('You do not own this booking.', 403, 'FORBIDDEN');
      }
      if (booking.status === 'cancelled' || booking.status === 'refunded') {
        throw new AppError('Cannot pay for a cancelled booking.', 400, 'BOOKING_CANCELLED');
      }

      // Duplicate payment guard
      const { data: existingPaid } = await admin
        .from('payments')
        .select('id, status')
        .eq('booking_id', booking.id)
        .eq('status', 'complete')
        .maybeSingle();

      if (existingPaid || booking.status === 'confirmed') {
        throw new AppError(
          'This booking has already been paid and confirmed.',
          409,
          'DUPLICATE_PAYMENT_PREVENTED',
        );
      }

      const merchantPaymentId = `RM-${booking.id.slice(0, 8)}-${crypto.randomBytes(4).toString('hex')}`;

      const { data: paymentRow, error: paymentErr } = await admin
        .from('payments')
        .insert({
          booking_id: booking.id,
          user_id: req.user!.id,
          gateway: 'payfast',
          merchant_payment_id: merchantPaymentId,
          amount: Number(booking.total_amount),
          currency: booking.currency || 'ZAR',
          status: 'initiated',
        })
        .select()
        .single();

      if (paymentErr) {
        throw new AppError(`Failed to initialize payment: ${paymentErr.message}`, 500, 'DB_ERROR');
      }

      const form = buildPayFastCheckoutForm({
        merchantPaymentId,
        amount: Number(booking.total_amount),
        itemName: `TripWise: ${booking.title}`,
        itemDescription: booking.summary,
        customerEmail: req.user!.email,
        customerFirstName: req.user!.fullName,
        paymentRecordId: paymentRow.id,
      });

      await recordAuditLog({
        actorId: req.user!.id,
        actorEmail: req.user!.email,
        action: 'payment.initiated',
        resourceType: 'payment',
        resourceId: paymentRow.id,
        details: { booking_id: booking.id, merchant_payment_id: merchantPaymentId, amount: booking.total_amount },
        ipAddress: req.ip,
      });

      res.status(201).json({
        paymentId: paymentRow.id,
        merchantPaymentId,
        checkout: form,
      });
    } catch (err) {
      next(err);
    }
  },
);

/**
 * PayFast ITN (Instant Transaction Notification) server-to-server webhook.
 * Never trust frontend return URLs to mark a booking paid — only this verified webhook marks payment complete.
 */
paymentsRouter.post('/payfast/notify', async (req, res, next) => {
  try {
    const payload = (req.body || {}) as Record<string, string>;
    const admin = getSupabaseAdmin();
    if (!admin) {
      res.status(503).send('Database unavailable');
      return;
    }

    const signatureValid = verifyPayFastSignature(payload, env.payfastPassphrase);
    if (!signatureValid) {
      await recordAuditLog({
        action: 'payment.itn_invalid_signature',
        resourceType: 'payment',
        resourceId: payload.m_payment_id || 'unknown',
        details: { pf_payment_id: payload.pf_payment_id },
        ipAddress: req.ip,
      });
      res.status(400).send('Invalid signature');
      return;
    }

    const merchantPaymentId = payload.m_payment_id;
    if (!merchantPaymentId) {
      res.status(400).send('Missing m_payment_id');
      return;
    }

    const { data: payment, error: lookupErr } = await admin
      .from('payments')
      .select('*')
      .eq('merchant_payment_id', merchantPaymentId)
      .maybeSingle();

    if (lookupErr || !payment) {
      res.status(404).send('Payment record not found');
      return;
    }

    // Verify amount matches stored order amount
    const grossAmount = Number(payload.amount_gross || 0);
    if (Math.abs(grossAmount - Number(payment.amount)) > 0.01) {
      await recordAuditLog({
        actorId: payment.user_id,
        action: 'payment.itn_amount_mismatch',
        resourceType: 'payment',
        resourceId: payment.id,
        details: { expected: payment.amount, received: grossAmount },
        ipAddress: req.ip,
      });
      res.status(400).send('Amount mismatch');
      return;
    }

    // Prevent double-processing already completed payments
    if (payment.status === 'complete') {
      res.status(200).send('OK');
      return;
    }

    // Server-to-server confirmation against PayFast in live/sandbox mode when reachable
    if (env.nodeEnv === 'production') {
      const serverConfirmed = await confirmPayFastItnWithGateway(payload);
      if (!serverConfirmed) {
        res.status(400).send('Gateway validation failed');
        return;
      }
    }

    const pfStatus = (payload.payment_status || '').toUpperCase();
    const mappedStatus =
      pfStatus === 'COMPLETE'
        ? 'complete'
        : pfStatus === 'CANCELLED'
          ? 'cancelled'
          : pfStatus === 'FAILED'
            ? 'failed'
            : 'pending';

    const sanitizedPayload = {
      pf_payment_id: payload.pf_payment_id,
      payment_status: payload.payment_status,
      amount_gross: payload.amount_gross,
      amount_fee: payload.amount_fee,
      amount_net: payload.amount_net,
      item_name: payload.item_name,
    };

    await admin
      .from('payments')
      .update({
        status: mappedStatus,
        gateway_payment_id: payload.pf_payment_id || null,
        signature_verified: true,
        raw_payload: sanitizedPayload,
        paid_at: mappedStatus === 'complete' ? new Date().toISOString() : null,
      })
      .eq('id', payment.id);

    if (mappedStatus === 'complete') {
      await admin
        .from('bookings')
        .update({ status: 'confirmed' })
        .eq('id', payment.booking_id);
    }

    await recordAuditLog({
      actorId: payment.user_id,
      action: `payment.itn_${mappedStatus}`,
      resourceType: 'payment',
      resourceId: payment.id,
      details: { booking_id: payment.booking_id, pf_payment_id: payload.pf_payment_id },
      ipAddress: req.ip,
    });

    res.status(200).send('OK');
  } catch (err) {
    next(err);
  }
});

paymentsRouter.post(
  '/bank/submit',
  requireAuth,
  bookingRateLimiter,
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const input = bankPaymentSchema.parse(req.body);
      const admin = getSupabaseAdmin();
      if (!admin) {
        throw new AppError('Database not configured', 503, 'SUPABASE_NOT_CONFIGURED');
      }

      const { data: booking, error: bookingErr } = await admin
        .from('bookings')
        .select('*')
        .eq('id', input.bookingId)
        .maybeSingle();

      if (bookingErr) {
        throw new AppError(bookingErr.message, 500, 'DB_ERROR');
      }
      if (!booking) {
        throw new AppError('Booking not found', 404, 'BOOKING_NOT_FOUND');
      }
      if (booking.user_id !== req.user!.id && req.user!.role !== 'admin') {
        throw new AppError('You do not own this booking.', 403, 'FORBIDDEN');
      }
      if (booking.status === 'cancelled' || booking.status === 'refunded') {
        throw new AppError('Cannot record bank payment for a cancelled booking.', 400, 'BOOKING_CANCELLED');
      }

      const { data: existingPaid } = await admin
        .from('payments')
        .select('id, status')
        .eq('booking_id', booking.id)
        .eq('status', 'complete')
        .maybeSingle();

      if (existingPaid || booking.status === 'confirmed') {
        throw new AppError(
          'This booking has already been paid and confirmed.',
          409,
          'DUPLICATE_PAYMENT_PREVENTED',
        );
      }

      const merchantPaymentId = `BNK-${booking.id.slice(0, 8)}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
      const bankSummary = {
        method: 'online_bank' as const,
        bankCode: input.bankCode,
        bankName: input.bankName,
        channel: input.channel,
        accountHolderName: input.accountHolderName,
        accountLast4: input.accountLast4 || undefined,
        transactionReference: input.transactionReference,
        status: 'pending_bank_verification' as const,
        paidAt: new Date().toISOString(),
      };

      const { data: paymentRow, error: paymentErr } = await admin
        .from('payments')
        .insert({
          booking_id: booking.id,
          user_id: req.user!.id,
          gateway: 'online_bank',
          merchant_payment_id: merchantPaymentId,
          gateway_payment_id: input.transactionReference,
          amount: Number(booking.total_amount),
          currency: booking.currency || 'PKR',
          status: 'pending',
          raw_payload: bankSummary,
        })
        .select()
        .single();

      if (paymentErr) {
        throw new AppError(`Failed to record bank payment: ${paymentErr.message}`, 500, 'DB_ERROR');
      }

      const currentMetadata =
        booking.metadata && typeof booking.metadata === 'object' ? booking.metadata : {};
      await admin
        .from('bookings')
        .update({
          metadata: {
            ...currentMetadata,
            bankPayment: bankSummary,
          },
        })
        .eq('id', booking.id);

      await recordAuditLog({
        actorId: req.user!.id,
        actorEmail: req.user!.email,
        action: 'payment.bank_submitted',
        resourceType: 'payment',
        resourceId: paymentRow.id,
        details: {
          booking_id: booking.id,
          bank_code: input.bankCode,
          channel: input.channel,
          tid: input.transactionReference,
        },
        ipAddress: req.ip,
      });

      res.status(201).json({
        payment: paymentRow,
        bankPayment: bankSummary,
      });
    } catch (err) {
      next(err);
    }
  },
);

paymentsRouter.get('/:id/status', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const admin = getSupabaseAdmin();
    if (!admin) {
      throw new AppError('Database not configured', 503, 'SUPABASE_NOT_CONFIGURED');
    }

    const { data: payment, error } = await admin
      .from('payments')
      .select('id, booking_id, user_id, gateway, merchant_payment_id, gateway_payment_id, amount, currency, status, signature_verified, paid_at, created_at')
      .eq('id', req.params.id)
      .maybeSingle();

    if (error) {
      throw new AppError(error.message, 500, 'DB_ERROR');
    }
    if (!payment) {
      throw new AppError('Payment not found', 404, 'PAYMENT_NOT_FOUND');
    }
    if (payment.user_id !== req.user!.id && req.user!.role !== 'admin') {
      throw new AppError('Forbidden', 403, 'FORBIDDEN');
    }

    res.json({ payment });
  } catch (err) {
    next(err);
  }
});
