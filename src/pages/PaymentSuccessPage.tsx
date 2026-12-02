import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Clock } from 'lucide-react';
import { StatusBadge } from '../components/common/StatusBadge';
import { apiRequest } from '../lib/api';

interface PaymentStatusResponse {
  payment: {
    id: string;
    booking_id: string;
    amount: number;
    currency: string;
    status: string;
    signature_verified: boolean;
    gateway_payment_id: string | null;
    paid_at: string | null;
  };
}

export function PaymentSuccessPage() {
  const [searchParams] = useSearchParams();
  const paymentId = searchParams.get('paymentId');
  const [payment, setPayment] = useState<PaymentStatusResponse['payment'] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!paymentId) return;
    apiRequest<PaymentStatusResponse>(`/api/payments/${encodeURIComponent(paymentId)}/status`)
      .then((res) => setPayment(res.payment))
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to verify payment status.'));
  }, [paymentId]);

  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <div className="roamora-card space-y-4 p-8 text-center">
        {payment?.status === 'complete' && payment.signature_verified ? (
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" aria-hidden="true" />
        ) : (
          <Clock className="mx-auto h-12 w-12 text-[#006CE4]" aria-hidden="true" />
        )}

        <h1 className="font-display text-3xl font-bold text-[#1A1A1A]">
          {payment?.status === 'complete'
            ? 'Payment Verified & Confirmed'
            : 'Awaiting Server Webhook Confirmation'}
        </h1>

        <p className="text-sm text-[#1A1A1A]/80">
          TripWise never marks a booking paid from a browser redirect alone. Confirmation happens
          only after the signed PayFast ITN webhook is verified on our server.
        </p>

        {payment && (
          <div className="space-y-2 rounded-2xl border border-[#D6E2F5] bg-[#F5F8FD] p-4 text-left text-sm">
            <div className="flex justify-between">
              <span className="text-[#1A1A1A]/70">Server Payment Status:</span>
              <StatusBadge status={payment.status} />
            </div>
            <div className="flex justify-between">
              <span className="text-[#1A1A1A]/70">Amount:</span>
              <strong>
                {payment.currency} {Number(payment.amount).toFixed(2)}
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="text-[#1A1A1A]/70">ITN Signature Verified:</span>
              <strong>{payment.signature_verified ? 'Yes' : 'Pending ITN'}</strong>
            </div>
          </div>
        )}

        {error && <p className="text-xs text-rose-700">{error}</p>}

        <div className="flex justify-center gap-3 pt-2">
          <Link
            to={payment ? `/dashboard/bookings/${payment.booking_id}` : '/dashboard/bookings'}
            className="roamora-btn-primary rounded-full px-6 py-2.5 text-sm font-semibold"
          >
            View Booking Status
          </Link>
        </div>
      </div>
    </div>
  );
}
