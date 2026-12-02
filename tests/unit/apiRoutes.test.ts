import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../../server/app';
import { generatePayFastSignature } from '../../server/services/payfast';

// Stateful in-memory Supabase mock to test server-side ownership, admin auth, ITN verification, and cancellation rules
const mockState = {
  usersByToken: {
    'token-user-a': { id: 'user-a', email: 'a@tripwise.test', role: 'user', full_name: 'User A', is_active: true },
    'token-user-b': { id: 'user-b', email: 'b@tripwise.test', role: 'user', full_name: 'User B', is_active: true },
    'token-admin': { id: 'admin-1', email: 'admin@tripwise.test', role: 'admin', full_name: 'Admin', is_active: true },
  } as Record<string, { id: string; email: string; role: 'user' | 'admin'; full_name: string; is_active: boolean }>,
  bookings: [
    {
      id: '11111111-1111-4111-8111-111111111111',
      user_id: 'user-a',
      booking_type: 'hotel',
      status: 'pending_payment',
      provider: 'amadeus',
      provider_booking_id: 'AM-999',
      provider_reference: 'CONF-999',
      title: 'Paris Boutique Hotel',
      summary: 'Deluxe Room',
      travel_start_date: '2026-12-10',
      travel_end_date: '2026-12-14',
      total_amount: 450,
      currency: 'ZAR',
      cancellation_policy: 'Free cancellation before 2026-12-08',
      cancellation_deadline: '2026-12-08T00:00:00Z',
      refund_status: 'none',
      metadata: {},
      created_at: '2026-11-20T00:00:00Z',
    },
  ] as any[],
  payments: [
    {
      id: '22222222-2222-4222-8222-222222222222',
      booking_id: '11111111-1111-4111-8111-111111111111',
      user_id: 'user-a',
      gateway: 'payfast',
      merchant_payment_id: 'RM-11111111-abcd',
      gateway_payment_id: null,
      amount: 450,
      currency: 'ZAR',
      status: 'initiated',
      signature_verified: false,
      paid_at: null,
    },
  ] as any[],
  itineraries: [] as any[],
  stops: [] as any[],
  auditLogs: [] as any[],
};

function makeTableQuery(table: string) {
  let filters: Array<{ col: string; val: any }> = [];
  let pendingInsert: any = null;
  let pendingUpdate: any = null;
  let isDelete = false;

  const exec = (): any[] => {
    const store =
      table === 'bookings'
        ? mockState.bookings
        : table === 'payments'
          ? mockState.payments
          : table === 'itineraries'
            ? mockState.itineraries
            : table === 'itinerary_stops'
              ? mockState.stops
              : table === 'audit_logs'
                ? mockState.auditLogs
                : Object.values(mockState.usersByToken);

    if (pendingInsert) {
      const rows = Array.isArray(pendingInsert) ? pendingInsert : [pendingInsert];
      const inserted = rows.map((r, idx) => ({
        id: r.id || `${table}-${store.length + idx + 1}`,
        created_at: new Date().toISOString(),
        ...r,
      }));
      store.push(...inserted);
      return inserted;
    }

    const matched = store.filter((row) => filters.every((f) => row[f.col] === f.val));

    if (pendingUpdate) {
      matched.forEach((row) => Object.assign(row, pendingUpdate));
      return matched;
    }

    if (isDelete) {
      for (const m of matched) {
        const idx = store.indexOf(m);
        if (idx >= 0) store.splice(idx, 1);
      }
      return matched;
    }

    return matched;
  };

  const builder: any = {
    select: () => builder,
    insert: (data: any) => {
      pendingInsert = data;
      return builder;
    },
    update: (data: any) => {
      pendingUpdate = data;
      return builder;
    },
    delete: () => {
      isDelete = true;
      return builder;
    },
    eq: (col: string, val: any) => {
      filters.push({ col, val });
      return builder;
    },
    in: () => builder,
    order: () => builder,
    limit: () => builder,
    maybeSingle: async () => {
      const rows = exec();
      return { data: rows[0] ?? null, error: null };
    },
    single: async () => {
      const rows = exec();
      return { data: rows[0] ?? null, error: null };
    },
    then: (resolve: any) => {
      const rows = exec();
      return Promise.resolve({ data: rows, count: rows.length, error: null }).then(resolve);
    },
  };
  return builder;
}

vi.mock('../../server/lib/supabaseAdmin', () => ({
  getSupabaseAuthVerifier: () => ({
    auth: {
      getUser: async (token: string) => {
        const u = mockState.usersByToken[token];
        if (!u) return { data: { user: null }, error: new Error('Invalid token') };
        return { data: { user: { id: u.id, email: u.email } }, error: null };
      },
    },
  }),
  getSupabaseAdmin: () => ({
    from: (table: string) => makeTableQuery(table),
  }),
}));

