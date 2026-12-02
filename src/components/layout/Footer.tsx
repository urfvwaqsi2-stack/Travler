import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { WHATSAPP_OFFICIAL_URL, WhatsAppIcon } from '../common/FloatingWhatsApp';

export function Footer() {
  return (
    <footer className="border-t border-[#D6E2F5] bg-[#F5F8FD] text-[#1A1A1A]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="space-y-3">
            <Link to="/" className="inline-flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#006CE4] text-white">
                <Compass className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="font-display text-2xl font-bold">TripWise</span>
            </Link>
            <p className="text-sm font-medium text-[#006CE4]">Your journey. Your story.</p>
            <p className="text-xs leading-relaxed text-[#1A1A1A]/75">
              Modern luxury travel planning with live airline and accommodation integrations,
              OTP-verified traveler accounts, and multi-city itinerary craftsmanship.
            </p>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#006CE4]">
              Explore
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/flights" className="hover:text-[#006CE4]">
                  Search Flights
                </Link>
              </li>
              <li>
                <Link to="/hotels" className="hover:text-[#006CE4]">
                  Search Hotels
                </Link>
              </li>
              <li>
                <Link to="/buses" className="hover:text-[#006CE4]">
                  Pakistani Buses (Faisal / Daewoo)
                </Link>
              </li>
              <li>
                <Link to="/trains" className="hover:text-[#006CE4]">
                  Pakistani Trains (Green Line / Railcar)
                </Link>
              </li>
              <li>
                <Link to="/private-transport" className="hover:text-[#006CE4]">
                  Private Transport & 4x4 SUVs
                </Link>
              </li>
              <li>
                <Link to="/restaurants" className="hover:text-[#006CE4]">
                  Pakistani Restaurants
                </Link>
              </li>
              <li>
                <Link to="/destinations" className="hover:text-[#006CE4]">
                  Curated Destinations
                </Link>
              </li>
              <li>
                <Link to="/dashboard/trips" className="hover:text-[#006CE4]">
                  Itinerary Planner
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#006CE4]">
              Traveler Portal
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/dashboard" className="hover:text-[#006CE4]">
                  Traveler Dashboard
                </Link>
              </li>
              <li>
                <Link to="/dashboard/bookings" className="hover:text-[#006CE4]">
                  My Bookings
                </Link>
              </li>
              <li>
                <Link to="/dashboard/profile" className="hover:text-[#006CE4]">
                  Profile & Settings
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-[#006CE4]">
                  Sign In / Register
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#006CE4]">
              Company & Trust
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/about" className="hover:text-[#006CE4]">
                  About TripWise
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#006CE4]">
                  Contact Concierge
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-[#006CE4]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-[#006CE4]">
                  Terms & Conditions
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[#D6E2F5] pt-6 text-xs text-[#1A1A1A]/70 sm:flex-row">
          <p>© {new Date().getFullYear()} TripWise Travel Inc. All rights reserved.</p>
          <p className="flex items-center gap-2 font-semibold text-[#003580]">
            <span>
              Designed by <strong className="font-bold text-[#1A1A1A]">IIUIAINS</strong>
            </span>
            <span>·</span>
            <a
              href={WHATSAPP_OFFICIAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open WhatsApp for report or encouragement"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366]/15 px-3 py-1 font-bold text-[#15803D] hover:bg-[#25D366]/25"
            >
              <WhatsAppIcon className="h-3.5 w-3.5 text-[#25D366]" />
              Report & Encouragement
            </a>
          </p>
          <p>OTP-Verified Booking Security · National Pakistan Travel</p>
        </div>
      </div>
    </footer>
  );
}
