import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RegisterPage } from '../../src/pages/RegisterPage';

const mockSignUp = vi.fn();
const mockVerifyOtp = vi.fn();
const mockResendOtp = vi.fn();

vi.mock('../../src/contexts/AuthContext', () => ({
  useAuth: () => ({
    user: null,
    session: null,
    profile: null,
    loading: false,
    isConfigured: true,
    signIn: vi.fn(async () => ({ error: null })),
    signUp: mockSignUp,
    verifyOtp: mockVerifyOtp,
    resendOtp: mockResendOtp,
    signOut: vi.fn(async () => {}),
    refreshProfile: vi.fn(async () => {}),
  }),
  isAllowedLoginEmail: (email?: string | null) => Boolean(email),
}));

describe('OTP Verification UI: 60s Resend Cooldown, 5-Min Expiry & Checkout Redirect', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
    sessionStorage.clear();
  });

  it('enforces 60-second resend cooldown, shows 5-minute expiry, and redirects to checkout after verification', async () => {
    vi.useFakeTimers();

    mockSignUp.mockResolvedValueOnce({
      error: null,
      needsVerification: true,
      otpChallenge: {
        email: 'traveler@example.com',
        purpose: 'register',
        challengeToken: 'tok-1',
        deliveryMode: 'smtp',
        expiresInSeconds: 300,
        resendCooldownSeconds: 60,
        message: 'We sent a 6-digit verification OTP to traveler@example.com.',
      },
    });
    mockResendOtp.mockResolvedValueOnce({
      error: null,
      otpChallenge: {
        email: 'traveler@example.com',
        purpose: 'register',
        challengeToken: 'tok-2',
        deliveryMode: 'smtp',
        expiresInSeconds: 300,
        resendCooldownSeconds: 60,
        message: 'A fresh 6-digit OTP was sent to traveler@example.com.',
      },
    });
    mockVerifyOtp.mockResolvedValueOnce({ error: null });

    render(
      <MemoryRouter
        initialEntries={[
          { pathname: '/register', state: { from: '/checkout/bus?routeId=route-1' } },
        ]}
      >
        <Routes>
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/checkout/bus" element={<div>Bus Checkout Destination</div>} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByPlaceholderText(/Elena Vance/i), {
      target: { value: 'Zain Ali' },
    });
    fireEvent.change(screen.getByPlaceholderText(/elena@example.com/i), {
      target: { value: 'traveler@example.com' },
    });
    const pwInputs = screen.getAllByPlaceholderText('••••••••');
    fireEvent.change(pwInputs[0], { target: { value: 'StrongPass123' } });
    fireEvent.change(pwInputs[1], { target: { value: 'StrongPass123' } });

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Create Account/i }));
    });

    // Shows 5-minute expiry and 60s disabled resend button
    expect(screen.getByText(/Expires in 5 minutes/i)).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/traveler@example.com/i);

    const resendBtn = screen.getByRole('button', { name: /Resend OTP \(60s\)/i });
    expect(resendBtn).toBeDisabled();

    // Advance 60 seconds -> Resend OTP becomes enabled
    await act(async () => {
      vi.advanceTimersByTime(60000);
    });
    const activeResendBtn = screen.getByRole('button', { name: /^Resend OTP$/i });
    expect(activeResendBtn).toBeEnabled();

    await act(async () => {
      fireEvent.click(activeResendBtn);
    });
    expect(mockResendOtp).toHaveBeenCalledTimes(1);

    // Enter OTP and verify -> redirects straight to checkout
    fireEvent.change(screen.getByLabelText(/6-Digit OTP Code/i), {
      target: { value: '123456' },
    });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Verify OTP & Activate Account/i }));
    });

    expect(mockVerifyOtp).toHaveBeenCalledWith({
      email: 'traveler@example.com',
      otp: '123456',
      purpose: 'register',
      challengeToken: 'tok-2',
    });
    expect(screen.getByText('Bus Checkout Destination')).toBeInTheDocument();
  });
});
