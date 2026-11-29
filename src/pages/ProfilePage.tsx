import React, { useEffect, useState } from 'react';
import { profileUpdateSchema } from '../../shared/schemas';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

export function ProfilePage() {
  const { user, profile, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [preferredCurrency, setPreferredCurrency] = useState<'USD' | 'EUR' | 'GBP' | 'ZAR'>(
    profile?.preferred_currency || 'USD',
  );
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setPhone(profile.phone || '');
      setPreferredCurrency(profile.preferred_currency || 'USD');
    }
  }, [profile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    const parsed = profileUpdateSchema.safeParse({
      full_name: fullName,
      phone,
      preferred_currency: preferredCurrency,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Invalid profile fields.');
      return;
    }

    if (!supabase || !user) {
      setError('Supabase session unavailable.');
      return;
    }

    setSaving(true);
    const { error: updateErr } = await supabase
      .from('profiles')
      .update({
        full_name: parsed.data.full_name,
        phone: parsed.data.phone || '',
        preferred_currency: parsed.data.preferred_currency,
      })
      .eq('id', user.id);
    setSaving(false);

    if (updateErr) {
      setError(updateErr.message);
      return;
    }

    await refreshProfile();
    setMessage('Profile settings updated.');
  };

  return (
    <DashboardLayout
      title="Profile & Account Settings"
      subtitle="Manage your personal traveler details and currency preferences."
    >
      <div className="roamora-card max-w-2xl p-6 sm:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-[#F2DCE6] pb-4 text-xs">
          <div>
            <p className="font-semibold text-[#24212A]">{user?.email}</p>
            <p className="text-[#24212A]/65">
              Account Role: <strong className="uppercase text-[#C13D79]">{profile?.role || 'user'}</strong>
            </p>
          </div>
          <span className="rounded-full bg-[#F8C8DC]/60 px-3 py-1 font-semibold text-[#C13D79]">
            {user?.email_confirmed_at ? 'Email Verified' : 'Verification Pending'}
          </span>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-[#24212A]/75">
              Full Name
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-[#F2DCE6] px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-[#24212A]/75">
              Phone Number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-[#F2DCE6] px-3.5 py-2.5 text-sm"
              placeholder="+1 212 555 0199"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-[#24212A]/75">
              Preferred Currency
            </label>
            <select
              value={preferredCurrency}
              onChange={(e) => setPreferredCurrency(e.target.value as typeof preferredCurrency)}
              className="w-full rounded-xl border border-[#F2DCE6] px-3.5 py-2.5 text-sm"
            >
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
              <option value="ZAR">ZAR (R)</option>
            </select>
          </div>

          {error && (
            <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs text-rose-800">
              {error}
            </p>
          )}
          {message && (
            <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs text-emerald-800">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="roamora-btn-primary rounded-full px-6 py-2.5 text-sm font-semibold"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
}
