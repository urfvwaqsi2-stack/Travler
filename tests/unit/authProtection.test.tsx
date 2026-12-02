import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ProtectedRoute } from '../../src/components/layout/ProtectedRoute';

vi.mock('../../src/contexts/AuthContext', () => ({
  useAuth: vi.fn(),
  isAllowedLoginEmail: (email?: string | null) => Boolean(email),
}));

import { useAuth } from '../../src/contexts/AuthContext';

describe('Authentication, Full-Site Gate & Admin Route Protection (UI)', () => {
  it('redirects unauthenticated users trying to book a flight ticket to /login', () => {
    vi.mocked(useAuth).mockReturnValue({
      user: null,
      session: null,
      profile: null,
      loading: false,
      isConfigured: true,
      signIn: async () => ({ error: null }),
      signUp: async () => ({ error: null, needsVerification: false }),
      verifyOtp: async () => ({ error: null }),
      resendOtp: async () => ({ error: null }),
      signOut: async () => {},
      refreshProfile: async () => {},
    });

    render(
      <MemoryRouter initialEntries={['/checkout/flight?offerId=off_123']}>
        <Routes>
          <Route
            path="/checkout/flight"
            element={
              <ProtectedRoute>
                <div>Flight Checkout</div>
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<div>Login Screen</div>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('Login Screen')).toBeInTheDocument();
    expect(screen.queryByText('Flight Checkout')).not.toBeInTheDocument();
  });

  it('rejects anonymous or email-less sessions from entering protected routes', () => {
    vi.mocked(useAuth).mockReturnValue({
      user: { id: 'anon-1', email: '', is_anonymous: true } as any,
      session: { access_token: 'anon-tok' } as any,
      profile: null,
      loading: false,
      isConfigured: true,
      signIn: async () => ({ error: null }),
      signUp: async () => ({ error: null, needsVerification: false }),
      signOut: async () => {},
      refreshProfile: async () => {},
    });

    render(
      <MemoryRouter initialEntries={['/flights']}>
        <Routes>
          <Route
            path="/flights"
            element={
              <ProtectedRoute>
                <div>Flights Portal</div>
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<div>Login Screen</div>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('Login Screen')).toBeInTheDocument();
    expect(screen.queryByText('Flights Portal')).not.toBeInTheDocument();
  });

  it('blocks deactivated accounts from entering the website', () => {
    vi.mocked(useAuth).mockReturnValue({
      user: { id: 'u-disabled', email: 'disabled@example.com' } as any,
      session: { access_token: 'tok' } as any,
      profile: {
        id: 'u-disabled',
        email: 'disabled@example.com',
        full_name: 'Suspended User',
        phone: '',
        avatar_url: '',
        role: 'user',
        preferred_currency: 'USD',
        is_active: false,
      },
      loading: false,
      isConfigured: true,
      signIn: async () => ({ error: null }),
      signUp: async () => ({ error: null, needsVerification: false }),
      signOut: async () => {},
      refreshProfile: async () => {},
    });

    render(
      <MemoryRouter initialEntries={['/flights']}>
        <Routes>
          <Route
            path="/flights"
            element={
              <ProtectedRoute>
                <div>Flights Portal</div>
              </ProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText(/Account Deactivated/i)).toBeInTheDocument();
    expect(screen.queryByText('Flights Portal')).not.toBeInTheDocument();
  });

  it('blocks non-admin users from accessing admin routes', () => {
    vi.mocked(useAuth).mockReturnValue({
      user: { id: 'u1', email: 'traveler@example.com' } as any,
      session: { access_token: 'tok' } as any,
      profile: {
        id: 'u1',
        email: 'traveler@example.com',
        full_name: 'Traveler',
        phone: '',
        avatar_url: '',
        role: 'user',
        preferred_currency: 'USD',
        is_active: true,
      },
      loading: false,
      isConfigured: true,
      signIn: async () => ({ error: null }),
      signUp: async () => ({ error: null, needsVerification: false }),
      signOut: async () => {},
      refreshProfile: async () => {},
    });

    render(
      <MemoryRouter initialEntries={['/admin']}>
        <Routes>
          <Route
            path="/admin"
            element={
              <ProtectedRoute requireAdmin>
                <div>Secret Admin Panel</div>
              </ProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText(/Administrator Access Required/i)).toBeInTheDocument();
    expect(screen.queryByText('Secret Admin Panel')).not.toBeInTheDocument();
  });
});
