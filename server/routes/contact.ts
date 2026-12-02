import { Router } from 'express';
import { contactInquirySchema } from '../../shared/schemas.js';
import { recordAuditLog } from '../lib/audit.js';
import { getSupabaseAdmin } from '../lib/supabaseAdmin.js';
import { optionalAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { contactRateLimiter } from '../middleware/rateLimit.js';

export const contactRouter = Router();

contactRouter.post('/', optionalAuth, contactRateLimiter, async (req: AuthenticatedRequest, res, next) => {
  try {
    const input = contactInquirySchema.parse(req.body);
    const admin = getSupabaseAdmin();
    if (!admin) {
      throw new AppError(
        'Database is not configured to persist contact inquiries. Configure SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.',
        503,
        'SUPABASE_NOT_CONFIGURED',
      );
    }

    const { data, error } = await admin
      .from('contact_inquiries')
      .insert({
        user_id: req.user?.id || null,
        name: input.name,
        email: input.email,
        subject: input.subject,
        message: input.message,
      })
      .select()
      .single();

    if (error) {
      throw new AppError(error.message, 500, 'DB_ERROR');
    }

    await recordAuditLog({
      actorId: req.user?.id || null,
      actorEmail: input.email,
      action: 'contact.inquiry_submitted',
      resourceType: 'contact_inquiry',
      resourceId: data.id,
      ipAddress: req.ip,
    });

    res.status(201).json({
      submitted: true,
      inquiryId: data.id,
      message: 'Your inquiry has been saved and routed to the TripWise concierge team.',
    });
  } catch (err) {
    next(err);
  }
});
