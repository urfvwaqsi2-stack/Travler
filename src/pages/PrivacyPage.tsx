export function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="roamora-card space-y-5 p-8">
        <span className="text-xs font-bold uppercase tracking-widest text-[#006CE4]">
          Legal & Data Governance
        </span>
        <h1 className="font-display text-4xl font-bold text-[#1A1A1A]">Privacy Policy</h1>
        <p className="text-sm leading-relaxed text-[#1A1A1A]/80">
          TripWise collects only the personal and travel information required to authenticate your
          account, process airline and accommodation reservations, verify payments, and store your
          personal itineraries.
        </p>
        <h2 className="font-display text-2xl font-bold text-[#1A1A1A]">
          1. Authentication & Row Level Security
        </h2>
        <p className="text-sm leading-relaxed text-[#1A1A1A]/80">
          Passwords are managed exclusively by Supabase Auth and are never stored in plaintext. Your
          bookings, payment records, and private itineraries are protected by PostgreSQL Row Level
          Security policies so only you—or collaborators you explicitly invite—can access them.
        </p>
        <h2 className="font-display text-2xl font-bold text-[#1A1A1A]">
          2. Payment Card Security
        </h2>
        <p className="text-sm leading-relaxed text-[#1A1A1A]/80">
          TripWise never collects, processes, or stores card numbers, CVV codes, or sensitive banking
          credentials. All checkout transactions are redirected to PayFast and verified via signed
          server-to-server ITN notifications.
        </p>
      </div>
    </div>
  );
}
