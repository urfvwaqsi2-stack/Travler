import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { supabase } from '../lib/supabase';

export function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!supabase) {
      setError('Supabase is not configured.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    const { error: updateErr } = await supabase.auth.updateUser({ password });
    setSubmitting(false);

    if (updateErr) {
      setError(updateErr.message);
      return;
    }
    setSuccess(true);
    setTimeout(() => navigate('/dashboard'), 1500);
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="roamora-card p-6 sm:p-8">
        <h1 className="font-display text-3xl font-bold text-[#24212A]">Set New Password</h1>
        <p className="mt-1 text-sm text-[#24212A]/75">
          Choose a strong new password for your ROAMORA account.
        </p>

        {success ? (
          <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
            Password updated successfully. Redirecting to your dashboard...
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase text-[#24212A]/75">
                <Lock className="h-3.5 w-3.5 text-[#C13D79]" aria-hidden="true" />
                New Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-[#F2DCE6] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase text-[#24212A]/75">
                <Lock className="h-3.5 w-3.5 text-[#C13D79]" aria-hidden="true" />
                Confirm New Password
              </label>
              <input
                type="password"
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="w-full rounded-xl border border-[#F2DCE6] px-3.5 py-2.5 text-sm"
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
              {submitting ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
