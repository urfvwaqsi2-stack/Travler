import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <div className="roamora-card p-10">
        <p className="text-xs font-bold uppercase tracking-widest text-[#C13D79]">404 · Off the Map</p>
        <h1 className="mt-2 font-display text-4xl font-bold text-[#24212A]">Page Not Found</h1>
        <p className="mt-3 text-sm text-[#24212A]/75">
          The route you requested does not exist. Let us guide you back to your journey.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/" className="roamora-btn-primary rounded-full px-6 py-2.5 text-sm font-semibold">
            Return Home
          </Link>
          <Link
            to="/destinations"
            className="rounded-full border border-[#E88AB4] px-6 py-2.5 text-sm font-semibold text-[#C13D79]"
          >
            Browse Destinations
          </Link>
        </div>
      </div>
    </div>
  );
}
