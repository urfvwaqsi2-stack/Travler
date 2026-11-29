import { Link, useSearchParams } from 'react-router-dom';
import { XCircle } from 'lucide-react';

export function PaymentCancelPage() {
  const [searchParams] = useSearchParams();
  const paymentId = searchParams.get('paymentId');

  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <div className="roamora-card space-y-4 p-8 text-center">
        <XCircle className="mx-auto h-12 w-12 text-[#C13D79]" aria-hidden="true" />
        <h1 className="font-display text-3xl font-bold text-[#24212A]">Checkout Cancelled</h1>
        <p className="text-sm text-[#24212A]/80">
          Your payment was cancelled before completion. No funds were captured, and your booking
          remains awaiting payment until settled or cancelled.
        </p>
        {paymentId && <p className="text-xs text-[#24212A]/60">Reference: {paymentId}</p>}
        <div className="flex justify-center gap-3 pt-2">
          <Link
            to="/dashboard/bookings"
            className="roamora-btn-primary rounded-full px-6 py-2.5 text-sm font-semibold"
          >
            Return to My Bookings
          </Link>
        </div>
      </div>
    </div>
  );
}
