import { useState } from 'react';
import {
  Armchair,
  ArrowRight,
  Ban,
  Calendar,
  CheckCircle2,
  Clock,
  Landmark,
  MapPin,
  Printer,
  ShieldCheck,
  Ticket,
  User,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  calculateCancellationBreakdown,
  type StoredTicketRecord,
} from '../../../shared/bankCatalog';
import { cancelBookedTicketWithFee, markTicketUsed } from '../../lib/localBookings';

interface BookedTicketReceiptProps {
  ticket: StoredTicketRecord;
  onTicketUpdated?: (next: StoredTicketRecord) => void;
  backLinkTo?: string;
  backLinkLabel?: string;
}

export function BookedTicketReceipt({
  ticket: initialTicket,
  onTicketUpdated,
  backLinkTo = '/dashboard/bookings',
  backLinkLabel = 'View All My Booked Tickets',
}: BookedTicketReceiptProps) {
  const [ticket, setTicket] = useState<StoredTicketRecord>(initialTicket);
  const [showFullUsageSheet, setShowFullUsageSheet] = useState(
    Boolean(initialTicket.usedAt),
  );
  const [actionBanner, setActionBanner] = useState<string | null>(null);

  const isCancelled = ticket.status.startsWith('cancelled');
  const isUsed = Boolean(ticket.usedAt) || ticket.status === 'used_boarded';
  const feePreview = calculateCancellationBreakdown(
    ticket.totalAmount,
    ticket.travelStartDate,
  );

  const handlePrint = () => {
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  };

  const handleUseTicket = () => {
    const updated = markTicketUsed(ticket.id, ticket.userEmail) || {
      ...ticket,
      status: 'used_boarded',
      usedAt: new Date().toISOString(),
    };
    setTicket(updated);
    setShowFullUsageSheet(true);
    setActionBanner(
      `Ticket ${updated.providerReference} verified & marked Used/Boarded — full ticket details displayed below.`,
    );
    onTicketUpdated?.(updated);
  };

  const handleCancelTicket = () => {
    const updated = cancelBookedTicketWithFee(ticket.id, ticket.userEmail) || {
      ...ticket,
      status: 'cancelled_refunded',
      cancellation: {
        cancelledAt: new Date().toISOString(),
        deductionPercent: feePreview.deductionPercent,
        refundPercent: feePreview.refundPercent,
        deductionAmount: feePreview.deductionAmount,
        refundNetAmount: feePreview.refundNetAmount,
        refundDestination: `${ticket.payment.bankName} (${ticket.payment.accountHolderName})`,
        policyReason: feePreview.policyReason,
      },
    };
    setTicket(updated);
    setActionBanner(
      `Ticket cancelled. ${updated.cancellation?.deductionPercent}% (${updated.currency} ${updated.cancellation?.deductionAmount.toLocaleString()}) deducted; ${updated.currency} ${updated.cancellation?.refundNetAmount.toLocaleString()} will be repaid to ${ticket.payment.bankName}. Seat(s) released.`,
    );
    onTicketUpdated?.(updated);
  };

  return (
    <div className="roamora-card overflow-hidden border-[#8DBCF5] bg-white shadow-lg">
      {/* Top Route Banner: Clear From -> To & Status */}
      <div
        className={`p-6 text-white ${
          isCancelled
            ? 'bg-gradient-to-r from-[#1A1A1A] via-[#00224F] to-rose-900'
            : 'bg-gradient-to-r from-[#1A1A1A] via-[#003580] to-[#003580]'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {isCancelled ? (
              <Ban className="h-5 w-5 text-rose-300" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="h-5 w-5 text-emerald-300" aria-hidden="true" />
            )}
            <span className="text-xs font-bold uppercase tracking-widest text-[#D6E6FC]">
              {isCancelled
                ? 'Cancelled Ticket & Refund Breakdown'
                : isUsed
                  ? 'Ticket Used / Boarded — Full Verified Detail'
                  : 'Booked Ticket (Seats Locked & Reserved)'}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {ticket.selectedSeats && ticket.selectedSeats.length > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/25 px-3 py-1 text-xs font-bold text-emerald-200">
                <Armchair className="h-3.5 w-3.5" aria-hidden="true" />
                Seat(s): {ticket.selectedSeats.join(', ')}
              </span>
            )}
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold tracking-wide text-white">
              Ref: {ticket.providerReference}
            </span>
          </div>
        </div>

        <h2 className="mt-2 font-display text-3xl font-bold">{ticket.title}</h2>

        {/* Explicit From -> To Corridor Highlight */}
        <div
          aria-label="Route From and To"
          className="mt-5 grid items-center gap-4 rounded-2xl border border-white/20 bg-white/10 p-4 sm:grid-cols-[1fr_auto_1fr]"
        >
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#D6E6FC]">
              From (Departure)
            </p>
            <p className="mt-0.5 font-display text-2xl font-bold text-white">
              {ticket.originCity}
            </p>
            {ticket.originPoint && (
              <p className="mt-0.5 flex items-center gap-1 text-xs text-white/80">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#D6E6FC]" aria-hidden="true" />
                {ticket.originPoint}
              </p>
            )}
          </div>

          <div className="flex items-center justify-center gap-2 text-[#D6E6FC]">
            <span className="hidden h-px w-8 bg-white/30 sm:inline-block" />
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#006CE4] text-white shadow">
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="hidden h-px w-8 bg-white/30 sm:inline-block" />
          </div>

          <div className="sm:text-right">
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#D6E6FC]">
              To (Destination)
            </p>
            <p className="mt-0.5 font-display text-2xl font-bold text-white">
              {ticket.destinationCity}
            </p>
            {ticket.destinationPoint && (
              <p className="mt-0.5 flex items-center gap-1 text-xs text-white/80 sm:justify-end">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#D6E6FC]" aria-hidden="true" />
                {ticket.destinationPoint}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-6 p-6">
        {/* Early Arrival Notice */}
        <div
          role="note"
          className="flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950"
        >
          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <div>
            <p className="font-bold uppercase tracking-wide text-amber-900">
              Important Boarding Notice — Arrive 10–15 Minutes Earlier
            </p>
            <p className="mt-0.5">
              {ticket.earlyArrivalNote ||
                'Please arrive 10–15 minutes earlier at the bus stop / departure station before departure time.'}{' '}
              {ticket.originPoint ? `Departure stop: ${ticket.originPoint}.` : ''}
            </p>
          </div>
        </div>

        {actionBanner && (
          <div
            role="status"
            className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900"
          >
            {actionBanner}
          </div>
        )}

        {/* Schedule & Service Metadata */}
        <dl className="grid gap-4 rounded-2xl border border-[#D6E2F5] bg-[#F5F8FD] p-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="flex items-center gap-1 font-bold uppercase text-[#003580]">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              Travel Date(s)
            </dt>
            <dd className="mt-1 font-semibold text-[#1A1A1A]">
              {ticket.travelStartDate}
              {ticket.travelEndDate && ticket.travelEndDate !== ticket.travelStartDate
                ? ` → ${ticket.travelEndDate}`
                : ''}
            </dd>
          </div>
          <div>
            <dt className="flex items-center gap-1 font-bold uppercase text-[#003580]">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              Time & Duration
            </dt>
            <dd className="mt-1 font-semibold text-[#1A1A1A]">
              {ticket.departureTime || 'Scheduled'}
              {ticket.travelDuration ? ` · ${ticket.travelDuration}` : ''}
            </dd>
          </div>
          <div>
            <dt className="flex items-center gap-1 font-bold uppercase text-[#003580]">
              <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
              Operator, Class & Seats
            </dt>
            <dd className="mt-1 font-semibold text-[#1A1A1A]">
              {ticket.operatorOrCarrier || ticket.provider}
              {ticket.serviceClassOrVehicle ? ` · ${ticket.serviceClassOrVehicle}` : ''}
              {ticket.selectedSeats?.length ? ` · Seats: ${ticket.selectedSeats.join(', ')}` : ''}
            </dd>
          </div>
          <div>
            <dt className="font-bold uppercase text-[#003580]">Total Ticket Fare</dt>
            <dd className="mt-1 text-base font-bold text-[#006CE4]">
              {ticket.currency} {Number(ticket.totalAmount).toLocaleString()}
            </dd>
          </div>
        </dl>

        {ticket.pilotName && (
          <div className="rounded-xl border border-[#D6E2F5] bg-[#F5F8FD] px-4 py-2.5 text-xs text-[#1A1A1A]">
            <strong>Preferred Captain Requested:</strong> {ticket.pilotName}
          </div>
        )}

        {/* Expanded Verification Details when Ticket is Used */}
        {showFullUsageSheet && (
          <div
            aria-label="Used Ticket Full Verification Detail"
            className="rounded-2xl border-2 border-emerald-400 bg-emerald-50/70 p-4 text-xs text-[#1A1A1A]"
          >
            <p className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-emerald-800">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Ticket Used / Checked In — Full Boarding Verification
            </p>
            <div className="mt-2 grid gap-2 sm:grid-cols-3">
              <div>
                <strong>Verified At:</strong>{' '}
                {ticket.usedAt ? new Date(ticket.usedAt).toLocaleString() : 'Just now'}
              </div>
              <div>
                <strong>Corridor:</strong> {ticket.originCity} → {ticket.destinationCity}
              </div>
              <div>
                <strong>Seat Lock Status:</strong> Reserved exclusively (
                {ticket.selectedSeats?.join(', ') || ticket.passengers[0]?.seatOrUnits || 'Confirmed'}
                )
              </div>
            </div>
          </div>
        )}

        {/* All Passenger / Traveler Details */}
        <div>
          <h3 className="flex items-center gap-2 font-display text-xl font-bold text-[#1A1A1A]">
            <User className="h-4 w-4 text-[#006CE4]" aria-hidden="true" />
            Passenger / Traveler Details ({ticket.passengers.length})
          </h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {ticket.passengers.map((p, idx) => (
              <div
                key={`${p.fullName}-${idx}`}
                className="rounded-2xl border border-[#D6E2F5] bg-[#F5F8FD] p-4 text-xs"
              >
                <p className="font-bold uppercase tracking-wider text-[#003580]">
                  Passenger {idx + 1}
                </p>
                <dl className="mt-2 space-y-1 text-[#1A1A1A]">
                  <div>
                    <dt className="inline font-semibold">Full Name: </dt>
                    <dd className="inline font-bold">{p.fullName}</dd>
                  </div>
                  <div>
                    <dt className="inline font-semibold">Email: </dt>
                    <dd className="inline">{p.email}</dd>
                  </div>
                  <div>
                    <dt className="inline font-semibold">Mobile / Phone: </dt>
                    <dd className="inline">{p.phone}</dd>
                  </div>
                  {p.cnicLast4 && (
                    <div>
                      <dt className="inline font-semibold">CNIC Last 4: </dt>
                      <dd className="inline">•••• {p.cnicLast4}</dd>
                    </div>
                  )}
                  {p.bornOn && (
                    <div>
                      <dt className="inline font-semibold">Date of Birth: </dt>
                      <dd className="inline">{p.bornOn}</dd>
                    </div>
                  )}
                  {p.gender && (
                    <div>
                      <dt className="inline font-semibold">Gender: </dt>
                      <dd className="inline uppercase">{p.gender}</dd>
                    </div>
                  )}
                  {p.seatOrUnits && (
                    <div>
                      <dt className="inline font-semibold">Seat / Allocation: </dt>
                      <dd className="inline font-bold text-[#003580]">{p.seatOrUnits}</dd>
                    </div>
                  )}
                  {p.pickupOrNotes && (
                    <div>
                      <dt className="inline font-semibold">Pickup / Location: </dt>
                      <dd className="inline">{p.pickupOrNotes}</dd>
                    </div>
                  )}
                </dl>
              </div>
            ))}
          </div>
        </div>

        {/* Payment & Bank / Online Bank Transfer Details */}
        <div className="rounded-2xl border border-[#8DBCF5] bg-[#F5F8FD] p-4">
          <h3 className="flex items-center gap-2 font-display text-xl font-bold text-[#1A1A1A]">
            <Landmark className="h-4 w-4 text-[#006CE4]" aria-hidden="true" />
            Bank & Online Payment Details
          </h3>
          <dl className="mt-3 grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="font-bold uppercase text-[#003580]">Bank / Gateway</dt>
              <dd className="mt-0.5 font-semibold text-[#1A1A1A]">{ticket.payment.bankName}</dd>
            </div>
            <div>
              <dt className="font-bold uppercase text-[#003580]">Payment Channel</dt>
              <dd className="mt-0.5 font-semibold text-[#1A1A1A]">{ticket.payment.channel}</dd>
            </div>
            <div>
              <dt className="font-bold uppercase text-[#003580]">Sender Account Title</dt>
              <dd className="mt-0.5 font-semibold text-[#1A1A1A]">
                {ticket.payment.accountHolderName}
                {ticket.payment.accountLast4 ? ` (••${ticket.payment.accountLast4})` : ''}
              </dd>
            </div>
            <div>
              <dt className="font-bold uppercase text-[#003580]">Transaction Ref / TID</dt>
              <dd className="mt-0.5 font-mono font-bold text-[#003580]">
                {ticket.payment.transactionReference}
              </dd>
            </div>
          </dl>
          <p className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-emerald-700">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Booked under verified OTP session ({ticket.userEmail}) · Status: {ticket.status}
          </p>
        </div>

        {/* Cancellation Policy & Refund Repay Breakdown */}
        {isCancelled && ticket.cancellation ? (
          <div className="rounded-2xl border border-rose-300 bg-rose-50 p-4 text-xs text-rose-950">
            <p className="font-bold uppercase tracking-wider text-rose-800">
              Cancellation Completed — Deduction & Repay Summary
            </p>
            <div className="mt-2 grid gap-2 sm:grid-cols-4">
              <div>
                <span className="block text-rose-700">Original Paid</span>
                <strong>
                  {ticket.currency} {Number(ticket.totalAmount).toLocaleString()}
                </strong>
              </div>
              <div>
                <span className="block text-rose-700">
                  Deducted ({ticket.cancellation.deductionPercent}%)
                </span>
                <strong>
                  - {ticket.currency} {ticket.cancellation.deductionAmount.toLocaleString()}
                </strong>
              </div>
              <div>
                <span className="block text-emerald-700">
                  Repaid ({ticket.cancellation.refundPercent}%)
                </span>
                <strong className="text-emerald-800">
                  {ticket.currency} {ticket.cancellation.refundNetAmount.toLocaleString()}
                </strong>
              </div>
              <div>
                <span className="block text-rose-700">Repay Destination</span>
                <strong>{ticket.cancellation.refundDestination}</strong>
              </div>
            </div>
            <p className="mt-2 text-[11px] text-rose-800">{ticket.cancellation.policyReason}</p>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#D6E2F5] bg-[#F5F8FD] p-4 text-xs">
            <div className="space-y-1">
              <p className="font-bold text-[#003580]">
                Cancellation Policy: 10%–15% Deduction · 85%–90% Repaid
              </p>
              <p className="text-[#1A1A1A]/80">
                If cancelled now: <strong>{feePreview.deductionPercent}% fee</strong> ({ticket.currency}{' '}
                {feePreview.deductionAmount.toLocaleString()}) deducted and{' '}
                <strong>
                  {ticket.currency} {feePreview.refundNetAmount.toLocaleString()} ({feePreview.refundPercent}
                  %)
                </strong>{' '}
                repaid to {ticket.payment.bankName}.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {!isUsed && (
                <button
                  type="button"
                  onClick={handleUseTicket}
                  className="roamora-btn-3d inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Use Ticket & Show Full Detail
                </button>
              )}
              <button
                type="button"
                onClick={handleCancelTicket}
                className="inline-flex items-center gap-1.5 rounded-full border border-rose-300 bg-white px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50"
              >
                <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                Cancel Ticket ({feePreview.deductionPercent}% Deducted)
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#D6E2F5] pt-4">
          <button
            type="button"
            onClick={handlePrint}
            className="roamora-btn-3d-secondary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Print / Save Ticket PDF
          </button>
          <Link
            to={backLinkTo}
            className="roamora-btn-3d inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold"
          >
            {backLinkLabel}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
