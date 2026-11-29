import { Link } from 'react-router-dom';
import { ArrowUpRight, MapPin } from 'lucide-react';
import type { DestinationRecord } from '../../lib/sampleData';
import { ImageWithFallback } from '../common/ImageWithFallback';
import { SampleBadge } from '../common/SampleBadge';

export function DestinationCard({ destination }: { destination: DestinationRecord }) {
  return (
    <article className="roamora-card group overflow-hidden transition-transform duration-200 hover:-translate-y-1">
      <div className="relative aspect-[16/10] overflow-hidden">
        <ImageWithFallback
          src={destination.image_url}
          alt={`${destination.name}, ${destination.country}`}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex items-center gap-2">
          {destination.is_sample && <SampleBadge label="Sample Guide" />}
          <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-bold text-[#24212A]">
            {destination.iata_city_code}
          </span>
        </div>
      </div>

      <div className="p-5">
        <div className="flex items-center justify-between text-xs font-medium text-[#C13D79]">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            {destination.country}
          </span>
          <span>{destination.region}</span>
        </div>

        <h3 className="mt-1.5 font-display text-2xl font-bold text-[#24212A]">
          {destination.name}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm text-[#24212A]/75">{destination.tagline}</p>

        <div className="mt-4 flex items-center justify-between border-t border-[#F2DCE6] pt-3">
          <div className="text-xs text-[#24212A]/70">
            Sample daily budget:{' '}
            <strong className="text-[#24212A]">
              {destination.currency} {destination.sample_daily_budget}
            </strong>
          </div>
          <Link
            to={`/destinations/${destination.slug}`}
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#C13D79] hover:underline"
          >
            Explore
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
