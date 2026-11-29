import { Router } from 'express';
import { z } from 'zod';
import { itineraryCreateSchema } from '../../shared/schemas.js';
import { recordAuditLog } from '../lib/audit.js';
import { getSupabaseAdmin } from '../lib/supabaseAdmin.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { computeRouteDistances } from '../services/routing.js';

export const itinerariesRouter = Router();

itinerariesRouter.use(requireAuth);

async function canAccessItinerary(
  itineraryId: string,
  userId: string,
  requireEditor = false,
): Promise<{ allowed: boolean; isOwner: boolean; itinerary: any }> {
  const admin = getSupabaseAdmin();
  if (!admin) {
    throw new AppError('Database not configured', 503, 'SUPABASE_NOT_CONFIGURED');
  }

  const { data: itinerary } = await admin
    .from('itineraries')
    .select('*')
    .eq('id', itineraryId)
    .maybeSingle();

  if (!itinerary) {
    return { allowed: false, isOwner: false, itinerary: null };
  }

  if (itinerary.user_id === userId) {
    return { allowed: true, isOwner: true, itinerary };
  }

  const { data: collab } = await admin
    .from('collaborators')
    .select('role, status')
    .eq('itinerary_id', itineraryId)
    .eq('user_id', userId)
    .eq('status', 'accepted')
    .maybeSingle();

  if (!collab) {
    return { allowed: false, isOwner: false, itinerary };
  }

  if (requireEditor && collab.role !== 'editor') {
    return { allowed: false, isOwner: false, itinerary };
  }

  return { allowed: true, isOwner: false, itinerary };
}

async function recalculateItineraryBudget(itineraryId: string): Promise<number> {
  const admin = getSupabaseAdmin();
  if (!admin) return 0;

  const [{ data: stops }, { data: expenses }] = await Promise.all([
    admin
      .from('itinerary_stops')
      .select('estimated_cost, hotel_booking_id, flight_booking_id')
      .eq('itinerary_id', itineraryId),
    admin.from('expenses').select('amount').eq('itinerary_id', itineraryId),
  ]);

  const bookingIds = new Set<string>();
  let stopsCost = 0;
  for (const stop of stops || []) {
    stopsCost += Number(stop.estimated_cost || 0);
    if (stop.hotel_booking_id) bookingIds.add(stop.hotel_booking_id);
    if (stop.flight_booking_id) bookingIds.add(stop.flight_booking_id);
  }

  let bookingsCost = 0;
  if (bookingIds.size > 0) {
    const { data: linkedBookings } = await admin
      .from('bookings')
      .select('total_amount')
      .in('id', Array.from(bookingIds));
    for (const b of linkedBookings || []) {
      bookingsCost += Number(b.total_amount || 0);
    }
  }

  let expensesCost = 0;
  for (const e of expenses || []) {
    expensesCost += Number(e.amount || 0);
  }

  const total = Number((stopsCost + bookingsCost + expensesCost).toFixed(2));
  await admin.from('itineraries').update({ total_budget: total }).eq('id', itineraryId);
  return total;
}

itinerariesRouter.get('/', async (req: AuthenticatedRequest, res, next) => {
  try {
    const admin = getSupabaseAdmin();
    if (!admin) {
      throw new AppError('Database not configured', 503, 'SUPABASE_NOT_CONFIGURED');
    }

    const { data: own } = await admin
      .from('itineraries')
      .select('*, itinerary_stops(*), expenses(*), collaborators(*)')
      .eq('user_id', req.user!.id)
      .order('updated_at', { ascending: false });

    const { data: collabRows } = await admin
      .from('collaborators')
      .select('itinerary_id')
      .eq('user_id', req.user!.id)
      .eq('status', 'accepted');

    const sharedIds = (collabRows || []).map((c) => c.itinerary_id);
    let shared: any[] = [];
    if (sharedIds.length > 0) {
      const { data: sharedData } = await admin
        .from('itineraries')
        .select('*, itinerary_stops(*), expenses(*), collaborators(*)')
        .in('id', sharedIds);
      shared = sharedData || [];
    }

    const combined = [...(own || []), ...shared].map((it) => ({
      ...it,
      itinerary_stops: (it.itinerary_stops || []).sort(
        (a: { stop_order: number }, b: { stop_order: number }) => a.stop_order - b.stop_order,
      ),
    }));

    res.json({ itineraries: combined });
  } catch (err) {
    next(err);
  }
});

itinerariesRouter.post('/', async (req: AuthenticatedRequest, res, next) => {
  try {
    const input = itineraryCreateSchema.parse(req.body);
    const admin = getSupabaseAdmin();
    if (!admin) {
      throw new AppError('Database not configured', 503, 'SUPABASE_NOT_CONFIGURED');
    }

    const { data: itinerary, error } = await admin
      .from('itineraries')
      .insert({
        user_id: req.user!.id,
        title: input.title,
        description: input.description,
        start_date: input.start_date || null,
        end_date: input.end_date || null,
        currency: input.currency,
      })
      .select()
      .single();

    if (error) {
      throw new AppError(error.message, 500, 'DB_ERROR');
    }

    if (input.stops.length > 0) {
      const stopRows = input.stops.map((s, idx) => ({
        itinerary_id: itinerary.id,
        destination_id: s.destination_id || null,
        title: s.title,
        location_name: s.location_name,
        latitude: s.latitude ?? null,
        longitude: s.longitude ?? null,
        stop_order: idx,
        arrival_date: s.arrival_date || null,
        departure_date: s.departure_date || null,
        notes: s.notes || '',
        hotel_booking_id: s.hotel_booking_id || null,
        flight_booking_id: s.flight_booking_id || null,
        external_hotel_ref: s.external_hotel_ref || '',
        external_flight_ref: s.external_flight_ref || '',
        estimated_cost: s.estimated_cost ?? 0,
      }));
      await admin.from('itinerary_stops').insert(stopRows);
    }

    await recalculateItineraryBudget(itinerary.id);

    const { data: hydrated } = await admin
      .from('itineraries')
      .select('*, itinerary_stops(*), expenses(*), collaborators(*)')
      .eq('id', itinerary.id)
      .single();

    await recordAuditLog({
      actorId: req.user!.id,
      actorEmail: req.user!.email,
      action: 'itinerary.created',
      resourceType: 'itinerary',
      resourceId: itinerary.id,
      ipAddress: req.ip,
    });

    res.status(201).json({ itinerary: hydrated });
  } catch (err) {
    next(err);
  }
});

