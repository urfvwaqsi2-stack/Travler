import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, User } from 'lucide-react';
import { SetupNotice } from '../components/common/SetupNotice';
import { useAuth } from '../contexts/AuthContext';

export function RegisterPage() {
  const { signUp, isConfigured } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [verificationSent, setVerificationSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    const res = await signUp(email.trim(), password, fullName.trim());
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
      return;
    }
    if (res.needsVerification) {
      setVerificationSent(true);
    } else {
      navigate('/dashboard', { replace: true });
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="roamora-card p-6 sm:p-8">
        <span className="text-xs font-bold uppercase tracking-widest text-[#C13D79]">
          Join ROAMORA
        </span>
        <h1 className="mt-1 font-display text-4xl font-bold text-[#24212A]">Create Your Account</h1>
        <p className="mt-1 text-sm text-[#24212A]/75">
          Begin planning curated itineraries and real travel bookings.
        </p>

        {!isConfigured && (
          <div className="mt-4">
            <SetupNotice
              title="Supabase Auth Not Configured"
              message="Registration creates real accounts in Supabase Auth. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env."
              requiredEnv={['VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY']}
              provider="Supabase Auth"
            />
          </div>
        )}

        {verificationSent ? (
          <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-900">
            <p className="font-semibold">Check your inbox to verify your email</p>
            <p className="mt-1 text-xs">
              We sent a verification link to <strong>{email}</strong>. Once verified, you can sign in
              to your dashboard.
            </p>
            <Link
              to="/login"
              className="mt-4 inline-block rounded-full bg-[#C13D79] px-5 py-2 text-xs font-semibold text-white"
            >
              Proceed to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase text-[#24212A]/75">
                <User className="h-3.5 w-3.5 text-[#C13D79]" aria-hidden="true" />
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-[#F2DCE6] px-3.5 py-2.5 text-sm"
                placeholder="Elena Vance"
              />
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase text-[#24212A]/75">
                <Mail className="h-3.5 w-3.5 text-[#C13D79]" aria-hidden="true" />
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[#F2DCE6] px-3.5 py-2.5 text-sm"
                placeholder="elena@example.com"
              />
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase text-[#24212A]/75">
                <Lock className="h-3.5 w-3.5 text-[#C13D79]" aria-hidden="true" />
                Password (min 8 chars)
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-[#F2DCE6] px-3.5 py-2.5 text-sm"
                placeholder="••••••••"
              />
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase text-[#24212A]/75">
                <Lock className="h-3.5 w-3.5 text-[#C13D79]" aria-hidden="true" />
                Confirm Password
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-xl border border-[#F2DCE6] px-3.5 py-2.5 text-sm"
                placeholder="••••••••"
              />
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
              {submitting ? 'Creating account...' : 'Create Account'}
            </button>

            <p className="text-center text-xs text-[#24212A]/75">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-[#C13D79] hover:underline">
                Log in
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
