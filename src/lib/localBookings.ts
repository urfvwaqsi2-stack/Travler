import {
  calculateCancellationBreakdown,
  type StoredTicketRecord,
} from '../../shared/bankCatalog';
import { apiRequest } from './api';

const STORAGE_KEY = 'roamora_pakistan_booked_tickets_v1';
const SEAT_LOCKS_KEY = 'roamora_pakistan_seat_locks_v1';

function readAllTickets(): StoredTicketRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredTicketRecord[]) : [];
  } catch {
    return [];
  }
}

function writeAllTickets(items: StoredTicketRecord[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, 100)));
  } catch {
    // Ignore storage quota errors in restricted browsers
  }
}

function readSeatLocksMap(): Record<string, string[]> {
  try {
    const raw = localStorage.getItem(SEAT_LOCKS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, string[]>) : {};
  } catch {
    return {};
  }
}

function writeSeatLocksMap(map: Record<string, string[]>): void {
  try {
    localStorage.setItem(SEAT_LOCKS_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

export function getLocalBookedSeats(scopeKey: string): string[] {
  if (!scopeKey) return [];
  const locks = readSeatLocksMap();
  return Array.from(new Set(locks[scopeKey] || []));
}

export function lockSeatsForScope(scopeKey: string, seats: string[]): void {
  if (!scopeKey || seats.length === 0) return;
  const locks = readSeatLocksMap();
  const next = new Set(locks[scopeKey] || []);
  seats.forEach((s) => next.add(s));
  locks[scopeKey] = Array.from(next);
  writeSeatLocksMap(locks);
}

export function releaseSeatsForScope(scopeKey: string, seats: string[]): void {
  if (!scopeKey || seats.length === 0) return;
  const locks = readSeatLocksMap();
  const remove = new Set(seats);
  locks[scopeKey] = (locks[scopeKey] || []).filter((s) => !remove.has(s));
  writeSeatLocksMap(locks);
}

export async function fetchBookedSeats(scopeKey: string): Promise<string[]> {
  const local = getLocalBookedSeats(scopeKey);
  if (!scopeKey) return local;
  try {
    const res = await apiRequest<{ bookedSeats: string[] }>(
      `/api/seats?scopeKey=${encodeURIComponent(scopeKey)}`,
    );
    const merged = Array.from(new Set([...local, ...(res.bookedSeats || [])]));
    return merged;
  } catch {
    return local;
  }
}

export function saveBookedTicket(ticket: StoredTicketRecord): void {
  const existing = readAllTickets().filter((t) => t.id !== ticket.id);
  writeAllTickets([ticket, ...existing]);
  if (ticket.scheduleScopeKey && ticket.selectedSeats?.length) {
    lockSeatsForScope(ticket.scheduleScopeKey, ticket.selectedSeats);
  }
  if (ticket.scheduleScopeKey && ticket.selectedSeats?.length) {
    apiRequest('/api/seats/reserve', {
      method: 'POST',
      body: JSON.stringify({
        scopeKey: ticket.scheduleScopeKey,
        seats: ticket.selectedSeats,
        ticket,
      }),
    }).catch(() => {
      // Offline / unit-test mode preserves local seat lock cleanly
    });
  }
}

export function getBookedTicketsForUser(userEmail?: string | null): StoredTicketRecord[] {
  const normalized = (userEmail || '').trim().toLowerCase();
  const all = readAllTickets();
  if (!normalized) return [];
  return all.filter((t) => t.userEmail.trim().toLowerCase() === normalized);
}

export function getBookedTicketById(
  id: string,
  userEmail?: string | null,
): StoredTicketRecord | null {
  const normalized = (userEmail || '').trim().toLowerCase();
  const found = readAllTickets().find(
    (t) => t.id.toLowerCase() === id.trim().toLowerCase(),
  );
  if (!found) return null;
  if (normalized && found.userEmail.trim().toLowerCase() !== normalized) {
    return null;
  }
  return found;
}

export function markTicketUsed(ticketId: string, userEmail?: string | null): StoredTicketRecord | null {
  const all = readAllTickets();
  const idx = all.findIndex((t) => t.id.toLowerCase() === ticketId.trim().toLowerCase());
  if (idx < 0) return null;
  const target = all[idx];
  if (
    userEmail &&
    target.userEmail.trim().toLowerCase() !== userEmail.trim().toLowerCase()
  ) {
    return null;
  }
  if (target.status.startsWith('cancelled')) {
    return target;
  }

  const updated: StoredTicketRecord = {
    ...target,
    status: 'used_boarded',
    usedAt: target.usedAt || new Date().toISOString(),
  };
  all[idx] = updated;
  writeAllTickets(all);

  apiRequest('/api/seats/use', {
    method: 'POST',
    body: JSON.stringify({ ticketId: updated.id }),
  }).catch(() => {});

  return updated;
}

export function cancelBookedTicketWithFee(
  ticketId: string,
  userEmail?: string | null,
): StoredTicketRecord | null {
  const all = readAllTickets();
  const idx = all.findIndex((t) => t.id.toLowerCase() === ticketId.trim().toLowerCase());
  if (idx < 0) return null;
  const target = all[idx];
  if (
    userEmail &&
    target.userEmail.trim().toLowerCase() !== userEmail.trim().toLowerCase()
  ) {
    return null;
  }
  if (target.status.startsWith('cancelled')) {
    return target;
  }

  const breakdown = calculateCancellationBreakdown(target.totalAmount, target.travelStartDate);
  if (target.scheduleScopeKey && target.selectedSeats?.length) {
    releaseSeatsForScope(target.scheduleScopeKey, target.selectedSeats);
  }

  const updated: StoredTicketRecord = {
    ...target,
    status: 'cancelled_refunded',
    cancellation: {
      cancelledAt: new Date().toISOString(),
      deductionPercent: breakdown.deductionPercent,
      refundPercent: breakdown.refundPercent,
      deductionAmount: breakdown.deductionAmount,
      refundNetAmount: breakdown.refundNetAmount,
      refundDestination: `${target.payment.bankName} (${target.payment.accountHolderName})`,
      policyReason: breakdown.policyReason,
    },
  };
  all[idx] = updated;
  writeAllTickets(all);

  apiRequest('/api/seats/cancel', {
    method: 'POST',
    body: JSON.stringify({ ticketId: updated.id }),
  }).catch(() => {});

  return updated;
}
