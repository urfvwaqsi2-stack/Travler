import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { SetupNotice } from '../components/common/SetupNotice';
import { isSupabaseFrontendConfigured, supabase } from '../lib/supabase';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!supabase) {
      setError('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
      return;
    }
    if (!email.trim()) {
      setError('Enter your registered email address.');
      return;
    }

    setSubmitting(true);
    const { error: resetErr } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setSubmitting(false);

    if (resetErr) {
      setError(resetErr.message);
      return;
    }
    setSent(true);
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="roamora-card p-6 sm:p-8">
        <span className="text-xs font-bold uppercase tracking-widest text-[#C13D79]">
          Account Recovery
        </span>
        <h1 className="mt-1 font-display text-4xl font-bold text-[#24212A]">Forgot Password</h1>
        <p className="mt-1 text-sm text-[#24212A]/75">
          Enter your email and Supabase will send a secure password reset link.
        </p>

        {!isSupabaseFrontendConfigured && (
          <div className="mt-4">
            <SetupNotice
              title="Supabase Not Configured"
              message="Password reset emails require Supabase Auth configuration."
              requiredEnv={['VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY']}
              provider="Supabase Auth"
            />
          </div>
        )}

        {sent ? (
          <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
            Reset instructions sent to <strong>{email}</strong>. Follow the link in your email to
            choose a new password.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase text-[#24212A]/75">
                <Mail className="h-3.5 w-3.5 text-[#C13D79]" aria-hidden="true" />
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[#F2DCE6] px-3.5 py-2.5 text-sm"
                placeholder="you@example.com"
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
              {submitting ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>
        )}

        <p className="mt-5 text-center text-xs">
          <Link to="/login" className="font-semibold text-[#C13D79] hover:underline">
            Back to Login
          </Link>
        </p>
      </div>
    </div>
  );
}
