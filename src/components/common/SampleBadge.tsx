export function SampleBadge({ label = 'Demo / Sample Data' }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#8DBCF5]/60 bg-[#D6E6FC]/60 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-[#1A1A1A]">
      <span className="h-1.5 w-1.5 rounded-full bg-[#006CE4]" aria-hidden="true" />
      {label}
    </span>
  );
}
