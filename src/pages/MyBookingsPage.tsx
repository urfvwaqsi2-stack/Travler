import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { SetupNotice } from '../components/common/SetupNotice';
import { StatusBadge } from '../components/common/StatusBadge';
import { ApiError, apiRequest } from '../lib/api';

interface BookingItem {
  id: string;
  booking_type: 'flight' | 'hotel';
  status: string;
  provider: string;
  provider_reference: string | null;
  title: string;
  summary: string;
  travel_start_date: string;
  travel_end_date: string;
  total_amount: number;
  currency: string;
  created_at: string;
  payments?: Array<{ status: string }>;
}

export function MyBookingsPage() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [setupRequired, setSetupRequired] = useState(false);

  useEffect(() => {
    apiRequest<{ bookings: BookingItem[] }>('/api/bookings')
      .then((res) => setBookings(res.bookings || []))
      .catch((err) => {
        if (err instanceof ApiError && err.status === 503) {
          setSetupRequired(true);
        } else {
          setError(err instanceof Error ? err.message : 'Unable to fetch bookings.');
        }
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout
      title="My Bookings"
      subtitle="View provider confirmation numbers, payment verification status, and cancellation actions."
    >
      {setupRequired && (
        <SetupNotice
          title="Database Configuration Needed"
          message="Configure SUPABASE_URL, SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY to store and query bookings."
          requiredEnv={['SUPABASE_URL', 'SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_ROLE_KEY']}
          provider="Supabase"
        />
      )}

      {error && (
        <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="roamora-card p-8 text-center text-sm text-[#C13D79]">
          Loading your reservations...
        </div>
      ) : bookings.length === 0 && !setupRequired ? (
        <div className="roamora-card p-10 text-center">
          <p className="text-sm text-[#24212A]/75">You do not have any bookings yet.</p>
          <div className="mt-4 flex justify-center gap-3">
            <Link
              to="/flights"
              className="roamora-btn-primary rounded-full px-5 py-2 text-xs font-semibold"
            >
              Search Flights
            </Link>
            <Link
              to="/hotels"
              className="rounded-full border border-[#E88AB4] px-5 py-2 text-xs font-semibold text-[#C13D79]"
            >
              Search Hotels
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => {
            const paymentStatus = b.payments?.[0]?.status || 'unpaid';
            return (
              <article
                key={b.id}
                className="roamora-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#F8C8DC]/60 px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#C13D79]">
                      {b.booking_type} · {b.provider}
                    </span>
                    <StatusBadge status={b.status} />
                    <span className="text-xs text-[#24212A]/65">
                      Payment: <strong>{paymentStatus}</strong>
                    </span>
                  </div>
                  <h2 className="font-display text-2xl font-bold text-[#24212A]">{b.title}</h2>
                  <p className="text-xs text-[#24212A]/75">{b.summary}</p>
                  <p className="text-xs text-[#24212A]/65">
                    Travel: {b.travel_start_date} → {b.travel_end_date} · Ref:{' '}
                    <strong>{b.provider_reference || 'Pending'}</strong>
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <p className="font-display text-2xl font-bold text-[#24212A]">
                    {b.currency} {Number(b.total_amount).toFixed(2)}
                  </p>
                  <Link
                    to={`/dashboard/bookings/${b.id}`}
                    className="inline-flex items-center gap-1 rounded-full bg-[#C13D79] px-4 py-2 text-xs font-semibold text-white hover:bg-[#A62F65]"
                  >
                    Manage Booking
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}
