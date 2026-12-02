import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Building2, ShieldCheck } from 'lucide-react';
import { SetupNotice } from '../components/common/SetupNotice';
import { useAuth } from '../contexts/AuthContext';
import { ApiError, apiRequest } from '../lib/api';
import type { LiveHotelOffer } from './HotelsSearchPage';

export function HotelCheckoutPage() {
  const [searchParams] = useSearchParams();
  const offerId = searchParams.get('offerId') || '';
  const { user, profile } = useAuth();
  const navigate = useNavigate();

  const [offer, setOffer] = useState<LiveHotelOffer | null>(() => {
    try {
      const raw = sessionStorage.getItem('roamora_selected_hotel_offer');
      return raw ? (JSON.parse(raw) as LiveHotelOffer) : null;
    } catch {
      return null;
    }
  });
  const [title, setTitle] = useState<'MR' | 'MRS' | 'MS' | 'DR'>('MS');
  const [firstName, setFirstName] = useState(profile?.full_name?.split(' ')[0] || '');
  const [lastName, setLastName] = useState(profile?.full_name?.split(' ').slice(1).join(' ') || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('+923001234567');
  const [revalidating, setRevalidating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [setupInfo, setSetupInfo] = useState<{ message: string; requiredEnv?: string[] } | null>(
    null,
  );

  useEffect(() => {
    if (!offerId) return;
    setRevalidating(true);
    apiRequest<{ offer: LiveHotelOffer }>(
      `/api/hotels/offers/${encodeURIComponent(offerId)}/revalidate`,
    )
      .then((res) => setOffer(res.offer))
      .catch((err) => {
        if (err instanceof ApiError && err.status === 503) {
          setSetupInfo({ message: err.message, requiredEnv: err.requiredEnv });
        } else {
          setError(err instanceof Error ? err.message : 'Unable to revalidate hotel rate.');
        }
      })
      .finally(() => setRevalidating(false));
  }, [offerId]);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await apiRequest<{ booking: { id: string } }>('/api/hotels/book', {
        method: 'POST',
        body: JSON.stringify({
          offerId,
          guest: { title, firstName, lastName, email, phone },
        }),
      });
      navigate(`/dashboard/bookings/${res.booking.id}`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 503) {
        setSetupInfo({ message: err.message, requiredEnv: err.requiredEnv });
      } else {
        setError(err instanceof Error ? err.message : 'Unable to reserve hotel.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (!offerId) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 text-center">
        <div className="roamora-card p-8">
          <h1 className="font-display text-3xl font-bold">No Hotel Offer Selected</h1>
          <Link
            to="/hotels"
            className="roamora-btn-primary mt-5 inline-block rounded-full px-6 py-2.5 text-sm font-semibold"
          >
            Search Live Hotels
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-bold text-[#1A1A1A]">Hotel Booking Checkout</h1>
      <p className="mt-1 text-sm text-[#1A1A1A]/75">
        Room availability and total rate are revalidated live with Amadeus prior to reservation.
      </p>

      {setupInfo && (
        <div className="mt-6">
          <SetupNotice
            title="Hotel Booking Provider Not Configured"
            message={setupInfo.message}
            requiredEnv={setupInfo.requiredEnv}
            provider="amadeus"
          />
        </div>
      )}

      <div className="mt-6 grid gap-8 lg:grid-cols-[2fr_1fr]">
        <form onSubmit={handleBook} className="roamora-card space-y-4 p-6">
          <h2 className="font-display text-2xl font-bold text-[#1A1A1A]">Primary Guest Details</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <select
              value={title}
              onChange={(e) => setTitle(e.target.value as typeof title)}
              className="rounded-xl border border-[#D6E2F5] px-3 py-2 text-sm"
            >
              <option value="MS">Ms</option>
              <option value="MRS">Mrs</option>
              <option value="MR">Mr</option>
              <option value="DR">Dr</option>
            </select>
            <input
              type="text"
              required
              placeholder="First Name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="rounded-xl border border-[#D6E2F5] px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Last Name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="rounded-xl border border-[#D6E2F5] px-3 py-2 text-sm"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="email"
              required
              placeholder="Guest Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-xl border border-[#D6E2F5] px-3 py-2 text-sm"
            />
            <input
              type="tel"
              required
              placeholder="+92 300 1234567"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="rounded-xl border border-[#D6E2F5] px-3 py-2 text-sm"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-800">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || revalidating || Boolean(setupInfo)}
            className="roamora-btn-primary w-full rounded-full py-3 text-sm font-semibold"
          >
            {submitting ? 'Reserving Room...' : 'Confirm Hotel Reservation'}
          </button>
        </form>

        <aside className="roamora-card h-fit space-y-3 p-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-[#006CE4]">
            <Building2 className="h-4 w-4" aria-hidden="true" />
            Stay Summary
          </div>
          {revalidating ? (
            <p className="text-sm text-[#1A1A1A]/70">Revalidating room availability...</p>
          ) : offer ? (
            <>
              <h2 className="font-display text-2xl font-bold text-[#1A1A1A]">{offer.hotelName}</h2>
              <p className="text-xs font-semibold text-[#006CE4]">{offer.roomType}</p>
              <p className="text-xs text-[#1A1A1A]/75">
                {offer.checkInDate} → {offer.checkOutDate}
              </p>
              <p className="text-xs text-[#1A1A1A]/75">{offer.cancellationPolicy}</p>
              <div className="border-t border-[#D6E2F5] pt-3">
                <p className="text-xs uppercase text-[#1A1A1A]/65">Revalidated Total</p>
                <p className="font-display text-3xl font-bold text-[#006CE4]">
                  {offer.currency} {offer.totalAmount.toFixed(2)}
                </p>
              </div>
            </>
          ) : (
            <p className="text-sm text-[#1A1A1A]/70">Offer ID: {offerId}</p>
          )}
          <div className="flex items-start gap-2 rounded-xl bg-[#F5F8FD] p-3 text-xs text-[#1A1A1A]/75">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#006CE4]" aria-hidden="true" />
            <span>Payment settlement is verified server-side via PayFast ITN webhook.</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
