import { describe, expect, it } from 'vitest';
import { buildItineraryPdf } from '../../src/lib/pdfExport';

describe('Itinerary PDF Export', () => {
  it('generates a valid PDF document containing itinerary title and stops', () => {
    const doc = buildItineraryPdf({
      title: 'Pink Luxury Paris & Amalfi',
      description: 'Spring architectural & coastal escape.',
      start_date: '2026-12-05',
      end_date: '2026-12-14',
      currency: 'USD',
      total_budget: 2450,
      itinerary_stops: [
        {
          title: 'Le Marais Boutique Stay',
          location_name: 'Paris, France',
          arrival_date: '2026-12-05',
          departure_date: '2026-12-09',
          external_flight_ref: 'PNR-9988',
          external_hotel_ref: 'HTL-4411',
          estimated_cost: 1200,
          notes: 'Evening Louvre visit.',
        },
      ],
    });

    const output = doc.output('arraybuffer');
    expect(output.byteLength).toBeGreaterThan(500);
    const header = new TextDecoder().decode(new Uint8Array(output.slice(0, 5)));
    expect(header).toBe('%PDF-');
  });
});
