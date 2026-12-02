import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRightLeft, Calendar, Plane, Users } from 'lucide-react';
import { flightSearchSchema, type FlightSearchInput } from '../../../shared/schemas';
import { AIRPORTS, FEATURED_AIRLINES, type AirportOption } from '../../../shared/travelCatalog';

interface FlightSearchFormProps {
  initialValues?: Partial<FlightSearchInput>;
  onSearch?: (validated: FlightSearchInput) => void;
  compact?: boolean;
}

const DEFAULT_DEPART = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
const DEFAULT_RETURN = new Date(Date.now() + 21 * 86400000).toISOString().slice(0, 10);

const AIRPORT_GROUPS: AirportOption['regionGroup'][] = [
  'Federal & Punjab',
  'Sindh & Balochistan',
  'KPK & Gilgit-Baltistan',
];

function AirportSelect({
  ariaLabel,
  value,
  onSelect,
}: {
  ariaLabel: string;
  value: string;
  onSelect: (code: string) => void;
}) {
  const matched = AIRPORTS.some((a) => a.code === value.toUpperCase());
  return (
    <select
      aria-label={ariaLabel}
      value={matched ? value.toUpperCase() : ''}
      onChange={(e) => {
        if (e.target.value) onSelect(e.target.value);
      }}
      className="mt-1.5 w-full rounded-lg border border-[#D6E2F5] bg-[#F5F8FD] px-2.5 py-1.5 text-xs text-[#1A1A1A] focus:border-[#006CE4] focus:outline-none"
    >
      <option value="">Choose airport...</option>
      {AIRPORT_GROUPS.map((group) => (
        <optgroup key={group} label={group}>
          {AIRPORTS.filter((a) => a.regionGroup === group).map((airport) => (
            <option key={airport.code} value={airport.code}>
              {airport.code} — {airport.city} ({airport.country})
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  );
}

export function FlightSearchForm({ initialValues, onSearch, compact = false }: FlightSearchFormProps) {
  const navigate = useNavigate();
  const [origin, setOrigin] = useState(initialValues?.origin || 'KHI');
  const [destination, setDestination] = useState(initialValues?.destination || 'ISB');
  const [tripType, setTripType] = useState<'round_trip' | 'one_way'>(
    initialValues?.tripType || 'round_trip',
  );
  const [departureDate, setDepartureDate] = useState(initialValues?.departureDate || DEFAULT_DEPART);
  const [returnDate, setReturnDate] = useState(initialValues?.returnDate || DEFAULT_RETURN);
  const [passengers, setPassengers] = useState(initialValues?.passengers || 1);
  const [cabinClass, setCabinClass] = useState<'economy' | 'premium_economy' | 'business' | 'first'>(
    initialValues?.cabinClass || 'economy',
  );
  const [preferredAirline, setPreferredAirline] = useState(initialValues?.preferredAirline || '');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!initialValues) return;
    if (initialValues.origin) setOrigin(initialValues.origin);
    if (initialValues.destination) setDestination(initialValues.destination);
    if (initialValues.tripType) setTripType(initialValues.tripType);
    if (initialValues.departureDate) setDepartureDate(initialValues.departureDate);
    if (initialValues.returnDate !== undefined) setReturnDate(initialValues.returnDate || DEFAULT_RETURN);
    if (initialValues.passengers) setPassengers(initialValues.passengers);
    if (initialValues.cabinClass) setCabinClass(initialValues.cabinClass);
    if (initialValues.preferredAirline !== undefined) {
      setPreferredAirline(initialValues.preferredAirline || '');
    }
  }, [
    initialValues?.origin,
    initialValues?.destination,
    initialValues?.tripType,
    initialValues?.departureDate,
    initialValues?.returnDate,
    initialValues?.passengers,
    initialValues?.cabinClass,
    initialValues?.preferredAirline,
  ]);

  const handleSwap = () => {
    setOrigin(destination);
    setDestination(origin);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsed = flightSearchSchema.safeParse({
      origin,
      destination,
      departureDate,
      returnDate: tripType === 'round_trip' ? returnDate : '',
      tripType,
      passengers,
      cabinClass,
      preferredAirline,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Please check your flight search details.');
      return;
    }

    if (onSearch) {
      onSearch(parsed.data);
      return;
    }

    const params = new URLSearchParams({
      origin: parsed.data.origin,
      destination: parsed.data.destination,
      departureDate: parsed.data.departureDate,
      tripType: parsed.data.tripType,
      passengers: String(parsed.data.passengers),
      cabinClass: parsed.data.cabinClass,
    });
    if (parsed.data.returnDate) {
      params.set('returnDate', parsed.data.returnDate);
    }
    if (parsed.data.preferredAirline) {
      params.set('airline', parsed.data.preferredAirline);
    }
    navigate(`/flights/results?${params.toString()}`);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(['round_trip', 'one_way'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setTripType(mode)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                tripType === mode
                  ? 'bg-[#006CE4] text-white'
                  : 'border border-[#D6E2F5] bg-[#F5F8FD] text-[#1A1A1A] hover:border-[#8DBCF5]'
              }`}
            >
              {mode === 'round_trip' ? 'Round-trip' : 'One-way'}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="preferred-airline-select"
            className="text-xs font-semibold uppercase tracking-wide text-[#1A1A1A]/75"
          >
            Airline
          </label>
          <select
            id="preferred-airline-select"
            aria-label="Preferred Airline"
            value={preferredAirline}
            onChange={(e) => setPreferredAirline(e.target.value)}
            className="rounded-full border border-[#D6E2F5] bg-[#F5F8FD] px-3.5 py-1.5 text-xs font-semibold text-[#1A1A1A] focus:border-[#006CE4] focus:outline-none"
          >
            <option value="">All Airlines</option>
            {FEATURED_AIRLINES.map((airline) => (
              <option key={airline.code} value={airline.code}>
                {airline.shortName} — {airline.country}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className={`grid gap-3 ${compact ? 'md:grid-cols-6' : 'sm:grid-cols-2 lg:grid-cols-6'}`}>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#1A1A1A]/75">
            From (IATA)
          </label>
          <input
            type="text"
            maxLength={3}
            value={origin}
            onChange={(e) => setOrigin(e.target.value.toUpperCase())}
            placeholder="KHI / LHE / ISB"
            required
            className="w-full rounded-xl border border-[#D6E2F5] bg-white px-3.5 py-2.5 text-sm font-semibold uppercase text-[#1A1A1A] focus:border-[#006CE4] focus:outline-none"
          />
          <AirportSelect
            ariaLabel="Select origin airport"
            value={origin}
            onSelect={setOrigin}
          />
        </div>

        <div className="relative">
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#1A1A1A]/75">
            To (IATA)
          </label>
          <div className="flex gap-1.5">
            <input
              type="text"
              maxLength={3}
              value={destination}
              onChange={(e) => setDestination(e.target.value.toUpperCase())}
              placeholder="ISB / KDU / GIL"
              required
              className="w-full rounded-xl border border-[#D6E2F5] bg-white px-3.5 py-2.5 text-sm font-semibold uppercase text-[#1A1A1A] focus:border-[#006CE4] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleSwap}
              title="Swap airports"
              aria-label="Swap origin and destination"
              className="shrink-0 rounded-xl border border-[#D6E2F5] bg-[#F5F8FD] px-2.5 text-[#006CE4] hover:bg-[#D6E6FC]/50"
            >
              <ArrowRightLeft className="h-4 w-4" />
            </button>
          </div>
          <AirportSelect
            ariaLabel="Select destination airport"
            value={destination}
            onSelect={setDestination}
          />
        </div>

        <div>
          <label className="mb-1 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-[#1A1A1A]/75">
            <Calendar className="h-3.5 w-3.5 text-[#006CE4]" aria-hidden="true" />
            Depart
          </label>
          <input
            type="date"
            value={departureDate}
            onChange={(e) => setDepartureDate(e.target.value)}
            required
            className="w-full rounded-xl border border-[#D6E2F5] bg-white px-3 py-2.5 text-sm text-[#1A1A1A] focus:border-[#006CE4] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-[#1A1A1A]/75">
            <Calendar className="h-3.5 w-3.5 text-[#006CE4]" aria-hidden="true" />
            Return
          </label>
          <input
            type="date"
            value={returnDate}
            disabled={tripType === 'one_way'}
            onChange={(e) => setReturnDate(e.target.value)}
            className="w-full rounded-xl border border-[#D6E2F5] bg-white px-3 py-2.5 text-sm text-[#1A1A1A] disabled:bg-slate-50 disabled:text-slate-400 focus:border-[#006CE4] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-[#1A1A1A]/75">
            <Users className="h-3.5 w-3.5 text-[#006CE4]" aria-hidden="true" />
            Travelers
          </label>
          <input
            type="number"
            min={1}
            max={9}
            value={passengers}
            onChange={(e) => setPassengers(Number(e.target.value))}
            className="w-full rounded-xl border border-[#D6E2F5] bg-white px-3 py-2.5 text-sm text-[#1A1A1A] focus:border-[#006CE4] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#1A1A1A]/75">
            Cabin
          </label>
          <select
            value={cabinClass}
            onChange={(e) => setCabinClass(e.target.value as typeof cabinClass)}
            className="w-full rounded-xl border border-[#D6E2F5] bg-white px-3 py-2.5 text-sm text-[#1A1A1A] focus:border-[#006CE4] focus:outline-none"
          >
            <option value="economy">Economy</option>
            <option value="premium_economy">Premium Economy</option>
            <option value="business">Business</option>
            <option value="first">First</option>
          </select>
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-800">
          {error}
        </p>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          className="roamora-btn-primary inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold"
        >
          <Plane className="h-4 w-4" aria-hidden="true" />
          Search Live Flights
        </button>
      </div>
    </form>
  );
}
