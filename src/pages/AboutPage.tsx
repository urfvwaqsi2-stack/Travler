import { Link } from 'react-router-dom';
import { Globe2, HeartHandshake, LockKeyhole, Sparkles } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="roamora-gradient rounded-3xl border border-[#D6E2F5] p-8 sm:p-12">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold uppercase tracking-widest text-[#006CE4]">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          About TripWise
        </span>
        <h1 className="mt-3 font-display text-4xl font-bold text-[#1A1A1A] sm:text-5xl">
          Your journey. Your story.
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#1A1A1A]/80">
          TripWise is an American-style luxury travel platform engineered for transparency and real
          connectivity. Every flight offer, accommodation quote, payment confirmation, and
          itinerary record is backed by live provider integrations and strict database ownership
          controls.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {[
          {
            icon: Globe2,
            title: 'Real Travel Infrastructure',
            text: 'Direct server-side integration with Duffel for airline ticketing and Amadeus for live hotel availability.',
          },
          {
            icon: LockKeyhole,
            title: 'Security By Default',
            text: 'Supabase Auth, PostgreSQL Row Level Security, server-side Zod validation, and PayFast webhook signature verification.',
          },
          {
            icon: HeartHandshake,
            title: 'Honest Availability',
            text: 'Sample destination guides are clearly marked so you never mistake editorial inspiration for live bookable inventory.',
          },
        ].map((card) => (
          <div key={card.title} className="roamora-card p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D6E6FC]/70 text-[#006CE4]">
              <card.icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="mt-4 font-display text-2xl font-bold text-[#1A1A1A]">{card.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#1A1A1A]/75">{card.text}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link to="/flights" className="roamora-btn-primary rounded-full px-6 py-2.5 text-sm font-semibold">
          Search Flights
        </Link>
        <Link
          to="/contact"
          className="rounded-full border border-[#8DBCF5] px-6 py-2.5 text-sm font-semibold text-[#006CE4] hover:bg-[#F5F8FD]"
        >
          Contact Our Team
        </Link>
      </div>
    </div>
  );
}
