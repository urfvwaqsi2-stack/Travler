import { useEffect } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  Info,
  Luggage,
  MapPin,
  Plane,
  ShieldCheck,
  Sparkles,
  Star,
  UserCheck,
  X,
} from 'lucide-react';
import {
  FEATURED_AIRLINES,
  type AirlineOption,
  type CorridorRouteOption,
  type PilotProfile,
} from '../../../shared/travelCatalog';
import {
  formatFlightDuration,
  getAirportLabel,
  getFlightVisualInfo,
  getPilotsForAirline,
} from '../../lib/flightFormatting';
import { ImageWithFallback } from '../common/ImageWithFallback';

export interface FlightOfferDetailData {
  id: string;
  provider: 'duffel';
  totalAmount: number;
  currency: string;
  expiresAt: string;
  ownerName: string;
  ownerCode: string;
  cabinClass: string;
  baggageSummary: string;
  refundable: boolean;
  changeable?: boolean;
  cancellationSummary: string;
  passengerIds: string[];
  slices: Array<{
    originIata: string;
    destinationIata: string;
    duration: string;
    stops: number;
    segments: Array<{
      airlineName: string;
      airlineCode?: string;
      flightNumber: string;
      originIata: string;
      originCity?: string;
      destinationIata: string;
      destinationCity?: string;
      departingAt: string;
      arrivingAt: string;
      duration?: string;
      aircraft?: string;
    }>;
  }>;
}

export type FlightModalTarget =
  | { kind: 'offer'; offer: FlightOfferDetailData }
  | { kind: 'route'; route: CorridorRouteOption }
  | { kind: 'airline'; airline: AirlineOption }
  | { kind: 'pilot'; pilot: PilotProfile };

interface FlightDetailsModalProps {
  target: FlightModalTarget | null;
  selectedPilot?: PilotProfile | null;
  onSelectPilot?: (pilot: PilotProfile) => void;
  onClose: () => void;
  onBookOffer?: (offer: FlightOfferDetailData) => void;
  onSearchRoute?: (params: { origin: string; destination: string; airline: string }) => void;
}

