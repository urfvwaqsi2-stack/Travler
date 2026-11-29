export function SampleBadge({ label = 'Demo / Sample Data' }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E88AB4]/60 bg-[#F8C8DC]/60 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-[#24212A]">
      <span className="h-1.5 w-1.5 rounded-full bg-[#C13D79]" aria-hidden="true" />
      {label}
    </span>
  );
}
