import React, { useEffect, useState } from 'react';
import { Building2, Calendar, Users } from 'lucide-react';
import { hotelSearchSchema, type HotelSearchInput } from '../../../shared/schemas';
import { HOTEL_CITY_CODES } from '../../../shared/travelCatalog';

interface HotelSearchFormProps {
  initialValues?: Partial<HotelSearchInput>;
  onSearch: (validated: HotelSearchInput) => void;
}

const DEFAULT_IN = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
const DEFAULT_OUT = new Date(Date.now() + 18 * 86400000).toISOString().slice(0, 10);

export function HotelSearchForm({ initialValues, onSearch }: HotelSearchFormProps) {
  const [cityCode, setCityCode] = useState(initialValues?.cityCode || 'ISB');
  const [checkInDate, setCheckInDate] = useState(initialValues?.checkInDate || DEFAULT_IN);
  const [checkOutDate, setCheckOutDate] = useState(initialValues?.checkOutDate || DEFAULT_OUT);
  const [rooms, setRooms] = useState(initialValues?.rooms || 1);
  const [adults, setAdults] = useState(initialValues?.adults || 2);
  const [children, setChildren] = useState(initialValues?.children || 0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!initialValues) return;
    if (initialValues.cityCode) setCityCode(initialValues.cityCode);
    if (initialValues.checkInDate) setCheckInDate(initialValues.checkInDate);
    if (initialValues.checkOutDate) setCheckOutDate(initialValues.checkOutDate);
    if (initialValues.rooms) setRooms(initialValues.rooms);
    if (initialValues.adults) setAdults(initialValues.adults);
    if (initialValues.children !== undefined) setChildren(initialValues.children);
  }, [
    initialValues?.cityCode,
    initialValues?.checkInDate,
    initialValues?.checkOutDate,
    initialValues?.rooms,
    initialValues?.adults,
    initialValues?.children,
  ]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsed = hotelSearchSchema.safeParse({
      cityCode,
      checkInDate,
      checkOutDate,
      rooms,
      adults,
      children,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Please review your hotel search fields.');
      return;
    }

    onSearch(parsed.data);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#1A1A1A]/75">
            City Code (IATA)
          </label>
          <input
            type="text"
            maxLength={3}
            value={cityCode}
            onChange={(e) => setCityCode(e.target.value.toUpperCase())}
            placeholder="ISB / LHE / KHI"
            required
            className="w-full rounded-xl border border-[#D6E2F5] bg-white px-3.5 py-2.5 text-sm font-semibold uppercase text-[#1A1A1A] focus:border-[#006CE4] focus:outline-none"
          />
          <select
            aria-label="Select hotel city code"
            value={HOTEL_CITY_CODES.some((c) => c.code === cityCode.toUpperCase()) ? cityCode.toUpperCase() : ''}
            onChange={(e) => {
              if (e.target.value) setCityCode(e.target.value);
            }}
            className="mt-1.5 w-full rounded-lg border border-[#D6E2F5] bg-[#F5F8FD] px-2.5 py-1.5 text-xs text-[#1A1A1A] focus:border-[#006CE4] focus:outline-none"
          >
            <option value="">Choose city...</option>
            {HOTEL_CITY_CODES.map((city) => (
              <option key={city.code} value={city.code}>
                {city.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-[#1A1A1A]/75">
            <Calendar className="h-3.5 w-3.5 text-[#006CE4]" aria-hidden="true" />
            Check-in
          </label>
          <input
            type="date"
            value={checkInDate}
            onChange={(e) => setCheckInDate(e.target.value)}
            required
            className="w-full rounded-xl border border-[#D6E2F5] bg-white px-3 py-2.5 text-sm text-[#1A1A1A] focus:border-[#006CE4] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-[#1A1A1A]/75">
            <Calendar className="h-3.5 w-3.5 text-[#006CE4]" aria-hidden="true" />
            Check-out
          </label>
          <input
            type="date"
            value={checkOutDate}
            onChange={(e) => setCheckOutDate(e.target.value)}
            required
            className="w-full rounded-xl border border-[#D6E2F5] bg-white px-3 py-2.5 text-sm text-[#1A1A1A] focus:border-[#006CE4] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#1A1A1A]/75">
            Rooms
          </label>
          <input
            type="number"
            min={1}
            max={8}
            value={rooms}
            onChange={(e) => setRooms(Number(e.target.value))}
            className="w-full rounded-xl border border-[#D6E2F5] bg-white px-3 py-2.5 text-sm text-[#1A1A1A] focus:border-[#006CE4] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-[#1A1A1A]/75">
            <Users className="h-3.5 w-3.5 text-[#006CE4]" aria-hidden="true" />
            Adults
          </label>
          <input
            type="number"
            min={1}
            max={16}
            value={adults}
            onChange={(e) => setAdults(Number(e.target.value))}
            className="w-full rounded-xl border border-[#D6E2F5] bg-white px-3 py-2.5 text-sm text-[#1A1A1A] focus:border-[#006CE4] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#1A1A1A]/75">
            Children
          </label>
          <input
            type="number"
            min={0}
            max={12}
            value={children}
            onChange={(e) => setChildren(Number(e.target.value))}
            className="w-full rounded-xl border border-[#D6E2F5] bg-white px-3 py-2.5 text-sm text-[#1A1A1A] focus:border-[#006CE4] focus:outline-none"
          />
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
          <Building2 className="h-4 w-4" aria-hidden="true" />
          Search Live Hotels
        </button>
      </div>
    </form>
  );
}
