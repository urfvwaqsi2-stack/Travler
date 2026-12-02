import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { Navbar } from '../../src/components/layout/Navbar';
import { LoginPage } from '../../src/pages/LoginPage';
import { RegisterPage } from '../../src/pages/RegisterPage';

vi.mock('../../src/contexts/AuthContext', () => ({
  useAuth: () => ({
    user: null,
    session: null,
    profile: null,
    loading: false,
    isConfigured: true,
    signIn: vi.fn(async () => ({ error: null })),
    signUp: vi.fn(async () => ({ error: null, needsVerification: true })),
    verifyOtp: vi.fn(async () => ({ error: null })),
    resendOtp: vi.fn(async () => ({ error: null })),
    signOut: vi.fn(async () => {}),
    refreshProfile: vi.fn(async () => {}),
  }),
  isAllowedLoginEmail: (email?: string | null) => Boolean(email),
}));

describe('3D Animated Auth UI & Tactile 3D Buttons', () => {
  it('renders LoginPage with 3D stage, mode switcher, and 3D Log In button', () => {
    render(
      <MemoryRouter initialEntries={['/login']}>
        <LoginPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: /Sign in to TripWise/i })).toBeInTheDocument();
    expect(screen.getByTestId('auth-3d-stage')).toBeInTheDocument();
    const switcher = screen.getByRole('navigation', { name: /Authentication Mode Switcher/i });
    expect(within(switcher).getByRole('link', { name: /Sign In/i })).toHaveAttribute('href', '/login');
    expect(within(switcher).getByRole('link', { name: /Create Account/i })).toHaveAttribute('href', '/register');

    const submitBtn = screen.getByRole('button', { name: /Log In/i });
    expect(submitBtn).toHaveClass('roamora-btn-3d');

    fireEvent.click(submitBtn);
    expect(screen.getByRole('alert')).toHaveTextContent(/valid email address is required/i);

    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: 'traveler@tripwise.test' },
    });
    fireEvent.click(submitBtn);
    expect(screen.getByRole('alert')).toHaveTextContent(/Password is required/i);
  });

  it('renders RegisterPage with 3D card entrance, mode switcher, and 3D Create Account button', () => {
    render(
      <MemoryRouter initialEntries={['/register']}>
        <RegisterPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: /Create Your Account/i })).toBeInTheDocument();
    const createBtn = screen.getByRole('button', { name: /Create Account/i });
    expect(createBtn).toHaveClass('roamora-btn-3d');
  });

  it('renders Navbar with 3D Log in and Join TripWise buttons', () => {
    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>,
    );

    const loginLink = screen.getByRole('link', { name: /Log in/i });
    const joinLink = screen.getByRole('link', { name: /Join TripWise/i });
    expect(loginLink).toHaveClass('roamora-btn-3d-secondary');
    expect(joinLink).toHaveClass('roamora-btn-3d');
  });
});
