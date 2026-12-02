import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Building2, Calendar, MapPin, Plane, Star } from 'lucide-react';
import { HotelCard } from '../components/cards/HotelCard';
import { ImageWithFallback } from '../components/common/ImageWithFallback';
import { SampleBadge } from '../components/common/SampleBadge';
import { useAuth } from '../contexts/AuthContext';
import { apiRequest } from '../lib/api';
import {
  SAMPLE_DESTINATIONS,
  SAMPLE_HOTELS,
  type DestinationRecord,
  type SampleHotelRecord,
} from '../lib/sampleData';

interface ReviewItem {
  id: string;
  rating: number;
  title: string;
  comment: string;
  created_at: string;
  profiles?: { full_name?: string };
}

export function DestinationDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();
  const [destination, setDestination] = useState<DestinationRecord | null>(null);
  const [hotels, setHotels] = useState<SampleHotelRecord[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewMessage, setReviewMessage] = useState<string | null>(null);

  useEffect(() => {
    const sampleMatch = SAMPLE_DESTINATIONS.find((d) => d.slug === slug) || null;
    if (sampleMatch) {
      setDestination(sampleMatch);
      setHotels(SAMPLE_HOTELS.filter((h) => h.destination_id === sampleMatch.id));
    }

    if (slug) {
      apiRequest<{
        destination: DestinationRecord;
        sampleHotels: SampleHotelRecord[];
        reviews: ReviewItem[];
      }>(`/api/destinations/${encodeURIComponent(slug)}`)
        .then((res) => {
          if (res.destination) setDestination(res.destination);
          if (res.sampleHotels) setHotels(res.sampleHotels);
          if (res.reviews) setReviews(res.reviews);
        })
        .catch(() => {
          // Sample fallback already loaded if slug matches
        });
    }
  }, [slug]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewMessage(null);
    try {
      const res = await apiRequest<{ review: ReviewItem }>(
        `/api/destinations/${encodeURIComponent(slug || '')}/reviews`,
        {
          method: 'POST',
          body: JSON.stringify({
            rating: reviewRating,
            title: reviewTitle,
            comment: reviewComment,
          }),
        },
      );
      setReviews((prev) => [res.review, ...prev]);
      setReviewTitle('');
      setReviewComment('');
      setReviewMessage('Thank you! Your review has been published.');
    } catch (err) {
      setReviewMessage(err instanceof Error ? err.message : 'Unable to submit review.');
    }
  };

  if (!destination) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="font-display text-3xl font-bold">Destination not found</h1>
        <Link to="/destinations" className="mt-4 inline-block text-sm font-semibold text-[#006CE4]">
          Back to all destinations
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-[#1A1A1A]/70">
        <Link to="/destinations" className="hover:text-[#006CE4]">
          Destinations
        </Link>
        <span>/</span>
        <span className="font-semibold text-[#006CE4]">{destination.name}</span>
      </div>

      <div className="roamora-card overflow-hidden">
        <div className="relative h-72 sm:h-96">
          <ImageWithFallback
            src={destination.image_url}
            alt={destination.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A1A]/75 via-transparent to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 text-white">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              {destination.is_sample && <SampleBadge label="Sample Destination Guide" />}
              <span className="rounded-full bg-white/20 px-3 py-0.5 text-xs font-semibold backdrop-blur">
                IATA: {destination.iata_city_code}
              </span>
            </div>
            <h1 className="font-display text-4xl font-bold sm:text-5xl">
              {destination.name}, {destination.country}
            </h1>
            <p className="mt-1 text-sm text-white/90 sm:text-base">{destination.tagline}</p>
          </div>
        </div>

        <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[2fr_1fr]">
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#1A1A1A]">Overview</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#1A1A1A]/80">
                {destination.description}
              </p>
            </div>

            <div>
              <h2 className="font-display text-2xl font-bold text-[#1A1A1A]">Curated Highlights</h2>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {destination.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2 rounded-xl border border-[#D6E2F5] bg-[#F5F8FD] px-3.5 py-2.5 text-sm"
                  >
                    <MapPin className="h-4 w-4 text-[#006CE4]" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <aside className="space-y-4 rounded-2xl border border-[#D6E2F5] bg-[#F5F8FD] p-5">
            <h2 className="font-display text-2xl font-bold text-[#1A1A1A]">Plan This Trip</h2>
            <div className="space-y-2 text-sm">
              <p className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-[#006CE4]" aria-hidden="true" />
                <span>
                  <strong>Best Season:</strong> {destination.best_time_to_visit}
                </span>
              </p>
              <p>
                <strong>Sample Daily Budget:</strong> {destination.currency}{' '}
                {destination.sample_daily_budget}/day
              </p>
            </div>

            <div className="flex flex-col gap-2.5 pt-2">
              <Link
                to={`/flights?destination=${destination.iata_city_code}`}
                className="roamora-btn-primary inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold"
              >
                <Plane className="h-4 w-4" aria-hidden="true" />
                Search Live Flights to {destination.iata_city_code}
              </Link>
              <Link
                to={`/hotels?cityCode=${destination.iata_city_code}`}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#006CE4] bg-white px-4 py-2.5 text-sm font-semibold text-[#006CE4] hover:bg-[#D6E6FC]/30"
              >
                <Building2 className="h-4 w-4" aria-hidden="true" />
                Search Live Hotels in {destination.iata_city_code}
              </Link>
            </div>
          </aside>
        </div>
      </div>

      {hotels.length > 0 && (
        <section className="mt-12">
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <h2 className="font-display text-3xl font-bold text-[#1A1A1A]">
              Sample Showcase Stays in {destination.name}
            </h2>
            <SampleBadge label="Demo / Sample Data Only" />
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {hotels.map((hotel) => (
              <HotelCard key={hotel.id} hotel={hotel} />
            ))}
          </div>
        </section>
      )}

      <section className="mt-12 grid gap-8 lg:grid-cols-2">
        <div className="roamora-card p-6">
          <h2 className="font-display text-2xl font-bold text-[#1A1A1A]">Traveler Reviews</h2>
          {reviews.length === 0 ? (
            <p className="mt-3 text-sm text-[#1A1A1A]/70">
              No traveler reviews recorded for {destination.name} yet.
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              {reviews.map((rev) => (
                <article key={rev.id} className="rounded-xl border border-[#D6E2F5] bg-[#F5F8FD] p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#1A1A1A]">{rev.title}</h3>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#006CE4]">
                      <Star className="h-3.5 w-3.5 fill-[#8DBCF5]" />
                      {rev.rating}/5
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-[#1A1A1A]/80">{rev.comment}</p>
                </article>
              ))}
            </div>
          )}
        </div>

        <div className="roamora-card p-6">
          <h2 className="font-display text-2xl font-bold text-[#1A1A1A]">Share Your Experience</h2>
          {user ? (
            <form onSubmit={handleReviewSubmit} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-[#1A1A1A]/75">
                  Rating
                </label>
                <select
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#D6E2F5] px-3 py-2 text-sm"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} Stars
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-[#1A1A1A]/75">
                  Headline
                </label>
                <input
                  type="text"
                  required
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  className="w-full rounded-xl border border-[#D6E2F5] px-3 py-2 text-sm"
                  placeholder="Memorable autumn escape..."
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-[#1A1A1A]/75">
                  Review
                </label>
                <textarea
                  rows={3}
                  required
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="w-full rounded-xl border border-[#D6E2F5] px-3 py-2 text-sm"
                />
              </div>
              {reviewMessage && (
                <p className="text-xs font-medium text-[#006CE4]">{reviewMessage}</p>
              )}
              <button
                type="submit"
                className="roamora-btn-primary rounded-full px-5 py-2 text-sm font-semibold"
              >
                Publish Review
              </button>
            </form>
          ) : (
            <p className="mt-3 text-sm text-[#1A1A1A]/75">
              Please{' '}
              <Link to="/login" className="font-semibold text-[#006CE4] underline">
                log in
              </Link>{' '}
              to submit a verified destination review.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
