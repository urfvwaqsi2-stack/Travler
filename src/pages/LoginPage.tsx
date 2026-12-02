import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, Mail } from 'lucide-react';
import { loginSchema } from '../../shared/schemas';
import { Auth3DLayout } from '../components/auth/Auth3DLayout';
import { OtpVerificationForm } from '../components/auth/OtpVerificationForm';
import { SetupNotice } from '../components/common/SetupNotice';
import { consumePostAuthRedirect } from '../components/layout/ProtectedRoute';
import { useAuth, type OtpChallengeState } from '../contexts/AuthContext';

export function LoginPage() {
  const { signIn, verifyOtp, resendOtp, isConfigured } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpChallenge, setOtpChallenge] = useState<OtpChallengeState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const stateFrom = (location.state as { from?: string } | null)?.from;
  const from = stateFrom || '/dashboard';
  const isBookingGate = from.startsWith('/checkout');

  const resolveDestination = () => {
    const saved = consumePostAuthRedirect();
    if (saved) return saved;
    if (stateFrom) return stateFrom;
    return '/dashboard';
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMsg(null);
    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Email and password are required.');
      return;
    }

    setSubmitting(true);
    const res = await signIn(parsed.data.email, parsed.data.password);
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    if (res.otpChallenge) {
      setOtpChallenge(res.otpChallenge);
      setStatusMsg(
        res.otpChallenge.message ||
          'Enter the 6-digit OTP sent to your email (expires in 5 minutes).',
      );
      return;
    }

    navigate(resolveDestination(), { replace: true });
  };

  return (
    <Auth3DLayout
      mode="login"
      eyebrow={otpChallenge ? 'Step 2 · OTP Verification' : 'Welcome Back'}
      title={otpChallenge ? 'Verify Login OTP' : 'Sign in to TripWise'}
      subtitle={
        otpChallenge
          ? `Enter the 6-digit OTP sent to ${otpChallenge.email} to unlock access.`
          : 'Sign in with your own email, password, and 6-digit OTP verification.'
      }
    >
      {isBookingGate && (
        <div className="mt-4 rounded-2xl border border-[#8DBCF5] bg-[#F5F8FD] p-3.5 text-xs text-[#1A1A1A]">
          <p className="font-bold text-[#006CE4]">Account & OTP Required to Book Tickets</p>
          <p className="mt-0.5 text-[#1A1A1A]/80">
            Create an account or sign in and verify via 6-digit OTP to complete your ticket or
            hotel reservation.
          </p>
        </div>
      )}

      {!isConfigured && (
        <div className="mt-4">
          <SetupNotice
            title="Authentication Setup Notice"
            message="Configure AUTH_SESSION_SECRET, SMTP_USER, and SMTP_PASS on the backend (.env) to enable email + password + OTP login."
            requiredEnv={['AUTH_SESSION_SECRET', 'SMTP_USER', 'SMTP_PASS']}
            provider="TripWise Auth"
          />
        </div>
      )}

      {otpChallenge ? (
        <OtpVerificationForm
          inputId="login-otp"
          challenge={otpChallenge}
          statusMsg={statusMsg}
          submitLabel="Verify OTP & Enter"
          submittingLabel="Verifying OTP..."
          backLabel="Use different email"
          verifyOtp={verifyOtp}
          resendOtp={resendOtp}
          onChallengeChange={setOtpChallenge}
          onStatusChange={setStatusMsg}
          onVerified={() => navigate(resolveDestination(), { replace: true })}
        />
      ) : (
        <form onSubmit={handlePasswordSubmit} className="mt-6 space-y-4" noValidate>
          <div>
            <label
              htmlFor="login-email"
              className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase text-[#1A1A1A]/75"
            >
              <Mail className="h-3.5 w-3.5 text-[#006CE4]" aria-hidden="true" />
              Email <span className="text-[#006CE4]">*</span>
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="roamora-input-3d w-full rounded-xl px-3.5 py-2.5 text-sm"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase text-[#1A1A1A]/75"
            >
              <Lock className="h-3.5 w-3.5 text-[#006CE4]" aria-hidden="true" />
              Password <span className="text-[#006CE4]">*</span>
            </label>
            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="roamora-input-3d w-full rounded-xl px-3.5 py-2.5 text-sm"
              placeholder="••••••••"
            />
          </div>

          <div className="flex items-center justify-between text-xs">
            <Link to="/forgot-password" className="font-semibold text-[#006CE4] hover:underline">
              Forgot password?
            </Link>
            <Link
              to="/register"
              state={location.state}
              className="font-medium text-[#1A1A1A]/75 hover:text-[#006CE4]"
            >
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
            className="roamora-btn-3d group inline-flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-bold"
          >
            <span>{submitting ? 'Checking credentials...' : 'Log In'}</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </button>
        </form>
      )}
    </Auth3DLayout>
  );
}
