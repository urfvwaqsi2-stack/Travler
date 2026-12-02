import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import {
  PAKISTAN_BUS_OPERATORS,
  PAKISTAN_BUS_ROUTES,
  PAKISTAN_PRIVATE_TRANSPORT,
  PAKISTAN_RESTAURANTS,
  PAKISTAN_TRAINS,
} from '../../shared/pakistanCatalog';
import { SAMPLE_DESTINATIONS, SAMPLE_HOTELS } from '../../src/lib/sampleData';
import { PakistanBusesPage } from '../../src/pages/PakistanBusesPage';
import { PakistanRestaurantsPage } from '../../src/pages/PakistanRestaurantsPage';
import { PakistanTrainsPage } from '../../src/pages/PakistanTrainsPage';
import { PrivateTransportPage } from '../../src/pages/PrivateTransportPage';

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

describe('Pakistani Buses, Hotels & Restaurants Catalog and Pages', () => {
  it('includes Pakistani buses, trains, private transport, Pakistani hotels, and restaurants only', () => {
    const opNames = PAKISTAN_BUS_OPERATORS.map((o) => o.name);
    expect(opNames).toEqual(
      expect.arrayContaining(['Faisal Movers', 'Daewoo Express', 'Yutong Master / Skyways']),
    );
    expect(PAKISTAN_BUS_ROUTES.length).toBeGreaterThanOrEqual(6);
    expect(PAKISTAN_TRAINS.length).toBeGreaterThanOrEqual(6);
    expect(PAKISTAN_PRIVATE_TRANSPORT.length).toBeGreaterThanOrEqual(5);
    expect(PAKISTAN_RESTAURANTS.length).toBeGreaterThanOrEqual(5);

    expect(SAMPLE_DESTINATIONS.every((d) => d.country === 'Pakistan')).toBe(true);
    expect(SAMPLE_HOTELS.every((h) => h.country === 'Pakistan')).toBe(true);
    expect(SAMPLE_HOTELS.map((h) => h.city_code)).toEqual(expect.arrayContaining(['ISB', 'LHE', 'KHI']));
  });

  it('filters Pakistani buses by operator and opens coach detail modal with picture and caption', () => {
    render(
      <MemoryRouter>
        <PakistanBusesPage />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getAllByRole('button', { name: /Daewoo Express/i })[0]);
    expect(screen.getAllByText(/Islamabad → Lahore/i).length).toBeGreaterThan(0);

    fireEvent.click(screen.getAllByRole('button', { name: /Details/i })[0]);
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent(/Caption:/i);
    expect(dialog).toHaveTextContent(/Travel Hours:/i);
  });

  it('filters Pakistani restaurants by city and prompts sign in to reserve when logged out', () => {
    render(
      <MemoryRouter>
        <PakistanRestaurantsPage />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: /^Lahore$/i }));
    expect(screen.getByText(/Haveli Heritage Rooftop/i)).toBeInTheDocument();
    expect(screen.queryByText(/Kolachi Seafront Grill/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByText(/Haveli Heritage Rooftop/i));
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent(/Mutton Kunna/i);
    expect(screen.getByRole('link', { name: /Sign In to Reserve Table/i })).toBeInTheDocument();
  });

  it('filters Pakistani trains and opens detail modal with stations and booking trigger', () => {
    render(
      <MemoryRouter>
        <PakistanTrainsPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: /Green Line Express/i })).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: /Details/i })[0]);
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent(/Departure Station/i);
    expect(screen.getByRole('button', { name: /Book Train Ticket/i })).toBeInTheDocument();
  });

  it('filters Pakistani private transport vehicles and opens chauffeur detail modal', () => {
    render(
      <MemoryRouter>
        <PrivateTransportPage />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: /^4x4 Mountain SUV$/i }));
    expect(screen.getByRole('heading', { name: /Toyota Prado \/ Land Cruiser 4x4/i })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /Toyota Corolla Altis \/ Civic Executive/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Details/i }));
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent(/Pakistani Operating Cities/i);
    expect(screen.getByRole('button', { name: /Book Private Transport/i })).toBeInTheDocument();
  });
});
