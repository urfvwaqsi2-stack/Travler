import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Info, MapPin, Star, Utensils, X } from 'lucide-react';
import { PAKISTAN_RESTAURANTS, type PakistanRestaurant } from '../../shared/pakistanCatalog';
import { ImageWithFallback } from '../components/common/ImageWithFallback';
import { SampleBadge } from '../components/common/SampleBadge';
import { useAuth } from '../contexts/AuthContext';

export function PakistanRestaurantsPage() {
  const { user } = useAuth();
  const [cityFilter, setCityFilter] = useState<string>('ALL');
  const [selected, setSelected] = useState<PakistanRestaurant | null>(null);
  const [reservedMsg, setReservedMsg] = useState<string | null>(null);

  const cities = useMemo(
    () => ['ALL', ...Array.from(new Set(PAKISTAN_RESTAURANTS.map((r) => r.city)))],
    [],
  );

  const filtered = useMemo(
    () =>
      cityFilter === 'ALL'
        ? PAKISTAN_RESTAURANTS
        : PAKISTAN_RESTAURANTS.filter((r) => r.city === cityFilter),
    [cityFilter],
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="roamora-gradient rounded-3xl border border-[#D6E2F5] p-6 sm:p-10">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#006CE4]">
            <Utensils className="h-4 w-4" aria-hidden="true" />
            Pakistani Culinary Showcase
          </span>
          <SampleBadge label="Curated Dining Guide" />
        </div>
        <h1 className="mt-2 font-display text-4xl font-bold text-[#1A1A1A] sm:text-5xl">
          Iconic Pakistani Restaurants
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-[#1A1A1A]/80">
          Explore signature dining spots across Lahore, Islamabad, Karachi, and Peshawar—from Fort
          Road rooftops and Margalla Hill terraces to Do Darya seafront grills and Namak Mandi
          rosh houses.
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          {cities.map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => setCityFilter(city)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                cityFilter === city
                  ? 'bg-[#006CE4] text-white'
                  : 'border border-[#D6E2F5] bg-white text-[#1A1A1A] hover:border-[#8DBCF5]'
              }`}
            >
              {city === 'ALL' ? 'All Cities' : city}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((restaurant) => (
          <article
            key={restaurant.id}
            onClick={() => {
              setReservedMsg(null);
              setSelected(restaurant);
            }}
            className="roamora-card group cursor-pointer overflow-hidden transition-all hover:-translate-y-1 hover:border-[#006CE4]"
          >
            <div className="relative aspect-[16/10] overflow-hidden">
              <ImageWithFallback
                src={restaurant.imageUrl}
                alt={restaurant.name}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute left-3 top-3 flex items-center gap-2">
                <SampleBadge label="Sample Dining Guide" />
                <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-bold text-[#1A1A1A]">
                  {restaurant.cityCode}
                </span>
              </div>
            </div>

            <div className="p-5">
              <div className="flex items-center justify-between text-xs text-[#006CE4]">
                <span className="inline-flex items-center gap-1 font-medium">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {restaurant.city}
                </span>
                <span className="inline-flex items-center gap-1 font-bold">
                  <Star className="h-3.5 w-3.5 fill-[#8DBCF5]" aria-hidden="true" />
                  {restaurant.rating.toFixed(1)}
                </span>
              </div>

              <h2 className="mt-1.5 font-display text-2xl font-bold text-[#1A1A1A]">
                {restaurant.name}
              </h2>
              <p className="mt-0.5 text-xs font-semibold text-[#006CE4]">{restaurant.cuisine}</p>
              <p className="mt-2 line-clamp-2 text-xs text-[#1A1A1A]/75">
                {restaurant.description}
              </p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {restaurant.signatureDishes.slice(0, 3).map((dish) => (
                  <span
                    key={dish}
                    className="rounded-full border border-[#D6E2F5] bg-[#F5F8FD] px-2.5 py-0.5 text-[11px] font-medium"
                  >
                    {dish}
                  </span>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#D6E2F5] pt-3 text-xs">
                <span>
                  Avg for two:{' '}
                  <strong>PKR {restaurant.samplePriceForTwoPkr.toLocaleString()}</strong>
                </span>
                <span className="font-semibold text-[#006CE4] group-hover:underline">
                  View Menu & Details →
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>

      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selected.name}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1A1A]/60 p-4 backdrop-blur-xs"
          onClick={() => setSelected(null)}
        >
          <div
            className="roamora-card relative max-h-[90vh] w-full max-w-2xl overflow-y-auto bg-white"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Close restaurant details"
              className="absolute right-4 top-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#1A1A1A] shadow"
            >
              <X className="h-4 w-4" />
            </button>

            <figure>
              <div className="relative h-60 w-full overflow-hidden">
                <ImageWithFallback
                  src={selected.imageUrl}
                  alt={selected.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A1A]/85 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-5 right-5 text-white">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#006CE4] px-3 py-1 text-xs font-bold">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    Hours: {selected.hours}
                  </span>
                  <h2 className="mt-2 font-display text-3xl font-bold">{selected.name}</h2>
                  <p className="text-xs text-white/90">{selected.area}</p>
                </div>
              </div>
              <figcaption className="flex items-start gap-2 border-b border-[#D6E2F5] bg-[#F5F8FD] px-5 py-3 text-xs text-[#1A1A1A]/85">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#006CE4]" aria-hidden="true" />
                <span>
                  <strong>Caption:</strong> {selected.caption}
                </span>
              </figcaption>
            </figure>

            <div className="space-y-4 p-6 text-xs">
              <p className="text-sm leading-relaxed text-[#1A1A1A]/85">{selected.description}</p>

              <div className="rounded-xl border border-[#D6E2F5] bg-[#F5F8FD] p-4">
                <p className="font-bold uppercase tracking-wider text-[#006CE4]">
                  Signature Pakistani Dishes
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {selected.signatureDishes.map((dish) => (
                    <span
                      key={dish}
                      className="rounded-full border border-[#D6E2F5] bg-white px-3 py-1 font-semibold text-[#1A1A1A]"
                    >
                      {dish}
                    </span>
                  ))}
                </div>
              </div>

              {reservedMsg && (
                <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 font-medium text-emerald-900">
                  {reservedMsg}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div>
                  <span className="block text-[10px] uppercase text-[#1A1A1A]/65">
                    Sample Cost for Two
                  </span>
                  <strong className="font-display text-2xl text-[#006CE4]">
                    PKR {selected.samplePriceForTwoPkr.toLocaleString()}
                  </strong>
                </div>

                {user ? (
                  <button
                    type="button"
                    onClick={() =>
                      setReservedMsg(
                        `Table request noted for ${selected.name} (${selected.city}) under ${user.email}.`,
                      )
                    }
                    className="roamora-btn-3d rounded-full px-6 py-2.5 text-sm font-semibold"
                  >
                    Request Table Reservation
                  </button>
                ) : (
                  <Link
                    to="/login"
                    state={{ from: '/restaurants' }}
                    className="roamora-btn-3d rounded-full px-6 py-2.5 text-sm font-semibold"
                  >
                    Sign In to Reserve Table
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
