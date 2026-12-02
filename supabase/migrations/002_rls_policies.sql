-- ROAMORA Row Level Security Policies
-- Migration 002: Strict ownership, collaborator access, and server-verified admin access

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin' AND is_active = TRUE
  );
$$;

CREATE OR REPLACE FUNCTION public.has_itinerary_access(target_itinerary_id UUID, require_editor BOOLEAN DEFAULT FALSE)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.itineraries i
    WHERE i.id = target_itinerary_id AND i.user_id = auth.uid()
  )
  OR EXISTS (
    SELECT 1 FROM public.collaborators c
    WHERE c.itinerary_id = target_itinerary_id
      AND c.user_id = auth.uid()
      AND c.status = 'accepted'
      AND (NOT require_editor OR c.role = 'editor')
  );
$$;

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.destinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hotels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.flights ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.itineraries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.itinerary_stops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collaborators ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_inquiries ENABLE ROW LEVEL SECURITY;

-- PROFILES
CREATE POLICY "profiles_select_own_or_admin" ON public.profiles
  FOR SELECT USING (id = auth.uid() OR public.is_admin());

CREATE POLICY "profiles_update_own_or_admin" ON public.profiles
  FOR UPDATE USING (id = auth.uid() OR public.is_admin())
  WITH CHECK (id = auth.uid() OR public.is_admin());

-- DESTINATIONS (public read for published, admin full write)
CREATE POLICY "destinations_public_read" ON public.destinations
  FOR SELECT USING (published = TRUE OR public.is_admin());

CREATE POLICY "destinations_admin_write" ON public.destinations
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- HOTELS (public read, admin write)
CREATE POLICY "hotels_public_read" ON public.hotels
  FOR SELECT USING (TRUE);

CREATE POLICY "hotels_admin_write" ON public.hotels
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- FLIGHTS (owner or admin)
CREATE POLICY "flights_select_own_or_admin" ON public.flights
  FOR SELECT USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "flights_insert_own" ON public.flights
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- BOOKINGS (owner or admin; payments/status updates handled server-side)
CREATE POLICY "bookings_select_own_or_admin" ON public.bookings
  FOR SELECT USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "bookings_insert_own" ON public.bookings
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "bookings_update_admin_only" ON public.bookings
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

-- PAYMENTS (owner read-only, server/service role writes)
CREATE POLICY "payments_select_own_or_admin" ON public.payments
  FOR SELECT USING (user_id = auth.uid() OR public.is_admin());

-- ITINERARIES (owner, accepted collaborator, authenticated public, or admin)
CREATE POLICY "itineraries_select_accessible" ON public.itineraries
  FOR SELECT USING (
    user_id = auth.uid()
    OR (auth.uid() IS NOT NULL AND is_public = TRUE)
    OR public.has_itinerary_access(id, FALSE)
    OR public.is_admin()
  );

CREATE POLICY "itineraries_insert_own" ON public.itineraries
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "itineraries_update_owner_or_editor" ON public.itineraries
  FOR UPDATE USING (public.has_itinerary_access(id, TRUE) OR public.is_admin())
  WITH CHECK (public.has_itinerary_access(id, TRUE) OR public.is_admin());

CREATE POLICY "itineraries_delete_owner" ON public.itineraries
  FOR DELETE USING (user_id = auth.uid() OR public.is_admin());

-- ITINERARY STOPS
CREATE POLICY "itinerary_stops_select_accessible" ON public.itinerary_stops
  FOR SELECT USING (public.has_itinerary_access(itinerary_id, FALSE) OR public.is_admin());

CREATE POLICY "itinerary_stops_write_editor" ON public.itinerary_stops
  FOR ALL USING (public.has_itinerary_access(itinerary_id, TRUE) OR public.is_admin())
  WITH CHECK (public.has_itinerary_access(itinerary_id, TRUE) OR public.is_admin());

-- COLLABORATORS
CREATE POLICY "collaborators_select_involved" ON public.collaborators
  FOR SELECT USING (
    user_id = auth.uid()
    OR EXISTS (SELECT 1 FROM public.itineraries i WHERE i.id = itinerary_id AND i.user_id = auth.uid())
    OR public.is_admin()
  );

CREATE POLICY "collaborators_manage_owner" ON public.collaborators
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.itineraries i WHERE i.id = itinerary_id AND i.user_id = auth.uid())
    OR public.is_admin()
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.itineraries i WHERE i.id = itinerary_id AND i.user_id = auth.uid())
    OR public.is_admin()
  );

-- EXPENSES
CREATE POLICY "expenses_select_accessible" ON public.expenses
  FOR SELECT USING (public.has_itinerary_access(itinerary_id, FALSE) OR public.is_admin());

CREATE POLICY "expenses_write_editor" ON public.expenses
  FOR ALL USING (public.has_itinerary_access(itinerary_id, TRUE) OR public.is_admin())
  WITH CHECK (public.has_itinerary_access(itinerary_id, TRUE) OR public.is_admin());

-- REVIEWS (public read for approved, own read/write, admin full)
CREATE POLICY "reviews_select_approved_or_own" ON public.reviews
  FOR SELECT USING (is_approved = TRUE OR user_id = auth.uid() OR public.is_admin());

CREATE POLICY "reviews_insert_own" ON public.reviews
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "reviews_update_own_or_admin" ON public.reviews
  FOR UPDATE USING (user_id = auth.uid() OR public.is_admin())
  WITH CHECK (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "reviews_delete_own_or_admin" ON public.reviews
  FOR DELETE USING (user_id = auth.uid() OR public.is_admin());

-- AUDIT LOGS (admin read only; inserts performed by server service role)
CREATE POLICY "audit_logs_admin_select" ON public.audit_logs
  FOR SELECT USING (public.is_admin());

-- CONTACT INQUIRIES (anyone can insert via server or authenticated; admin reads)
CREATE POLICY "contact_inquiries_insert_all" ON public.contact_inquiries
  FOR INSERT WITH CHECK (TRUE);

CREATE POLICY "contact_inquiries_admin_select" ON public.contact_inquiries
  FOR SELECT USING (public.is_admin());
