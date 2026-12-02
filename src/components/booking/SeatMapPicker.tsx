import { Armchair, Clock, Lock } from 'lucide-react';

interface SeatMapPickerProps {
  mode: 'bus' | 'train';
  bookedSeats: string[];
  selectedSeats: string[];
  maxSelectable?: number;
  onChange: (nextSeats: string[]) => void;
}

function buildSeatList(mode: 'bus' | 'train'): string[] {
  const prefix = mode === 'bus' ? 'S' : 'B';
  return Array.from({ length: 20 }, (_, i) => `${prefix}${i + 1}`);
}

export function SeatMapPicker({
  mode,
  bookedSeats,
  selectedSeats,
  maxSelectable = 6,
  onChange,
}: SeatMapPickerProps) {
  const seats = buildSeatList(mode);
  const bookedSet = new Set(bookedSeats);
  const selectedSet = new Set(selectedSeats);

  const toggleSeat = (seat: string) => {
    if (bookedSet.has(seat)) return;
    if (selectedSet.has(seat)) {
      onChange(selectedSeats.filter((s) => s !== seat));
      return;
    }
    if (selectedSeats.length >= maxSelectable) return;
    onChange([...selectedSeats, seat]);
  };

  const rows: string[][] = [];
  for (let i = 0; i < seats.length; i += 4) {
    rows.push(seats.slice(i, i + 4));
  }

  return (
    <div className="space-y-4 rounded-2xl border border-[#D6E2F5] bg-[#F5F8FD] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#006CE4]">
            <Armchair className="h-4 w-4" aria-hidden="true" />
            Choose Specific {mode === 'bus' ? 'Coach Seat(s)' : 'Rail Berth / Seat(s)'}
          </p>
          <p className="mt-0.5 text-xs text-[#1A1A1A]/75">
            Already booked seats are locked and cannot be used by other passengers.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
          <span className="rounded-full border border-[#D6E2F5] bg-white px-2.5 py-0.5 text-[#1A1A1A]">
            Available: {seats.length - bookedSet.size}
          </span>
          <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-rose-800">
            Booked: {bookedSet.size}
          </span>
          <span className="rounded-full bg-[#006CE4] px-2.5 py-0.5 text-white">
            Selected: {selectedSeats.length > 0 ? selectedSeats.join(', ') : 'None'}
          </span>
        </div>
      </div>

      {/* 2+2 Cabin Seat Grid */}
      <div className="space-y-2 rounded-2xl border border-[#D6E2F5] bg-white p-4">
        <div className="mb-2 flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-[#1A1A1A]/55">
          <span>Driver / Engine Front</span>
          <span>Aisle</span>
          <span>Window Side</span>
        </div>
        {rows.map((row, rIdx) => (
          <div key={rIdx} className="grid grid-cols-[1fr_1fr_24px_1fr_1fr] items-center gap-2">
            {[row[0], row[1], null, row[2], row[3]].map((seat, cIdx) => {
              if (!seat) {
                return (
                  <span
                    key={`aisle-${rIdx}-${cIdx}`}
                    className="text-center text-[10px] font-semibold text-[#1A1A1A]/30"
                  >
                    |
                  </span>
                );
              }
              const isBooked = bookedSet.has(seat);
              const isSelected = selectedSet.has(seat);
              return (
                <button
                  key={seat}
                  type="button"
                  disabled={isBooked}
                  onClick={() => toggleSeat(seat)}
                  aria-label={isBooked ? `Seat ${seat} (Booked)` : `Select seat ${seat}`}
                  aria-pressed={isSelected}
                  className={`flex flex-col items-center justify-center rounded-xl border px-2 py-2 text-xs font-bold transition ${
                    isBooked
                      ? 'cursor-not-allowed border-rose-200 bg-rose-50 text-rose-700 opacity-85'
                      : isSelected
                        ? 'border-[#003580] bg-[#006CE4] text-white shadow'
                        : 'border-[#D6E2F5] bg-[#F5F8FD] text-[#1A1A1A] hover:border-[#006CE4]'
                  }`}
                >
                  <span>{seat}</span>
                  <span className="mt-0.5 flex items-center gap-0.5 text-[9px] font-semibold uppercase">
                    {isBooked ? (
                      <>
                        <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                        Booked
                      </>
                    ) : isSelected ? (
                      'Picked'
                    ) : (
                      'Open'
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Early Arrival Reminder */}
      <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
        <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
        <span>
          <strong>Bus Stop / Terminal Boarding Rule:</strong> Please arrive{' '}
          <strong>10–15 minutes earlier</strong> at your departure bus stop / station before
          scheduled departure, and note cancellation deducts <strong>10%–15%</strong> with{' '}
          <strong>85%–90% repaid</strong> to your bank account.
        </span>
      </div>
    </div>
  );
}
