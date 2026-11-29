import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Lock, Mail } from 'lucide-react';
import { SetupNotice } from '../components/common/SetupNotice';
import { useAuth } from '../contexts/AuthContext';

export function LoginPage() {
  const { signIn, isConfigured } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || '/dashboard';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }

    setSubmitting(true);
    const res = await signIn(email.trim(), password);
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
      return;
    }
    navigate(from, { replace: true });
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="roamora-card p-6 sm:p-8">
        <span className="text-xs font-bold uppercase tracking-widest text-[#C13D79]">
          Welcome Back
        </span>
        <h1 className="mt-1 font-display text-4xl font-bold text-[#24212A]">Sign in to ROAMORA</h1>
        <p className="mt-1 text-sm text-[#24212A]/75">
          Access your bookings, trips, and verified traveler profile.
        </p>

        {!isConfigured && (
          <div className="mt-4">
            <SetupNotice
              title="Supabase Auth Not Configured"
              message="Authentication uses real Supabase Auth. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env to enable login."
              requiredEnv={['VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY']}
              provider="Supabase Auth"
            />
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <div>
            <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase text-[#24212A]/75">
              <Mail className="h-3.5 w-3.5 text-[#C13D79]" aria-hidden="true" />
              Email
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-[#F2DCE6] px-3.5 py-2.5 text-sm"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase text-[#24212A]/75">
              <Lock className="h-3.5 w-3.5 text-[#C13D79]" aria-hidden="true" />
              Password
            </label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-[#F2DCE6] px-3.5 py-2.5 text-sm"
              placeholder="••••••••"
            />
          </div>

          <div className="flex items-center justify-between text-xs">
            <Link to="/forgot-password" className="font-semibold text-[#C13D79] hover:underline">
              Forgot password?
            </Link>
            <Link to="/register" className="font-medium text-[#24212A]/75 hover:text-[#C13D79]">
              Create account
            </Link>
          </div>

          {error && (
            <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-800">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="roamora-btn-primary w-full rounded-full py-2.5 text-sm font-semibold"
          >
            {submitting ? 'Signing in...' : 'Log In'}
          </button>
        </form>
      </div>
    </div>
  );
}
