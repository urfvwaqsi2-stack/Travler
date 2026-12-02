-- Allow Pakistani bank transfers & online bank gateways alongside PayFast,
-- plus domestic bus/train/private_transport bookings in Supabase.

ALTER TABLE public.payments
  DROP CONSTRAINT IF EXISTS payments_gateway_check;

ALTER TABLE public.payments
  ADD CONSTRAINT payments_gateway_check
  CHECK (gateway IN ('payfast', 'bank_transfer', 'online_bank'));

ALTER TABLE public.bookings
  DROP CONSTRAINT IF EXISTS bookings_booking_type_check;

ALTER TABLE public.bookings
  ADD CONSTRAINT bookings_booking_type_check
  CHECK (booking_type IN ('flight', 'hotel', 'bus', 'train', 'private_transport'));
