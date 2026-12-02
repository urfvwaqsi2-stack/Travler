import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Car, Clock, Info, MapPin, ShieldCheck, Ticket, Users, X } from 'lucide-react';
import {
  PAKISTAN_PRIVATE_TRANSPORT,
  type PakistanPrivateTransport,
} from '../../shared/pakistanCatalog';
import { ImageWithFallback } from '../components/common/ImageWithFallback';
import { SampleBadge } from '../components/common/SampleBadge';

export function PrivateTransportPage() {
  const navigate = useNavigate();
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [cityFilter, setCityFilter] = useState<string>('');
  const [selectedVehicle, setSelectedVehicle] = useState<PakistanPrivateTransport | null>(null);

  const categories = useMemo(
    () => ['ALL', ...Array.from(new Set(PAKISTAN_PRIVATE_TRANSPORT.map((v) => v.category)))],
    [],
  );

  const cities = useMemo(() => {
    const set = new Set<string>();
    for (const v of PAKISTAN_PRIVATE_TRANSPORT) {
      v.coverageCities.forEach((c) => set.add(c));
    }
    return Array.from(set);
  }, []);

  const filteredVehicles = useMemo(() => {
    const q = cityFilter.trim().toLowerCase();
    return PAKISTAN_PRIVATE_TRANSPORT.filter((vehicle) => {
      const matchesCat = categoryFilter === 'ALL' || vehicle.category === categoryFilter;
      const matchesCity =
        !q ||
        vehicle.coverageCities.some((c) => c.toLowerCase().includes(q)) ||
        vehicle.vehicleName.toLowerCase().includes(q);
      return matchesCat && matchesCity;
    });
  }, [categoryFilter, cityFilter]);

  const handleBookVehicle = (vehicle: PakistanPrivateTransport) => {
    setSelectedVehicle(null);
    navigate(`/checkout/private-transport?vehicleId=${encodeURIComponent(vehicle.id)}`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="roamora-gradient rounded-3xl border border-[#D6E2F5] p-6 sm:p-10">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#006CE4]">
            <Car className="h-4 w-4" aria-hidden="true" />
            Pakistan Chauffeur & Private Transfers
          </span>
          <SampleBadge label="Sample National Fleet & Daily Rates" />
        </div>
        <h1 className="mt-2 font-display text-4xl font-bold text-[#1A1A1A] sm:text-5xl">
          Pakistani Private Transport & SUV Charters
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-[#1A1A1A]/80">
          Book chauffeur-driven Executive Sedans, Land Cruiser Prado / 4x4 Mountain SUVs for Hunza
          & Skardu, Family Grand Cabins, and Group Tour Coasters across Pakistan. Verified account
          sign-in & Email OTP are required before confirming a reservation.
        </p>

        <div className="roamora-card mt-6 flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  categoryFilter === cat
                    ? 'bg-[#006CE4] text-white'
                    : 'border border-[#D6E2F5] bg-[#F5F8FD] text-[#1A1A1A] hover:border-[#8DBCF5]'
                }`}
              >
                {cat === 'ALL' ? 'All Vehicle Classes' : cat}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter Pakistani private transport city"
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="rounded-full border border-[#D6E2F5] bg-[#F5F8FD] px-4 py-1.5 text-xs font-semibold text-[#1A1A1A]"
          >
            <option value="">All Pakistani Regions</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <section className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredVehicles.map((vehicle) => (
          <article
            key={vehicle.id}
            className="roamora-card group flex flex-col overflow-hidden transition hover:border-[#8DBCF5]"
          >
            <button
              type="button"
              onClick={() => setSelectedVehicle(vehicle)}
              className="text-left"
              aria-label={`Inspect ${vehicle.vehicleName}`}
            >
              <div className="relative h-48 overflow-hidden">
                <ImageWithFallback
                  src={vehicle.imageUrl}
                  alt={vehicle.vehicleName}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#003580] shadow">
                  {vehicle.category}
                </span>
                <span className="absolute bottom-3 right-3 rounded-full bg-[#1A1A1A]/85 px-2.5 py-1 text-[11px] font-semibold text-white">
                  Up to {vehicle.capacityPassengers} pax
                </span>
              </div>
              <div className="p-5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#006CE4]">
                  {vehicle.driverIncluded ? 'Chauffeur Included' : 'Self / Guided'}
                </p>
                <h2 className="mt-1 font-display text-xl font-bold text-[#1A1A1A]">
                  {vehicle.vehicleName}
                </h2>
                <p className="mt-0.5 text-xs font-medium text-[#1A1A1A]/80">
                  {vehicle.coverageCities.join(' · ')}
                </p>
                <p className="mt-1 text-xs text-[#1A1A1A]/75 line-clamp-2">{vehicle.caption}</p>
              </div>
            </button>

            <div className="mt-auto flex items-center justify-between border-t border-[#D6E2F5] px-5 py-3.5">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#1A1A1A]/60">
                  Sample Daily Rate
                </p>
                <p className="text-lg font-bold text-[#1A1A1A]">
                  PKR {vehicle.sampleDailyRatePkr.toLocaleString()}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedVehicle(vehicle)}
                  className="rounded-full border border-[#D6E2F5] px-3 py-1.5 text-xs font-semibold text-[#1A1A1A] hover:border-[#006CE4]"
                >
                  Details
                </button>
                <button
                  type="button"
                  onClick={() => handleBookVehicle(vehicle)}
                  className="roamora-btn-3d rounded-full px-3.5 py-1.5 text-xs font-semibold"
                >
                  Book
                </button>
              </div>
            </div>
          </article>
        ))}
      </section>

      {selectedVehicle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="vehicle-detail-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1A1A]/60 p-4 backdrop-blur-sm"
          onClick={() => setSelectedVehicle(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#D6E2F5] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedVehicle(null)}
              aria-label="Close vehicle details"
              className="absolute right-4 top-4 rounded-full bg-[#EBF3FF] p-2 text-[#003580] hover:bg-[#EBF3FF]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="overflow-hidden rounded-2xl border border-[#D6E2F5]">
              <ImageWithFallback
                src={selectedVehicle.imageUrl}
                alt={selectedVehicle.vehicleName}
                className="h-60 w-full object-cover"
              />
              <div className="bg-[#F5F8FD] px-4 py-2 text-xs text-[#1A1A1A]/75">
                <strong>Picture Caption:</strong> {selectedVehicle.caption}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <SampleBadge label={`${selectedVehicle.category} · Sample`} />
              <span className="rounded-full bg-[#EBF3FF] px-3 py-1 text-xs font-semibold text-[#003580]">
                <Users className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
                {selectedVehicle.capacityPassengers} Passengers · {selectedVehicle.luggageCapacity}
              </span>
              <span className="rounded-full bg-[#EBF3FF] px-3 py-1 text-xs font-semibold text-[#1A1A1A]">
                <Clock className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
                {selectedVehicle.typicalHours}
              </span>
            </div>

            <h2 id="vehicle-detail-title" className="mt-3 font-display text-2xl font-bold text-[#1A1A1A]">
              {selectedVehicle.vehicleName}
            </h2>

            <div className="mt-4 rounded-2xl border border-[#D6E2F5] bg-[#F5F8FD] p-3.5 text-xs">
              <p className="font-bold text-[#003580]">
                <MapPin className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
                Pakistani Operating Cities & Corridors
              </p>
              <p className="mt-1 text-[#1A1A1A]">{selectedVehicle.coverageCities.join(', ')}</p>
            </div>

            <div className="mt-4 rounded-2xl border border-[#D6E2F5] bg-[#F5F8FD] p-3.5 text-xs">
              <p className="font-bold text-[#1A1A1A]">
                <Info className="mr-1 inline h-3.5 w-3.5 text-[#006CE4]" aria-hidden="true" />
                Included Chauffeur & Vehicle Features
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {selectedVehicle.features.map((feat) => (
                  <span
                    key={feat}
                    className="rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-[#1A1A1A] border border-[#D6E2F5]"
                  >
                    {feat}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#D6E2F5] pt-4">
              <div>
                <p className="text-xs text-[#1A1A1A]/65">Sample Daily Charter Rate</p>
                <p className="text-2xl font-bold text-[#1A1A1A]">
                  PKR {selectedVehicle.sampleDailyRatePkr.toLocaleString()}
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-[11px] text-[#003580]">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Account + Email OTP required to reserve
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleBookVehicle(selectedVehicle)}
                className="roamora-btn-3d inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
              >
                <Ticket className="h-4 w-4" aria-hidden="true" />
                Book Private Transport
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