describe('Express API Security, Ownership, Payments, Itineraries & Admin Routes', () => {
  const app = createApp();

  beforeEach(() => {
    mockState.bookings[0].status = 'pending_payment';
    mockState.bookings[0].refund_status = 'none';
    mockState.payments[0].status = 'initiated';
    mockState.payments[0].signature_verified = false;
  });

  it('returns 503 setup notice for public flights and hotels search when provider credentials are missing', async () => {
    const flightRes = await request(app).post('/api/flights/search').send({
      origin: 'JFK',
      destination: 'CDG',
      departureDate: '2026-12-10',
      returnDate: '2026-12-18',
      tripType: 'round_trip',
      passengers: 1,
      cabinClass: 'economy',
    });
    expect(flightRes.status).toBe(503);
    expect(flightRes.body.configured).toBe(false);
    expect(flightRes.body.requiredEnv).toContain('DUFFEL_API_TOKEN');

    const hotelRes = await request(app).post('/api/hotels/search').send({
      cityCode: 'PAR',
      checkInDate: '2026-12-10',
      checkOutDate: '2026-12-14',
      rooms: 1,
      adults: 2,
      children: 0,
    });
    expect(hotelRes.status).toBe(503);
    expect(hotelRes.body.configured).toBe(false);
    expect(hotelRes.body.requiredEnv).toContain('AMADEUS_CLIENT_ID');
  });

  it('rejects unauthenticated requests to flight/hotel booking, bookings & itinerary endpoints', async () => {
    const flightBookRes = await request(app).post('/api/flights/book').send({});
    expect(flightBookRes.status).toBe(401);

    const hotelBookRes = await request(app).post('/api/hotels/book').send({});
    expect(hotelBookRes.status).toBe(401);

    const res = await request(app).get('/api/bookings');
    expect(res.status).toBe(401);

    const itinRes = await request(app).get('/api/itineraries');
    expect(itinRes.status).toBe(401);
  });

  it('enforces strict booking ownership (User B cannot read or cancel User A booking)', async () => {
    const getForbidden = await request(app)
      .get('/api/bookings/11111111-1111-4111-8111-111111111111')
      .set('Authorization', 'Bearer token-user-b');
    expect(getForbidden.status).toBe(403);

    const cancelForbidden = await request(app)
      .post('/api/bookings/11111111-1111-4111-8111-111111111111/cancel')
      .set('Authorization', 'Bearer token-user-b');
    expect(cancelForbidden.status).toBe(403);

    const getOwner = await request(app)
      .get('/api/bookings/11111111-1111-4111-8111-111111111111')
      .set('Authorization', 'Bearer token-user-a');
    expect(getOwner.status).toBe(200);
    expect(getOwner.body.booking.provider_reference).toBe('CONF-999');
  });

  it('enforces PayFast ITN signature and amount verification before marking booking confirmed', async () => {
    // Reject bad signature
    const badSig = await request(app)
      .post('/api/payments/payfast/notify')
      .type('form')
      .send({
        m_payment_id: 'RM-11111111-abcd',
        pf_payment_id: 'PF-100',
        payment_status: 'COMPLETE',
        amount_gross: '450.00',
        signature: '00000000000000000000000000000000',
      });
    expect(badSig.status).toBe(400);

    // Reject amount mismatch even with valid signature
    const mismatchPayload = {
      m_payment_id: 'RM-11111111-abcd',
      pf_payment_id: 'PF-100',
      payment_status: 'COMPLETE',
      amount_gross: '10.00',
    };
    const mismatchSig = generatePayFastSignature(mismatchPayload, '');
    const mismatchRes = await request(app)
      .post('/api/payments/payfast/notify')
      .type('form')
      .send({ ...mismatchPayload, signature: mismatchSig });
    expect(mismatchRes.status).toBe(400);

    // Accept valid signature + matching amount -> confirms booking
    const validPayload = {
      m_payment_id: 'RM-11111111-abcd',
      pf_payment_id: 'PF-200',
      payment_status: 'COMPLETE',
      amount_gross: '450.00',
    };
    const validSig = generatePayFastSignature(validPayload, '');
    const validRes = await request(app)
      .post('/api/payments/payfast/notify')
      .type('form')
      .send({ ...validPayload, signature: validSig });
    expect(validRes.status).toBe(200);
    expect(mockState.bookings[0].status).toBe('confirmed');
    expect(mockState.payments[0].signature_verified).toBe(true);
  });

  it('applies cancellation rules for confirmed Amadeus booking without fabricating automatic refund', async () => {
    mockState.bookings[0].status = 'confirmed';
    const res = await request(app)
      .post('/api/bookings/11111111-1111-4111-8111-111111111111/cancel')
      .set('Authorization', 'Bearer token-user-a');

    expect(res.status).toBe(200);
    expect(res.body.booking.status).toBe('cancellation_requested');
    expect(res.body.booking.refund_status).toBe('requested');
  });

  it('creates an itinerary with stops and returns unconfigured notice for route distances when API key missing', async () => {
    const createRes = await request(app)
      .post('/api/itineraries')
      .set('Authorization', 'Bearer token-user-a')
      .send({
        title: 'Italian Riviera',
        start_date: '2026-12-01',
        end_date: '2026-12-08',
        currency: 'USD',
        stops: [
          {
            title: 'Ravello Villa',
            location_name: 'Ravello, Italy',
            stop_order: 0,
            estimated_cost: 900,
          },
        ],
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.itinerary.title).toBe('Italian Riviera');

    const routeRes = await request(app)
      .post(`/api/itineraries/${createRes.body.itinerary.id}/routes`)
      .set('Authorization', 'Bearer token-user-a');
    expect(routeRes.status).toBe(200);
    expect(routeRes.body.configured).toBe(false);
    expect(routeRes.body.legs).toEqual([]);
  });

  it('enforces admin role on /api/admin/* endpoints', async () => {
    const denied = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', 'Bearer token-user-a');
    expect(denied.status).toBe(403);

    const allowed = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', 'Bearer token-admin');
    expect(allowed.status).toBe(200);
    expect(allowed.body.stats).toBeDefined();
  });

  it('records Pakistani bank / online bank transfers with ownership checks', async () => {
    const app = createApp();

    const forbidden = await request(app)
      .post('/api/payments/bank/submit')
      .set('Authorization', 'Bearer token-user-b')
      .send({
        bookingId: '11111111-1111-4111-8111-111111111111',
        bankCode: 'MEEZAN',
        bankName: 'Meezan Bank Limited',
        channel: 'Online Banking / IBFT',
        accountHolderName: 'User B',
        transactionReference: 'TID-998811',
      });
    expect(forbidden.status).toBe(403);

    const accepted = await request(app)
      .post('/api/payments/bank/submit')
      .set('Authorization', 'Bearer token-user-a')
      .send({
        bookingId: '11111111-1111-4111-8111-111111111111',
        bankCode: 'MEEZAN',
        bankName: 'Meezan Bank Limited',
        channel: 'Online Banking / IBFT',
        accountHolderName: 'Amina Tariq',
        accountLast4: '7711',
        transactionReference: 'TID-998811',
      });
    expect(accepted.status).toBe(201);
    expect(accepted.body.bankPayment.bankCode).toBe('MEEZAN');
    expect(accepted.body.bankPayment.transactionReference).toBe('TID-998811');
    expect(mockState.bookings[0].metadata.bankPayment.accountHolderName).toBe('Amina Tariq');
  });

  it('locks booked seats against other passengers, supports using tickets, and applies 10-15% fee on cancellation', async () => {
    const app = createApp();
    const scopeKey = 'bus:fm-lahore-isb:2026-12-20:09:00 AM';

    const reserveRes = await request(app)
      .post('/api/seats/reserve')
      .set('Authorization', 'Bearer token-user-a')
      .send({
        scopeKey,
        seats: ['S1'],
        ticket: {
          id: 'BUS-FM-TEST1',
          bookingType: 'bus',
          status: 'confirmed_seat_locked',
          provider: 'Faisal Movers',
          providerReference: 'BUS-FM-TEST1',
          title: 'Faisal Movers: Lahore → Islamabad',
          summary: 'S1',
          originCity: 'Lahore',
          destinationCity: 'Islamabad',
          travelStartDate: '2026-12-20',
          travelEndDate: '2026-12-20',
          totalAmount: 2600,
          currency: 'PKR',
          passengers: [{ fullName: 'User A', email: 'a@tripwise.test', phone: '03001112223' }],
          payment: {
            method: 'online_bank',
            bankCode: 'HBL',
            bankName: 'HBL',
            channel: 'Online Banking / IBFT',
            accountHolderName: 'User A',
            transactionReference: 'TID-100',
            status: 'paid_recorded',
          },
          userEmail: 'a@tripwise.test',
          createdAt: new Date().toISOString(),
        },
      });
    expect(reserveRes.status).toBe(201);

    // Another passenger cannot book the same seat S1
    const conflictRes = await request(app)
      .post('/api/seats/reserve')
      .set('Authorization', 'Bearer token-user-b')
      .send({
        scopeKey,
        seats: ['S1'],
        ticket: { id: 'BUS-FM-TEST2' },
      });
    expect(conflictRes.status).toBe(409);

    // Owner uses the ticket -> returns full ticket details with status used_boarded
    const useRes = await request(app)
      .post('/api/seats/use')
      .set('Authorization', 'Bearer token-user-a')
      .send({ ticketId: 'BUS-FM-TEST1' });
    expect(useRes.status).toBe(200);
    expect(useRes.body.ticket.status).toBe('used_boarded');
    expect(useRes.body.ticket.originCity).toBe('Lahore');

    // Cancel -> deducts 10% or 15%, repays remainder, and releases S1
    const cancelRes = await request(app)
      .post('/api/seats/cancel')
      .set('Authorization', 'Bearer token-user-a')
      .send({ ticketId: 'BUS-FM-TEST1' });
    expect(cancelRes.status).toBe(200);
    expect([10, 15]).toContain(cancelRes.body.cancellation.deductionPercent);
    expect(cancelRes.body.cancellation.refundNetAmount).toBeLessThan(2600);

    const openSeats = await request(app).get(`/api/seats?scopeKey=${encodeURIComponent(scopeKey)}`);
    expect(openSeats.body.bookedSeats).not.toContain('S1');
  });
});
