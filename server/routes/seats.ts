import { Router } from 'express';
import { z } from 'zod';
import {
  calculateCancellationBreakdown,
  type StoredTicketRecord,
} from '../../shared/bankCatalog.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

export const seatsRouter = Router();

// In-memory seat lock & ticket ledger (synced across browser sessions during runtime)
const seatLocksByScope = new Map<string, Set<string>>();
const ticketsById = new Map<string, StoredTicketRecord>();

export function _resetSeatStoreForTests(): void {
  seatLocksByScope.clear();
  ticketsById.clear();
}

const reserveSeatsSchema = z.object({
  scopeKey: z.string().trim().min(3).max(200),
  seats: z.array(z.string().trim().min(1).max(16)).min(1).max(12),
  ticket: z.custom<StoredTicketRecord>((v) => Boolean(v && typeof v === 'object')),
});

const ticketActionSchema = z.object({
  ticketId: z.string().trim().min(2).max(120),
});

seatsRouter.get('/', (req, res) => {
  const scopeKey = String(req.query.scopeKey || '').trim();
  if (!scopeKey) {
    res.json({ scopeKey: '', bookedSeats: [] });
    return;
  }
  const booked = Array.from(seatLocksByScope.get(scopeKey) || []);
  res.json({ scopeKey, bookedSeats: booked });
});

seatsRouter.post('/reserve', requireAuth, (req: AuthenticatedRequest, res, next) => {
  try {
    const { scopeKey, seats, ticket } = reserveSeatsSchema.parse(req.body);
    let lockedSet = seatLocksByScope.get(scopeKey);
    if (!lockedSet) {
      lockedSet = new Set<string>();
      seatLocksByScope.set(scopeKey, lockedSet);
    }

    const conflicts = seats.filter((s) => lockedSet!.has(s));
    if (conflicts.length > 0) {
      throw new AppError(
        `Seat(s) ${conflicts.join(', ')} already booked and cannot be used by another passenger.`,
        409,
        'SEAT_ALREADY_BOOKED',
      );
    }

    for (const s of seats) {
      lockedSet.add(s);
    }

    const saved: StoredTicketRecord = {
      ...ticket,
      selectedSeats: seats,
      scheduleScopeKey: scopeKey,
      userEmail: req.user!.email,
      userId: req.user!.id,
    };
    ticketsById.set(saved.id.toUpperCase(), saved);

    res.status(201).json({
      ticket: saved,
      bookedSeats: Array.from(lockedSet),
    });
  } catch (err) {
    next(err);
  }
});

seatsRouter.get('/ticket/:ref', requireAuth, (req: AuthenticatedRequest, res, next) => {
  try {
    const key = String(req.params.ref || '').trim().toUpperCase();
    const ticket = ticketsById.get(key);
    if (!ticket) {
      throw new AppError('Ticket reference not found on server.', 404, 'TICKET_NOT_FOUND');
    }
    if (
      ticket.userEmail.toLowerCase() !== req.user!.email.toLowerCase() &&
      req.user!.role !== 'admin'
    ) {
      throw new AppError('You do not have permission to view this ticket.', 403, 'FORBIDDEN');
    }
    res.json({ ticket });
  } catch (err) {
    next(err);
  }
});

seatsRouter.post('/use', requireAuth, (req: AuthenticatedRequest, res, next) => {
  try {
    const { ticketId } = ticketActionSchema.parse(req.body);
    const key = ticketId.toUpperCase();
    const ticket = ticketsById.get(key);
    if (!ticket) {
      throw new AppError('Ticket not found.', 404, 'TICKET_NOT_FOUND');
    }
    if (
      ticket.userEmail.toLowerCase() !== req.user!.email.toLowerCase() &&
      req.user!.role !== 'admin'
    ) {
      throw new AppError('Forbidden.', 403, 'FORBIDDEN');
    }
    if (ticket.status.startsWith('cancelled')) {
      throw new AppError('Cancelled tickets cannot be boarded or used.', 400, 'TICKET_CANCELLED');
    }

    const updated: StoredTicketRecord = {
      ...ticket,
      status: 'used_boarded',
      usedAt: ticket.usedAt || new Date().toISOString(),
    };
    ticketsById.set(key, updated);
    res.json({ ticket: updated });
  } catch (err) {
    next(err);
  }
});

seatsRouter.post('/cancel', requireAuth, (req: AuthenticatedRequest, res, next) => {
  try {
    const { ticketId } = ticketActionSchema.parse(req.body);
    const key = ticketId.toUpperCase();
    const ticket = ticketsById.get(key);
    if (!ticket) {
      throw new AppError('Ticket not found.', 404, 'TICKET_NOT_FOUND');
    }
    if (
      ticket.userEmail.toLowerCase() !== req.user!.email.toLowerCase() &&
      req.user!.role !== 'admin'
    ) {
      throw new AppError('Forbidden.', 403, 'FORBIDDEN');
    }
    if (ticket.status.startsWith('cancelled')) {
      throw new AppError('This ticket is already cancelled.', 409, 'ALREADY_CANCELLED');
    }

    const breakdown = calculateCancellationBreakdown(ticket.totalAmount, ticket.travelStartDate);
    if (ticket.scheduleScopeKey && ticket.selectedSeats?.length) {
      const lockedSet = seatLocksByScope.get(ticket.scheduleScopeKey);
      if (lockedSet) {
        ticket.selectedSeats.forEach((s) => lockedSet.delete(s));
      }
    }

    const updated: StoredTicketRecord = {
      ...ticket,
      status: 'cancelled_refunded',
      cancellation: {
        cancelledAt: new Date().toISOString(),
        deductionPercent: breakdown.deductionPercent,
        refundPercent: breakdown.refundPercent,
        deductionAmount: breakdown.deductionAmount,
        refundNetAmount: breakdown.refundNetAmount,
        refundDestination: `${ticket.payment.bankName} (${ticket.payment.accountHolderName})`,
        policyReason: breakdown.policyReason,
      },
    };
    ticketsById.set(key, updated);

    res.json({
      ticket: updated,
      cancellation: breakdown,
    });
  } catch (err) {
    next(err);
  }
});
