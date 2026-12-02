import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Car, Clock, ShieldCheck } from 'lucide-react';
import type { StoredTicketRecord } from '../../shared/bankCatalog';
import { PAKISTAN_PRIVATE_TRANSPORT } from '../../shared/pakistanCatalog';
import {
  BankPaymentSelector,
  createInitialBankPaymentDraft,
  resolveSelectedBankDisplayName,
} from '../components/booking/BankPaymentSelector';
import { BookedTicketReceipt } from '../components/booking/BookedTicketReceipt';
import { useAuth } from '../contexts/AuthContext';
import { saveBookedTicket } from '../lib/localBookings';

const PAKISTAN_DESTINATION_OPTIONS = [
  'Islamabad',
  'Lahore',
  'Karachi',
  'Hunza',
  'Skardu',
  'Swat / Kalam',
  'Naran / Kaghan',
  'Peshawar',
  'Murree',
  'Multan',
  'Quetta',
  'Chitral',
];

export function PrivateTransportCheckoutPage() {
  const [searchParams] = useSearchParams();
  const vehicleId = searchParams.get('vehicleId') || '';
  const vehicle = PAKISTAN_PRIVATE_TRANSPORT.find((v) => v.id === vehicleId) || null;
  const { user, profile } = useAuth();

  const [pickupDate, setPickupDate] = useState(
    new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10),
  );
  const [pickupCity, setPickupCity] = useState(vehicle?.coverageCities[0] || 'Islamabad');
  const [destinationCity, setDestinationCity] = useState(
    vehicle?.coverageCities[1] || 'Hunza',
  );
  const [days, setDays] = useState(1);
  const [passengerName, setPassengerName] = useState(profile?.full_name || '');
  const [passengerEmail, setPassengerEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [pickupAddress, setPickupAddress] = useState('');
  const [bankPayment, setBankPayment] = useState(() =>
    createInitialBankPaymentDraft(profile?.full_name || ''),
  );
  const [bookedTicket, setBookedTicket] = useState<StoredTicketRecord | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!vehicle) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 text-center">
        <div className="roamora-card p-8">
          <h1 className="font-display text-3xl font-bold text-[#1A1A1A]">No Vehicle Selected</h1>
          <p className="mt-2 text-sm text-[#1A1A1A]/75">
            Choose a Pakistani sedan, 4x4 mountain SUV, family van, or tour coaster first.
          </p>
          <Link
            to="/private-transport"
            className="roamora-btn-3d mt-5 inline-block rounded-full px-6 py-2.5 text-sm font-semibold"
          >
            Browse Private Transport
          </Link>
        </div>
      </div>
    );
  }

  const totalRate = vehicle.sampleDailyRatePkr * days;
  const endDate = new Date(new Date(pickupDate).getTime() + Math.max(0, days - 1) * 86400000)
    .toISOString()
    .slice(0, 10);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (passengerName.trim().length < 2) {
      setError('Enter primary traveler full name.');
      return;
    }
    if (!passengerEmail.includes('@')) {
      setError('Enter traveler email address.');
      return;
    }
    if (phone.trim().length < 7) {
      setError('Enter a valid Pakistani mobile number.');
      return;
    }
    if (pickupAddress.trim().length < 5) {
      setError('Enter pickup landmark, hotel, or airport address in Pakistan.');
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

    const ref = `PVT-${vehicle.id.slice(-3).toUpperCase()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const record: StoredTicketRecord = {
      id: ref,
      bookingType: 'private_transport',
      status: 'confirmed_sample_bank_recorded',
      provider: 'TripWise Chauffeur Fleet Pakistan',
      providerReference: ref,
      title: `${vehicle.vehicleName}: ${pickupCity} → ${destinationCity}`,
      summary: `${vehicle.category} · ${days} day(s) · Chauffeur included`,
      originCity: pickupCity,
      originPoint: pickupAddress.trim(),
      destinationCity,
      destinationPoint: `${destinationCity} Drop-off / Tour Corridor`,
      travelStartDate: pickupDate,
      travelEndDate: endDate,
      departureTime: '08:00 AM Pickup',
      travelDuration: vehicle.typicalHours,
      serviceClassOrVehicle: `${vehicle.vehicleName} (${vehicle.category})`,
      operatorOrCarrier: 'TripWise Pakistan Private Fleet',
      earlyArrivalNote:
        'Please be ready at your pickup point 10–15 minutes earlier before scheduled departure.',
      totalAmount: totalRate,
      currency: 'PKR',
      passengers: [
        {
          fullName: passengerName.trim(),
          email: passengerEmail.trim(),
          phone: phone.trim(),
          seatOrUnits: `${days} day(s) (up to ${vehicle.capacityPassengers} pax)`,
          pickupOrNotes: pickupAddress.trim(),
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
    setBookedTicket(record);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-bold text-[#1A1A1A]">
        Pakistani Private Transport Booking
      </h1>
      <p className="mt-1 text-sm text-[#1A1A1A]/75">
        Verified traveler session active for <strong>{user?.email}</strong>.
      </p>

      {bookedTicket ? (
        <div className="mt-8 space-y-4">
          <BookedTicketReceipt
            ticket={bookedTicket}
            backLinkTo="/dashboard/bookings"
            backLinkLabel="Open My Booked Tickets"
          />
          <div className="text-center">
            <Link
              to="/private-transport"
              className="text-xs font-semibold text-[#006CE4] hover:underline"
            >
              ← Browse More Private Transport Vehicles
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid gap-8 lg:grid-cols-[2fr_1fr]">
          <form onSubmit={handleSubmit} className="roamora-card space-y-5 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#D6E2F5] bg-[#F5F8FD] px-4 py-3 text-xs">
              <span className="font-bold text-[#003580]">From: {pickupCity}</span>
              <ArrowRight className="h-4 w-4 text-[#006CE4]" aria-hidden="true" />
              <span className="font-bold text-[#003580]">To: {destinationCity}</span>
            </div>

            <h2 className="font-display text-2xl font-bold text-[#1A1A1A]">
              From / To Route, Dates & Traveler Details
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-[#1A1A1A]/75">
                  From (Pickup City)
                </label>
                <select
                  aria-label="Pickup city"
                  value={pickupCity}
                  onChange={(e) => setPickupCity(e.target.value)}
                  className="roamora-input-3d w-full rounded-xl px-3 py-2 text-sm"
                >
                  {vehicle.coverageCities.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-[#1A1A1A]/75">
                  To (Destination City)
                </label>
                <select
                  aria-label="Destination city"
                  value={destinationCity}
                  onChange={(e) => setDestinationCity(e.target.value)}
                  className="roamora-input-3d w-full rounded-xl px-3 py-2 text-sm"
                >
                  {PAKISTAN_DESTINATION_OPTIONS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-[#1A1A1A]/75">
                  Pickup Date
                </label>
                <input
                  type="date"
                  value={pickupDate}
                  min={new Date().toISOString().slice(0, 10)}
                  onChange={(e) => setPickupDate(e.target.value)}
                  className="roamora-input-3d w-full rounded-xl px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-[#1A1A1A]/75">
                  Charter Days
                </label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={days}
                  onChange={(e) => setDays(Math.max(1, Number(e.target.value)))}
                  className="roamora-input-3d w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <input
                value={passengerName}
                onChange={(e) => setPassengerName(e.target.value)}
                placeholder="Lead Traveler Full Name"
                className="roamora-input-3d rounded-xl px-3 py-2 text-sm"
                required
              />
              <input
                type="email"
                value={passengerEmail}
                onChange={(e) => setPassengerEmail(e.target.value)}
                placeholder="Traveler Email"
                className="roamora-input-3d rounded-xl px-3 py-2 text-sm"
                required
              />
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Pakistani Mobile (0321-9876543)"
                className="roamora-input-3d rounded-xl px-3 py-2 text-sm"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-[#1A1A1A]/75">
                Pickup Address / Airport Terminal
              </label>
              <input
                value={pickupAddress}
                onChange={(e) => setPickupAddress(e.target.value)}
                placeholder="Islamabad Airport Arrivals / Serena Hotel F-6"
                className="roamora-input-3d w-full rounded-xl px-3 py-2 text-sm"
                required
              />
            </div>

            <BankPaymentSelector
              value={bankPayment}
              onChange={setBankPayment}
              totalLabel={`PKR ${totalRate.toLocaleString()}`}
            />

            {error && <p role="alert" className="text-sm font-medium text-rose-700">{error}</p>}

            <button
              type="submit"
              className="roamora-btn-3d w-full rounded-full py-3 text-sm font-semibold"
            >
              Pay by Bank & Confirm Private Transport (PKR {totalRate.toLocaleString()})
            </button>
          </form>

          <aside className="roamora-card h-fit space-y-3 p-6">
            <div className="flex items-center gap-2 text-xs font-bold uppercase text-[#006CE4]">
              <Car className="h-4 w-4" aria-hidden="true" />
              {vehicle.category}
            </div>
            <h3 className="font-display text-2xl font-bold text-[#1A1A1A]">{vehicle.vehicleName}</h3>
            <p className="text-sm font-semibold text-[#003580]">
              {pickupCity} → {destinationCity}
            </p>
            <p className="text-xs text-[#1A1A1A]/80">
              Up to {vehicle.capacityPassengers} passengers · {vehicle.luggageCapacity}
            </p>
            <p className="text-xs text-[#1A1A1A]/75">
              <Clock className="mr-1 inline h-3.5 w-3.5 text-[#006CE4]" aria-hidden="true" />
              {vehicle.typicalHours}
            </p>
            <div className="border-t border-[#D6E2F5] pt-3">
              <p className="text-xs text-[#1A1A1A]/65">Total ({days} day)</p>
              <p className="font-display text-3xl font-bold text-[#006CE4]">
                PKR {totalRate.toLocaleString()}
              </p>
            </div>
            <p className="flex items-center gap-1 text-[11px] text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              OTP-verified national booking gate + Bank payment
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}
