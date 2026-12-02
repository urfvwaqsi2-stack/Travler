import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { formatFlightDuration, getFlightVisualInfo } from '../../src/lib/flightFormatting';
import { FlightsSearchPage } from '../../src/pages/FlightsSearchPage';

describe('Flight Duration Formatting & Click-to-View Details', () => {
  it('formats ISO-8601 durations and timestamp differences into flight hours', () => {
    expect(formatFlightDuration('PT3H25M')).toBe('3h 25m (3.4 hrs)');
    expect(formatFlightDuration('P1DT2H0M')).toBe('26h 00m (26.0 hrs)');
    expect(
      formatFlightDuration('', '2026-12-10T08:00:00Z', '2026-12-10T10:15:00Z'),
    ).toBe('2h 15m (2.3 hrs)');
  });

  it('builds picture URLs and captions for PIA (ISB) and Airblue (KHI)', () => {
    const airblue = getFlightVisualInfo({
      airlineCode: 'PA',
      ownerName: 'Airblue',
      originIata: 'LHE',
      destinationIata: 'KHI',
      cabinClass: 'Economy',
      durationLabel: '1h 50m (1.8 hrs)',
    });
    expect(airblue.imageUrl).toContain('https://');
    expect(airblue.caption).toContain('Airblue');
    expect(airblue.caption).toContain('LHE → KHI');
    expect(airblue.caption).toContain('1h 50m');

    const pia = getFlightVisualInfo({
      airlineCode: 'PK',
      ownerName: 'Pakistan International Airlines (PIA)',
      originIata: 'KHI',
      destinationIata: 'ISB',
      durationLabel: '2h 00m (2.0 hrs)',
    });
    expect(pia.caption).toContain('Pakistan International Airlines (PIA)');
    expect(pia.caption).toContain('KHI → ISB');
  });

  it('opens a flight detail modal with picture, caption, and flight hours when clicking a route card', () => {
    render(
      <MemoryRouter>
        <FlightsSearchPage />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: /Karachi → Islamabad \(PIA\)/i }));

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveTextContent(/Hours of Flight:\s*2h 00m/i);
    expect(dialog).toHaveTextContent(/Caption:/i);
    expect(dialog).toHaveTextContent(/PIA domestic trunk flight/i);
    expect(within(dialog).getByRole('img', { name: /Karachi → Islamabad \(PIA\)/i })).toBeInTheDocument();
  });

  it('lets travelers inspect pilot experience and choose a preferred pilot for their flight', () => {
    sessionStorage.clear();
    render(
      <MemoryRouter>
        <FlightsSearchPage />
      </MemoryRouter>,
    );

    // Filter to PIA pilots and open Capt. Ayesha Siddiqui's experience modal
    fireEvent.click(screen.getByRole('button', { name: /^PIA \(PK\)$/i }));
    expect(screen.getByText(/Capt\. Ayesha Siddiqui/i)).toBeInTheDocument();
    expect(screen.queryByText(/Capt\. Zainab Tariq/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('button', { name: /Full Experience/i })[0]);
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent(/16 Years/i);
    expect(dialog).toHaveTextContent(/12,400\+ hrs/i);

    fireEvent.click(within(dialog).getByRole('button', { name: /Choose This Pilot/i }));
    expect(screen.getByText(/Selected Pilot Preference: Capt\. Ayesha Siddiqui/i)).toBeInTheDocument();
  });
});
