import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Plane, ShieldCheck } from 'lucide-react';
import { SetupNotice } from '../components/common/SetupNotice';
import { useAuth } from '../contexts/AuthContext';
import { ApiError, apiRequest } from '../lib/api';
import { getSavedPreferredPilot } from '../lib/flightFormatting';
import type { FlightOfferView } from './FlightResultsPage';

interface PassengerFormState {
  title: 'mr' | 'mrs' | 'ms' | 'miss' | 'dr';
  givenName: string;
  familyName: string;
  bornOn: string;
  email: string;
  phoneNumber: string;
  gender: 'm' | 'f';
}

export function FlightCheckoutPage() {
  const [searchParams] = useSearchParams();
  const offerId = searchParams.get('offerId') || '';
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const selectedPilot = getSavedPreferredPilot();

  const [offer, setOffer] = useState<FlightOfferView | null>(() => {
    try {
      const raw = sessionStorage.getItem('roamora_selected_flight_offer');
      return raw ? (JSON.parse(raw) as FlightOfferView) : null;
    } catch {
      return null;
    }
  });
  const [revalidating, setRevalidating] = useState(false);
  const [setupInfo, setSetupInfo] = useState<{ message: string; requiredEnv?: string[] } | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [passengers, setPassengers] = useState<PassengerFormState[]>([
    {
      title: 'ms',
      givenName: profile?.full_name?.split(' ')[0] || '',
      familyName: profile?.full_name?.split(' ').slice(1).join(' ') || '',
      bornOn: '1995-05-15',
      email: user?.email || '',
      phoneNumber: '+12125550199',
      gender: 'f',
    },
  ]);

  useEffect(() => {
    if (!offerId) return;
    setRevalidating(true);
    apiRequest<{ offer: FlightOfferView }>(
      `/api/flights/offers/${encodeURIComponent(offerId)}/revalidate`,
    )
      .then((res) => {
        setOffer(res.offer);
        const count = Math.max(1, res.offer.passengerIds?.length || 1);
        setPassengers((prev) =>
          Array.from({ length: count }, (_, i) => prev[i] || {
            title: 'ms',
            givenName: '',
            familyName: '',
            bornOn: '1995-01-01',
            email: user?.email || '',
            phoneNumber: '+12125550199',
            gender: 'f',
          }),
        );
      })
      .catch((err) => {
        if (err instanceof ApiError && err.status === 503) {
          setSetupInfo({ message: err.message, requiredEnv: err.requiredEnv });
        } else {
          setError(err instanceof Error ? err.message : 'Unable to revalidate flight offer.');
        }
      })
      .finally(() => setRevalidating(false));
  }, [offerId, user?.email]);

  const updatePassenger = (idx: number, patch: Partial<PassengerFormState>) => {
    setPassengers((prev) => prev.map((p, i) => (i === idx ? { ...p, ...patch } : p)));
  };

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerId) return;
    setError(null);
    setSubmitting(true);
    try {
      const res = await apiRequest<{ booking: { id: string } }>('/api/flights/book', {
        method: 'POST',
        body: JSON.stringify({ offerId, passengers }),
      });
      navigate(`/dashboard/bookings/${res.booking.id}`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 503) {
        setSetupInfo({ message: err.message, requiredEnv: err.requiredEnv });
      } else {
        setError(err instanceof Error ? err.message : 'Failed to create flight reservation.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (!offerId) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 text-center">
        <div className="roamora-card p-8">
          <h1 className="font-display text-3xl font-bold">No Flight Offer Selected</h1>
          <p className="mt-2 text-sm text-[#24212A]/75">
            Search live flights and choose an airline offer to begin checkout.
          </p>
          <Link
            to="/flights"
            className="roamora-btn-primary mt-5 inline-block rounded-full px-6 py-2.5 text-sm font-semibold"
          >
            Search Flights
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-bold text-[#24212A]">Flight Booking Checkout</h1>
      <p className="mt-1 text-sm text-[#24212A]/75">
        Offer is revalidated directly with Duffel before creating your airline reservation.
      </p>

      {setupInfo && (
        <div className="mt-6">
          <SetupNotice
            title="Flight Booking Provider Not Configured"
            message={setupInfo.message}
            requiredEnv={setupInfo.requiredEnv}
            provider="duffel"
          />
        </div>
      )}

      <div className="mt-6 grid gap-8 lg:grid-cols-[2fr_1fr]">
        <form onSubmit={handleBook} className="roamora-card space-y-6 p-6">
          <h2 className="font-display text-2xl font-bold text-[#24212A]">Passenger Details</h2>
          {passengers.map((p, idx) => (
            <div key={idx} className="space-y-3 rounded-2xl border border-[#F2DCE6] bg-[#FFF8FB] p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#C13D79]">
                Passenger {idx + 1}
              </p>
              <div className="grid gap-3 sm:grid-cols-3">
                <select
                  value={p.title}
                  onChange={(e) =>
                    updatePassenger(idx, { title: e.target.value as PassengerFormState['title'] })
                  }
                  className="rounded-xl border border-[#F2DCE6] bg-white px-3 py-2 text-sm"
                >
                  <option value="ms">Ms</option>
                  <option value="mrs">Mrs</option>
                  <option value="mr">Mr</option>
                  <option value="miss">Miss</option>
                  <option value="dr">Dr</option>
                </select>
                <input
                  type="text"
                  required
                  placeholder="Given Name"
                  value={p.givenName}
                  onChange={(e) => updatePassenger(idx, { givenName: e.target.value })}
                  className="rounded-xl border border-[#F2DCE6] bg-white px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Family Name"
                  value={p.familyName}
                  onChange={(e) => updatePassenger(idx, { familyName: e.target.value })}
                  className="rounded-xl border border-[#F2DCE6] bg-white px-3 py-2 text-sm"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <input
                  type="date"
                  required
                  value={p.bornOn}
                  onChange={(e) => updatePassenger(idx, { bornOn: e.target.value })}
                  className="rounded-xl border border-[#F2DCE6] bg-white px-3 py-2 text-sm"
                />
                <select
                  value={p.gender}
                  onChange={(e) => updatePassenger(idx, { gender: e.target.value as 'm' | 'f' })}
                  className="rounded-xl border border-[#F2DCE6] bg-white px-3 py-2 text-sm"
                >
                  <option value="f">Female</option>
                  <option value="m">Male</option>
                </select>
                <input
                  type="tel"
                  required
                  placeholder="+12125550199"
                  value={p.phoneNumber}
                  onChange={(e) => updatePassenger(idx, { phoneNumber: e.target.value })}
                  className="rounded-xl border border-[#F2DCE6] bg-white px-3 py-2 text-sm"
                />
              </div>
              <input
                type="email"
                required
                placeholder="Passenger Email"
                value={p.email}
                onChange={(e) => updatePassenger(idx, { email: e.target.value })}
                className="w-full rounded-xl border border-[#F2DCE6] bg-white px-3 py-2 text-sm"
              />
            </div>
          ))}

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
            {submitting ? 'Creating Live Reservation...' : 'Confirm Reservation & Proceed to Payment'}
          </button>
        </form>

        <aside className="roamora-card h-fit space-y-4 p-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-[#C13D79]">
            <Plane className="h-4 w-4" aria-hidden="true" />
            Offer Summary
          </div>
          {revalidating ? (
            <p className="text-sm text-[#24212A]/70">Revalidating live fare...</p>
          ) : offer ? (
            <>
              <h2 className="font-display text-2xl font-bold text-[#24212A]">{offer.ownerName}</h2>
              <p className="text-xs text-[#24212A]/75">{offer.baggageSummary}</p>
              <p className="text-xs text-[#24212A]/75">{offer.cancellationSummary}</p>
              <div className="border-t border-[#F2DCE6] pt-3">
                <p className="text-xs uppercase text-[#24212A]/65">Revalidated Total</p>
                <p className="font-display text-3xl font-bold text-[#C13D79]">
                  {offer.currency} {offer.totalAmount.toFixed(2)}
                </p>
              </div>
            </>
          ) : (
            <p className="text-sm text-[#24212A]/70">Offer ID: {offerId}</p>
          )}
          <div className="flex items-start gap-2 rounded-xl bg-[#FFF8FB] p-3 text-xs text-[#24212A]/75">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#C13D79]" aria-hidden="true" />
            <span>
              Reservations are only confirmed after live provider creation and PayFast ITN payment
              verification.
            </span>
          </div>
          {selectedPilot && (
            <div className="rounded-xl border border-[#F2DCE6] bg-[#FFF8FB] p-3 text-xs">
              <p className="font-bold uppercase tracking-wider text-[#C13D79]">
                Preferred Pilot Note
              </p>
              <p className="mt-1 font-semibold text-[#24212A]">
                {selectedPilot.name} ({selectedPilot.pronouns})
              </p>
              <p className="text-[#24212A]/75">
                {selectedPilot.yearsExperience} yrs · {selectedPilot.flightHoursLogged} ·{' '}
                {selectedPilot.airlineName}
              </p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
