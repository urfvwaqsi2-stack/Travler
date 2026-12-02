import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Clock, ShieldCheck, TrainFront } from 'lucide-react';
import type { StoredTicketRecord } from '../../shared/bankCatalog';
import { PAKISTAN_TRAINS } from '../../shared/pakistanCatalog';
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

export function TrainCheckoutPage() {
  const [searchParams] = useSearchParams();
  const trainId = searchParams.get('trainId') || '';
  const train = PAKISTAN_TRAINS.find((t) => t.id === trainId) || null;
  const { user, profile } = useAuth();

  const [travelDate, setTravelDate] = useState(
    new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10),
  );
  const [cabinClass, setCabinClass] = useState(train?.classes[0] || 'AC Business');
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

  const scopeKey = train ? `train:${train.id}:${travelDate}:${cabinClass}` : '';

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

  if (!train) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 text-center">
        <div className="roamora-card p-8">
          <h1 className="font-display text-3xl font-bold text-[#1A1A1A]">No Train Route Selected</h1>
          <p className="mt-2 text-sm text-[#1A1A1A]/75">
            Choose a Pakistan Railways train corridor to reserve seats or berths.
          </p>
          <Link
            to="/trains"
            className="roamora-btn-3d mt-5 inline-block rounded-full px-6 py-2.5 text-sm font-semibold"
          >
            Browse Pakistani Trains
          </Link>
        </div>
      </div>
    );
  }

  const effectiveCount = Math.max(1, selectedSeats.length);
  const totalFare = train.sampleFarePkr * effectiveCount;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (selectedSeats.length === 0) {
      setError('Select at least one open berth or seat from the coach map.');
      return;
    }
    const latestBooked = getLocalBookedSeats(scopeKey);
    const conflictSeats = selectedSeats.filter((s) => latestBooked.includes(s));
    if (conflictSeats.length > 0) {
      setBookedSeats(latestBooked);
      setError(
        `Berth/Seat(s) ${conflictSeats.join(', ')} already booked and cannot be used by another passenger.`,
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

    const ref = `TRN-${train.trainCode}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const record: StoredTicketRecord = {
      id: ref,
      bookingType: 'train',
      status: 'confirmed_seat_locked',
      provider: train.operatorName,
      providerReference: ref,
      title: `${train.trainName} (#${train.trainCode}): ${train.originCity} → ${train.destinationCity}`,
      summary: `${cabinClass} · Berth/Seat(s) ${selectedSeats.join(', ')} · Departs ${train.departureTime}`,
      originCity: train.originCity,
      originPoint: train.originStation,
      destinationCity: train.destinationCity,
      destinationPoint: train.destinationStation,
      travelStartDate: travelDate,
      travelEndDate: travelDate,
      departureTime: train.departureTime,
      travelDuration: train.travelHours,
      serviceClassOrVehicle: cabinClass,
      operatorOrCarrier: train.operatorName,
      selectedSeats,
      scheduleScopeKey: scopeKey,
      earlyArrivalNote:
        'Please arrive 10–15 minutes earlier at the railway station platform before departure.',
      totalAmount: totalFare,
      currency: 'PKR',
      passengers: [
        {
          fullName: passengerName.trim(),
          email: passengerEmail.trim(),
          phone: phone.trim(),
          cnicLast4: cnicLast4.trim() || undefined,
          seatOrUnits: `Berth/Seat(s): ${selectedSeats.join(', ')} (${cabinClass})`,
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
        Pakistani Rail E-Ticket Checkout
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
            <Link to="/trains" className="text-xs font-semibold text-[#006CE4] hover:underline">
              ← Browse More Pakistani Trains
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid gap-8 lg:grid-cols-[2fr_1fr]">
          <form onSubmit={handleSubmit} className="roamora-card space-y-5 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#D6E2F5] bg-[#F5F8FD] px-4 py-3 text-xs">
              <span className="font-bold text-[#003580]">From: {train.originCity}</span>
              <ArrowRight className="h-4 w-4 text-[#006CE4]" aria-hidden="true" />
              <span className="font-bold text-[#003580]">To: {train.destinationCity}</span>
            </div>

            <h2 className="font-display text-2xl font-bold text-[#1A1A1A]">
              Cabin, Berth Selection & Passenger Details
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-[#1A1A1A]/75">
                  Travel Date
                </label>
                <input
                  type="date"
                  value={travelDate}
                  min={new Date().toISOString().slice(0, 10)}
                  onChange={(e) => setTravelDate(e.target.value)}
                  className="roamora-input-3d w-full rounded-xl px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-[#1A1A1A]/75">
                  Cabin Class
                </label>
                <select
                  value={cabinClass}
                  onChange={(e) => setCabinClass(e.target.value)}
                  className="roamora-input-3d w-full rounded-xl px-3 py-2 text-sm"
                >
                  {train.classes.map((cls) => (
                    <option key={cls} value={cls}>
                      {cls}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <SeatMapPicker
              mode="train"
              bookedSeats={bookedSeats}
              selectedSeats={selectedSeats}
              onChange={setSelectedSeats}
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <input
                value={passengerName}
                onChange={(e) => setPassengerName(e.target.value)}
                placeholder="Passenger Full Name"
                className="roamora-input-3d rounded-xl px-3 py-2 text-sm"
                required
              />
              <input
                type="email"
                value={passengerEmail}
                onChange={(e) => setPassengerEmail(e.target.value)}
                placeholder="Passenger Email"
                className="roamora-input-3d rounded-xl px-3 py-2 text-sm"
                required
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Pakistani Mobile (0300-1234567)"
                className="roamora-input-3d rounded-xl px-3 py-2 text-sm"
                required
              />
              <input
                maxLength={4}
                value={cnicLast4}
                onChange={(e) => setCnicLast4(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="CNIC Last 4 Digits"
                className="roamora-input-3d rounded-xl px-3 py-2 text-sm"
              />
            </div>

            <BankPaymentSelector
              value={bankPayment}
              onChange={setBankPayment}
              totalLabel={`PKR ${totalFare.toLocaleString()}`}
            />

            {error && <p role="alert" className="text-sm font-medium text-rose-700">{error}</p>}

            <button
              type="submit"
              className="roamora-btn-3d w-full rounded-full py-3 text-sm font-semibold"
            >
              Pay by Bank & Book Train Ticket (PKR {totalFare.toLocaleString()})
            </button>
          </form>

          <aside className="roamora-card h-fit space-y-3 p-6">
            <div className="flex items-center gap-2 text-xs font-bold uppercase text-[#006CE4]">
              <TrainFront className="h-4 w-4" aria-hidden="true" />
              {train.operatorName}
            </div>
            <h3 className="font-display text-2xl font-bold text-[#1A1A1A]">
              {train.trainName} (#{train.trainCode})
            </h3>
            <p className="text-sm font-semibold text-[#1A1A1A]/85">
              {train.originCity} → {train.destinationCity}
            </p>
            <p className="text-xs text-[#1A1A1A]/75">
              <Clock className="mr-1 inline h-3.5 w-3.5 text-[#006CE4]" aria-hidden="true" />
              {train.travelHours} · Departs {train.departureTime}
            </p>
            <p className="text-xs text-[#1A1A1A]/70">
              {train.originStation} → {train.destinationStation}
            </p>
            <div className="border-t border-[#D6E2F5] pt-3">
              <p className="text-xs text-[#1A1A1A]/65">
                Total ({selectedSeats.length > 0 ? selectedSeats.join(', ') : '1 berth base'})
              </p>
              <p className="font-display text-3xl font-bold text-[#006CE4]">
                PKR {totalFare.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
              Arrive <strong>10–15 minutes earlier</strong> at the station. Cancellation deducts{' '}
              <strong>10%–15%</strong> and repays <strong>85%–90%</strong>.
            </div>
            <p className="flex items-center gap-1 text-[11px] text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Booked seats are locked against reuse by other travelers.
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}
