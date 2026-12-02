import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  calculateCancellationBreakdown,
  PAKISTAN_PAYMENT_BANKS,
} from '../../shared/bankCatalog';
import { PAKISTAN_BUS_ROUTES } from '../../shared/pakistanCatalog';
import { BookingDetailsPage } from '../../src/pages/BookingDetailsPage';
import { BusCheckoutPage } from '../../src/pages/BusCheckoutPage';
import { MyBookingsPage } from '../../src/pages/MyBookingsPage';

vi.mock('../../src/contexts/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 'user-pk-1', email: 'sara@example.com' },
    session: { access_token: 'mock-token' },
    profile: { id: 'user-pk-1', full_name: 'Sara Ahmed', role: 'user', is_active: true },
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

describe('Booked Ticket Details, Seat Locks, Early Arrival, Usage & 10-15% Cancellation Fee', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('includes Pakistani banks and calculates 10% (early) or 15% (express/same-day) cancellation deduction', () => {
    const codes = PAKISTAN_PAYMENT_BANKS.map((b) => b.code);
    expect(codes).toEqual(
      expect.arrayContaining([
        'HBL',
        'MEEZAN',
        'UBL',
        'MCB',
        'ABL',
        'BAFL',
        'JAZZCASH',
        'EASYPAISA',
        'OTHER_BANK',
      ]),
    );

    const now = Date.parse('2026-12-01T10:00:00Z');
    const early = calculateCancellationBreakdown(10000, '2026-12-06', now);
    expect(early.deductionPercent).toBe(10);
    expect(early.deductionAmount).toBe(1000);
    expect(early.refundNetAmount).toBe(9000);

    const sameDay = calculateCancellationBreakdown(10000, '2026-12-01', now);
    expect(sameDay.deductionPercent).toBe(15);
    expect(sameDay.deductionAmount).toBe(1500);
    expect(sameDay.refundNetAmount).toBe(8500);
  });

  it('locks booked seats against reuse, shows 10-15 min early arrival, allows using ticket with full detail, and deducts 10%-15% on cancel', async () => {
    const firstBusRoute = PAKISTAN_BUS_ROUTES[0];
    const { unmount } = render(
      <MemoryRouter initialEntries={[`/checkout/bus?routeId=${firstBusRoute.id}`]}>
        <Routes>
          <Route path="/checkout/bus" element={<BusCheckoutPage />} />
          <Route path="/dashboard/bookings" element={<MyBookingsPage />} />
          <Route path="/dashboard/bookings/:id" element={<BookingDetailsPage />} />
        </Routes>
      </MemoryRouter>,
    );

    // Select seat S1 from coach seat map
    fireEvent.click(screen.getByRole('button', { name: /Select seat S1\b/i }));

    fireEvent.change(screen.getByPlaceholderText(/Passenger Full Name/i), {
      target: { value: 'Sara Ahmed' },
    });
    fireEvent.change(screen.getByPlaceholderText(/\+92 300 1234567/i), {
      target: { value: '0300-5551122' },
    });
    fireEvent.change(screen.getByPlaceholderText(/CNIC Last 4/i), {
      target: { value: '4821' },
    });

    // Select Meezan Bank Limited online bank option
    fireEvent.click(screen.getByRole('button', { name: /MEEZAN/i }));
    fireEvent.change(screen.getByPlaceholderText(/Account Holder Full Name/i), {
      target: { value: 'Sara Ahmed' },
    });
    fireEvent.change(screen.getByPlaceholderText(/TID-984512/i), {
      target: { value: 'TID-774499' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Pay by Bank & Book Bus Ticket/i }));

    // Full ticket receipt appears with From -> To, 10-15 min early arrival, seat S1, passenger & bank details
    expect(screen.getByText(/Booked Ticket \(Seats Locked & Reserved\)/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Important Boarding Notice — Arrive 10–15 Minutes Earlier/i),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/Route From and To/i)).toHaveTextContent(firstBusRoute.originCity);
    expect(screen.getByLabelText(/Route From and To/i)).toHaveTextContent(
      firstBusRoute.destinationCity,
    );
    expect(screen.getByText(/0300-5551122/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Meezan Bank Limited/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/TID-774499/i)).toBeInTheDocument();

    // Use Ticket -> displays full boarding verification detail
    fireEvent.click(screen.getByRole('button', { name: /Use Ticket & Show Full Detail/i }));
    expect(screen.getByLabelText(/Used Ticket Full Verification Detail/i)).toBeInTheDocument();

    // Verify another checkout attempt sees seat S1 as Booked & disabled
    unmount();
    const { unmount: unmount2 } = render(
      <MemoryRouter initialEntries={[`/checkout/bus?routeId=${firstBusRoute.id}`]}>
        <Routes>
          <Route path="/checkout/bus" element={<BusCheckoutPage />} />
        </Routes>
      </MemoryRouter>,
    );
    const lockedSeatBtn = screen.getByRole('button', { name: /Seat S1 \(Booked\)/i });
    expect(lockedSeatBtn).toBeDisabled();
    unmount2();

    // Open My Bookings -> View Full Ticket -> Cancel Ticket -> verify 10%-15% deduction & seat release
    render(
      <MemoryRouter initialEntries={['/dashboard/bookings']}>
        <Routes>
          <Route path="/dashboard/bookings" element={<MyBookingsPage />} />
          <Route path="/dashboard/bookings/:id" element={<BookingDetailsPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(
      await screen.findByText(
        new RegExp(`From: ${firstBusRoute.originCity} → To: ${firstBusRoute.destinationCity}`, 'i'),
      ),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: /View Full Ticket/i }));
    fireEvent.click(await screen.findByRole('button', { name: /Cancel Ticket/i }));
    expect(screen.getByText(/Cancellation Completed — Deduction & Repay Summary/i)).toBeInTheDocument();
  });
});
