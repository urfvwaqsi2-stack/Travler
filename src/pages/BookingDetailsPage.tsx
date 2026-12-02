import React, { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, CreditCard, Landmark, MapPin, ShieldAlert, User } from 'lucide-react';
import {
  calculateCancellationBreakdown,
  type BankPaymentDetails,
  type StoredTicketRecord,
} from '../../shared/bankCatalog';
import {
  BankPaymentSelector,
  createInitialBankPaymentDraft,
  resolveSelectedBankDisplayName,
} from '../components/booking/BankPaymentSelector';
import { BookedTicketReceipt } from '../components/booking/BookedTicketReceipt';
import { SetupNotice } from '../components/common/SetupNotice';
import { StatusBadge } from '../components/common/StatusBadge';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { useAuth } from '../contexts/AuthContext';
import { ApiError, apiRequest } from '../lib/api';
import { getBookedTicketById } from '../lib/localBookings';

interface BookingDetail {
  id: string;
  booking_type: string;
  status: string;
  provider: string;
  provider_booking_id: string | null;
  provider_reference: string | null;
  title: string;
  summary: string;
  travel_start_date: string;
  travel_end_date: string;
  total_amount: number;
  currency: string;
  cancellation_policy: string;
  cancellation_deadline: string | null;
  refund_status: string;
  created_at: string;
  metadata?: {
    origin_iata?: string;
    destination_iata?: string;
    city_code?: string;
    address?: string;
    room_type?: string;
    departure_at?: string;
    arrival_at?: string;
    passengers?: Array<{
      fullName: string;
      email: string;
      phone: string;
      bornOn?: string;
      gender?: string;
    }>;
    guest?: {
      fullName: string;
      email: string;
      phone: string;
    };
    bankPayment?: BankPaymentDetails;
    cancellation?: {
      deduction_percent?: number;
      refund_percent?: number;
      deduction_amount?: number;
      refund_net_amount?: number;
      policy_reason?: string;
    };
  };
  payments?: Array<{
    id: string;
    status: string;
    gateway?: string;
    merchant_payment_id: string;
    gateway_payment_id: string | null;
    amount: number;
    currency: string;
    signature_verified: boolean;
    paid_at: string | null;
    raw_payload?: BankPaymentDetails;
  }>;
}

