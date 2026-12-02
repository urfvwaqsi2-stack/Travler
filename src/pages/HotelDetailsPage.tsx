import { Link, useParams } from 'react-router-dom';
import { Building2, Check, MapPin, Star } from 'lucide-react';
import { ImageWithFallback } from '../components/common/ImageWithFallback';
import { SampleBadge } from '../components/common/SampleBadge';
import { SetupNotice } from '../components/common/SetupNotice';
import { SAMPLE_HOTELS } from '../lib/sampleData';

export function HotelDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const sampleHotel = SAMPLE_HOTELS.find((h) => h.id === id);

  if (!sampleHotel) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14 text-center">
        <div className="roamora-card p-8">
          <h1 className="font-display text-3xl font-bold text-[#1A1A1A]">Property Not Found</h1>
          <p className="mt-2 text-sm text-[#1A1A1A]/75">
            Live hotel offers must be searched via the Amadeus Hotel Search page so availability and
            pricing stay verified.
          </p>
          <Link
            to="/hotels"
            className="roamora-btn-primary mt-5 inline-block rounded-full px-6 py-2.5 text-sm font-semibold"
          >
            Go to Live Hotel Search
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="roamora-card overflow-hidden">
        <div className="relative h-72 sm:h-96">
          <ImageWithFallback
            src={sampleHotel.image_url}
            alt={sampleHotel.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute left-5 top-5">
            <SampleBadge label="Demo / Sample Hotel Showcase" />
          </div>
        </div>

        <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[2fr_1fr]">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#006CE4]">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-4 w-4" aria-hidden="true" />
                {sampleHotel.address}
              </span>
              <span className="inline-flex items-center gap-1">
                <Star className="h-4 w-4 fill-[#8DBCF5]" aria-hidden="true" />
                {sampleHotel.star_rating.toFixed(1)}
              </span>
            </div>

            <h1 className="font-display text-4xl font-bold text-[#1A1A1A]">{sampleHotel.name}</h1>
            <p className="text-sm leading-relaxed text-[#1A1A1A]/80">{sampleHotel.description}</p>

            <div>
              <h2 className="font-display text-2xl font-bold text-[#1A1A1A]">Amenities</h2>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {sampleHotel.facilities.map((facility) => (
                  <li
                    key={facility}
                    className="flex items-center gap-2 rounded-xl border border-[#D6E2F5] bg-[#F5F8FD] px-3.5 py-2 text-sm"
                  >
                    <Check className="h-4 w-4 text-[#006CE4]" aria-hidden="true" />
                    {facility}
                  </li>
                ))}
              </ul>
            </div>

            <SetupNotice
              title="Sample Showcase Only — Live Booking Requires Amadeus Hotel API"
              message="This card illustrates TripWise's hotel detail layout using clearly labeled sample data. To check real room availability, live nightly prices, and book a confirmed stay in this city, launch a live search."
              requiredEnv={['AMADEUS_CLIENT_ID', 'AMADEUS_CLIENT_SECRET']}
              provider="amadeus"
            />
          </div>

          <aside className="h-fit space-y-4 rounded-2xl border border-[#D6E2F5] bg-[#F5F8FD] p-6">
            <SampleBadge label="Illustrative Sample Rate" />
            <div>
              <p className="text-xs uppercase text-[#1A1A1A]/65">Sample Nightly Rate</p>
              <p className="font-display text-4xl font-bold text-[#1A1A1A]">
                {sampleHotel.currency} {sampleHotel.sample_nightly_rate}
              </p>
            </div>
            <p className="text-xs text-[#1A1A1A]/75">{sampleHotel.cancellation_policy}</p>
            <Link
              to={`/hotels?cityCode=${sampleHotel.city_code}`}
              className="roamora-btn-primary inline-flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold"
            >
              <Building2 className="h-4 w-4" aria-hidden="true" />
              Check Live Availability in {sampleHotel.city_code}
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}
