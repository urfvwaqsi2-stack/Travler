import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, Mail, User } from 'lucide-react';
import { registerSchema } from '../../shared/schemas';
import { Auth3DLayout } from '../components/auth/Auth3DLayout';
import { OtpVerificationForm } from '../components/auth/OtpVerificationForm';
import { SetupNotice } from '../components/common/SetupNotice';
import { consumePostAuthRedirect } from '../components/layout/ProtectedRoute';
import { useAuth, type OtpChallengeState } from '../contexts/AuthContext';

export function RegisterPage() {
  const { signUp, verifyOtp, resendOtp, isConfigured } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otpChallenge, setOtpChallenge] = useState<OtpChallengeState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const stateFrom = (location.state as { from?: string } | null)?.from;
  const from = stateFrom || '/checkout/flight';
  const isBookingGate = from.startsWith('/checkout');

  const resolveCheckoutDestination = () => {
    const saved = consumePostAuthRedirect();
    if (saved) return saved;
    if (stateFrom) return stateFrom;
    try {
      if (sessionStorage.getItem('roamora_selected_hotel_offer')) {
        return '/checkout/hotel';
      }
    } catch {
      // Ignore storage access
    }
    return '/checkout/flight';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMsg(null);

    const parsed = registerSchema.safeParse({
      fullName,
      email,
      password,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Please check your registration details.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    const res = await signUp(parsed.data.email, parsed.data.password, parsed.data.fullName);
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
      return;
    }
    if (res.otpChallenge) {
      setOtpChallenge(res.otpChallenge);
      setStatusMsg(
        res.otpChallenge.message ||
          `Verification OTP issued for ${res.otpChallenge.email} (expires in 5 minutes).`,
      );
    } else if (!res.needsVerification) {
      navigate(resolveCheckoutDestination(), { replace: true });
    }
  };

  return (
    <Auth3DLayout
      mode="register"
      eyebrow={otpChallenge ? 'Step 2 · Verify OTP' : 'Join TripWise'}
      title={otpChallenge ? 'Verify Your Email OTP' : 'Create Your Account'}
      subtitle={
        otpChallenge
          ? `Enter the 6-digit OTP code sent for ${otpChallenge.email} to activate your account and continue to checkout.`
          : 'Register with your own email and password, then verify via 6-digit OTP.'
      }
    >
      {isBookingGate && (
        <div className="mt-4 rounded-2xl border border-[#8DBCF5] bg-[#F5F8FD] p-3.5 text-xs text-[#1A1A1A]">
          <p className="font-bold text-[#006CE4]">Create & Verify Account to Book Your Ticket</p>
          <p className="mt-0.5 text-[#1A1A1A]/80">
            Once your email and 6-digit OTP are verified, you will be redirected straight to
            checkout to confirm your booking.
          </p>
        </div>
      )}

      {!isConfigured && (
        <div className="mt-4">
          <SetupNotice
            title="Authentication Setup Notice"
            message="Configure AUTH_SESSION_SECRET, SMTP_USER, and SMTP_PASS on the backend (.env) to enable live Gmail OTP registration."
            requiredEnv={['AUTH_SESSION_SECRET', 'SMTP_USER', 'SMTP_PASS']}
            provider="TripWise Auth"
          />
        </div>
      )}

      {otpChallenge ? (
        <OtpVerificationForm
          inputId="register-otp"
          challenge={otpChallenge}
          statusMsg={statusMsg}
          submitLabel="Verify OTP & Activate Account"
          submittingLabel="Verifying OTP..."
          backLabel="Edit registration"
          verifyOtp={verifyOtp}
          resendOtp={resendOtp}
          onChallengeChange={setOtpChallenge}
          onStatusChange={setStatusMsg}
          onVerified={() => navigate(resolveCheckoutDestination(), { replace: true })}
        />
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <div>
            <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase text-[#1A1A1A]/75">
              <User className="h-3.5 w-3.5 text-[#006CE4]" aria-hidden="true" />
              Full Name <span className="text-[#006CE4]">*</span>
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="roamora-input-3d w-full rounded-xl px-3.5 py-2.5 text-sm"
              placeholder="Elena Vance"
            />
          </div>

          <div>
            <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase text-[#1A1A1A]/75">
              <Mail className="h-3.5 w-3.5 text-[#006CE4]" aria-hidden="true" />
              Email <span className="text-[#006CE4]">*</span>
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="roamora-input-3d w-full rounded-xl px-3.5 py-2.5 text-sm"
              placeholder="elena@example.com"
            />
          </div>

          <div>
            <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase text-[#1A1A1A]/75">
              <Lock className="h-3.5 w-3.5 text-[#006CE4]" aria-hidden="true" />
              Password (min 8 chars) <span className="text-[#006CE4]">*</span>
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="roamora-input-3d w-full rounded-xl px-3.5 py-2.5 text-sm"
              placeholder="••••••••"
            />
          </div>

          <div>
            <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase text-[#1A1A1A]/75">
              <Lock className="h-3.5 w-3.5 text-[#006CE4]" aria-hidden="true" />
              Confirm Password <span className="text-[#006CE4]">*</span>
            </label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="roamora-input-3d w-full rounded-xl px-3.5 py-2.5 text-sm"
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
            className="roamora-btn-3d group inline-flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-bold"
          >
            <span>{submitting ? 'Sending OTP...' : 'Create Account'}</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </button>

          <p className="text-center text-xs text-[#1A1A1A]/75">
            Already have an account?{' '}
            <Link
              to="/login"
              state={location.state}
              className="font-semibold text-[#006CE4] hover:underline"
            >
              Log in
            </Link>
          </p>
        </form>
      )}
    </Auth3DLayout>
  );
}
