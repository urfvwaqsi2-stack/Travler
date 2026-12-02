import { Link } from 'react-router-dom';
import { MapPin, Star } from 'lucide-react';
import type { SampleHotelRecord } from '../../lib/sampleData';
import { ImageWithFallback } from '../common/ImageWithFallback';
import { SampleBadge } from '../common/SampleBadge';

export function HotelCard({ hotel }: { hotel: SampleHotelRecord }) {
  return (
    <article className="roamora-card group overflow-hidden">
      <div className="relative aspect-[16/10] overflow-hidden">
        <ImageWithFallback
          src={hotel.image_url}
          alt={hotel.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3">
          <SampleBadge label="Demo / Sample Showcase" />
        </div>
      </div>
      <div className="p-5">
        <div className="flex items-center justify-between text-xs text-[#006CE4]">
          <span className="inline-flex items-center gap-1 font-medium">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            {hotel.city}, {hotel.country}
          </span>
          <span className="inline-flex items-center gap-1 font-bold">
            <Star className="h-3.5 w-3.5 fill-[#8DBCF5] text-[#006CE4]" aria-hidden="true" />
            {hotel.star_rating.toFixed(1)}
          </span>
        </div>

        <h3 className="mt-1.5 font-display text-xl font-bold text-[#1A1A1A]">{hotel.name}</h3>
        <p className="mt-1.5 line-clamp-2 text-sm text-[#1A1A1A]/75">{hotel.description}</p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {hotel.facilities.slice(0, 3).map((facility) => (
            <span
              key={facility}
              className="rounded-full bg-[#F5F8FD] px-2.5 py-0.5 text-[11px] font-medium text-[#1A1A1A]/80 border border-[#D6E2F5]"
            >
              {facility}
            </span>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[#D6E2F5] pt-3">
          <div className="text-xs text-[#1A1A1A]/70">
            Sample rate:{' '}
            <strong className="text-sm text-[#1A1A1A]">
              {hotel.currency} {hotel.sample_nightly_rate}
            </strong>
            /night
          </div>
          <Link
            to={`/hotels/${hotel.id}`}
            className="rounded-full bg-[#D6E6FC]/60 px-3.5 py-1.5 text-xs font-semibold text-[#006CE4] hover:bg-[#D6E6FC]"
          >
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}
