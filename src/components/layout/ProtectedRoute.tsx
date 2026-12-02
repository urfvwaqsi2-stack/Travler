import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { isAllowedLoginEmail, useAuth } from '../../contexts/AuthContext';

const POST_AUTH_REDIRECT_KEY = 'tripwise_post_auth_redirect';

export function savePostAuthRedirect(target: string): void {
  try {
    if (target.startsWith('/checkout')) {
      sessionStorage.setItem(POST_AUTH_REDIRECT_KEY, target);
    }
  } catch {
    // Ignore storage restriction
  }
}

export function peekPostAuthRedirect(): string | null {
  try {
    const val = sessionStorage.getItem(POST_AUTH_REDIRECT_KEY);
    return val && val.startsWith('/') ? val : null;
  } catch {
    return null;
  }
}

export function consumePostAuthRedirect(): string | null {
  const val = peekPostAuthRedirect();
  try {
    sessionStorage.removeItem(POST_AUTH_REDIRECT_KEY);
  } catch {
    // Ignore
  }
  return val;
}

export function ProtectedRoute({
  children,
  requireAdmin = false,
}: {
  children: React.ReactNode;
  requireAdmin?: boolean;
}) {
  const { user, session, profile, loading, signOut } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="rounded-2xl border border-[#D6E2F5] bg-[#F5F8FD] px-6 py-4 text-sm font-medium text-[#006CE4]">
          Verifying session...
        </div>
      </div>
    );
  }

  if (!user || !session || !user.email || user.is_anonymous || !isAllowedLoginEmail(user.email)) {
    const fullTarget = location.pathname + location.search;
    savePostAuthRedirect(fullTarget);
    return <Navigate to="/login" state={{ from: fullTarget }} replace />;
  }

  if (profile?.is_active === false) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="roamora-card-3d space-y-4 p-8">
          <ShieldAlert className="mx-auto h-10 w-10 text-rose-600" aria-hidden="true" />
          <p className="text-xs font-bold uppercase tracking-widest text-rose-700">
            403 · Account Deactivated
          </p>
          <h1 className="font-display text-3xl font-bold text-[#1A1A1A]">
            Access Suspended
          </h1>
          <p className="text-sm text-[#1A1A1A]/75">
            Your account has been deactivated by an administrator and cannot access TripWise.
          </p>
          <button
            type="button"
            onClick={() => signOut()}
            className="roamora-btn-3d rounded-full px-6 py-2.5 text-sm font-semibold"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  if (requireAdmin && profile?.role !== 'admin') {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="roamora-card-3d p-8">
          <p className="text-xs font-bold uppercase tracking-widest text-[#006CE4]">
            403 · Restricted Access
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-[#1A1A1A]">
            Administrator Access Required
          </h1>
          <p className="mt-3 text-sm text-[#1A1A1A]/75">
            Your account does not hold administrator privileges. Admin endpoints and console views
            are strictly enforced by Supabase Row Level Security and backend role checks.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

export function PublicOnlyRoute({ children }: { children: React.ReactNode }) {
  const { user, session, profile, loading } = useAuth();
  const location = useLocation();
  const stateFrom = (location.state as { from?: string } | null)?.from;
  const from = stateFrom || peekPostAuthRedirect() || '/';

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="rounded-2xl border border-[#D6E2F5] bg-[#F5F8FD] px-6 py-4 text-sm font-medium text-[#006CE4]">
          Verifying session...
        </div>
      </div>
    );
  }

  if (
    user &&
    session &&
    user.email &&
    !user.is_anonymous &&
    isAllowedLoginEmail(user.email) &&
    profile?.is_active !== false
  ) {
    return <Navigate to={from} replace />;
  }

  return <>{children}</>;
}
