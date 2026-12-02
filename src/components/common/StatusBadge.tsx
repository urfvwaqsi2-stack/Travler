const STATUS_STYLES: Record<string, string> = {
  confirmed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  complete: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  pending_payment: 'bg-[#D6E6FC]/60 text-[#006CE4] border-[#8DBCF5]',
  initiated: 'bg-[#D6E6FC]/60 text-[#006CE4] border-[#8DBCF5]',
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  cancellation_requested: 'bg-amber-50 text-amber-800 border-amber-200',
  processing: 'bg-amber-50 text-amber-800 border-amber-200',
  cancelled: 'bg-slate-100 text-slate-700 border-slate-300',
  refunded: 'bg-sky-50 text-sky-800 border-sky-200',
  failed: 'bg-rose-50 text-rose-800 border-rose-200',
  none: 'bg-slate-50 text-slate-600 border-slate-200',
};

export function StatusBadge({ status }: { status: string }) {
  const normalized = (status || 'pending').toLowerCase();
  const classes = STATUS_STYLES[normalized] || 'bg-slate-100 text-slate-700 border-slate-200';
  const label = normalized.replace(/_/g, ' ');

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${classes}`}
    >
      {label}
    </span>
  );
}
