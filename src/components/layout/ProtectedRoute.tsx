import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

export function ProtectedRoute({
  children,
  requireAdmin = false,
}: {
  children: React.ReactNode;
  requireAdmin?: boolean;
}) {
  const { user, profile, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="rounded-2xl border border-[#F2DCE6] bg-[#FFF8FB] px-6 py-4 text-sm font-medium text-[#C13D79]">
          Verifying session...
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />;
  }

  if (requireAdmin && profile?.role !== 'admin') {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="roamora-card p-8">
          <p className="text-xs font-bold uppercase tracking-widest text-[#C13D79]">
            403 · Restricted Access
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-[#24212A]">
            Administrator Access Required
          </h1>
          <p className="mt-3 text-sm text-[#24212A]/75">
            Your account does not hold administrator privileges. Admin endpoints and console views
            are strictly enforced by Supabase Row Level Security and backend role checks.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
