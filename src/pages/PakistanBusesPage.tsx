import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bus, Clock, Info, MapPin, ShieldCheck, Ticket, Wifi, X } from 'lucide-react';
import {
  PAKISTAN_BUS_OPERATORS,
  PAKISTAN_BUS_ROUTES,
  type PakistanBusRoute,
} from '../../shared/pakistanCatalog';
import { ImageWithFallback } from '../components/common/ImageWithFallback';
import { SampleBadge } from '../components/common/SampleBadge';

export function PakistanBusesPage() {
  const navigate = useNavigate();
  const [operatorFilter, setOperatorFilter] = useState<string>('ALL');
  const [cityFilter, setCityFilter] = useState<string>('');
  const [selectedRoute, setSelectedRoute] = useState<PakistanBusRoute | null>(null);

  const cities = useMemo(() => {
    const set = new Set<string>();
    for (const r of PAKISTAN_BUS_ROUTES) {
      set.add(r.originCity);
      set.add(r.destinationCity);
    }
    return Array.from(set);
  }, []);

  const filteredRoutes = useMemo(() => {
    const q = cityFilter.trim().toLowerCase();
    return PAKISTAN_BUS_ROUTES.filter((route) => {
      const matchesOp = operatorFilter === 'ALL' || route.operatorCode === operatorFilter;
      const matchesCity =
        !q ||
        route.originCity.toLowerCase().includes(q) ||
        route.destinationCity.toLowerCase().includes(q) ||
        route.coachType.toLowerCase().includes(q);
      return matchesOp && matchesCity;
    });
  }, [operatorFilter, cityFilter]);

  const handleBookBus = (route: PakistanBusRoute) => {
    setSelectedRoute(null);
    navigate(`/checkout/bus?routeId=${encodeURIComponent(route.id)}`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="roamora-gradient rounded-3xl border border-[#D6E2F5] p-6 sm:p-10">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#006CE4]">
            <Bus className="h-4 w-4" aria-hidden="true" />
            Pakistan Online Motorway Coaches
          </span>
          <SampleBadge label="Online Bus Guide & Schedules" />
        </div>
        <h1 className="mt-2 font-display text-4xl font-bold text-[#1A1A1A] sm:text-5xl">
          Faisal Movers, Daewoo Express & Yutong Buses
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-[#1A1A1A]/80">
          Compare online-bookable Pakistani intercity luxury buses across M1, M2, M3, M5, and Swat
          Expressway corridors. Click any coach route to view its picture, caption, terminals, and
          hours of travel—account sign-in & OTP verification are required before booking a ticket.
        </p>

        <div className="roamora-card mt-6 flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setOperatorFilter('ALL')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                operatorFilter === 'ALL'
                  ? 'bg-[#006CE4] text-white'
                  : 'border border-[#D6E2F5] bg-[#F5F8FD] text-[#1A1A1A]'
              }`}
            >
              All Operators
            </button>
            {PAKISTAN_BUS_OPERATORS.map((op) => (
              <button
                key={op.code}
                type="button"
                onClick={() => setOperatorFilter(op.code)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  operatorFilter === op.code
                    ? 'bg-[#006CE4] text-white'
                    : 'border border-[#D6E2F5] bg-[#F5F8FD] text-[#1A1A1A] hover:border-[#8DBCF5]'
                }`}
              >
                {op.name}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter Pakistani bus city"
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

      {/* Operators Showcase */}
      <section className="mt-10">
        <h2 className="font-display text-3xl font-bold text-[#1A1A1A]">
          Online Pakistani Bus Operators
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {PAKISTAN_BUS_OPERATORS.map((op) => (
            <button
              key={op.code}
              type="button"
              onClick={() => setOperatorFilter(op.code)}
              className={`roamora-card overflow-hidden text-left transition-all hover:-translate-y-0.5 ${
                operatorFilter === op.code ? 'border-2 border-[#006CE4]' : ''
              }`}
            >
              <div className="relative h-28 w-full overflow-hidden">
                <ImageWithFallback
                  src={op.imageUrl}
                  alt={op.name}
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-2.5 top-2.5 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-bold text-[#006CE4]">
                  {op.code}
                </span>
              </div>
              <div className="p-3.5">
                <h3 className="font-display text-lg font-bold text-[#1A1A1A]">{op.name}</h3>
                <p className="mt-0.5 text-[11px] font-semibold text-[#006CE4]">
                  {op.fleetTypes.slice(0, 2).join(' · ')}
                </p>
                <p className="mt-1 line-clamp-2 text-xs text-[#1A1A1A]/75">{op.tagline}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Routes Grid */}
      <section className="mt-10 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-3xl font-bold text-[#1A1A1A]">
            Intercity Routes & Schedules ({filteredRoutes.length})
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {filteredRoutes.map((route) => (
            <article
              key={route.id}
              onClick={() => setSelectedRoute(route)}
              className="roamora-card cursor-pointer overflow-hidden transition-all hover:border-[#006CE4]"
            >
              <div className="grid sm:grid-cols-[200px_1fr]">
                <div className="relative h-44 sm:h-full">
                  <ImageWithFallback
                    src={route.imageUrl}
                    alt={`${route.operatorName} ${route.originCity} to ${route.destinationCity}`}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-[#1A1A1A]/85 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {route.travelHours}
                  </span>
                </div>

                <div className="flex flex-col justify-between p-5">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-[#D6E6FC]/70 px-2.5 py-0.5 text-[11px] font-bold text-[#006CE4]">
                        {route.operatorName}
                      </span>
                      <span className="text-[11px] font-semibold text-[#1A1A1A]/65">
                        {route.highway} · {route.distanceKm} km
                      </span>
                    </div>
                    <h3 className="font-display text-2xl font-bold text-[#1A1A1A]">
                      {route.originCity} → {route.destinationCity}
                    </h3>
                    <p className="text-xs font-semibold text-[#006CE4]">{route.coachType}</p>
                    <p className="line-clamp-2 text-xs text-[#1A1A1A]/75">{route.caption}</p>
                    <div className="flex flex-wrap gap-1 pt-1">
                      {route.amenities.slice(0, 3).map((a) => (
                        <span
                          key={a}
                          className="rounded-full border border-[#D6E2F5] bg-[#F5F8FD] px-2 py-0.5 text-[10px] font-medium"
                        >
                          {a}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div
                    className="mt-4 flex items-center justify-between border-t border-[#D6E2F5] pt-3"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div>
                      <span className="block text-[10px] uppercase text-[#1A1A1A]/60">
                        Sample E-Ticket Fare
                      </span>
                      <strong className="font-display text-2xl text-[#1A1A1A]">
                        PKR {route.sampleFarePkr.toLocaleString()}
                      </strong>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedRoute(route)}
                        className="rounded-full border border-[#8DBCF5] px-3.5 py-1.5 text-xs font-semibold text-[#006CE4]"
                      >
                        Details
                      </button>
                      <button
                        type="button"
                        onClick={() => handleBookBus(route)}
                        className="roamora-btn-3d inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-xs font-semibold"
                      >
                        <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
                        Book Ticket
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Bus Picture, Caption & Full Details Modal */}
      {selectedRoute && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedRoute.operatorName} ${selectedRoute.originCity} to ${selectedRoute.destinationCity}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1A1A]/60 p-4 backdrop-blur-xs"
          onClick={() => setSelectedRoute(null)}
        >
          <div
            className="roamora-card relative max-h-[90vh] w-full max-w-2xl overflow-y-auto bg-white"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedRoute(null)}
              aria-label="Close bus details"
              className="absolute right-4 top-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#1A1A1A] shadow"
            >
              <X className="h-4 w-4" />
            </button>

            <figure>
              <div className="relative h-60 w-full overflow-hidden">
                <ImageWithFallback
                  src={selectedRoute.imageUrl}
                  alt={selectedRoute.operatorName}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A1A]/85 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-5 right-5 text-white">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#006CE4] px-3 py-1 text-xs font-bold">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    Travel Hours: {selectedRoute.travelHours} · {selectedRoute.highway}
                  </span>
                  <h2 className="mt-2 font-display text-3xl font-bold">
                    {selectedRoute.operatorName}: {selectedRoute.originCity} →{' '}
                    {selectedRoute.destinationCity}
                  </h2>
                </div>
              </div>
              <figcaption className="flex items-start gap-2 border-b border-[#D6E2F5] bg-[#F5F8FD] px-5 py-3 text-xs text-[#1A1A1A]/85">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#006CE4]" aria-hidden="true" />
                <span>
                  <strong>Caption:</strong> {selectedRoute.caption}
                </span>
              </figcaption>
            </figure>

            <div className="space-y-4 p-6 text-xs">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[#D6E2F5] bg-[#F5F8FD] p-3.5">
                  <p className="flex items-center gap-1 font-bold text-[#006CE4]">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    Departure Terminal
                  </p>
                  <p className="mt-1 font-semibold text-[#1A1A1A]">{selectedRoute.originTerminal}</p>
                </div>
                <div className="rounded-xl border border-[#D6E2F5] bg-[#F5F8FD] p-3.5">
                  <p className="flex items-center gap-1 font-bold text-[#006CE4]">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    Arrival Terminal
                  </p>
                  <p className="mt-1 font-semibold text-[#1A1A1A]">
                    {selectedRoute.destinationTerminal}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-[#D6E2F5] bg-[#F5F8FD] p-3.5">
                <p className="font-bold text-[#006CE4]">Daily Departure Timings</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {selectedRoute.departureTimes.map((t) => (
                    <span
                      key={t}
                      className="rounded-full border border-[#D6E2F5] bg-white px-3 py-1 font-semibold text-[#1A1A1A]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-[#D6E2F5] bg-[#F5F8FD] p-3.5">
                <p className="flex items-center gap-1 font-bold text-[#006CE4]">
                  <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
                  Coach Amenities ({selectedRoute.coachType})
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {selectedRoute.amenities.map((a) => (
                    <span
                      key={a}
                      className="rounded-full bg-white px-2.5 py-0.5 font-medium border border-[#D6E2F5]"
                    >
                      {a}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-950">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                <span>
                  Arrive <strong>10–15 minutes earlier</strong> at the bus stop before departure.
                  Cancellation deducts <strong>10%–15%</strong> and repays <strong>85%–90%</strong>.
                </span>
              </div>

              <div className="flex items-start gap-2 rounded-xl border border-[#D6E2F5] bg-[#F5F8FD] p-3 text-[#1A1A1A]/80">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#006CE4]" aria-hidden="true" />
                <span>{selectedRoute.onlineBookingNote} Account + OTP login required to book.</span>
              </div>

              <div className="flex items-center justify-between pt-2">
                <div>
                  <span className="block text-[10px] uppercase text-[#1A1A1A]/65">Sample Fare</span>
                  <strong className="font-display text-2xl text-[#006CE4]">
                    PKR {selectedRoute.sampleFarePkr.toLocaleString()}
                  </strong>
                </div>
                <button
                  type="button"
                  onClick={() => handleBookBus(selectedRoute)}
                  className="roamora-btn-3d rounded-full px-6 py-2.5 text-sm font-semibold"
                >
                  Proceed to Book Bus Ticket
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
