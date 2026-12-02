import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Armchair, ArrowRight, CheckCircle2, Landmark, MapPin, Search, User } from 'lucide-react';
import type { StoredTicketRecord } from '../../shared/bankCatalog';
import { BookedTicketReceipt } from '../components/booking/BookedTicketReceipt';
import { SetupNotice } from '../components/common/SetupNotice';
import { StatusBadge } from '../components/common/StatusBadge';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { useAuth } from '../contexts/AuthContext';
import { ApiError, apiRequest } from '../lib/api';
import { getBookedTicketsForUser, markTicketUsed } from '../lib/localBookings';

interface BookingItem {
  id: string;
  booking_type: string;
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
  metadata?: {
    origin_iata?: string;
    destination_iata?: string;
    city_code?: string;
    passengers?: Array<{ fullName?: string; email?: string; phone?: string }>;
    guest?: { fullName?: string; email?: string; phone?: string };
    bankPayment?: { bankName?: string; transactionReference?: string };
    cancellation?: {
      deduction_percent?: number;
      refund_net_amount?: number;
    };
  };
  payments?: Array<{ status: string; gateway?: string; raw_payload?: { bankName?: string } }>;
}

export function MyBookingsPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [localTickets, setLocalTickets] = useState<StoredTicketRecord[]>([]);
  const [ticketRefQuery, setTicketRefQuery] = useState('');
  const [activeUsedTicket, setActiveUsedTicket] = useState<StoredTicketRecord | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [setupRequired, setSetupRequired] = useState(false);

  const reloadLocal = () => {
    setLocalTickets(getBookedTicketsForUser(user?.email));
  };

  useEffect(() => {
    reloadLocal();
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.email]);

  const handleUseTicketByRef = (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    const cleaned = ticketRefQuery.trim();
    if (!cleaned) {
      setLookupError('Enter your Ticket Reference (e.g. BUS-... or TRN-...).');
      return;
    }
    const updated = markTicketUsed(cleaned, user?.email);
    if (!updated) {
      setLookupError(`Ticket reference "${cleaned}" was not found under ${user?.email}.`);
      return;
    }
    setActiveUsedTicket(updated);
    reloadLocal();
  };

  const hasAny = bookings.length > 0 || localTickets.length > 0;

  return (
    <DashboardLayout
      title="My Bookings & Booked Tickets"
      subtitle="Use tickets at boarding, inspect full passenger & From → To details, or cancel with 10%–15% deduction & refund."
    >
      {/* Ticket Verification / Use Ticket Lookup */}
      <form
        onSubmit={handleUseTicketByRef}
        className="roamora-card mb-6 space-y-3 border-[#8DBCF5] bg-[#F5F8FD] p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-1.5 font-display text-xl font-bold text-[#1A1A1A]">
              <CheckCircle2 className="h-4 w-4 text-[#006CE4]" aria-hidden="true" />
              Use Booked Ticket & Show Full Detail
            </h2>
            <p className="text-xs text-[#1A1A1A]/75">
              Enter your Ticket Reference (or select any ticket below) to validate usage / boarding
              and view all traveler, seat, route, and bank details.
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={ticketRefQuery}
            onChange={(e) => setTicketRefQuery(e.target.value.toUpperCase())}
            placeholder="Enter Ticket Reference (e.g. BUS-FM-XXXXXX or TRN-1UP-XXXXXX)"
            aria-label="Ticket Reference Lookup"
            className="roamora-input-3d flex-1 rounded-xl bg-white px-4 py-2 text-sm"
          />
          <button
            type="submit"
            className="roamora-btn-3d inline-flex items-center justify-center gap-2 rounded-full px-5 py-2 text-xs font-semibold"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            Use Ticket & Show Full Detail
          </button>
        </div>
        {lookupError && <p className="text-xs font-medium text-rose-700">{lookupError}</p>}
      </form>

      {activeUsedTicket && (
        <div className="mb-6">
          <BookedTicketReceipt
            ticket={activeUsedTicket}
            onTicketUpdated={(next) => {
              setActiveUsedTicket(next);
              reloadLocal();
            }}
            backLinkTo="/dashboard/bookings"
            backLinkLabel="Refresh Bookings"
          />
        </div>
      )}

      {setupRequired && localTickets.length === 0 && (
        <SetupNotice
          title="Database Configuration Needed"
          message="Configure SUPABASE_URL, SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY to store live API bookings."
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
        <div className="roamora-card p-8 text-center text-sm text-[#006CE4]">
          Loading your reservations...
        </div>
      ) : !hasAny && !setupRequired ? (
        <div className="roamora-card p-10 text-center">
          <p className="text-sm text-[#1A1A1A]/75">You do not have any booked tickets yet.</p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <Link
              to="/flights"
              className="roamora-btn-primary rounded-full px-5 py-2 text-xs font-semibold"
            >
              Search Flights
            </Link>
            <Link
              to="/buses"
              className="rounded-full border border-[#8DBCF5] px-5 py-2 text-xs font-semibold text-[#006CE4]"
            >
              Pakistani Buses
            </Link>
            <Link
              to="/trains"
              className="rounded-full border border-[#8DBCF5] px-5 py-2 text-xs font-semibold text-[#006CE4]"
            >
              Pakistani Trains
            </Link>
            <Link
              to="/private-transport"
              className="rounded-full border border-[#8DBCF5] px-5 py-2 text-xs font-semibold text-[#006CE4]"
            >
              Private Transport
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {localTickets.map((t) => (
            <article
              key={t.id}
              className="roamora-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#D6E6FC]/60 px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#006CE4]">
                    {t.bookingType.replace('_', ' ')} · {t.provider}
                  </span>
                  <StatusBadge status={t.status} />
                  {t.selectedSeats && t.selectedSeats.length > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                      <Armchair className="h-3 w-3" aria-hidden="true" />
                      {t.selectedSeats.join(', ')}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#003580]">
                    <Landmark className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.payment.bankName} ({t.payment.transactionReference})
                  </span>
                </div>
                <h2 className="font-display text-2xl font-bold text-[#1A1A1A]">{t.title}</h2>
                <p className="flex items-center gap-1.5 text-xs font-semibold text-[#003580]">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  From: {t.originCity} → To: {t.destinationCity}
                </p>
                <p className="flex items-center gap-1.5 text-xs text-[#1A1A1A]/80">
                  <User className="h-3.5 w-3.5 text-[#006CE4]" aria-hidden="true" />
                  Traveler: <strong>{t.passengers[0]?.fullName}</strong> · {t.passengers[0]?.phone}
                </p>
                <p className="text-xs text-[#1A1A1A]/65">
                  Date: {t.travelStartDate} · {t.departureTime || 'Scheduled'} · Ref:{' '}
                  <strong>{t.providerReference}</strong>
                </p>
                {t.cancellation && (
                  <p className="text-xs font-semibold text-rose-700">
                    Cancelled: {t.cancellation.deductionPercent}% ({t.currency}{' '}
                    {t.cancellation.deductionAmount.toLocaleString()}) deducted ·{' '}
                    {t.currency} {t.cancellation.refundNetAmount.toLocaleString()} repaid to{' '}
                    {t.cancellation.refundDestination}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                <p className="font-display text-2xl font-bold text-[#006CE4]">
                  {t.currency} {Number(t.totalAmount).toLocaleString()}
                </p>
                <Link
                  to={`/dashboard/bookings/${encodeURIComponent(t.id)}`}
                  className="roamora-btn-3d inline-flex items-center gap-1 rounded-full px-4 py-2 text-xs font-semibold"
                >
                  View Full Ticket
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}

          {bookings.map((b) => {
            const paymentStatus = b.payments?.[0]?.status || 'unpaid';
            const bankLabel =
              b.metadata?.bankPayment?.bankName || b.payments?.[0]?.raw_payload?.bankName;
            const travelerName =
              b.metadata?.passengers?.[0]?.fullName || b.metadata?.guest?.fullName;
            const routeText =
              b.metadata?.origin_iata && b.metadata?.destination_iata
                ? `From ${b.metadata.origin_iata} → To ${b.metadata.destination_iata}`
                : b.metadata?.city_code
                  ? `Destination City: ${b.metadata.city_code}`
                  : null;

            return (
              <article
                key={b.id}
                className="roamora-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#D6E6FC]/60 px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#006CE4]">
                      {b.booking_type} · {b.provider}
                    </span>
                    <StatusBadge status={b.status} />
                    <span className="text-xs text-[#1A1A1A]/65">
                      Payment: <strong>{bankLabel ? `${bankLabel} (${paymentStatus})` : paymentStatus}</strong>
                    </span>
                  </div>
                  <h2 className="font-display text-2xl font-bold text-[#1A1A1A]">{b.title}</h2>
                  {routeText && (
                    <p className="text-xs font-semibold text-[#003580]">{routeText}</p>
                  )}
                  {travelerName && (
                    <p className="text-xs text-[#1A1A1A]/80">
                      Passenger / Guest: <strong>{travelerName}</strong>
                    </p>
                  )}
                  <p className="text-xs text-[#1A1A1A]/75">{b.summary}</p>
                  <p className="text-xs text-[#1A1A1A]/65">
                    Travel: {b.travel_start_date} → {b.travel_end_date} · Ref:{' '}
                    <strong>{b.provider_reference || 'Pending'}</strong>
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <p className="font-display text-2xl font-bold text-[#1A1A1A]">
                    {b.currency} {Number(b.total_amount).toFixed(2)}
                  </p>
                  <Link
                    to={`/dashboard/bookings/${b.id}`}
                    className="inline-flex items-center gap-1 rounded-full bg-[#006CE4] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0057B8]"
                  >
                    Manage & View Ticket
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
