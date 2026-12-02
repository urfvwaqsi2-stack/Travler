import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { DestinationCard } from '../components/cards/DestinationCard';
import { SampleBadge } from '../components/common/SampleBadge';
import { apiRequest } from '../lib/api';
import { SAMPLE_DESTINATIONS, type DestinationRecord } from '../lib/sampleData';

export function DestinationsPage() {
  const [destinations, setDestinations] = useState<DestinationRecord[]>(SAMPLE_DESTINATIONS);
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState('All');

  useEffect(() => {
    apiRequest<{ destinations: DestinationRecord[] }>('/api/destinations')
      .then((res) => {
        if (res.destinations?.length) setDestinations(res.destinations);
      })
      .catch(() => {
        // Fallback to clearly labeled sample catalog
      });
  }, []);

  const regions = useMemo(
    () => ['All', ...Array.from(new Set(destinations.map((d) => d.region)))],
    [destinations],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return destinations.filter((d) => {
      const matchesRegion = region === 'All' || d.region === region;
      const matchesQuery =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.country.toLowerCase().includes(q) ||
        d.tagline.toLowerCase().includes(q);
      return matchesRegion && matchesQuery;
    });
  }, [destinations, query, region]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-bold uppercase tracking-widest text-[#006CE4]">
              TripWise Atlas
            </span>
            <SampleBadge label="Demo / Sample Destination Guides" />
          </div>
          <h1 className="mt-2 font-display text-4xl font-bold text-[#1A1A1A] sm:text-5xl">
            Curated Destinations
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#1A1A1A]/75">
            Explore inspiration guides and sample budgets, then launch live flight or hotel searches
            directly for any destination.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#006CE4]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter city or country..."
            aria-label="Filter destinations"
            className="w-full rounded-full border border-[#D6E2F5] bg-[#F5F8FD] py-2.5 pl-10 pr-4 text-sm text-[#1A1A1A] focus:border-[#006CE4] focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {regions.map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRegion(r)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
              region === r
                ? 'bg-[#006CE4] text-white'
                : 'border border-[#D6E2F5] bg-white text-[#1A1A1A] hover:border-[#8DBCF5]'
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="roamora-card mt-10 p-10 text-center">
          <p className="text-sm text-[#1A1A1A]/75">No destinations matched "{query}".</p>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((dest) => (
            <DestinationCard key={dest.id} destination={dest} />
          ))}
        </div>
      )}
    </div>
  );
}
