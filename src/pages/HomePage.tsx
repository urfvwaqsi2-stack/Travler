import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, CheckCircle2, Compass, CreditCard, Map, Plane, ShieldCheck, Sparkles } from 'lucide-react';
import { DestinationCard } from '../components/cards/DestinationCard';
import { HotelCard } from '../components/cards/HotelCard';
import { SampleBadge } from '../components/common/SampleBadge';
import { FlightSearchForm } from '../components/search/FlightSearchForm';
import { HotelSearchForm } from '../components/search/HotelSearchForm';
import { apiRequest } from '../lib/api';
import { SAMPLE_DESTINATIONS, SAMPLE_HOTELS, type DestinationRecord } from '../lib/sampleData';
import type { HotelSearchInput } from '../../shared/schemas';

export function HomePage() {
  const [activeTab, setActiveTab] = useState<'flights' | 'hotels'>('flights');
  const [destinations, setDestinations] = useState<DestinationRecord[]>(SAMPLE_DESTINATIONS);
  const navigate = useNavigate();

  useEffect(() => {
    apiRequest<{ destinations: DestinationRecord[]; configured: boolean }>('/api/destinations')
      .then((res) => {
        if (res.destinations && res.destinations.length > 0) {
          setDestinations(res.destinations);
        }
      })
      .catch(() => {
        // Keep sample destinations fallback if API/DB isn't initialized yet
      });
  }, []);

  const handleHotelSearch = (input: HotelSearchInput) => {
    const params = new URLSearchParams({
      cityCode: input.cityCode,
      checkInDate: input.checkInDate,
      checkOutDate: input.checkOutDate,
      rooms: String(input.rooms),
      adults: String(input.adults),
      children: String(input.children),
    });
    navigate(`/hotels?${params.toString()}`);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="roamora-gradient border-b border-[#F2DCE6]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#E88AB4]/70 bg-white/80 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-[#C13D79]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              ROAMORA · Curated Luxury Travel
            </span>
            <h1 className="mt-4 font-display text-5xl font-bold leading-[1.05] tracking-tight text-[#24212A] sm:text-6xl">
              Your journey. <span className="italic text-[#C13D79]">Your story.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#24212A]/80 sm:text-lg">
              Search real airline offers via Duffel, check live accommodation availability via
              Amadeus, craft multi-city itineraries with PDF export, and settle bookings through
              server-verified checkout.
            </p>
          </div>

          {/* Search Console Card */}
          <div className="roamora-card mt-8 p-5 sm:p-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#F2DCE6] pb-4">
              <div className="flex gap-2" role="tablist" aria-label="Booking Search Type">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'flights'}
                  onClick={() => setActiveTab('flights')}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                    activeTab === 'flights'
                      ? 'bg-[#C13D79] text-white'
                      : 'bg-[#FFF8FB] text-[#24212A] hover:bg-[#F8C8DC]/50'
                  }`}
                >
                  <Plane className="h-4 w-4" aria-hidden="true" />
                  Flights
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'hotels'}
                  onClick={() => setActiveTab('hotels')}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                    activeTab === 'hotels'
                      ? 'bg-[#C13D79] text-white'
                      : 'bg-[#FFF8FB] text-[#24212A] hover:bg-[#F8C8DC]/50'
                  }`}
                >
                  <Building2 className="h-4 w-4" aria-hidden="true" />
                  Hotels
                </button>
              </div>
              <p className="text-xs font-medium text-[#24212A]/65">
                Live inventory only · No fabricated fares or rooms
              </p>
            </div>

            {activeTab === 'flights' ? (
              <FlightSearchForm />
            ) : (
              <HotelSearchForm onSearch={handleHotelSearch} />
            )}
          </div>
        </div>
      </section>

      {/* Value Pillars */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            {
              icon: ShieldCheck,
              title: 'Verified Provider Inventory',
              desc: 'Flight offers are revalidated directly with Duffel and hotel rates with Amadeus before any reservation is created.',
            },
            {
              icon: CreditCard,
              title: 'Server-Verified Payments',
              desc: 'PayFast checkout signatures and ITN webhooks are verified server-side with duplicate-payment protection.',
            },
            {
              icon: Map,
              title: 'Multi-City Itinerary Studio',
              desc: 'Reorder stops, attach flight and hotel references, calculate saved trip budgets, and export polished PDFs.',
            },
          ].map((item) => (
            <div key={item.title} className="roamora-card p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F8C8DC]/70 text-[#C13D79]">
                <item.icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-display text-2xl font-bold text-[#24212A]">{item.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#24212A]/75">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Curated Sample Destinations */}
      <section className="border-y border-[#F2DCE6] bg-[#FFF8FB] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-bold uppercase tracking-widest text-[#C13D79]">
                  Curated Inspiration
                </span>
                <SampleBadge label="Demo / Sample Catalog" />
              </div>
              <h2 className="mt-2 font-display text-4xl font-bold text-[#24212A]">
                Signature Destinations
              </h2>
            </div>
            <Link
              to="/destinations"
              className="rounded-full border border-[#E88AB4] bg-white px-5 py-2 text-sm font-semibold text-[#C13D79] hover:bg-[#F8C8DC]/40"
            >
              View All Destinations
            </Link>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {destinations.slice(0, 9).map((dest) => (
              <DestinationCard key={dest.id} destination={dest} />
            ))}
          </div>
        </div>
      </section>

      {/* Sample Showcase Stays */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-bold uppercase tracking-widest text-[#C13D79]">
                Editorial Preview
              </span>
              <SampleBadge label="Demo / Sample Hotels (Not Live Inventory)" />
            </div>
            <h2 className="mt-2 font-display text-4xl font-bold text-[#24212A]">
              Boutique Stay Showcases
            </h2>
            <p className="mt-1 text-sm text-[#24212A]/75">
              Preview our editorial hotel cards below, or use Live Hotel Search for real-time bookable
              rooms and confirmed pricing.
            </p>
          </div>
          <Link
            to="/hotels"
            className="roamora-btn-primary rounded-full px-5 py-2.5 text-sm font-semibold"
          >
            Search Live Hotels
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SAMPLE_HOTELS.map((hotel) => (
            <HotelCard key={hotel.id} hotel={hotel} />
          ))}
        </div>
      </section>

      {/* Planner CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="roamora-gradient overflow-hidden rounded-3xl border border-[#E88AB4]/60 p-8 sm:p-12">
          <div className="grid items-center gap-8 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#C13D79]">
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                Built for Real Travelers
              </span>
              <h2 className="mt-3 font-display text-4xl font-bold text-[#24212A]">
                Plan Multi-City Journeys & Export Instant PDFs
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#24212A]/80">
                Organize stops across cities, attach confirmed flight and hotel references, invite
                collaborators, track trip totals from real saved bookings, and download a ready-to-share
                itinerary PDF.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/dashboard/trips"
                  className="roamora-btn-primary rounded-full px-6 py-3 text-sm font-semibold"
                >
                  Open Itinerary Planner
                </Link>
                <Link
                  to="/register"
                  className="rounded-full border border-[#C13D79] bg-white px-6 py-3 text-sm font-semibold text-[#C13D79] hover:bg-[#FFF8FB]"
                >
                  Create Free Account
                </Link>
              </div>
            </div>
            <ul className="space-y-3 rounded-2xl border border-[#F2DCE6] bg-white/90 p-6 text-sm">
              {[
                'Supabase Auth with email verification & Row Level Security',
                'Duffel live flight offers, baggage info & order cancellation',
                'Amadeus real hotel room availability & cancellation deadlines',
                'PayFast ITN signature & amount verification on backend',
              ].map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C13D79]" aria-hidden="true" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
