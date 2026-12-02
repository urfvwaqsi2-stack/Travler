import React, { useEffect, useState } from 'react';
import { ArrowRight, Clock, KeyRound, RefreshCw, ShieldCheck } from 'lucide-react';
import { verifyOtpSchema } from '../../../shared/schemas';
import type { OtpChallengeState } from '../../contexts/AuthContext';

interface OtpVerificationFormProps {
  inputId: string;
  challenge: OtpChallengeState;
  statusMsg: string | null;
  submitLabel: string;
  submittingLabel: string;
  backLabel: string;
  onVerified: () => void;
  onChallengeChange: (next: OtpChallengeState | null) => void;
  onStatusChange: (msg: string | null) => void;
  verifyOtp: (params: {
    email: string;
    otp: string;
    purpose: 'register' | 'login';
    challengeToken?: string;
  }) => Promise<{ error: string | null }>;
  resendOtp: (params: {
    email: string;
    purpose: 'register' | 'login';
    challengeToken?: string;
  }) => Promise<{
    error: string | null;
    retryAfterSeconds?: number;
    otpChallenge?: OtpChallengeState;
  }>;
}

export function OtpVerificationForm({
  inputId,
  challenge,
  statusMsg,
  submitLabel,
  submittingLabel,
  backLabel,
  onVerified,
  onChallengeChange,
  onStatusChange,
  verifyOtp,
  resendOtp,
}: OtpVerificationFormProps) {
  const [otp, setOtp] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [cooldownSeconds, setCooldownSeconds] = useState<number>(
    challenge.resendCooldownSeconds ?? 60,
  );

  useEffect(() => {
    setCooldownSeconds(challenge.resendCooldownSeconds ?? 60);
  }, [challenge.challengeToken, challenge.resendCooldownSeconds]);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSeconds]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    onStatusChange(null);

    const parsed = verifyOtpSchema.safeParse({
      email: challenge.email,
      otp,
      purpose: challenge.purpose,
      challengeToken: challenge.challengeToken,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Enter the 6-digit OTP code.');
      return;
    }

    setSubmitting(true);
    const res = await verifyOtp({
      email: parsed.data.email,
      otp: parsed.data.otp,
      purpose: parsed.data.purpose,
      challengeToken: parsed.data.challengeToken,
    });
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    onStatusChange('Account verified! Redirecting you now...');
    onVerified();
  };

  const handleResend = async () => {
    if (cooldownSeconds > 0 || submitting) return;
    setError(null);
    onStatusChange(null);
    setSubmitting(true);
    const res = await resendOtp({
      email: challenge.email,
      purpose: challenge.purpose,
      challengeToken: challenge.challengeToken,
    });
    setSubmitting(false);

    if (res.error) {
      if (typeof res.retryAfterSeconds === 'number' && res.retryAfterSeconds > 0) {
        setCooldownSeconds(res.retryAfterSeconds);
      }
      setError(res.error);
      return;
    }

    if (res.otpChallenge) {
      onChallengeChange(res.otpChallenge);
      setCooldownSeconds(res.otpChallenge.resendCooldownSeconds ?? 60);
      onStatusChange(
        res.otpChallenge.message || `A fresh 6-digit OTP was sent to ${challenge.email}.`,
      );
    }
  };

  const isLiveEmailDelivery =
    challenge.deliveryMode === 'smtp' || challenge.deliveryMode === 'resend';
  const showDevPreview = !import.meta.env.PROD && Boolean(challenge.devOtpPreview);

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
      <div className="rounded-2xl border border-[#D6E2F5] bg-[#F5F8FD] p-3.5 text-xs text-[#1A1A1A]/85">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 font-semibold text-[#006CE4]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            OTP Verification Required for {challenge.email}
          </p>
          <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#003580] border border-[#D6E2F5]">
            <Clock className="h-3 w-3" aria-hidden="true" />
            Expires in 5 minutes
          </span>
        </div>

        {statusMsg && (
          <p
            role="status"
            className="mt-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 font-medium text-emerald-800"
          >
            {statusMsg}
          </p>
        )}

        {isLiveEmailDelivery && !statusMsg && (
          <p
            role="status"
            className="mt-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 font-semibold text-emerald-800"
          >
            6-digit verification OTP sent straight to <strong>{challenge.email}</strong>. Check your
            inbox (and Spam folder).
          </p>
        )}

        {showDevPreview && (
          <div className="mt-2 space-y-1 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-amber-900">
            <p className="font-semibold">
              Development Testing Mode OTP:{' '}
              <span className="font-mono text-sm font-bold tracking-widest">
                {challenge.devOtpPreview}
              </span>
            </p>
            {challenge.deliveryWarning && (
              <p className="text-[11px] font-normal text-amber-800">
                {challenge.deliveryWarning}
              </p>
            )}
          </div>
        )}
      </div>

      <div>
        <label
          htmlFor={inputId}
          className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase text-[#1A1A1A]/75"
        >
          <KeyRound className="h-3.5 w-3.5 text-[#006CE4]" aria-hidden="true" />
          6-Digit OTP Code <span className="text-[#006CE4]">*</span>
        </label>
        <input
          id={inputId}
          type="text"
          inputMode="numeric"
          maxLength={6}
          required
          value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
          className="roamora-input-3d w-full rounded-xl px-3.5 py-2.5 text-center font-mono text-lg font-bold tracking-[0.4em]"
          placeholder="000000"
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
        className="roamora-btn-3d group inline-flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-bold"
      >
        <span>{submitting ? submittingLabel : submitLabel}</span>
        <ArrowRight
          className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
          aria-hidden="true"
        />
      </button>

      <div className="flex items-center justify-between gap-2 pt-1 text-xs">
        <button
          type="button"
          disabled={submitting || cooldownSeconds > 0}
          onClick={handleResend}
          className="roamora-btn-3d-secondary inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 font-semibold disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          {cooldownSeconds > 0 ? `Resend OTP (${cooldownSeconds}s)` : 'Resend OTP'}
        </button>
        <button
          type="button"
          onClick={() => {
            onChallengeChange(null);
            setOtp('');
            setError(null);
            onStatusChange(null);
          }}
          className="font-semibold text-[#006CE4] hover:underline"
        >
          {backLabel}
        </button>
      </div>
    </form>
  );
}
