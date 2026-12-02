import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Compass, LogOut, Menu, ShieldCheck, User, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export function Navbar() {
  const { user, session, profile, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const isAuthenticated = Boolean(user && session && profile?.is_active !== false);

  const handleLogout = async () => {
    await signOut();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-full px-2.5 lg:px-3 py-2 text-xs lg:text-sm font-medium transition-colors ${
      isActive
        ? 'border border-white/40 bg-white/15 text-white font-semibold'
        : 'text-white/90 hover:bg-white/10 hover:text-white'
    }`;

  const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[#EBF3FF] text-[#003580] font-semibold'
        : 'text-[#1A1A1A] hover:bg-[#F5F8FD] hover:text-[#006CE4]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#00224F] bg-[#003580] text-white shadow-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5" aria-label="TripWise Home">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#006CE4] text-white ring-1 ring-[#FEBB02]/70 shadow-sm">
            <Compass className="h-5 w-5 text-[#FEBB02]" aria-hidden="true" />
          </span>
          <div className="leading-tight">
            <span className="font-display text-2xl font-bold tracking-tight text-white">
              TripWise
            </span>
            <span className="block text-[10px] font-medium uppercase tracking-[0.2em] text-[#FEBB02]">
              Pakistan · National Travel
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-0.5 md:flex" aria-label="Primary Navigation">
          <NavLink to="/flights" className={navLinkClass}>
            Flights
          </NavLink>
          <NavLink to="/hotels" className={navLinkClass}>
            Hotels
          </NavLink>
          <NavLink to="/buses" className={navLinkClass}>
            Buses
          </NavLink>
          <NavLink to="/trains" className={navLinkClass}>
            Trains
          </NavLink>
          <NavLink to="/private-transport" className={navLinkClass}>
            Transport
          </NavLink>
          <NavLink to="/restaurants" className={navLinkClass}>
            Dining
          </NavLink>
          <NavLink to="/destinations" className={navLinkClass}>
            Destinations
          </NavLink>
          <NavLink to="/dashboard/trips" className={navLinkClass}>
            Planner
          </NavLink>
          <NavLink to="/contact" className={navLinkClass}>
            Contact
          </NavLink>
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {isAuthenticated ? (
            <>
              {profile?.role === 'admin' && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#FEBB02]/70 bg-[#00224F] px-3.5 py-2 text-xs font-semibold text-[#FEBB02] hover:bg-white/10"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  Admin
                </Link>
              )}
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#003580] hover:bg-[#EBF3FF]"
              >
                <User className="h-4 w-4 text-[#006CE4]" aria-hidden="true" />
                {profile?.full_name || 'Dashboard'}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="roamora-btn-3d-secondary inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="roamora-btn-3d-secondary rounded-full px-4 py-2 text-sm font-semibold"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="roamora-btn-3d rounded-full px-5 py-2 text-sm font-semibold ring-1 ring-white/30"
              >
                Join TripWise
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          className="inline-flex items-center justify-center rounded-xl border border-white/30 p-2 text-white md:hidden"
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#D6E2F5] bg-white px-4 py-4 text-[#1A1A1A] md:hidden">
          <div className="flex flex-col gap-1.5">
            <NavLink to="/flights" onClick={() => setMobileOpen(false)} className={mobileLinkClass}>
              Flights
            </NavLink>
            <NavLink to="/hotels" onClick={() => setMobileOpen(false)} className={mobileLinkClass}>
              Hotels
            </NavLink>
            <NavLink to="/buses" onClick={() => setMobileOpen(false)} className={mobileLinkClass}>
              Pakistani Buses
            </NavLink>
            <NavLink to="/trains" onClick={() => setMobileOpen(false)} className={mobileLinkClass}>
              Pakistani Trains
            </NavLink>
            <NavLink
              to="/private-transport"
              onClick={() => setMobileOpen(false)}
              className={mobileLinkClass}
            >
              Private Transport
            </NavLink>
            <NavLink
              to="/restaurants"
              onClick={() => setMobileOpen(false)}
              className={mobileLinkClass}
            >
              Pakistani Restaurants
            </NavLink>
            <NavLink
              to="/destinations"
              onClick={() => setMobileOpen(false)}
              className={mobileLinkClass}
            >
              Destinations
            </NavLink>
            <NavLink
              to="/dashboard/trips"
              onClick={() => setMobileOpen(false)}
              className={mobileLinkClass}
            >
              Itinerary Planner
            </NavLink>
            <NavLink to="/about" onClick={() => setMobileOpen(false)} className={mobileLinkClass}>
              About
            </NavLink>
            <NavLink to="/contact" onClick={() => setMobileOpen(false)} className={mobileLinkClass}>
              Contact
            </NavLink>
            <hr className="my-2 border-[#D6E2F5]" />
            {isAuthenticated ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl bg-[#EBF3FF] px-4 py-2.5 text-sm font-semibold text-[#003580]"
                >
                  My Dashboard
                </Link>
                {profile?.role === 'admin' && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl border border-[#8DBCF5] px-4 py-2.5 text-sm font-semibold text-[#006CE4]"
                  >
                    Admin Console
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="roamora-btn-3d-secondary rounded-full px-4 py-2.5 text-center text-sm font-semibold"
                >
                  Log out
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="roamora-btn-3d-secondary rounded-full px-4 py-2.5 text-center text-sm font-semibold"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="roamora-btn-3d rounded-full px-4 py-2.5 text-center text-sm font-semibold"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
