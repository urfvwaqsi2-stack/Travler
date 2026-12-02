import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Award, CheckCircle2, Clock, Globe2, MapPin, Plane, Star, UserCheck } from 'lucide-react';
import {
  AIRPORTS,
  FEATURED_AIRLINES,
  FEATURED_CORRIDOR_ROUTES,
  PILOT_PROFILES,
  type PilotProfile,
} from '../../shared/travelCatalog';
import { ImageWithFallback } from '../components/common/ImageWithFallback';
import { SampleBadge } from '../components/common/SampleBadge';
import {
  FlightDetailsModal,
  type FlightModalTarget,
} from '../components/flights/FlightDetailsModal';
import { FlightSearchForm } from '../components/search/FlightSearchForm';
import { getSavedPreferredPilot, savePreferredPilot } from '../lib/flightFormatting';

export function FlightsSearchPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const initialDest = searchParams.get('destination') || undefined;
  const initialOrigin = searchParams.get('origin') || undefined;
  const initialAirline = searchParams.get('airline') || undefined;

  const [preset, setPreset] = useState<{
    origin?: string;
    destination?: string;
    preferredAirline?: string;
  }>({
    origin: initialOrigin,
    destination: initialDest,
    preferredAirline: initialAirline,
  });

  const [selectedPilot, setSelectedPilot] = useState<PilotProfile | null>(() =>
    getSavedPreferredPilot(),
  );
  const [pilotFilter, setPilotFilter] = useState<string>('ALL');
  const [modalTarget, setModalTarget] = useState<FlightModalTarget | null>(null);

  const federalPunjabAirports = AIRPORTS.filter((a) => a.regionGroup === 'Federal & Punjab');
  const sindhBalochistanAirports = AIRPORTS.filter(
    (a) => a.regionGroup === 'Sindh & Balochistan',
  );
  const kpkGilgitAirports = AIRPORTS.filter((a) => a.regionGroup === 'KPK & Gilgit-Baltistan');

  const visiblePilots =
    pilotFilter === 'ALL'
      ? PILOT_PROFILES
      : PILOT_PROFILES.filter((p) => p.airlineCode === pilotFilter);

  const handleChoosePilot = (pilot: PilotProfile) => {
    setSelectedPilot(pilot);
    savePreferredPilot(pilot);
    setPreset((prev) => ({
      ...prev,
      preferredAirline: pilot.airlineCode,
    }));
  };

  const handleClearPilot = () => {
    setSelectedPilot(null);
    savePreferredPilot(null);
  };

  const handleLaunchRouteSearch = ({
    origin,
    destination,
    airline,
  }: {
    origin: string;
    destination: string;
    airline: string;
  }) => {
    const depart = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
    const ret = new Date(Date.now() + 21 * 86400000).toISOString().slice(0, 10);
    const params = new URLSearchParams({
      origin,
      destination,
      departureDate: depart,
      returnDate: ret,
      tripType: 'round_trip',
      passengers: '1',
      cabinClass: 'economy',
    });
    if (airline) params.set('airline', airline);
    setModalTarget(null);
    navigate(`/flights/results?${params.toString()}`);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="roamora-gradient rounded-3xl border border-[#D6E2F5] p-6 sm:p-10">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#006CE4]">
          <Plane className="h-4 w-4" aria-hidden="true" />
          Duffel Air Integration
        </div>
        <h1 className="mt-2 font-display text-4xl font-bold text-[#1A1A1A] sm:text-5xl">
          Search Pakistan National Flights
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#1A1A1A]/80">
          Choose domestic airports across Pakistan (ISB, LHE, KHI, PEW, KDU, GIL, MUX, UET),
          compare experienced Pakistani Captains, and filter by PIA (PK), Airblue (PA), SereneAir
          (ER), or Fly Jinnah (9P).
        </p>

        {selectedPilot && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#8DBCF5] bg-white/95 px-4 py-3 text-xs">
            <div className="flex items-center gap-3">
              <ImageWithFallback
                src={selectedPilot.avatarUrl}
                alt={selectedPilot.name}
                className="h-10 w-10 rounded-full object-cover object-top"
              />
              <div>
                <p className="font-bold text-[#1A1A1A]">
                  Selected Pilot Preference: {selectedPilot.name} ({selectedPilot.pronouns})
                </p>
                <p className="text-[#006CE4] font-semibold">
                  {selectedPilot.airlineName} · {selectedPilot.yearsExperience} yrs experience ·{' '}
                  {selectedPilot.flightHoursLogged}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleClearPilot}
              className="rounded-full border border-[#D6E2F5] px-3 py-1 font-semibold text-[#1A1A1A]/80 hover:border-[#006CE4] hover:text-[#006CE4]"
            >
              Clear Pilot
            </button>
          </div>
        )}

        <div className="roamora-card mt-6 p-6">
          <FlightSearchForm initialValues={preset} />
        </div>
      </div>

      {/* Choose Your Experienced Pilot */}
      <section className="mt-10 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#006CE4]">
                <Award className="h-4 w-4" aria-hidden="true" />
                Cockpit & Crew Preference
              </span>
              <SampleBadge label="Sample Pilot Roster" />
            </div>
            <h2 className="mt-1.5 font-display text-3xl font-bold text-[#1A1A1A]">
              Choose Your Pilot by Experience & Flight Hours
            </h2>
            <p className="mt-1 text-sm text-[#1A1A1A]/75">
              Review each Captain’s years of flying, logged hours, aircraft ratings, and specialty
              to select the pilot preference best suited for your flight.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { code: 'ALL', label: 'All Pilots' },
              { code: 'PK', label: 'PIA (PK)' },
              { code: 'PA', label: 'Airblue (PA)' },
              { code: 'ER', label: 'SereneAir (ER)' },
              { code: '9P', label: 'Fly Jinnah (9P)' },
            ].map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => setPilotFilter(item.code)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  pilotFilter === item.code
                    ? 'bg-[#006CE4] text-white'
                    : 'border border-[#D6E2F5] bg-white text-[#1A1A1A] hover:border-[#8DBCF5]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visiblePilots.map((pilot) => {
            const isSelected = selectedPilot?.id === pilot.id;
            return (
              <article
                key={pilot.id}
                className={`roamora-card flex flex-col justify-between overflow-hidden transition-all ${
                  isSelected ? 'border-2 border-[#006CE4] shadow-md' : 'hover:border-[#8DBCF5]'
                }`}
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setModalTarget({ kind: 'pilot', pilot })}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setModalTarget({ kind: 'pilot', pilot });
                    }
                  }}
                  className="cursor-pointer"
                >
                  <div className="flex items-center gap-4 border-b border-[#D6E2F5] bg-[#F5F8FD] p-4">
                    <ImageWithFallback
                      src={pilot.avatarUrl}
                      alt={pilot.name}
                      className="h-16 w-16 shrink-0 rounded-full border-2 border-white object-cover object-top shadow-xs"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-[#D6E6FC]/70 px-2.5 py-0.5 text-[11px] font-bold text-[#006CE4]">
                          {pilot.airlineCode} · {pilot.pronouns}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#006CE4]">
                          <Star className="h-3.5 w-3.5 fill-[#8DBCF5]" aria-hidden="true" />
                          {pilot.rating.toFixed(1)}
                        </span>
                      </div>
                      <h3 className="mt-1 truncate font-display text-xl font-bold text-[#1A1A1A]">
                        {pilot.name}
                      </h3>
                      <p className="truncate text-xs font-semibold text-[#006CE4]">{pilot.rank}</p>
                    </div>
                  </div>

                  <div className="space-y-2.5 p-4 text-xs">
                    <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#F5F8FD] p-2.5">
                      <div>
                        <p className="text-[10px] font-bold uppercase text-[#1A1A1A]/60">
                          Experience
                        </p>
                        <p className="font-bold text-[#1A1A1A]">{pilot.yearsExperience} Years</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase text-[#1A1A1A]/60">
                          Flight Hours
                        </p>
                        <p className="font-bold text-[#1A1A1A]">{pilot.flightHoursLogged}</p>
                      </div>
                    </div>

                    <p className="text-[#1A1A1A]/85">
                      <strong className="text-[#006CE4]">Specialty:</strong> {pilot.specialty}
                    </p>
                    <p className="text-[#1A1A1A]/75">
                      <strong>Aircraft:</strong> {pilot.aircraftRatings.join(', ')}
                    </p>
                    <p className="text-[#1A1A1A]/75">
                      <strong>Languages:</strong> {pilot.languages.join(', ')}
                    </p>
                    <p className="line-clamp-2 text-[#1A1A1A]/75">{pilot.bio}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-[#D6E2F5] px-4 py-3">
                  <button
                    type="button"
                    onClick={() => setModalTarget({ kind: 'pilot', pilot })}
                    className="text-xs font-semibold text-[#006CE4] hover:underline"
                  >
                    Full Experience →
                  </button>
                  <button
                    type="button"
                    onClick={() => handleChoosePilot(pilot)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold ${
                      isSelected
                        ? 'border border-emerald-300 bg-emerald-50 text-emerald-800'
                        : 'roamora-btn-primary'
                    }`}
                  >
                    {isSelected ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Selected Pilot
                      </>
                    ) : (
                      <>
                        <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        Choose Pilot
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Featured Pakistani Domestic Airlines */}
      <section className="mt-12 space-y-6">
        <div>
          <h2 className="font-display text-3xl font-bold text-[#1A1A1A]">
            Featured Pakistani Carriers & Domestic Corridors
          </h2>
          <p className="mt-1 text-sm text-[#1A1A1A]/75">
            Click any airline or flight corridor below to inspect its picture, caption, aircraft,
            and flight hours.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {FEATURED_AIRLINES.map((airline) => (
            <button
              key={airline.code}
              type="button"
              onClick={() => {
                setPreset((prev) => ({
                  ...prev,
                  destination: airline.hubs[0],
                  preferredAirline: airline.code,
                }));
                setModalTarget({ kind: 'airline', airline });
              }}
              className="roamora-card group overflow-hidden text-left transition-all hover:-translate-y-0.5 hover:border-[#006CE4]"
            >
              <div className="relative h-32 w-full overflow-hidden">
                <ImageWithFallback
                  src={airline.imageUrl}
                  alt={airline.name}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-bold text-[#006CE4]">
                  {airline.code}
                </span>
                <span className="absolute right-3 top-3 rounded-full bg-[#1A1A1A]/75 px-2.5 py-0.5 text-[11px] font-medium text-white">
                  Hub: {airline.hubs.join(', ')}
                </span>
              </div>
              <div className="p-4">
                <h3 className="font-display text-xl font-bold text-[#1A1A1A]">{airline.name}</h3>
                <p className="mt-0.5 text-xs font-semibold text-[#006CE4]">{airline.country}</p>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#1A1A1A]/75">
                  {airline.tagline}
                </p>
                <p className="mt-2.5 text-[11px] font-semibold text-[#006CE4] group-hover:underline">
                  View picture & full details →
                </p>
              </div>
            </button>
          ))}
        </div>

        {/* Visual Corridor Route Cards with Picture, Caption & Hours of Flight */}
        <div>
          <h3 className="mb-3 font-display text-2xl font-bold text-[#1A1A1A]">
            Popular Flight Routes (Click for Picture, Caption & Flight Hours)
          </h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURED_CORRIDOR_ROUTES.map((route) => (
              <button
                key={route.label}
                type="button"
                onClick={() => {
                  setPreset({
                    origin: route.origin,
                    destination: route.destination,
                    preferredAirline: route.airline,
                  });
                  setModalTarget({ kind: 'route', route });
                }}
                className="roamora-card group overflow-hidden text-left transition-all hover:-translate-y-0.5 hover:border-[#006CE4]"
              >
                <div className="relative h-36 w-full overflow-hidden">
                  <ImageWithFallback
                    src={route.imageUrl}
                    alt={route.label}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A1A]/75 via-transparent to-transparent" />
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#006CE4] px-2.5 py-0.5 text-[11px] font-bold text-white">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {route.flightHours}
                  </span>
                  <p className="absolute bottom-2.5 left-3 right-3 font-display text-lg font-bold text-white">
                    {route.label}
                  </p>
                </div>
                <div className="space-y-1.5 p-4">
                  <p className="line-clamp-2 text-xs text-[#1A1A1A]/80">{route.caption}</p>
                  <div className="flex items-center justify-between pt-1 text-[11px] font-semibold text-[#006CE4]">
                    <span>{route.aircraft}</span>
                    <span>{route.distanceKm.toLocaleString()} km · View Details →</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Regional Airport Directories */}
        <div className="grid gap-5 lg:grid-cols-3">
          {[
            { title: 'Federal & Punjab Airports', items: federalPunjabAirports },
            { title: 'Sindh & Balochistan Airports', items: sindhBalochistanAirports },
            { title: 'KPK & Gilgit-Baltistan Airports', items: kpkGilgitAirports },
          ].map((group) => (
            <div key={group.title} className="roamora-card p-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#006CE4]">
                <Globe2 className="h-4 w-4" aria-hidden="true" />
                {group.title}
              </div>
              <ul className="mt-3 space-y-2">
                {group.items.map((airport) => (
                  <li key={airport.code}>
                    <button
                      type="button"
                      onClick={() =>
                        setPreset((prev) => ({
                          ...prev,
                          destination: airport.code,
                        }))
                      }
                      className="flex w-full items-center justify-between rounded-xl border border-[#D6E2F5] bg-[#F5F8FD] px-3 py-2 text-left text-xs transition-colors hover:border-[#006CE4]"
                    >
                      <span className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#006CE4]" aria-hidden="true" />
                        <span>
                          <strong className="text-[#1A1A1A]">{airport.city}</strong>
                          <span className="block text-[11px] text-[#1A1A1A]/65">{airport.name}</span>
                        </span>
                      </span>
                      <span className="rounded-full border border-[#D6E2F5] bg-white px-2.5 py-0.5 font-bold text-[#006CE4]">
                        {airport.code}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <FlightDetailsModal
        target={modalTarget}
        selectedPilot={selectedPilot}
        onSelectPilot={handleChoosePilot}
        onClose={() => setModalTarget(null)}
        onSearchRoute={handleLaunchRouteSearch}
      />
    </div>
  );
}
