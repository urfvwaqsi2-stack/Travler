import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-[#F2DCE6] bg-[#FFF8FB] text-[#24212A]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="space-y-3">
            <Link to="/" className="inline-flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C13D79] text-white">
                <Compass className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="font-display text-2xl font-bold">ROAMORA</span>
            </Link>
            <p className="text-sm font-medium text-[#C13D79]">Your journey. Your story.</p>
            <p className="text-xs leading-relaxed text-[#24212A]/75">
              Modern luxury travel planning with live airline and accommodation integrations,
              server-verified checkout, and multi-city itinerary craftsmanship.
            </p>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#C13D79]">
              Explore
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/flights" className="hover:text-[#C13D79]">
                  Search Flights
                </Link>
              </li>
              <li>
                <Link to="/hotels" className="hover:text-[#C13D79]">
                  Search Hotels
                </Link>
              </li>
              <li>
                <Link to="/destinations" className="hover:text-[#C13D79]">
                  Curated Destinations
                </Link>
              </li>
              <li>
                <Link to="/dashboard/trips" className="hover:text-[#C13D79]">
                  Itinerary Planner
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#C13D79]">
              Traveler Portal
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/dashboard" className="hover:text-[#C13D79]">
                  Traveler Dashboard
                </Link>
              </li>
              <li>
                <Link to="/dashboard/bookings" className="hover:text-[#C13D79]">
                  My Bookings
                </Link>
              </li>
              <li>
                <Link to="/dashboard/profile" className="hover:text-[#C13D79]">
                  Profile & Settings
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-[#C13D79]">
                  Sign In / Register
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#C13D79]">
              Company & Trust
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/about" className="hover:text-[#C13D79]">
                  About ROAMORA
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#C13D79]">
                  Contact Concierge
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-[#C13D79]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-[#C13D79]">
                  Terms & Conditions
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[#F2DCE6] pt-6 text-xs text-[#24212A]/70 sm:flex-row">
          <p>© {new Date().getFullYear()} ROAMORA Travel Inc. All rights reserved.</p>
          <p>Protected by Supabase RLS · Real Provider APIs · Server-Verified Payments</p>
        </div>
      </div>
    </footer>
  );
}