export function FlightDetailsModal({
  target,
  selectedPilot,
  onSelectPilot,
  onClose,
  onBookOffer,
  onSearchRoute,
}: FlightDetailsModalProps) {
  useEffect(() => {
    if (!target) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [target, onClose]);

  if (!target) return null;

  let imageUrl = '';
  let caption = '';
  let heading = '';
  let subheading = '';
  let hoursLabel = '';
  let relevantAirlineCode = '';

  if (target.kind === 'offer') {
    const firstSlice = target.offer.slices[0];
    const firstSeg = firstSlice?.segments[0];
    const lastSeg = firstSlice?.segments[firstSlice.segments.length - 1];
    hoursLabel = formatFlightDuration(
      firstSlice?.duration,
      firstSeg?.departingAt,
      lastSeg?.arrivingAt,
    );
    relevantAirlineCode = target.offer.ownerCode || firstSeg?.airlineCode || '';
    const visual = getFlightVisualInfo({
      airlineCode: relevantAirlineCode,
      ownerName: target.offer.ownerName,
      originIata: firstSlice?.originIata,
      destinationIata: firstSlice?.destinationIata,
      cabinClass: target.offer.cabinClass,
      durationLabel: hoursLabel,
    });
    imageUrl = visual.imageUrl;
    caption = visual.caption;
    heading = `${target.offer.ownerName} (${firstSlice?.originIata || ''} → ${firstSlice?.destinationIata || ''})`;
    subheading = `${target.offer.cabinClass} · ${target.offer.baggageSummary}`;
  } else if (target.kind === 'route') {
    const airlineInfo = FEATURED_AIRLINES.find((a) => a.code === target.route.airline);
    relevantAirlineCode = target.route.airline;
    imageUrl = target.route.imageUrl;
    caption = target.route.caption;
    heading = target.route.label;
    subheading = `${getAirportLabel(target.route.origin)} → ${getAirportLabel(target.route.destination)}${
      airlineInfo ? ` · ${airlineInfo.shortName}` : ''
    }`;
    hoursLabel = target.route.flightHours;
  } else if (target.kind === 'airline') {
    relevantAirlineCode = target.airline.code;
    imageUrl = target.airline.imageUrl;
    caption = target.airline.imageCaption;
    heading = `${target.airline.name} (${target.airline.code})`;
    subheading = `${target.airline.country} · Primary Hub(s): ${target.airline.hubs.join(', ')}`;
    hoursLabel = '2h 00m – 14h+ depending on route';
  } else {
    relevantAirlineCode = target.pilot.airlineCode;
    imageUrl = target.pilot.avatarUrl;
    caption = `${target.pilot.name} (${target.pilot.pronouns}) — ${target.pilot.rank} at ${target.pilot.airlineName} with ${target.pilot.yearsExperience} years of experience and ${target.pilot.flightHoursLogged} logged flight hours.`;
    heading = target.pilot.name;
    subheading = `${target.pilot.rank} · ${target.pilot.airlineName} (${target.pilot.airlineCode})`;
    hoursLabel = target.pilot.flightHoursLogged;
  }

  const matchingPilots = getPilotsForAirline(relevantAirlineCode).slice(0, 2);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={heading}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1A1A]/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="roamora-card relative max-h-[90vh] w-full max-w-3xl overflow-y-auto bg-white"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close flight details"
          className="absolute right-4 top-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#1A1A1A] shadow hover:bg-[#D6E6FC]"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Flight / Pilot Picture + Caption */}
        <figure className="relative">
          <div className="relative h-60 w-full overflow-hidden sm:h-72">
            <ImageWithFallback
              src={imageUrl}
              alt={heading}
              className={`h-full w-full object-cover ${target.kind === 'pilot' ? 'object-top' : ''}`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A1A]/85 via-[#1A1A1A]/25 to-transparent" />
            <div className="absolute bottom-4 left-5 right-5 text-white">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#006CE4] px-3 py-1 text-xs font-bold text-white">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {target.kind === 'pilot'
                    ? `Flight Hours Logged: ${hoursLabel}`
                    : `Hours of Flight: ${hoursLabel}`}
                </span>
                {target.kind === 'offer' ? (
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur">
                    Live Duffel Offer
                  </span>
                ) : target.kind === 'pilot' ? (
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur">
                    {target.pilot.yearsExperience} Years Experience · {target.pilot.pronouns}
                  </span>
                ) : (
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur">
                    Carrier & Route Guide
                  </span>
                )}
              </div>
              <h2 className="font-display text-2xl font-bold sm:text-3xl">{heading}</h2>
              <p className="mt-0.5 text-xs text-white/90 sm:text-sm">{subheading}</p>
            </div>
          </div>

          <figcaption className="flex items-start gap-2 border-b border-[#D6E2F5] bg-[#F5F8FD] px-5 py-3 text-xs text-[#1A1A1A]/85">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#006CE4]" aria-hidden="true" />
            <span>
              <strong>Caption:</strong> {caption}
            </span>
          </figcaption>
        </figure>

        {/* Body Details */}
        <div className="space-y-5 p-6">
          {target.kind === 'pilot' && (
            <>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#D6E2F5] bg-[#F5F8FD] p-3.5">
                  <p className="text-[11px] font-bold uppercase text-[#006CE4]">Experience</p>
                  <p className="mt-1 text-sm font-bold text-[#1A1A1A]">
                    {target.pilot.yearsExperience} Years
                  </p>
                </div>
                <div className="rounded-2xl border border-[#D6E2F5] bg-[#F5F8FD] p-3.5">
                  <p className="text-[11px] font-bold uppercase text-[#006CE4]">Flight Hours</p>
                  <p className="mt-1 text-sm font-bold text-[#1A1A1A]">
                    {target.pilot.flightHoursLogged}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#D6E2F5] bg-[#F5F8FD] p-3.5">
                  <p className="text-[11px] font-bold uppercase text-[#006CE4]">Traveler Rating</p>
                  <p className="mt-1 inline-flex items-center gap-1 text-sm font-bold text-[#1A1A1A]">
                    <Star className="h-4 w-4 fill-[#8DBCF5] text-[#006CE4]" aria-hidden="true" />
                    {target.pilot.rating.toFixed(1)} / 5.0
                  </p>
                </div>
              </div>

              <div className="space-y-3 rounded-2xl border border-[#D6E2F5] bg-[#F5F8FD] p-4 text-xs text-[#1A1A1A]/85">
                <p>
                  <strong className="text-[#006CE4]">Specialty:</strong> {target.pilot.specialty}
                </p>
                <p>
                  <strong className="text-[#006CE4]">Aircraft Type Ratings:</strong>{' '}
                  {target.pilot.aircraftRatings.join(' · ')}
                </p>
                <p>
                  <strong className="text-[#006CE4]">Cockpit Languages:</strong>{' '}
                  {target.pilot.languages.join(', ')}
                </p>
                <p className="leading-relaxed">{target.pilot.bio}</p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-[11px] text-[#1A1A1A]/65">
                  Sample crew preference profile — airline assigns final operating crew before departure.
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-full border border-[#D6E2F5] px-5 py-2.5 text-xs font-semibold text-[#1A1A1A]"
                  >
                    Close
                  </button>
                  {onSelectPilot && (
                    <button
                      type="button"
                      onClick={() => {
                        onSelectPilot(target.pilot);
                        onClose();
                      }}
                      className="roamora-btn-primary inline-flex items-center gap-1.5 rounded-full px-6 py-2.5 text-sm font-semibold"
                    >
                      <UserCheck className="h-4 w-4" aria-hidden="true" />
                      {selectedPilot?.id === target.pilot.id
                        ? 'Selected for Your Flight'
                        : 'Choose This Pilot'}
                    </button>
                  )}
                </div>
              </div>
            </>
          )}

          {target.kind === 'offer' && (
            <>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#D6E2F5] bg-[#F5F8FD] p-3.5">
                  <p className="text-[11px] font-bold uppercase text-[#006CE4]">Hours of Flight</p>
                  <p className="mt-1 text-sm font-bold text-[#1A1A1A]">{hoursLabel}</p>
                </div>
                <div className="rounded-2xl border border-[#D6E2F5] bg-[#F5F8FD] p-3.5">
                  <p className="text-[11px] font-bold uppercase text-[#006CE4]">Baggage</p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-[#1A1A1A]">
                    <Luggage className="h-3.5 w-3.5 shrink-0 text-[#006CE4]" aria-hidden="true" />
                    {target.offer.baggageSummary}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#D6E2F5] bg-[#F5F8FD] p-3.5">
                  <p className="text-[11px] font-bold uppercase text-[#006CE4]">Revalidated Fare</p>
                  <p className="mt-1 font-display text-2xl font-bold text-[#1A1A1A]">
                    {target.offer.currency} {target.offer.totalAmount.toFixed(2)}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {target.offer.slices.map((slice, sIdx) => {
                  const sliceDuration = formatFlightDuration(
                    slice.duration,
                    slice.segments[0]?.departingAt,
                    slice.segments[slice.segments.length - 1]?.arrivingAt,
                  );
                  return (
                    <div
                      key={sIdx}
                      className="space-y-3 rounded-2xl border border-[#D6E2F5] bg-white p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D6E2F5] pb-2.5">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-[#006CE4]">
                          <Plane className="h-3.5 w-3.5" aria-hidden="true" />
                          {sIdx === 0 ? 'Outbound Journey' : 'Return Journey'} · {slice.originIata} →{' '}
                          {slice.destinationIata}
                        </span>
                        <span className="text-xs font-semibold text-[#1A1A1A]">
                          Total Duration: {sliceDuration} ·{' '}
                          {slice.stops === 0 ? 'Nonstop' : `${slice.stops} stop(s)`}
                        </span>
                      </div>

                      <div className="space-y-2.5">
                        {slice.segments.map((seg, segIdx) => {
                          const segHours = formatFlightDuration(
                            seg.duration,
                            seg.departingAt,
                            seg.arrivingAt,
                          );
                          return (
                            <div
                              key={segIdx}
                              className="rounded-xl border border-[#D6E2F5] bg-[#F5F8FD] p-3 text-xs"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-bold text-[#1A1A1A]">
                                  {seg.airlineName} · {seg.flightNumber}
                                  {seg.aircraft ? ` · ${seg.aircraft}` : ''}
                                </span>
                                <span className="inline-flex items-center gap-1 font-semibold text-[#006CE4]">
                                  <Clock className="h-3 w-3" aria-hidden="true" />
                                  Leg Time: {segHours}
                                </span>
                              </div>
                              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                                <div>
                                  <p className="font-semibold text-[#1A1A1A]">
                                    Depart: {seg.originIata}{' '}
                                    {seg.originCity ? `(${seg.originCity})` : ''}
                                  </p>
                                  <p className="text-[#1A1A1A]/70">
                                    {seg.departingAt
                                      ? new Date(seg.departingAt).toLocaleString()
                                      : 'Time confirmed by carrier'}
                                  </p>
                                </div>
                                <div>
                                  <p className="font-semibold text-[#1A1A1A]">
                                    Arrive: {seg.destinationIata}{' '}
                                    {seg.destinationCity ? `(${seg.destinationCity})` : ''}
                                  </p>
                                  <p className="text-[#1A1A1A]/70">
                                    {seg.arrivingAt
                                      ? new Date(seg.arrivingAt).toLocaleString()
                                      : 'Time confirmed by carrier'}
                                  </p>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-start gap-2 rounded-2xl border border-[#D6E2F5] bg-[#F5F8FD] p-4 text-xs text-[#1A1A1A]/80">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#006CE4]" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#1A1A1A]">
                    {target.offer.refundable ? 'Refundable Fare' : 'Non-refundable Fare'}
                    {target.offer.changeable ? ' · Changes Allowed' : ''}
                  </p>
                  <p className="mt-0.5">{target.offer.cancellationSummary}</p>
                </div>
              </div>
            </>
          )}

          {target.kind === 'route' && (
            <>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#D6E2F5] bg-[#F5F8FD] p-3.5">
                  <p className="text-[11px] font-bold uppercase text-[#006CE4]">Typical Flight Hours</p>
                  <p className="mt-1 text-sm font-bold text-[#1A1A1A]">{target.route.flightHours}</p>
                </div>
                <div className="rounded-2xl border border-[#D6E2F5] bg-[#F5F8FD] p-3.5">
                  <p className="text-[11px] font-bold uppercase text-[#006CE4]">Route Distance</p>
                  <p className="mt-1 text-sm font-bold text-[#1A1A1A]">
                    {target.route.distanceKm.toLocaleString()} km
                  </p>
                </div>
                <div className="rounded-2xl border border-[#D6E2F5] bg-[#F5F8FD] p-3.5">
                  <p className="text-[11px] font-bold uppercase text-[#006CE4]">Typical Aircraft</p>
                  <p className="mt-1 text-xs font-bold text-[#1A1A1A]">{target.route.aircraft}</p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#D6E2F5] bg-[#F5F8FD] p-4 text-xs text-[#1A1A1A]/80">
                <p className="flex items-center gap-1.5 font-semibold text-[#006CE4]">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  Airports & Schedule Note
                </p>
                <p className="mt-1">
                  Departure: <strong>{getAirportLabel(target.route.origin)}</strong> → Arrival:{' '}
                  <strong>{getAirportLabel(target.route.destination)}</strong>. Live departure
                  times, exact flight duration, baggage rules, and ticket pricing are fetched in
                  real time from Duffel when you launch a search.
                </p>
              </div>
            </>
          )}

          {target.kind === 'airline' && (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#D6E2F5] bg-[#F5F8FD] p-3.5">
                  <p className="text-[11px] font-bold uppercase text-[#006CE4]">Typical Fleet</p>
                  <p className="mt-1 text-sm font-bold text-[#1A1A1A]">
                    {target.airline.typicalAircraft}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#D6E2F5] bg-[#F5F8FD] p-3.5">
                  <p className="text-[11px] font-bold uppercase text-[#006CE4]">Baggage & Tariff</p>
                  <p className="mt-1 text-xs font-medium text-[#1A1A1A]/80">
                    {target.airline.baggageNote}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#D6E2F5] bg-[#F5F8FD] p-4">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase text-[#006CE4]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Onboard Experience Highlights
                </p>
                <ul className="mt-2 space-y-1.5 text-xs text-[#1A1A1A]/85">
                  {target.airline.cabinHighlights.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#006CE4]" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}

          {/* Choose Experienced Pilot (shown for offers, routes, and airlines) */}
          {target.kind !== 'pilot' && matchingPilots.length > 0 && (
            <div className="space-y-3 rounded-2xl border border-[#D6E2F5] bg-[#F5F8FD] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#006CE4]">
                  <Award className="h-4 w-4" aria-hidden="true" />
                  Choose Experienced Pilot Preference (Sample Roster)
                </p>
                {selectedPilot && (
                  <span className="text-[11px] font-semibold text-emerald-700">
                    Selected: {selectedPilot.name}
                  </span>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {matchingPilots.map((pilot) => {
                  const isChosen = selectedPilot?.id === pilot.id;
                  return (
                    <div
                      key={pilot.id}
                      className={`flex items-start gap-3 rounded-xl border p-3 text-xs transition-colors ${
                        isChosen
                          ? 'border-[#006CE4] bg-white shadow-xs'
                          : 'border-[#D6E2F5] bg-white/80'
                      }`}
                    >
                      <ImageWithFallback
                        src={pilot.avatarUrl}
                        alt={pilot.name}
                        className="h-12 w-12 shrink-0 rounded-full object-cover object-top"
                      />
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-1">
                          <p className="truncate font-bold text-[#1A1A1A]">{pilot.name}</p>
                          <span className="shrink-0 font-bold text-[#006CE4]">
                            ★ {pilot.rating.toFixed(1)}
                          </span>
                        </div>
                        <p className="text-[11px] font-semibold text-[#006CE4]">
                          {pilot.yearsExperience} yrs · {pilot.flightHoursLogged}
                        </p>
                        <p className="line-clamp-2 text-[11px] text-[#1A1A1A]/75">
                          {pilot.specialty}
                        </p>
                        {onSelectPilot && (
                          <button
                            type="button"
                            onClick={() => onSelectPilot(pilot)}
                            className={`mt-1 inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold ${
                              isChosen
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                : 'bg-[#D6E6FC]/60 text-[#006CE4] hover:bg-[#D6E6FC]'
                            }`}
                          >
                            {isChosen ? (
                              <>
                                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                                Chosen Pilot
                              </>
                            ) : (
                              'Choose Pilot'
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Action Footer */}
          {target.kind === 'offer' && (
            <div className="flex flex-wrap justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-[#D6E2F5] px-5 py-2.5 text-xs font-semibold text-[#1A1A1A]"
              >
                Back to Offers
              </button>
              {onBookOffer && (
                <button
                  type="button"
                  onClick={() => onBookOffer(target.offer)}
                  className="roamora-btn-primary rounded-full px-6 py-2.5 text-sm font-semibold"
                >
                  Select & Book ({target.offer.currency} {target.offer.totalAmount.toFixed(2)})
                </button>
              )}
            </div>
          )}

          {target.kind === 'route' && (
            <div className="flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-[#D6E2F5] px-5 py-2.5 text-xs font-semibold text-[#1A1A1A]"
              >
                Close Preview
              </button>
              {onSearchRoute && (
                <button
                  type="button"
                  onClick={() =>
                    onSearchRoute({
                      origin: target.route.origin,
                      destination: target.route.destination,
                      airline: target.route.airline,
                    })
                  }
                  className="roamora-btn-primary inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold"
                >
                  <Plane className="h-4 w-4" aria-hidden="true" />
                  Search Live Fares ({target.route.origin} → {target.route.destination})
                </button>
              )}
            </div>
          )}

          {target.kind === 'airline' && (
            <div className="flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-[#D6E2F5] px-5 py-2.5 text-xs font-semibold text-[#1A1A1A]"
              >
                Close
              </button>
              {onSearchRoute && (
                <button
                  type="button"
                  onClick={() =>
                    onSearchRoute({
                      origin: target.airline.hubs[0] === 'ISB' ? 'KHI' : 'ISB',
                      destination: target.airline.hubs[0] || 'LHE',
                      airline: target.airline.code,
                    })
                  }
                  className="roamora-btn-primary inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold"
                >
                  <Plane className="h-4 w-4" aria-hidden="true" />
                  Search {target.airline.shortName} Flights
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
