import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CreditCard, ShieldAlert } from 'lucide-react';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { SetupNotice } from '../components/common/SetupNotice';
import { StatusBadge } from '../components/common/StatusBadge';
import { ApiError, apiRequest } from '../lib/api';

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
  payments?: Array<{
    id: string;
    status: string;
    merchant_payment_id: string;
    gateway_payment_id: string | null;
    amount: number;
    currency: string;
    signature_verified: boolean;
    paid_at: string | null;
  }>;
}

export function BookingDetailsPage() {
  const { id } = useParams<{ id: string }>();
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
  const formRef = useRef<HTMLFormElement | null>(null);

  const loadBooking = () => {
    if (!id) return;
    setLoading(true);
    apiRequest<{ booking: BookingDetail }>(`/api/bookings/${encodeURIComponent(id)}`)
      .then((res) => setBooking(res.booking))
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load booking.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBooking();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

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
      setActionMsg(
        `Cancellation processed with status "${res.booking.status}" and refund status "${res.booking.refund_status}".`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cancellation request failed.');
    }
  };

  const isPaid = booking?.payments?.some((p) => p.status === 'complete') || booking?.status === 'confirmed';
  const canCancel =
    booking && booking.status !== 'cancelled' && booking.status !== 'refunded';

  return (
    <DashboardLayout
      title="Booking Details"
      subtitle="Provider confirmation, payment verification ledger, and cancellation rules."
    >
      {loading ? (
        <div className="roamora-card p-8 text-center text-sm text-[#C13D79]">
          Loading reservation...
        </div>
      ) : !booking ? (
        <div className="roamora-card p-8 text-center">
          <p className="text-sm text-rose-700">{error || 'Booking not found.'}</p>
          <Link to="/dashboard/bookings" className="mt-3 inline-block text-xs font-semibold text-[#C13D79]">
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
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#F2DCE6] pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={booking.status} />
                  <span className="text-xs font-semibold uppercase text-[#C13D79]">
                    {booking.provider} · {booking.booking_type}
                  </span>
                </div>
                <h2 className="mt-2 font-display text-3xl font-bold text-[#24212A]">
                  {booking.title}
                </h2>
                <p className="mt-1 text-sm text-[#24212A]/75">{booking.summary}</p>
              </div>
              <div className="text-right">
                <p className="text-xs uppercase text-[#24212A]/65">Total Price</p>
                <p className="font-display text-3xl font-bold text-[#C13D79]">
                  {booking.currency} {Number(booking.total_amount).toFixed(2)}
                </p>
              </div>
            </div>

            <dl className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <dt className="text-xs font-semibold uppercase text-[#24212A]/65">
                  Provider Confirmation
                </dt>
                <dd className="mt-1 font-bold text-[#24212A]">
                  {booking.provider_reference || 'Pending'}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase text-[#24212A]/65">Booking Date</dt>
                <dd className="mt-1">{new Date(booking.created_at).toLocaleDateString()}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase text-[#24212A]/65">Travel Dates</dt>
                <dd className="mt-1">
                  {booking.travel_start_date} → {booking.travel_end_date}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase text-[#24212A]/65">Refund Status</dt>
                <dd className="mt-1">
                  <StatusBadge status={booking.refund_status} />
                </dd>
              </div>
            </dl>

            <div className="rounded-2xl border border-[#F2DCE6] bg-[#FFF8FB] p-4 text-xs text-[#24212A]/80">
              <p className="font-semibold text-[#C13D79]">Provider Cancellation Rules</p>
              <p className="mt-1">{booking.cancellation_policy || 'Standard carrier/hotel tariff applies.'}</p>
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

            <div className="flex flex-wrap gap-3 pt-2">
              {!isPaid && booking.status === 'pending_payment' && (
                <button
                  type="button"
                  onClick={handlePayNow}
                  className="roamora-btn-primary inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold"
                >
                  <CreditCard className="h-4 w-4" aria-hidden="true" />
                  Pay Securely with PayFast
                </button>
              )}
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
            <h3 className="font-display text-2xl font-bold text-[#24212A]">Payment History</h3>
            {!booking.payments || booking.payments.length === 0 ? (
              <p className="mt-2 text-sm text-[#24212A]/70">No payment attempts recorded yet.</p>
            ) : (
              <div className="mt-4 space-y-2.5">
                {booking.payments.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#F2DCE6] bg-[#FFF8FB] px-4 py-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-[#24212A]">{p.merchant_payment_id}</p>
                      <p className="text-xs text-[#24212A]/70">
                        Gateway Ref: {p.gateway_payment_id || 'Awaiting ITN'} · Signature Verified:{' '}
                        {p.signature_verified ? 'Yes' : 'No'}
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