export function BookingDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { user, profile } = useAuth();
  const [localTicket, setLocalTicket] = useState<StoredTicketRecord | null>(null);
  const [booking, setBooking] = useState<BookingDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [payfastSetup, setPayfastSetup] = useState<{ message: string; requiredEnv?: string[] } | null>(
    null,
  );
  const [payfastForm, setPayfastForm] = useState<{
    actionUrl: string;
    fields: Record<string, string>;
  } | null>(null);
  const [bankDraft, setBankDraft] = useState(() =>
    createInitialBankPaymentDraft(profile?.full_name || ''),
  );
  const [bankSubmitting, setBankSubmitting] = useState(false);
  const formRef = useRef<HTMLFormElement | null>(null);

  const loadBooking = () => {
    if (!id) return;
    const localFound = getBookedTicketById(id, user?.email);
    if (localFound) {
      setLocalTicket(localFound);
      setLoading(false);
      return;
    }

    setLoading(true);
    apiRequest<{ booking: BookingDetail }>(`/api/bookings/${encodeURIComponent(id)}`)
      .then((res) => setBooking(res.booking))
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load booking.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBooking();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, user?.email]);

  useEffect(() => {
    if (payfastForm && formRef.current) {
      formRef.current.submit();
    }
  }, [payfastForm]);

  const handlePayNow = async () => {
    if (!booking) return;
    setError(null);
    setPayfastSetup(null);
    try {
      const res = await apiRequest<{
        checkout: { actionUrl: string; fields: Record<string, string> };
      }>('/api/payments/payfast/initiate', {
        method: 'POST',
        body: JSON.stringify({ bookingId: booking.id }),
      });
      setPayfastForm(res.checkout);
    } catch (err) {
      if (err instanceof ApiError && err.status === 503) {
        setPayfastSetup({ message: err.message, requiredEnv: err.requiredEnv });
      } else {
        setError(err instanceof Error ? err.message : 'Unable to initiate PayFast checkout.');
      }
    }
  };

  const handleSubmitBankPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!booking) return;
    setError(null);
    setActionMsg(null);
    setBankSubmitting(true);
    try {
      const res = await apiRequest<{ bankPayment: BankPaymentDetails }>(
        '/api/payments/bank/submit',
        {
          method: 'POST',
          body: JSON.stringify({
            bookingId: booking.id,
            bankCode: bankDraft.bankCode,
            bankName: resolveSelectedBankDisplayName(bankDraft),
            channel: bankDraft.channel,
            accountHolderName: bankDraft.accountHolderName,
            accountLast4: bankDraft.accountLast4,
            transactionReference: bankDraft.transactionReference,
          }),
        },
      );
      setActionMsg(
        `Bank transfer recorded with ${res.bankPayment.bankName} (TID: ${res.bankPayment.transactionReference}).`,
      );
      loadBooking();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit bank transfer details.');
    } finally {
      setBankSubmitting(false);
    }
  };

  const handleCancel = async () => {
    if (!booking) return;
    setError(null);
    setActionMsg(null);
    try {
      const res = await apiRequest<{ booking: BookingDetail }>(
        `/api/bookings/${encodeURIComponent(booking.id)}/cancel`,
        { method: 'POST' },
      );
      setBooking(res.booking);
      const calc = res.booking.metadata?.cancellation;
      setActionMsg(
        calc?.refund_net_amount !== undefined
          ? `Cancellation processed (${calc.deduction_percent}% deducted, ${res.booking.currency} ${Number(calc.refund_net_amount).toFixed(2)} repaid). Refund status: "${res.booking.refund_status}".`
          : `Cancellation processed with status "${res.booking.status}" and refund status "${res.booking.refund_status}".`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cancellation request failed.');
    }
  };

  const isPaid =
    booking?.payments?.some((p) => p.status === 'complete') || booking?.status === 'confirmed';
  const canCancel =
    booking && booking.status !== 'cancelled' && booking.status !== 'refunded';

  const passengersList =
    booking?.metadata?.passengers ||
    (booking?.metadata?.guest ? [booking.metadata.guest] : []);
  const originLabel = booking?.metadata?.origin_iata || booking?.metadata?.city_code || '';
  const destinationLabel =
    booking?.metadata?.destination_iata || booking?.metadata?.address || '';
  const bankPaymentRecord =
    booking?.metadata?.bankPayment || booking?.payments?.find((p) => p.raw_payload?.bankName)?.raw_payload;

  return (
    <DashboardLayout
      title="Booked Ticket & Payment Details"
      subtitle="Full passenger details, From → To route information, and Bank / Online Bank / PayFast verification."
    >
      {loading ? (
        <div className="roamora-card p-8 text-center text-sm text-[#006CE4]">
          Loading reservation...
        </div>
      ) : localTicket ? (
        <BookedTicketReceipt
          ticket={localTicket}
          onTicketUpdated={(next) => setLocalTicket(next)}
          backLinkTo="/dashboard/bookings"
          backLinkLabel="Back to All Bookings"
        />
      ) : !booking ? (
        <div className="roamora-card p-8 text-center">
          <p className="text-sm text-rose-700">{error || 'Booking not found.'}</p>
          <Link to="/dashboard/bookings" className="mt-3 inline-block text-xs font-semibold text-[#006CE4]">
            Back to My Bookings
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {payfastSetup && (
            <SetupNotice
              title="PayFast Merchant Credentials Required"
              message={payfastSetup.message}
              requiredEnv={payfastSetup.requiredEnv}
              provider="payfast"
            />
          )}

          <div className="roamora-card space-y-5 p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#D6E2F5] pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={booking.status} />
                  <span className="text-xs font-semibold uppercase text-[#006CE4]">
                    {booking.provider} · {booking.booking_type}
                  </span>
                </div>
                <h2 className="mt-2 font-display text-3xl font-bold text-[#1A1A1A]">
                  {booking.title}
                </h2>
                <p className="mt-1 text-sm text-[#1A1A1A]/75">{booking.summary}</p>
              </div>
              <div className="text-right">
                <p className="text-xs uppercase text-[#1A1A1A]/65">Total Price</p>
                <p className="font-display text-3xl font-bold text-[#006CE4]">
                  {booking.currency} {Number(booking.total_amount).toFixed(2)}
                </p>
              </div>
            </div>

            {/* Clear From -> To Journey Box */}
            {(originLabel || destinationLabel) && (
              <div className="grid items-center gap-3 rounded-2xl border border-[#8DBCF5] bg-[#F5F8FD] p-4 sm:grid-cols-[1fr_auto_1fr]">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#003580]">
                    From
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 font-display text-xl font-bold text-[#1A1A1A]">
                    <MapPin className="h-4 w-4 text-[#006CE4]" aria-hidden="true" />
                    {originLabel}
                  </p>
                </div>
                <ArrowRight className="h-5 w-5 text-[#006CE4]" aria-hidden="true" />
                <div className="sm:text-right">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#003580]">
                    To
                  </p>
                  <p className="mt-0.5 font-display text-xl font-bold text-[#1A1A1A]">
                    {destinationLabel || booking.title}
                  </p>
                </div>
              </div>
            )}

            <dl className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <dt className="text-xs font-semibold uppercase text-[#1A1A1A]/65">
                  Provider Confirmation
                </dt>
                <dd className="mt-1 font-bold text-[#1A1A1A]">
                  {booking.provider_reference || 'Pending'}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase text-[#1A1A1A]/65">Booking Date</dt>
                <dd className="mt-1">{new Date(booking.created_at).toLocaleDateString()}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase text-[#1A1A1A]/65">Travel Dates</dt>
                <dd className="mt-1">
                  {booking.travel_start_date} → {booking.travel_end_date}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase text-[#1A1A1A]/65">Refund Status</dt>
                <dd className="mt-1">
                  <StatusBadge status={booking.refund_status} />
                </dd>
              </div>
            </dl>

            {/* All Passenger / Guest Details */}
            {passengersList.length > 0 && (
              <div className="space-y-2.5">
                <h3 className="flex items-center gap-1.5 font-display text-xl font-bold text-[#1A1A1A]">
                  <User className="h-4 w-4 text-[#006CE4]" aria-hidden="true" />
                  Passenger / Traveler Details ({passengersList.length})
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  {passengersList.map((p, idx) => (
                    <div
                      key={`${p.email}-${idx}`}
                      className="rounded-xl border border-[#D6E2F5] bg-[#F5F8FD] p-3.5 text-xs"
                    >
                      <p className="font-bold text-[#003580]">Traveler {idx + 1}</p>
                      <p className="mt-1 font-bold text-[#1A1A1A]">{p.fullName}</p>
                      <p className="text-[#1A1A1A]/80">Email: {p.email}</p>
                      <p className="text-[#1A1A1A]/80">Phone: {p.phone}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recorded Bank Payment Banner */}
            {bankPaymentRecord && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-[#1A1A1A]">
                <p className="flex items-center gap-1.5 font-bold text-emerald-800">
                  <Landmark className="h-4 w-4" aria-hidden="true" />
                  Submitted Pakistani Bank / Online Bank Transfer
                </p>
                <p className="mt-1">
                  Bank: <strong>{bankPaymentRecord.bankName}</strong> · Channel:{' '}
                  <strong>{bankPaymentRecord.channel}</strong> · Account Title:{' '}
                  <strong>{bankPaymentRecord.accountHolderName}</strong> · TID:{' '}
                  <strong>{bankPaymentRecord.transactionReference}</strong>
                </p>
              </div>
            )}

            <div className="rounded-2xl border border-[#D6E2F5] bg-[#F5F8FD] p-4 text-xs text-[#1A1A1A]/80">
              <p className="font-semibold text-[#006CE4]">
                Boarding & Cancellation Fee Policy (10%–15% Deduction · 85%–90% Repaid)
              </p>
              <p className="mt-1">
                Please arrive <strong>10–15 minutes earlier</strong> before departure.{' '}
                {booking.cancellation_policy || 'Standard national tariff applies.'}
              </p>
              {(() => {
                const preview = calculateCancellationBreakdown(
                  booking.total_amount,
                  booking.travel_start_date,
                );
                return (
                  <p className="mt-1 font-medium text-[#1A1A1A]">
                    Cancellation estimate: <strong>{preview.deductionPercent}% deducted</strong> (
                    {booking.currency} {preview.deductionAmount.toFixed(2)}),{' '}
                    <strong>
                      {booking.currency} {preview.refundNetAmount.toFixed(2)} (
                      {preview.refundPercent}%) repaid
                    </strong>
                    .
                  </p>
                );
              })()}
              {booking.cancellation_deadline && (
                <p className="mt-1">
                  Deadline: <strong>{new Date(booking.cancellation_deadline).toLocaleString()}</strong>
                </p>
              )}
            </div>

            {error && (
              <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-800">
                {error}
              </p>
            )}
            {actionMsg && (
              <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
                {actionMsg}
              </p>
            )}

            {/* Payment Options: Bank / Online Bank OR PayFast */}
            {!isPaid && booking.status === 'pending_payment' && (
              <form onSubmit={handleSubmitBankPayment} className="space-y-4">
                <BankPaymentSelector
                  value={bankDraft}
                  onChange={setBankDraft}
                  totalLabel={`${booking.currency} ${Number(booking.total_amount).toFixed(2)}`}
                />
                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    disabled={bankSubmitting}
                    className="roamora-btn-3d inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold"
                  >
                    <Landmark className="h-4 w-4" aria-hidden="true" />
                    {bankSubmitting ? 'Recording Bank Transfer...' : 'Submit Bank / Online Bank Payment'}
                  </button>
                  <button
                    type="button"
                    onClick={handlePayNow}
                    className="roamora-btn-3d-secondary inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold"
                  >
                    <CreditCard className="h-4 w-4" aria-hidden="true" />
                    Or Pay via PayFast Gateway
                  </button>
                </div>
              </form>
            )}

            <div className="flex flex-wrap gap-3 pt-2">
              {canCancel && (
                <button
                  type="button"
                  onClick={handleCancel}
                  className="inline-flex items-center gap-2 rounded-full border border-rose-300 bg-white px-5 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-50"
                >
                  <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                  Request Cancellation
                </button>
              )}
            </div>
          </div>

          <div className="roamora-card p-6">
            <h3 className="font-display text-2xl font-bold text-[#1A1A1A]">Payment History</h3>
            {!booking.payments || booking.payments.length === 0 ? (
              <p className="mt-2 text-sm text-[#1A1A1A]/70">No payment attempts recorded yet.</p>
            ) : (
              <div className="mt-4 space-y-2.5">
                {booking.payments.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D6E2F5] bg-[#F5F8FD] px-4 py-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-[#1A1A1A]">
                        {p.merchant_payment_id} {p.gateway ? `(${p.gateway})` : ''}
                      </p>
                      <p className="text-xs text-[#1A1A1A]/70">
                        Gateway / Bank TID: {p.gateway_payment_id || 'Awaiting ITN'} · Signature Verified:{' '}
                        {p.signature_verified ? 'Yes' : 'Pending'}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold">
                        {p.currency} {Number(p.amount).toFixed(2)}
                      </span>
                      <StatusBadge status={p.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Hidden auto-submitted PayFast POST form */}
          {payfastForm && (
            <form ref={formRef} action={payfastForm.actionUrl} method="POST" className="hidden">
              {Object.entries(payfastForm.fields).map(([key, value]) => (
                <input key={key} type="hidden" name={key} value={value} />
              ))}
            </form>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
