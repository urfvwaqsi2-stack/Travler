import React from 'react';
import { NavLink } from 'react-router-dom';
import { CalendarDays, LayoutDashboard, Map, ShieldCheck, Ticket, UserCog } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export function DashboardLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const { profile } = useAuth();

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[#006CE4] text-white shadow-sm'
        : 'text-[#1A1A1A] hover:bg-[#D6E6FC]/50 hover:text-[#006CE4]'
    }`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="roamora-card h-fit p-4" aria-label="Dashboard Navigation">
          <div className="mb-4 border-b border-[#D6E2F5] pb-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[#006CE4]">
              Traveler Workspace
            </p>
            <p className="mt-1 truncate text-sm font-semibold text-[#1A1A1A]">
              {profile?.full_name || profile?.email}
            </p>
          </div>
          <nav className="flex flex-col gap-1.5">
            <NavLink to="/dashboard" end className={linkClass}>
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              Overview
            </NavLink>
            <NavLink to="/dashboard/bookings" className={linkClass}>
              <Ticket className="h-4 w-4" aria-hidden="true" />
              My Bookings
            </NavLink>
            <NavLink to="/dashboard/trips" className={linkClass}>
              <Map className="h-4 w-4" aria-hidden="true" />
              My Trips & Planner
            </NavLink>
            <NavLink to="/dashboard/profile" className={linkClass}>
              <UserCog className="h-4 w-4" aria-hidden="true" />
              Profile & Settings
            </NavLink>
            <NavLink to="/flights" className={linkClass}>
              <CalendarDays className="h-4 w-4" aria-hidden="true" />
              Book New Trip
            </NavLink>
            {profile?.role === 'admin' && (
              <NavLink to="/admin" className={linkClass}>
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Admin Dashboard
              </NavLink>
            )}
          </nav>
        </aside>

        <main className="min-w-0">
          <header className="mb-6">
            <h1 className="font-display text-3xl font-bold text-[#1A1A1A] sm:text-4xl">{title}</h1>
            {subtitle && <p className="mt-1 text-sm text-[#1A1A1A]/75">{subtitle}</p>}
          </header>
          {children}
        </main>
      </div>
    </div>
  );
}
