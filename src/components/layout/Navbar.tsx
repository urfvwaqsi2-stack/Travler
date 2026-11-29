import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Compass, LogOut, Menu, ShieldCheck, User, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export function Navbar() {
  const { user, profile, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[#F8C8DC]/70 text-[#C13D79] font-semibold'
        : 'text-[#24212A] hover:bg-[#F8C8DC]/40 hover:text-[#C13D79]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#F2DCE6] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5" aria-label="ROAMORA Home">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C13D79] text-white shadow-sm">
            <Compass className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="leading-tight">
            <span className="font-display text-2xl font-bold tracking-tight text-[#24212A]">
              ROAMORA
            </span>
            <span className="block text-[10px] font-medium uppercase tracking-[0.2em] text-[#C13D79]">
              Your journey. Your story.
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary Navigation">
          <NavLink to="/flights" className={navLinkClass}>
            Flights
          </NavLink>
          <NavLink to="/hotels" className={navLinkClass}>
            Hotels
          </NavLink>
          <NavLink to="/destinations" className={navLinkClass}>
            Destinations
          </NavLink>
          <NavLink to="/dashboard/trips" className={navLinkClass}>
            Itinerary Planner
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            About
          </NavLink>
          <NavLink to="/contact" className={navLinkClass}>
            Contact
          </NavLink>
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {user ? (
            <>
              {profile?.role === 'admin' && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E88AB4] bg-[#FFF8FB] px-3.5 py-2 text-xs font-semibold text-[#C13D79] hover:bg-[#F8C8DC]/40"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  Admin
                </Link>
              )}
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#F8C8DC]/60 px-4 py-2 text-sm font-semibold text-[#24212A] hover:bg-[#F8C8DC]"
              >
                <User className="h-4 w-4 text-[#C13D79]" aria-hidden="true" />
                {profile?.full_name || 'Dashboard'}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#F2DCE6] px-3.5 py-2 text-sm font-medium text-[#24212A] hover:border-[#E88AB4] hover:text-[#C13D79]"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-full px-4 py-2 text-sm font-semibold text-[#24212A] hover:bg-[#F8C8DC]/40 hover:text-[#C13D79]"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="roamora-btn-primary rounded-full px-5 py-2 text-sm font-semibold"
              >
                Join ROAMORA
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          className="inline-flex items-center justify-center rounded-xl border border-[#F2DCE6] p-2 text-[#24212A] md:hidden"
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#F2DCE6] bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1.5">
            <NavLink to="/flights" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              Flights
            </NavLink>
            <NavLink to="/hotels" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              Hotels
            </NavLink>
            <NavLink
              to="/destinations"
              onClick={() => setMobileOpen(false)}
              className={navLinkClass}
            >
              Destinations
            </NavLink>
            <NavLink
              to="/dashboard/trips"
              onClick={() => setMobileOpen(false)}
              className={navLinkClass}
            >
              Itinerary Planner
            </NavLink>
            <NavLink to="/about" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              About
            </NavLink>
            <NavLink to="/contact" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              Contact
            </NavLink>
            <hr className="my-2 border-[#F2DCE6]" />
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl bg-[#F8C8DC]/60 px-4 py-2.5 text-sm font-semibold text-[#24212A]"
                >
                  My Dashboard
                </Link>
                {profile?.role === 'admin' && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl border border-[#E88AB4] px-4 py-2.5 text-sm font-semibold text-[#C13D79]"
                  >
                    Admin Console
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-xl border border-[#F2DCE6] px-4 py-2.5 text-left text-sm font-medium text-[#24212A]"
                >
                  Log out
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full border border-[#E88AB4] px-4 py-2.5 text-center text-sm font-semibold text-[#C13D79]"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="roamora-btn-primary rounded-full px-4 py-2.5 text-center text-sm font-semibold"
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
