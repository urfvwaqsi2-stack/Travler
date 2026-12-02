import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Building2, MapPin, ShieldCheck } from 'lucide-react';
import { HotelCard } from '../components/cards/HotelCard';
import { SampleBadge } from '../components/common/SampleBadge';
import { SetupNotice } from '../components/common/SetupNotice';
import { HotelSearchForm } from '../components/search/HotelSearchForm';
import { ApiError, apiRequest } from '../lib/api';
import { SAMPLE_HOTELS } from '../lib/sampleData';
import type { HotelSearchInput } from '../../shared/schemas';

export interface LiveHotelOffer {
  offerId: string;
  hotelId: string;
  hotelName: string;
  cityCode: string;
  address?: string;
  roomType: string;
  roomDescription: string;
  checkInDate: string;
  checkOutDate: string;
  totalAmount: number;
  currency: string;
  cancellationPolicy: string;
  available: boolean;
}

export function HotelsSearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [offers, setOffers] = useState<LiveHotelOffer[]>([]);
  const [hotelRegionFilter, setHotelRegionFilter] = useState<
    'ALL' | 'Federal & North' | 'Punjab' | 'Sindh'
  >('ALL');
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [setupInfo, setSetupInfo] = useState<{
    message: string;
    requiredEnv?: string[];
    provider?: string;
  } | null>(null);

  const initialValues: Partial<HotelSearchInput> = {
    cityCode: searchParams.get('cityCode') || 'ISB',
    checkInDate:
      searchParams.get('checkInDate') ||
      new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
    checkOutDate:
      searchParams.get('checkOutDate') ||
      new Date(Date.now() + 18 * 86400000).toISOString().slice(0, 10),
    rooms: Number(searchParams.get('rooms') || 1),
    adults: Number(searchParams.get('adults') || 2),
    children: Number(searchParams.get('children') || 0),
  };

  const executeSearch = async (input: Partial<HotelSearchInput>) => {
    setLoading(true);
    setSearched(true);
    setError(null);
    setSetupInfo(null);
    try {
      const res = await apiRequest<{ offers: LiveHotelOffer[] }>('/api/hotels/search', {
        method: 'POST',
        body: JSON.stringify(input),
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
        setError(err instanceof Error ? err.message : 'Hotel search failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (searchParams.get('cityCode') && searchParams.get('checkInDate')) {
      executeSearch(initialValues);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams.toString()]);

  const handleFormSearch = (validated: HotelSearchInput) => {
    setSearchParams({
      cityCode: validated.cityCode,
      checkInDate: validated.checkInDate,
      checkOutDate: validated.checkOutDate,
      rooms: String(validated.rooms),
      adults: String(validated.adults),
      children: String(validated.children),
    });
  };

  const handleBookOffer = (offer: LiveHotelOffer) => {
    sessionStorage.setItem('roamora_selected_hotel_offer', JSON.stringify(offer));
    navigate(`/checkout/hotel?offerId=${encodeURIComponent(offer.offerId)}`);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="roamora-gradient rounded-3xl border border-[#D6E2F5] p-6 sm:p-10">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#006CE4]">
          <Building2 className="h-4 w-4" aria-hidden="true" />
          Amadeus Self-Service Hotels
        </div>
        <h1 className="mt-2 font-display text-4xl font-bold text-[#1A1A1A] sm:text-5xl">
          Search Live Accommodation
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#1A1A1A]/80">
          Availability, room types, cancellation deadlines, and pricing are retrieved live from the
          accommodation provider.
        </p>
        <div className="roamora-card mt-6 p-6">
          <HotelSearchForm initialValues={initialValues} onSearch={handleFormSearch} />
        </div>
      </div>

      <div className="mt-8 space-y-5">
        {setupInfo && (
          <SetupNotice
            title="Live Hotel Provider Credentials Required"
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
            Checking real-time room availability via Amadeus...
          </div>
        )}

        {!loading && searched && !setupInfo && !error && offers.length === 0 && (
          <div className="roamora-card p-10 text-center text-sm text-[#1A1A1A]/75">
            No live available rooms returned for {initialValues.cityCode} on these dates.
          </div>
        )}

        {offers.map((offer) => (
          <article key={offer.offerId} className="roamora-card flex flex-col justify-between gap-4 p-6 lg:flex-row lg:items-center">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Provider Confirmed Available
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-[#1A1A1A]/70">
                  <MapPin className="h-3.5 w-3.5 text-[#006CE4]" aria-hidden="true" />
                  {offer.cityCode} {offer.address ? `· ${offer.address}` : ''}
                </span>
              </div>
              <h2 className="font-display text-2xl font-bold text-[#1A1A1A]">{offer.hotelName}</h2>
              <p className="text-sm font-semibold text-[#006CE4]">{offer.roomType}</p>
              <p className="text-xs text-[#1A1A1A]/75">{offer.roomDescription}</p>
              <p className="text-xs text-[#1A1A1A]/70">{offer.cancellationPolicy}</p>
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-[#D6E2F5] pt-4 lg:flex-col lg:items-end lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
              <div className="text-right">
                <p className="text-xs uppercase text-[#1A1A1A]/65">
                  {offer.checkInDate} → {offer.checkOutDate}
                </p>
                <p className="font-display text-3xl font-bold text-[#1A1A1A]">
                  {offer.currency} {offer.totalAmount.toFixed(2)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleBookOffer(offer)}
                className="roamora-btn-primary rounded-full px-5 py-2.5 text-sm font-semibold"
              >
                Reserve Room
              </button>
            </div>
          </article>
        ))}
      </div>

      <section className="mt-14 border-t border-[#D6E2F5] pt-10">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-display text-3xl font-bold text-[#1A1A1A]">
              Sample Showcase Properties
            </h2>
            <SampleBadge label="Demo / Sample Data — Not Live Inventory" />
          </div>
          <div className="flex flex-wrap gap-2">
            {(['ALL', 'Federal & North', 'Punjab', 'Sindh'] as const).map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setHotelRegionFilter(filter)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  hotelRegionFilter === filter
                    ? 'bg-[#006CE4] text-white'
                    : 'border border-[#D6E2F5] bg-white text-[#1A1A1A] hover:border-[#8DBCF5]'
                }`}
              >
                {filter === 'ALL' ? 'All Pakistani Hotels' : filter}
              </button>
            ))}
          </div>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SAMPLE_HOTELS.filter((h) => {
            if (hotelRegionFilter === 'ALL') return true;
            if (hotelRegionFilter === 'Federal & North') {
              return ['ISB', 'PEW', 'GIL', 'KDU'].includes(h.city_code);
            }
            if (hotelRegionFilter === 'Punjab') {
              return ['LHE', 'MUX'].includes(h.city_code);
            }
            return ['KHI', 'UET', 'GWD'].includes(h.city_code);
          }).map((hotel) => (
            <HotelCard key={hotel.id} hotel={hotel} />
          ))}
        </div>
      </section>
    </div>
  );
}
