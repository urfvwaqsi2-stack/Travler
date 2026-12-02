import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, Clock, Eye, Luggage, Plane, RefreshCw } from 'lucide-react';
import { ImageWithFallback } from '../components/common/ImageWithFallback';
import { SetupNotice } from '../components/common/SetupNotice';
import {
  FlightDetailsModal,
  type FlightModalTarget,
  type FlightOfferDetailData,
} from '../components/flights/FlightDetailsModal';
import { FlightSearchForm } from '../components/search/FlightSearchForm';
import { ApiError, apiRequest } from '../lib/api';
import { formatFlightDuration, getFlightVisualInfo, getSavedPreferredPilot, savePreferredPilot } from '../lib/flightFormatting';
import type { FlightSearchInput } from '../../shared/schemas';
import type { PilotProfile } from '../../shared/travelCatalog';

export type FlightOfferView = FlightOfferDetailData;

export function FlightResultsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [offers, setOffers] = useState<FlightOfferView[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedModal, setSelectedModal] = useState<FlightModalTarget | null>(null);
  const [selectedPilot, setSelectedPilot] = useState<PilotProfile | null>(() =>
    getSavedPreferredPilot(),
  );
  const [setupInfo, setSetupInfo] = useState<{
    message: string;
    requiredEnv?: string[];
    provider?: string;
  } | null>(null);

  const initialQuery: Partial<FlightSearchInput> = {
    origin: searchParams.get('origin') || 'KHI',
    destination: searchParams.get('destination') || 'ISB',
    departureDate:
      searchParams.get('departureDate') ||
      new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
    returnDate: searchParams.get('returnDate') || undefined,
    tripType: (searchParams.get('tripType') as 'one_way' | 'round_trip') || 'round_trip',
    passengers: Number(searchParams.get('passengers') || 1),
    cabinClass:
      (searchParams.get('cabinClass') as FlightSearchInput['cabinClass']) || 'economy',
    preferredAirline: searchParams.get('airline') || '',
  };

  const runSearch = async (payload: Partial<FlightSearchInput>) => {
    setLoading(true);
    setError(null);
    setSetupInfo(null);
    try {
      const res = await apiRequest<{ offers: FlightOfferView[] }>('/api/flights/search', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setOffers(res.offers || []);
    } catch (err) {
      setOffers([]);
      if (err instanceof ApiError && err.status === 503 && err.configured === false) {
        setSetupInfo({
          message: err.message,
          requiredEnv: err.requiredEnv,
          provider: err.provider,
        });
      } else {
        setError(err instanceof Error ? err.message : 'Flight search failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (searchParams.get('origin') && searchParams.get('destination')) {
      runSearch(initialQuery);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams.toString()]);

  const handleResearch = (validated: FlightSearchInput) => {
    const next = new URLSearchParams({
      origin: validated.origin,
      destination: validated.destination,
      departureDate: validated.departureDate,
      tripType: validated.tripType,
      passengers: String(validated.passengers),
      cabinClass: validated.cabinClass,
    });
    if (validated.returnDate) next.set('returnDate', validated.returnDate);
    if (validated.preferredAirline) next.set('airline', validated.preferredAirline);
    setSearchParams(next);
  };

  const handleSelectOffer = (offer: FlightOfferView) => {
    sessionStorage.setItem('roamora_selected_flight_offer', JSON.stringify(offer));
    navigate(`/checkout/flight?offerId=${encodeURIComponent(offer.id)}`);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="roamora-card p-5 sm:p-6">
        <FlightSearchForm initialValues={initialQuery} onSearch={handleResearch} compact />
      </div>

      <div className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="font-display text-3xl font-bold text-[#1A1A1A]">
            Flight Offers ({initialQuery.origin} → {initialQuery.destination}
            {initialQuery.preferredAirline ? ` · ${initialQuery.preferredAirline}` : ''})
          </h1>
          <button
            type="button"
            onClick={() => runSearch(initialQuery)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D6E2F5] px-4 py-1.5 text-xs font-semibold text-[#006CE4] hover:bg-[#F5F8FD]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh Live Fares
          </button>
        </div>

        {selectedPilot && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D6E2F5] bg-[#F5F8FD] px-4 py-2.5 text-xs">
            <div className="flex items-center gap-2.5">
              <ImageWithFallback
                src={selectedPilot.avatarUrl}
                alt={selectedPilot.name}
                className="h-8 w-8 rounded-full object-cover object-top"
              />
              <span>
                <strong>Preferred Pilot:</strong> {selectedPilot.name} ({selectedPilot.pronouns}) ·{' '}
                {selectedPilot.yearsExperience} yrs · {selectedPilot.flightHoursLogged}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedPilot(null);
                savePreferredPilot(null);
              }}
              className="font-semibold text-[#006CE4] hover:underline"
            >
              Clear
            </button>
          </div>
        )}

        {setupInfo && (
          <SetupNotice
            title="Duffel Flight API Credentials Required"
            message={setupInfo.message}
            requiredEnv={setupInfo.requiredEnv}
            provider={setupInfo.provider}
          />
        )}

        {error && (
          <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            {error}
          </div>
        )}

        {loading && (
          <div className="roamora-card p-10 text-center text-sm font-medium text-[#006CE4]">
            Querying live airline schedules and fares from Duffel...
          </div>
        )}

        {!loading && !setupInfo && !error && offers.length === 0 && (
          <div className="roamora-card p-10 text-center text-sm text-[#1A1A1A]/75">
            No live flight offers were returned for this route and date. Try adjusting your dates or
            nearby IATA airports.
          </div>
        )}

        <div className="space-y-4">
          {offers.map((offer) => {
            const firstSlice = offer.slices[0];
            const firstSeg = firstSlice?.segments[0];
            const lastSeg = firstSlice?.segments[firstSlice.segments.length - 1];
            const flightHours = formatFlightDuration(
              firstSlice?.duration,
              firstSeg?.departingAt,
              lastSeg?.arrivingAt,
            );
            const visual = getFlightVisualInfo({
              airlineCode: offer.ownerCode || firstSeg?.airlineCode,
              ownerName: offer.ownerName,
              originIata: firstSlice?.originIata,
              destinationIata: firstSlice?.destinationIata,
              cabinClass: offer.cabinClass,
              durationLabel: flightHours,
            });

            return (
              <article
                key={offer.id}
                onClick={() => setSelectedModal({ kind: 'offer', offer })}
                className="roamora-card cursor-pointer overflow-hidden p-5 transition-all hover:border-[#006CE4] sm:p-6"
              >
                <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                  <div className="relative h-36 w-full shrink-0 overflow-hidden rounded-2xl border border-[#D6E2F5] lg:h-40 lg:w-52">
                    <ImageWithFallback
                      src={visual.imageUrl}
                      alt={`${offer.ownerName} flight to ${firstSlice?.destinationIata || ''}`}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-[#1A1A1A]/80 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {flightHours}
                    </span>
                  </div>

                  <div className="flex-1 space-y-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D6E6FC]/60 px-3 py-1 text-xs font-bold text-[#006CE4]">
                        <Plane className="h-3.5 w-3.5" aria-hidden="true" />
                        {offer.ownerName}
                      </span>
                      <span className="rounded-full border border-[#D6E2F5] px-2.5 py-0.5 text-xs font-medium">
                        {offer.cabinClass}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-[#1A1A1A]/75">
                        <Luggage className="h-3.5 w-3.5 text-[#006CE4]" aria-hidden="true" />
                        {offer.baggageSummary}
                      </span>
                    </div>

                    <p className="text-xs text-[#1A1A1A]/75">{visual.caption}</p>

                    {offer.slices.map((slice, idx) => {
                      const sliceHours = formatFlightDuration(
                        slice.duration,
                        slice.segments[0]?.departingAt,
                        slice.segments[slice.segments.length - 1]?.arrivingAt,
                      );
                      return (
                        <div
                          key={idx}
                          className="flex flex-wrap items-center gap-4 rounded-xl bg-[#F5F8FD] px-4 py-3 text-sm"
                        >
                          <div>
                            <p className="font-bold text-[#1A1A1A]">{slice.originIata}</p>
                            <p className="text-xs text-[#1A1A1A]/70">
                              {slice.segments[0]?.departingAt
                                ? new Date(slice.segments[0].departingAt).toLocaleString()
                                : ''}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 text-xs font-semibold text-[#006CE4]">
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                            <span>
                              {slice.stops === 0 ? 'Nonstop' : `${slice.stops} stop(s)`} · {sliceHours}
                            </span>
                          </div>
                          <div>
                            <p className="font-bold text-[#1A1A1A]">{slice.destinationIata}</p>
                            <p className="text-xs text-[#1A1A1A]/70">
                              {slice.segments[slice.segments.length - 1]?.arrivingAt
                                ? new Date(
                                    slice.segments[slice.segments.length - 1].arrivingAt,
                                  ).toLocaleString()
                                : ''}
                            </p>
                          </div>
                        </div>
                      );
                    })}

                    <p className="text-xs text-[#1A1A1A]/70">{offer.cancellationSummary}</p>
                  </div>

                  <div
                    className="flex flex-row items-center justify-between gap-3 border-t border-[#D6E2F5] pt-4 lg:flex-col lg:items-end lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="text-right">
                      <p className="text-xs font-medium uppercase text-[#1A1A1A]/65">Total Fare</p>
                      <p className="font-display text-3xl font-bold text-[#1A1A1A]">
                        {offer.currency} {offer.totalAmount.toFixed(2)}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2 lg:flex-col lg:items-end">
                      <button
                        type="button"
                        onClick={() => setSelectedModal({ kind: 'offer', offer })}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#8DBCF5] bg-[#F5F8FD] px-4 py-2 text-xs font-semibold text-[#006CE4] hover:bg-[#D6E6FC]/40"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        View Picture & Details
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectOffer(offer)}
                        className="roamora-btn-primary rounded-full px-5 py-2.5 text-sm font-semibold"
                      >
                        Select & Book
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-8 text-center">
          <Link to="/flights" className="text-sm font-semibold text-[#006CE4] hover:underline">
            Modify search criteria
          </Link>
        </div>
      </div>

      <FlightDetailsModal
        target={selectedModal}
        selectedPilot={selectedPilot}
        onSelectPilot={(pilot) => {
          setSelectedPilot(pilot);
          savePreferredPilot(pilot);
        }}
        onClose={() => setSelectedModal(null)}
        onBookOffer={(offer) => {
          setSelectedModal(null);
          handleSelectOffer(offer);
        }}
      />
    </div>
  );
}
