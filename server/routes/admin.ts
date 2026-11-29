import { Router } from 'express';
import { z } from 'zod';
import { recordAuditLog } from '../lib/audit.js';
import { getSupabaseAdmin } from '../lib/supabaseAdmin.js';
import { requireAdmin, requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

export const adminRouter = Router();

adminRouter.use(requireAuth, requireAdmin);

adminRouter.get('/stats', async (_req, res, next) => {
  try {
    const admin = getSupabaseAdmin();
    if (!admin) {
      throw new AppError('Database not configured', 503, 'SUPABASE_NOT_CONFIGURED');
    }

    const [usersRes, bookingsRes, paymentsRes, destinationsRes, reviewsRes] = await Promise.all([
      admin.from('profiles').select('id', { count: 'exact', head: true }),
      admin.from('bookings').select('id, status, total_amount, currency'),
      admin.from('payments').select('id, status, amount, currency'),
      admin.from('destinations').select('id', { count: 'exact', head: true }),
      admin.from('reviews').select('id', { count: 'exact', head: true }),
    ]);

    const bookings = bookingsRes.data || [];
    const payments = paymentsRes.data || [];

    const confirmedBookings = bookings.filter((b) => b.status === 'confirmed').length;
    const cancelledBookings = bookings.filter(
      (b) => b.status === 'cancelled' || b.status === 'cancellation_requested',
    ).length;

    const completedPayments = payments.filter((p) => p.status === 'complete');
    const totalPaidAmount = completedPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0);

    res.json({
      stats: {
        totalUsers: usersRes.count ?? 0,
        totalBookings: bookings.length,
        confirmedBookings,
        cancelledBookings,
        totalPayments: payments.length,
        completedPayments: completedPayments.length,
        totalPaidAmount: Number(totalPaidAmount.toFixed(2)),
        totalDestinations: destinationsRes.count ?? 0,
        totalReviews: reviewsRes.count ?? 0,
      },
    });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/bookings', async (_req, res, next) => {
  try {
    const admin = getSupabaseAdmin()!;
    const { data, error } = await admin
      .from('bookings')
      .select('*, profiles(email, full_name), payments(id, status, amount, currency, gateway_payment_id)')
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) throw new AppError(error.message, 500, 'DB_ERROR');
    res.json({ bookings: data || [] });
  } catch (err) {
    next(err);
  }
});

adminRouter.patch('/bookings/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const schema = z.object({
      status: z.enum([
        'pending_payment',
        'confirmed',
        'cancellation_requested',
        'cancelled',
        'refunded',
        'failed',
      ]),
      refund_status: z.enum(['none', 'requested', 'processing', 'refunded', 'not_eligible']).optional(),
    });
    const input = schema.parse(req.body);
    const admin = getSupabaseAdmin()!;

    const { data, error } = await admin
      .from('bookings')
      .update(input)
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) throw new AppError(error.message, 500, 'DB_ERROR');

    await recordAuditLog({
      actorId: req.user!.id,
      actorEmail: req.user!.email,
      action: 'admin.booking_updated',
      resourceType: 'booking',
      resourceId: String(req.params.id),
      details: input,
      ipAddress: req.ip,
    });

    res.json({ booking: data });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/users', async (_req, res, next) => {
  try {
    const admin = getSupabaseAdmin()!;
    const { data, error } = await admin
      .from('profiles')
      .select('id, email, full_name, phone, role, preferred_currency, is_active, created_at')
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) throw new AppError(error.message, 500, 'DB_ERROR');
    res.json({ users: data || [] });
  } catch (err) {
    next(err);
  }
});

adminRouter.patch('/users/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const schema = z.object({
      role: z.enum(['user', 'admin']).optional(),
      is_active: z.boolean().optional(),
    });
    const input = schema.parse(req.body);
    const admin = getSupabaseAdmin()!;

    const { data, error } = await admin
      .from('profiles')
      .update(input)
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) throw new AppError(error.message, 500, 'DB_ERROR');

    await recordAuditLog({
      actorId: req.user!.id,
      actorEmail: req.user!.email,
      action: 'admin.user_updated',
      resourceType: 'profile',
      resourceId: String(req.params.id),
      details: input,
      ipAddress: req.ip,
    });

    res.json({ user: data });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/destinations', async (_req, res, next) => {
  try {
    const admin = getSupabaseAdmin()!;
    const { data, error } = await admin
      .from('destinations')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw new AppError(error.message, 500, 'DB_ERROR');
    res.json({ destinations: data || [] });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/destinations', async (req: AuthenticatedRequest, res, next) => {
  try {
    const schema = z.object({
      slug: z.string().trim().min(2),
      name: z.string().trim().min(2),
      country: z.string().trim().min(2),
      region: z.string().trim().min(2),
      iata_city_code: z.string().trim().length(3).transform((v) => v.toUpperCase()),
      tagline: z.string().trim().min(4),
      description: z.string().trim().min(10),
      image_url: z.string().url(),
      best_time_to_visit: z.string().optional().default('Year-round'),
      sample_daily_budget: z.coerce.number().min(0).default(250),
      is_sample: z.boolean().default(true),
      published: z.boolean().default(true),
    });
    const input = schema.parse(req.body);
    const admin = getSupabaseAdmin()!;

    const { data, error } = await admin.from('destinations').insert(input).select().single();
    if (error) throw new AppError(error.message, 500, 'DB_ERROR');

    await recordAuditLog({
      actorId: req.user!.id,
      actorEmail: req.user!.email,
      action: 'admin.destination_created',
      resourceType: 'destination',
      resourceId: data.id,
      ipAddress: req.ip,
    });

    res.status(201).json({ destination: data });
  } catch (err) {
    next(err);
  }
});

adminRouter.delete('/destinations/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const admin = getSupabaseAdmin()!;
    const { error } = await admin.from('destinations').delete().eq('id', req.params.id);
    if (error) throw new AppError(error.message, 500, 'DB_ERROR');

    await recordAuditLog({
      actorId: req.user!.id,
      actorEmail: req.user!.email,
      action: 'admin.destination_deleted',
      resourceType: 'destination',
      resourceId: String(req.params.id),
      ipAddress: req.ip,
    });

    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/reviews', async (_req, res, next) => {
  try {
    const admin = getSupabaseAdmin()!;
    const { data, error } = await admin
      .from('reviews')
      .select('*, profiles(email, full_name), destinations(name)')
      .order('created_at', { ascending: false });
    if (error) throw new AppError(error.message, 500, 'DB_ERROR');
    res.json({ reviews: data || [] });
  } catch (err) {
    next(err);
  }
});

adminRouter.patch('/reviews/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const schema = z.object({ is_approved: z.boolean() });
    const input = schema.parse(req.body);
    const admin = getSupabaseAdmin()!;
    const { data, error } = await admin
      .from('reviews')
      .update(input)
      .eq('id', req.params.id)
      .select()
      .single();
    if (error) throw new AppError(error.message, 500, 'DB_ERROR');

    await recordAuditLog({
      actorId: req.user!.id,
      actorEmail: req.user!.email,
      action: 'admin.review_moderated',
      resourceType: 'review',
      resourceId: String(req.params.id),
      details: input,
      ipAddress: req.ip,
    });

    res.json({ review: data });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/audit-logs', async (_req, res, next) => {
  try {
    const admin = getSupabaseAdmin()!;
    const { data, error } = await admin
      .from('audit_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(150);
    if (error) throw new AppError(error.message, 500, 'DB_ERROR');
    res.json({ auditLogs: data || [] });
  } catch (err) {
    next(err);
  }
});