itinerariesRouter.put('/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const input = itineraryCreateSchema.parse(req.body);
    const access = await canAccessItinerary(String(req.params.id), req.user!.id, true);
    if (!access.itinerary) {
      throw new AppError('Itinerary not found', 404, 'ITINERARY_NOT_FOUND');
    }
    if (!access.allowed) {
      throw new AppError('Forbidden', 403, 'FORBIDDEN');
    }

    const admin = getSupabaseAdmin()!;
    await admin
      .from('itineraries')
      .update({
        title: input.title,
        description: input.description,
        start_date: input.start_date || null,
        end_date: input.end_date || null,
        currency: input.currency,
      })
      .eq('id', access.itinerary.id);

    // Replace stops cleanly preserving order
    await admin.from('itinerary_stops').delete().eq('itinerary_id', access.itinerary.id);

    if (input.stops.length > 0) {
      const stopRows = input.stops.map((s, idx) => ({
        itinerary_id: access.itinerary.id,
        destination_id: s.destination_id || null,
        title: s.title,
        location_name: s.location_name,
        latitude: s.latitude ?? null,
        longitude: s.longitude ?? null,
        stop_order: idx,
        arrival_date: s.arrival_date || null,
        departure_date: s.departure_date || null,
        notes: s.notes || '',
        hotel_booking_id: s.hotel_booking_id || null,
        flight_booking_id: s.flight_booking_id || null,
        external_hotel_ref: s.external_hotel_ref || '',
        external_flight_ref: s.external_flight_ref || '',
        estimated_cost: s.estimated_cost ?? 0,
      }));
      await admin.from('itinerary_stops').insert(stopRows);
    }

    await recalculateItineraryBudget(access.itinerary.id);

    const { data: hydrated } = await admin
      .from('itineraries')
      .select('*, itinerary_stops(*), expenses(*), collaborators(*)')
      .eq('id', access.itinerary.id)
      .single();

    res.json({ itinerary: hydrated });
  } catch (err) {
    next(err);
  }
});

itinerariesRouter.delete('/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const access = await canAccessItinerary(String(req.params.id), req.user!.id, true);
    if (!access.itinerary) {
      throw new AppError('Itinerary not found', 404, 'ITINERARY_NOT_FOUND');
    }
    if (!access.isOwner) {
      throw new AppError('Only the itinerary owner can delete it.', 403, 'FORBIDDEN');
    }

    const admin = getSupabaseAdmin()!;
    await admin.from('itineraries').delete().eq('id', access.itinerary.id);

    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

itinerariesRouter.post('/:id/routes', async (req: AuthenticatedRequest, res, next) => {
  try {
    const access = await canAccessItinerary(String(req.params.id), req.user!.id, false);
    if (!access.itinerary) {
      throw new AppError('Itinerary not found', 404, 'ITINERARY_NOT_FOUND');
    }
    if (!access.allowed) {
      throw new AppError('Forbidden', 403, 'FORBIDDEN');
    }

    const admin = getSupabaseAdmin()!;
    const { data: stops } = await admin
      .from('itinerary_stops')
      .select('title, latitude, longitude')
      .eq('itinerary_id', access.itinerary.id)
      .order('stop_order', { ascending: true });

    const distances = await computeRouteDistances(stops || []);
    res.json(distances);
  } catch (err) {
    next(err);
  }
});

itinerariesRouter.post('/:id/collaborators', async (req: AuthenticatedRequest, res, next) => {
  try {
    const schema = z.object({
      email: z.string().trim().email(),
      role: z.enum(['viewer', 'editor']).default('viewer'),
    });
    const input = schema.parse(req.body);
    const access = await canAccessItinerary(String(req.params.id), req.user!.id, true);
    if (!access.itinerary) {
      throw new AppError('Itinerary not found', 404, 'ITINERARY_NOT_FOUND');
    }
    if (!access.isOwner) {
      throw new AppError('Only the itinerary owner can invite collaborators.', 403, 'FORBIDDEN');
    }

    const admin = getSupabaseAdmin()!;
    const { data: targetProfile } = await admin
      .from('profiles')
      .select('id')
      .eq('email', input.email)
      .maybeSingle();

    const { data: collaborator, error } = await admin
      .from('collaborators')
      .upsert(
        {
          itinerary_id: access.itinerary.id,
          user_id: targetProfile?.id || null,
          invited_email: input.email,
          role: input.role,
          status: targetProfile ? 'accepted' : 'pending',
        },
        { onConflict: 'itinerary_id,invited_email' },
      )
      .select()
      .single();

    if (error) {
      throw new AppError(error.message, 500, 'DB_ERROR');
    }

    res.status(201).json({ collaborator });
  } catch (err) {
    next(err);
  }
});
