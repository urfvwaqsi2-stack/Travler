import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ProtectedRoute } from '../../src/components/layout/ProtectedRoute';

vi.mock('../../src/contexts/AuthContext', () => ({
  useAuth: vi.fn(),
}));

import { useAuth } from '../../src/contexts/AuthContext';

describe('Authentication & Admin Route Protection (UI)', () => {
  it('redirects unauthenticated users to /login', () => {
    vi.mocked(useAuth).mockReturnValue({
      user: null,
      session: null,
      profile: null,
      loading: false,
      isConfigured: true,
      signIn: async () => ({ error: null }),
      signUp: async () => ({ error: null, needsVerification: false }),
      signOut: async () => {},
      refreshProfile: async () => {},
    });

    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <div>Private Dashboard</div>
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<div>Login Screen</div>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('Login Screen')).toBeInTheDocument();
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
