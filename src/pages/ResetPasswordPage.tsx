import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Lock } from 'lucide-react';
import { Auth3DLayout } from '../components/auth/Auth3DLayout';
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
    <Auth3DLayout
      mode="recovery"
      eyebrow="Security Update"
      title="Set New Password"
      subtitle="Choose a strong new password for your TripWise account."
    >
      {success ? (
        <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          Password updated successfully. Redirecting to your dashboard...
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase text-[#1A1A1A]/75">
              <Lock className="h-3.5 w-3.5 text-[#006CE4]" aria-hidden="true" />
              New Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="roamora-input-3d w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase text-[#1A1A1A]/75">
              <Lock className="h-3.5 w-3.5 text-[#006CE4]" aria-hidden="true" />
              Confirm New Password
            </label>
            <input
              type="password"
              required
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="roamora-input-3d w-full rounded-xl px-3.5 py-2.5 text-sm"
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
            className="roamora-btn-3d inline-flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-bold"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>{submitting ? 'Updating...' : 'Update Password'}</span>
          </button>
        </form>
      )}
    </Auth3DLayout>
  );
}
