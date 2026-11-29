import { Router } from 'express';
import { reviewCreateSchema } from '../../shared/schemas.js';
import { getSupabaseAdmin } from '../lib/supabaseAdmin.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

export const destinationsRouter = Router();

destinationsRouter.get('/', async (_req, res, next) => {
  try {
    const admin = getSupabaseAdmin();
    if (!admin) {
      res.json({ destinations: [], configured: false });
      return;
    }

    const { data, error } = await admin
      .from('destinations')
      .select('*')
      .eq('published', true)
      .order('name', { ascending: true });

    if (error) {
      throw new AppError(error.message, 500, 'DB_ERROR');
    }

    res.json({ destinations: data || [], configured: true });
  } catch (err) {
    next(err);
  }
});

destinationsRouter.get('/:slug', async (req, res, next) => {
  try {
    const admin = getSupabaseAdmin();
    if (!admin) {
      res.status(503).json({ error: 'Database not configured', configured: false });
      return;
    }

    const { data: destination, error } = await admin
      .from('destinations')
      .select('*')
      .eq('slug', req.params.slug)
      .maybeSingle();

    if (error) {
      throw new AppError(error.message, 500, 'DB_ERROR');
    }
    if (!destination) {
      throw new AppError('Destination not found', 404, 'NOT_FOUND');
    }

    const [{ data: sampleHotels }, { data: reviews }] = await Promise.all([
      admin.from('hotels').select('*').eq('destination_id', destination.id),
      admin
        .from('reviews')
        .select('id, rating, title, comment, created_at, profiles(full_name)')
        .eq('destination_id', destination.id)
        .eq('is_approved', true)
        .order('created_at', { ascending: false }),
    ]);

    res.json({
      destination,
      sampleHotels: sampleHotels || [],
      reviews: reviews || [],
    });
  } catch (err) {
    next(err);
  }
});

destinationsRouter.post('/:slug/reviews', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const admin = getSupabaseAdmin();
    if (!admin) {
      throw new AppError('Database not configured', 503, 'SUPABASE_NOT_CONFIGURED');
    }

    const { data: destination } = await admin
      .from('destinations')
      .select('id')
      .eq('slug', req.params.slug)
      .maybeSingle();

    if (!destination) {
      throw new AppError('Destination not found', 404, 'NOT_FOUND');
    }

    const input = reviewCreateSchema.parse({
      ...req.body,
      destination_id: destination.id,
    });

    const { data: review, error } = await admin
      .from('reviews')
      .insert({
        user_id: req.user!.id,
        destination_id: destination.id,
        rating: input.rating,
        title: input.title,
        comment: input.comment,
        is_approved: true,
      })
      .select()
      .single();

    if (error) {
      throw new AppError(error.message, 500, 'DB_ERROR');
    }

    res.status(201).json({ review });
  } catch (err) {
    next(err);
  }
});
