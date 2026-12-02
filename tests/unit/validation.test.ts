import { describe, expect, it } from 'vitest';
import {
  contactInquirySchema,
  flightSearchSchema,
  hotelSearchSchema,
  itineraryCreateSchema,
} from '../../shared/schemas';
import { AIRPORTS, FEATURED_AIRLINES } from '../../shared/travelCatalog';

describe('Shared Zod Validation Schemas', () => {
  it('validates a valid round-trip flight search and uppercases IATA codes', () => {
    const res = flightSearchSchema.parse({
      origin: 'jfk',
      destination: 'cdg',
      departureDate: '2026-12-10',
      returnDate: '2026-12-18',
      tripType: 'round_trip',
      passengers: 2,
      cabinClass: 'business',
    });

    expect(res.origin).toBe('JFK');
    expect(res.destination).toBe('CDG');
    expect(res.passengers).toBe(2);
  });

  it('normalizes preferredAirline codes and includes Pakistani airlines and domestic airports only', () => {
    const res = flightSearchSchema.parse({
      origin: 'khi',
      destination: 'isb',
      departureDate: '2026-12-10',
      tripType: 'one_way',
      passengers: 1,
      preferredAirline: 'pk',
    });
    expect(res.preferredAirline).toBe('PK');

    const badAirline = flightSearchSchema.safeParse({
      origin: 'LHE',
      destination: 'KHI',
      departureDate: '2026-12-10',
      tripType: 'one_way',
      passengers: 1,
      preferredAirline: 'PIA',
    });
    expect(badAirline.success).toBe(false);

    const codes = new Set(AIRPORTS.map((a) => a.code));
    expect(codes.has('ISB')).toBe(true);
    expect(codes.has('LHE')).toBe(true);
    expect(codes.has('KHI')).toBe(true);
    expect(codes.has('PEW')).toBe(true);
    expect(codes.has('KDU')).toBe(true);
    expect(codes.has('GIL')).toBe(true);
    expect(codes.has('DXB')).toBe(false);
    expect(codes.has('DEL')).toBe(false);
    expect(AIRPORTS.every((a) => a.country === 'Pakistan')).toBe(true);
    expect(FEATURED_AIRLINES.map((a) => a.code)).toEqual(expect.arrayContaining(['PK', 'PA', 'ER', '9P']));
  });

  it('rejects round-trip flight search when returnDate precedes departureDate or airports match', () => {
    const sameAirport = flightSearchSchema.safeParse({
      origin: 'JFK',
      destination: 'JFK',
      departureDate: '2026-12-10',
      returnDate: '2026-12-15',
      tripType: 'round_trip',
      passengers: 1,
    });
    expect(sameAirport.success).toBe(false);

    const badReturn = flightSearchSchema.safeParse({
      origin: 'JFK',
      destination: 'LHR',
      departureDate: '2026-12-15',
      returnDate: '2026-12-10',
      tripType: 'round_trip',
      passengers: 1,
    });
    expect(badReturn.success).toBe(false);

    const missingReturn = flightSearchSchema.safeParse({
      origin: 'JFK',
      destination: 'LHR',
      departureDate: '2026-12-15',
      tripType: 'round_trip',
      passengers: 1,
    });
    expect(missingReturn.success).toBe(false);
  });

  it('rejects hotel search when checkOutDate is not after checkInDate', () => {
    const sameDay = hotelSearchSchema.safeParse({
      cityCode: 'PAR',
      checkInDate: '2026-12-10',
      checkOutDate: '2026-12-10',
      rooms: 1,
      adults: 2,
    });
    expect(sameDay.success).toBe(false);

    const valid = hotelSearchSchema.safeParse({
      cityCode: 'par',
      checkInDate: '2026-12-10',
      checkOutDate: '2026-12-14',
      rooms: 1,
      adults: 2,
    });
    expect(valid.success).toBe(true);
  });

  it('rejects itinerary when end_date is before start_date', () => {
    const invalid = itineraryCreateSchema.safeParse({
      title: 'Euro Tour',
      start_date: '2026-12-20',
      end_date: '2026-12-10',
      stops: [],
    });
    expect(invalid.success).toBe(false);
  });

  it('validates contact inquiries', () => {
    const bad = contactInquirySchema.safeParse({
      name: 'A',
      email: 'not-an-email',
      subject: 'Hi',
      message: 'Short',
    });
    expect(bad.success).toBe(false);
  });
});
