import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Bus, Clock, ShieldCheck } from 'lucide-react';
import type { StoredTicketRecord } from '../../shared/bankCatalog';
import { PAKISTAN_BUS_ROUTES } from '../../shared/pakistanCatalog';
import {
  BankPaymentSelector,
  createInitialBankPaymentDraft,
  resolveSelectedBankDisplayName,
} from '../components/booking/BankPaymentSelector';
import { BookedTicketReceipt } from '../components/booking/BookedTicketReceipt';
import { SeatMapPicker } from '../components/booking/SeatMapPicker';
import { useAuth } from '../contexts/AuthContext';
import {
  fetchBookedSeats,
  getLocalBookedSeats,
  saveBookedTicket,
} from '../lib/localBookings';

export function BusCheckoutPage() {
  const [searchParams] = useSearchParams();
  const routeId = searchParams.get('routeId') || '';
  const route = PAKISTAN_BUS_ROUTES.find((r) => r.id === routeId) || null;
  const { user, profile } = useAuth();

  const [travelDate, setTravelDate] = useState(
    new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10),
  );
  const [departureTime, setDepartureTime] = useState(route?.departureTimes[0] || '09:00 AM');
  const [bookedSeats, setBookedSeats] = useState<string[]>([]);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [passengerName, setPassengerName] = useState(profile?.full_name || '');
  const [passengerEmail, setPassengerEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [cnicLast4, setCnicLast4] = useState('');
  const [bankPayment, setBankPayment] = useState(() =>
    createInitialBankPaymentDraft(profile?.full_name || ''),
  );
  const [bookedTicket, setBookedTicket] = useState<StoredTicketRecord | null>(null);
  const [error, setError] = useState<string | null>(null);

  const scopeKey = route ? `bus:${route.id}:${travelDate}:${departureTime}` : '';

  useEffect(() => {
    if (!scopeKey) return;
    const localBooked = getLocalBookedSeats(scopeKey);
    setBookedSeats(localBooked);
    setSelectedSeats((prev) => prev.filter((s) => !localBooked.includes(s)));
    fetchBookedSeats(scopeKey).then((merged) => {
      setBookedSeats(merged);
      setSelectedSeats((prev) => prev.filter((s) => !merged.includes(s)));
    });
  }, [scopeKey]);

  if (!route) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 text-center">
        <div className="roamora-card p-8">
          <h1 className="font-display text-3xl font-bold text-[#1A1A1A]">No Bus Route Selected</h1>
          <p className="mt-2 text-sm text-[#1A1A1A]/75">
            Choose a Faisal Movers, Daewoo Express, or Yutong route to reserve seats.
          </p>
          <Link
            to="/buses"
            className="roamora-btn-3d mt-5 inline-block rounded-full px-6 py-2.5 text-sm font-semibold"
          >
            Browse Pakistani Buses
          </Link>
        </div>
      </div>
    );
  }

  const effectiveSeatCount = Math.max(1, selectedSeats.length);
  const totalFare = route.sampleFarePkr * effectiveSeatCount;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (selectedSeats.length === 0) {
      setError('Select at least one open seat from the coach seat map.');
      return;
    }
    const latestBooked = getLocalBookedSeats(scopeKey);
    const conflictSeats = selectedSeats.filter((s) => latestBooked.includes(s));
    if (conflictSeats.length > 0) {
      setBookedSeats(latestBooked);
      setError(
        `Seat(s) ${conflictSeats.join(', ')} already booked and cannot be used by another passenger.`,
      );
      return;
    }
    if (passengerName.trim().length < 2) {
      setError('Enter passenger full name.');
      return;
    }
    if (!passengerEmail.includes('@')) {
      setError('Enter passenger email address.');
      return;
    }
    if (phone.trim().length < 7) {
      setError('Enter a valid Pakistani mobile number.');
      return;
    }
    if (bankPayment.accountHolderName.trim().length < 2) {
      setError('Enter the sender bank account title.');
      return;
    }
    if (bankPayment.transactionReference.trim().length < 3) {
      setError('Enter your Bank / Online Bank transaction reference (TID).');
      return;
    }
    if (bankPayment.bankCode === 'OTHER_BANK' && bankPayment.customBankName.trim().length < 2) {
      setError('Specify your Pakistani bank or online bank name.');
      return;
    }

    const ref = `BUS-${route.operatorCode}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const record: StoredTicketRecord = {
      id: ref,
      bookingType: 'bus',
      status: 'confirmed_seat_locked',
      provider: route.operatorName,
      providerReference: ref,
      title: `${route.operatorName}: ${route.originCity} → ${route.destinationCity}`,
      summary: `${route.coachType} · Seat(s) ${selectedSeats.join(', ')} · ${departureTime}`,
      originCity: route.originCity,
      originPoint: route.originTerminal,
      destinationCity: route.destinationCity,
      destinationPoint: route.destinationTerminal,
      travelStartDate: travelDate,
      travelEndDate: travelDate,
      departureTime,
      travelDuration: route.travelHours,
      serviceClassOrVehicle: route.coachType,
      operatorOrCarrier: route.operatorName,
      selectedSeats,
      scheduleScopeKey: scopeKey,
      earlyArrivalNote:
        'Please arrive 10–15 minutes earlier at the bus stop / terminal before departure.',
      totalAmount: totalFare,
      currency: 'PKR',
      passengers: [
        {
          fullName: passengerName.trim(),
          email: passengerEmail.trim(),
          phone: phone.trim(),
          cnicLast4: cnicLast4.trim() || undefined,
          seatOrUnits: `Seat(s): ${selectedSeats.join(', ')}`,
        },
      ],
      payment: {
        method: 'online_bank',
        bankCode: bankPayment.bankCode,
        bankName: resolveSelectedBankDisplayName(bankPayment),
        channel: bankPayment.channel,
        accountHolderName: bankPayment.accountHolderName.trim(),
        accountLast4: bankPayment.accountLast4.trim() || undefined,
        transactionReference: bankPayment.transactionReference.trim(),
        status: 'paid_recorded',
        paidAt: new Date().toISOString(),
      },
      userEmail: user?.email || passengerEmail.trim(),
      userId: user?.id,
      createdAt: new Date().toISOString(),
    };

    saveBookedTicket(record);
    setBookedSeats(getLocalBookedSeats(scopeKey));
    setBookedTicket(record);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-bold text-[#1A1A1A]">
        Pakistani Bus E-Ticket Checkout
      </h1>
      <p className="mt-1 text-sm text-[#1A1A1A]/75">
        Verified traveler session active for <strong>{user?.email}</strong>.
      </p>

      {bookedTicket ? (
        <div className="mt-8 space-y-4">
          <BookedTicketReceipt
            ticket={bookedTicket}
            onTicketUpdated={(next) => {
              setBookedTicket(next);
              setBookedSeats(getLocalBookedSeats(scopeKey));
            }}
            backLinkTo="/dashboard/bookings"
            backLinkLabel="Open My Booked Tickets"
          />
          <div className="text-center">
            <button
              type="button"
              onClick={() => {
                setBookedTicket(null);
                setSelectedSeats([]);
                setBookedSeats(getLocalBookedSeats(scopeKey));
              }}
              className="mr-4 text-xs font-semibold text-[#006CE4] hover:underline"
            >
              Book Another Seat on This Bus
            </button>
            <Link to="/buses" className="text-xs font-semibold text-[#006CE4] hover:underline">
              ← Browse More Pakistani Buses
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid gap-8 lg:grid-cols-[2fr_1fr]">
          <form onSubmit={handleSubmit} className="roamora-card space-y-5 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#D6E2F5] bg-[#F5F8FD] px-4 py-3 text-xs">
              <span className="font-bold text-[#003580]">From: {route.originCity}</span>
              <ArrowRight className="h-4 w-4 text-[#006CE4]" aria-hidden="true" />
              <span className="font-bold text-[#003580]">To: {route.destinationCity}</span>
            </div>

            <h2 className="font-display text-2xl font-bold text-[#1A1A1A]">
              Schedule, Seat Selection & Passenger Details
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-[#1A1A1A]/75">
                  Travel Date
                </label>
                <input
                  type="date"
                  required
                  value={travelDate}
                  min={new Date().toISOString().slice(0, 10)}
                  onChange={(e) => setTravelDate(e.target.value)}
                  className="roamora-input-3d w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-[#1A1A1A]/75">
                  Departure Time
                </label>
                <select
                  value={departureTime}
                  onChange={(e) => setDepartureTime(e.target.value)}
                  className="roamora-input-3d w-full rounded-xl px-3 py-2 text-sm"
                >
                  {route.departureTimes.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <SeatMapPicker
              mode="bus"
              bookedSeats={bookedSeats}
              selectedSeats={selectedSeats}
              onChange={setSelectedSeats}
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                placeholder="Passenger Full Name"
                value={passengerName}
                onChange={(e) => setPassengerName(e.target.value)}
                className="roamora-input-3d rounded-xl px-3 py-2 text-sm"
              />
              <input
                type="email"
                required
                placeholder="Passenger Email"
                value={passengerEmail}
                onChange={(e) => setPassengerEmail(e.target.value)}
                className="roamora-input-3d rounded-xl px-3 py-2 text-sm"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="tel"
                required
                placeholder="+92 300 1234567"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="roamora-input-3d rounded-xl px-3 py-2 text-sm"
              />
              <input
                type="text"
                maxLength={4}
                placeholder="CNIC Last 4 Digits (Optional)"
                value={cnicLast4}
                onChange={(e) => setCnicLast4(e.target.value.replace(/\D/g, '').slice(0, 4))}
                className="roamora-input-3d rounded-xl px-3 py-2 text-sm"
              />
            </div>

            <BankPaymentSelector
              value={bankPayment}
              onChange={setBankPayment}
              totalLabel={`PKR ${totalFare.toLocaleString()}`}
            />

            {error && (
              <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs text-rose-800">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="roamora-btn-3d w-full rounded-full py-3 text-sm font-bold"
            >
              Pay by Bank & Book Bus Ticket (PKR {totalFare.toLocaleString()})
            </button>
          </form>

          <aside className="roamora-card h-fit space-y-3 p-6">
            <div className="flex items-center gap-2 text-xs font-bold uppercase text-[#006CE4]">
              <Bus className="h-4 w-4" aria-hidden="true" />
              {route.operatorName}
            </div>
            <h2 className="font-display text-2xl font-bold text-[#1A1A1A]">
              {route.originCity} → {route.destinationCity}
            </h2>
            <p className="text-xs text-[#1A1A1A]/75">
              {route.originTerminal} → {route.destinationTerminal}
            </p>
            <p className="text-xs font-semibold text-[#006CE4]">{route.coachType}</p>
            <p className="flex items-center gap-1.5 text-xs text-[#1A1A1A]/80">
              <Clock className="h-3.5 w-3.5 text-[#006CE4]" aria-hidden="true" />
              {route.travelHours} · {route.highway}
            </p>
            <div className="border-t border-[#D6E2F5] pt-3">
              <p className="text-xs uppercase text-[#1A1A1A]/65">
                Total ({selectedSeats.length > 0 ? selectedSeats.join(', ') : '1 seat base'})
              </p>
              <p className="font-display text-3xl font-bold text-[#006CE4]">
                PKR {totalFare.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
              Arrive <strong>10–15 minutes earlier</strong> at the bus stop. Cancellation deducts{' '}
              <strong>10%–15%</strong> and repays <strong>85%–90%</strong>.
            </div>
            <div className="flex items-start gap-2 rounded-xl bg-[#F5F8FD] p-3 text-xs text-[#1A1A1A]/75">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#006CE4]" aria-hidden="true" />
              <span>Booked seats are locked against reuse by other travelers.</span>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
