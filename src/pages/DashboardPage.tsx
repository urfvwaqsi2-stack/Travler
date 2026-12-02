import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, CheckCircle2, Map, Plane, Ticket, XCircle } from 'lucide-react';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { StatusBadge } from '../components/common/StatusBadge';
import { apiRequest } from '../lib/api';

interface HealthStatus {
  providers: {
    supabaseConfigured: boolean;
    duffelConfigured: boolean;
    amadeusConfigured: boolean;
    payfastConfigured: boolean;
    routingConfigured: boolean;
  };
}

interface BookingSummary {
  id: string;
  title: string;
  booking_type: string;
  status: string;
  travel_start_date: string;
  total_amount: number;
  currency: string;
}

export function DashboardPage() {
  const [health, setHealth] = useState<HealthStatus['providers'] | null>(null);
  const [bookings, setBookings] = useState<BookingSummary[]>([]);
  const [itinerariesCount, setItinerariesCount] = useState(0);

  useEffect(() => {
    apiRequest<HealthStatus>('/api/health')
      .then((res) => setHealth(res.providers))
      .catch(() => {});

    apiRequest<{ bookings: BookingSummary[] }>('/api/bookings')
      .then((res) => setBookings(res.bookings || []))
      .catch(() => {});

    apiRequest<{ itineraries: unknown[] }>('/api/itineraries')
      .then((res) => setItinerariesCount(res.itineraries?.length || 0))
      .catch(() => {});
  }, []);

  const confirmedCount = bookings.filter((b) => b.status === 'confirmed').length;

  return (
    <DashboardLayout
      title="Traveler Dashboard"
      subtitle="Manage live reservations, multi-city itineraries, and account security."
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="roamora-card p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[#006CE4]">Total Bookings</p>
          <p className="mt-2 font-display text-4xl font-bold text-[#1A1A1A]">{bookings.length}</p>
          <p className="mt-1 text-xs text-[#1A1A1A]/70">{confirmedCount} confirmed</p>
        </div>
        <div className="roamora-card p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[#006CE4]">Saved Trips</p>
          <p className="mt-2 font-display text-4xl font-bold text-[#1A1A1A]">{itinerariesCount}</p>
          <p className="mt-1 text-xs text-[#1A1A1A]/70">Multi-city itineraries</p>
        </div>
        <div className="roamora-card flex flex-col justify-between p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[#006CE4]">Quick Actions</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              to="/flights"
              className="inline-flex items-center gap-1 rounded-full bg-[#006CE4] px-3 py-1.5 text-xs font-semibold text-white"
            >
              <Plane className="h-3.5 w-3.5" aria-hidden="true" />
              Flights
            </Link>
            <Link
              to="/hotels"
              className="inline-flex items-center gap-1 rounded-full bg-[#D6E6FC]/70 px-3 py-1.5 text-xs font-semibold text-[#1A1A1A]"
            >
              <Building2 className="h-3.5 w-3.5 text-[#006CE4]" aria-hidden="true" />
              Hotels
            </Link>
            <Link
              to="/dashboard/trips"
              className="inline-flex items-center gap-1 rounded-full border border-[#8DBCF5] px-3 py-1.5 text-xs font-semibold text-[#006CE4]"
            >
              <Map className="h-3.5 w-3.5" aria-hidden="true" />
              Planner
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="roamora-card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-[#1A1A1A]">Recent Bookings</h2>
            <Link to="/dashboard/bookings" className="text-xs font-semibold text-[#006CE4] hover:underline">
              View All
            </Link>
          </div>
          {bookings.length === 0 ? (
            <div className="mt-4 rounded-xl bg-[#F5F8FD] p-5 text-sm text-[#1A1A1A]/75">
              No reservations recorded yet. Search live flights or hotels to create your first
              booking.
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {bookings.slice(0, 4).map((b) => (
                <li
                  key={b.id}
                  className="flex items-center justify-between rounded-xl border border-[#D6E2F5] bg-[#F5F8FD] p-3.5"
                >
                  <div className="min-w-0">
                    <Link
                      to={`/dashboard/bookings/${b.id}`}
                      className="flex items-center gap-1.5 truncate text-sm font-semibold text-[#1A1A1A] hover:text-[#006CE4]"
                    >
                      <Ticket className="h-4 w-4 shrink-0 text-[#006CE4]" aria-hidden="true" />
                      {b.title}
                    </Link>
                    <p className="text-xs text-[#1A1A1A]/65">
                      {b.travel_start_date} · {b.currency} {Number(b.total_amount).toFixed(2)}
                    </p>
                  </div>
                  <StatusBadge status={b.status} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="roamora-card p-6">
          <h2 className="font-display text-2xl font-bold text-[#1A1A1A]">
            Live API Integration Status
          </h2>
          <p className="mt-1 text-xs text-[#1A1A1A]/70">
            Reported directly by the TripWise backend server (secrets remain hidden).
          </p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {[
              { label: 'Supabase Database & Auth', ok: health?.supabaseConfigured },
              { label: 'Duffel Air Flights API', ok: health?.duffelConfigured },
              { label: 'Amadeus Self-Service Hotels', ok: health?.amadeusConfigured },
              { label: 'PayFast Payment Gateway', ok: health?.payfastConfigured },
              { label: 'OpenRouteService Distances', ok: health?.routingConfigured },
            ].map((item) => (
              <li
                key={item.label}
                className="flex items-center justify-between rounded-xl border border-[#D6E2F5] bg-[#F5F8FD] px-3.5 py-2.5"
              >
                <span>{item.label}</span>
                {item.ok ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Configured
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#006CE4]">
                    <XCircle className="h-4 w-4" aria-hidden="true" />
                    Needs Env Setup
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </DashboardLayout>
  );
}
