import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, Info, MapPin, ShieldCheck, Ticket, TrainFront, X } from 'lucide-react';
import {
  PAKISTAN_TRAINS,
  type PakistanTrainRoute,
} from '../../shared/pakistanCatalog';
import { ImageWithFallback } from '../components/common/ImageWithFallback';
import { SampleBadge } from '../components/common/SampleBadge';

export function PakistanTrainsPage() {
  const navigate = useNavigate();
  const [cityFilter, setCityFilter] = useState<string>('');
  const [classFilter, setClassFilter] = useState<string>('ALL');
  const [selectedTrain, setSelectedTrain] = useState<PakistanTrainRoute | null>(null);

  const cities = useMemo(() => {
    const set = new Set<string>();
    for (const t of PAKISTAN_TRAINS) {
      set.add(t.originCity);
      set.add(t.destinationCity);
    }
    return Array.from(set);
  }, []);

  const classOptions = useMemo(() => {
    const set = new Set<string>();
    for (const t of PAKISTAN_TRAINS) {
      t.classes.forEach((cls) => set.add(cls));
    }
    return ['ALL', ...Array.from(set)];
  }, []);

  const filteredTrains = useMemo(() => {
    const q = cityFilter.trim().toLowerCase();
    return PAKISTAN_TRAINS.filter((train) => {
      const matchesCity =
        !q ||
        train.originCity.toLowerCase().includes(q) ||
        train.destinationCity.toLowerCase().includes(q) ||
        train.trainName.toLowerCase().includes(q);
      const matchesClass = classFilter === 'ALL' || train.classes.includes(classFilter);
      return matchesCity && matchesClass;
    });
  }, [cityFilter, classFilter]);

  const handleBookTrain = (train: PakistanTrainRoute) => {
    setSelectedTrain(null);
    navigate(`/checkout/train?trainId=${encodeURIComponent(train.id)}`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="roamora-gradient rounded-3xl border border-[#D6E2F5] p-6 sm:p-10">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#006CE4]">
            <TrainFront className="h-4 w-4" aria-hidden="true" />
            Pakistan Railways National Network
          </span>
          <SampleBadge label="Sample Rail Schedules & Fares" />
        </div>
        <h1 className="mt-2 font-display text-4xl font-bold text-[#1A1A1A] sm:text-5xl">
          Pakistani Express & Railcar Trains
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-[#1A1A1A]/80">
          Browse domestic Pakistan Railways corridors including Green Line, Karakoram Express,
          Subak Kharam Railcar, Tezgam, Shalimar Express, and Jaffar Express. Click any train to
          view its photo, station stops, cabin classes, and hours of travel—verified OTP login is
          required to confirm a ticket.
        </p>

        <div className="roamora-card mt-6 flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex flex-wrap gap-2">
            {classOptions.map((cls) => (
              <button
                key={cls}
                type="button"
                onClick={() => setClassFilter(cls)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  classFilter === cls
                    ? 'bg-[#006CE4] text-white'
                    : 'border border-[#D6E2F5] bg-[#F5F8FD] text-[#1A1A1A] hover:border-[#8DBCF5]'
                }`}
              >
                {cls === 'ALL' ? 'All Cabin Classes' : cls}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter Pakistani train city"
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="rounded-full border border-[#D6E2F5] bg-[#F5F8FD] px-4 py-1.5 text-xs font-semibold text-[#1A1A1A]"
          >
            <option value="">All Pakistani Cities</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <section className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredTrains.map((train) => (
          <article
            key={train.id}
            className="roamora-card group flex flex-col overflow-hidden transition hover:border-[#8DBCF5]"
          >
            <button
              type="button"
              onClick={() => setSelectedTrain(train)}
              className="text-left"
              aria-label={`Inspect ${train.trainName} (${train.originCity} to ${train.destinationCity})`}
            >
              <div className="relative h-48 overflow-hidden">
                <ImageWithFallback
                  src={train.imageUrl}
                  alt={train.trainName}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#003580] shadow">
                  Train #{train.trainCode}
                </span>
                <span className="absolute bottom-3 right-3 rounded-full bg-[#1A1A1A]/85 px-2.5 py-1 text-[11px] font-semibold text-white">
                  {train.travelHours}
                </span>
              </div>
              <div className="p-5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#006CE4]">
                  {train.operatorName}
                </p>
                <h2 className="mt-1 font-display text-xl font-bold text-[#1A1A1A]">
                  {train.trainName}
                </h2>
                <p className="mt-0.5 text-sm font-semibold text-[#1A1A1A]/85">
                  {train.originCity} → {train.destinationCity}
                </p>
                <p className="mt-1 text-xs text-[#1A1A1A]/75 line-clamp-2">{train.caption}</p>
                <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-medium text-[#1A1A1A]/75">
                  {train.classes.slice(0, 3).map((cls) => (
                    <span
                      key={cls}
                      className="rounded-full bg-[#EBF3FF] px-2.5 py-0.5 text-[#003580]"
                    >
                      {cls}
                    </span>
                  ))}
                </div>
              </div>
            </button>

            <div className="mt-auto flex items-center justify-between border-t border-[#D6E2F5] px-5 py-3.5">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#1A1A1A]/60">
                  Sample Fare
                </p>
                <p className="text-lg font-bold text-[#1A1A1A]">
                  PKR {train.sampleFarePkr.toLocaleString()}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedTrain(train)}
                  className="rounded-full border border-[#D6E2F5] px-3 py-1.5 text-xs font-semibold text-[#1A1A1A] hover:border-[#006CE4]"
                >
                  Details
                </button>
                <button
                  type="button"
                  onClick={() => handleBookTrain(train)}
                  className="roamora-btn-3d rounded-full px-3.5 py-1.5 text-xs font-semibold"
                >
                  Book
                </button>
              </div>
            </div>
          </article>
        ))}
      </section>

      {selectedTrain && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="train-detail-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1A1A]/60 p-4 backdrop-blur-sm"
          onClick={() => setSelectedTrain(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#D6E2F5] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedTrain(null)}
              aria-label="Close train details"
              className="absolute right-4 top-4 rounded-full bg-[#EBF3FF] p-2 text-[#003580] hover:bg-[#EBF3FF]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="overflow-hidden rounded-2xl border border-[#D6E2F5]">
              <ImageWithFallback
                src={selectedTrain.imageUrl}
                alt={selectedTrain.trainName}
                className="h-60 w-full object-cover"
              />
              <div className="bg-[#F5F8FD] px-4 py-2 text-xs text-[#1A1A1A]/75">
                <strong>Picture Caption:</strong> {selectedTrain.caption}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <SampleBadge label={`Train #${selectedTrain.trainCode} · Sample`} />
              <span className="rounded-full bg-[#EBF3FF] px-3 py-1 text-xs font-semibold text-[#003580]">
                <Clock className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
                {selectedTrain.travelHours} · {selectedTrain.distanceKm} km
              </span>
              <span className="rounded-full bg-[#EBF3FF] px-3 py-1 text-xs font-semibold text-[#1A1A1A]">
                Departs {selectedTrain.departureTime}
              </span>
            </div>

            <h2 id="train-detail-title" className="mt-3 font-display text-2xl font-bold text-[#1A1A1A]">
              {selectedTrain.trainName} — {selectedTrain.originCity} to {selectedTrain.destinationCity}
            </h2>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#D6E2F5] bg-[#F5F8FD] p-3.5 text-xs">
                <p className="font-bold text-[#003580]">
                  <MapPin className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
                  Departure Station
                </p>
                <p className="mt-1 text-[#1A1A1A]">{selectedTrain.originStation}</p>
              </div>
              <div className="rounded-2xl border border-[#D6E2F5] bg-[#F5F8FD] p-3.5 text-xs">
                <p className="font-bold text-[#003580]">
                  <MapPin className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
                  Arrival Station
                </p>
                <p className="mt-1 text-[#1A1A1A]">{selectedTrain.destinationStation}</p>
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-[#D6E2F5] bg-[#F5F8FD] p-3.5 text-xs">
              <p className="font-bold text-[#1A1A1A]">
                <Info className="mr-1 inline h-3.5 w-3.5 text-[#006CE4]" aria-hidden="true" />
                Available Classes & Onboard Facilities
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {selectedTrain.classes.map((cls) => (
                  <span
                    key={cls}
                    className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-[#003580] border border-[#D6E2F5]"
                  >
                    {cls}
                  </span>
                ))}
                {selectedTrain.amenities.map((item) => (
                  <span
                    key={item}
                    className="rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-[#1A1A1A] border border-[#D6E2F5]"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#D6E2F5] pt-4">
              <div>
                <p className="text-xs text-[#1A1A1A]/65">Sample National Rail Fare</p>
                <p className="text-2xl font-bold text-[#1A1A1A]">
                  PKR {selectedTrain.sampleFarePkr.toLocaleString()}
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-[11px] text-[#003580]">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Account + Email OTP required at checkout
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleBookTrain(selectedTrain)}
                className="roamora-btn-3d inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
              >
                <Ticket className="h-4 w-4" aria-hidden="true" />
                Book Train Ticket
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
