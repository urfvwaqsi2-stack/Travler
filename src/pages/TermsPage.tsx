export function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="roamora-card space-y-5 p-8">
        <span className="text-xs font-bold uppercase tracking-widest text-[#006CE4]">
          Legal Agreements
        </span>
        <h1 className="font-display text-4xl font-bold text-[#1A1A1A]">Terms & Conditions</h1>
        <p className="text-sm leading-relaxed text-[#1A1A1A]/80">
          By searching, planning, or booking travel through TripWise, you agree to the carrier,
          accommodation, and payment settlement terms outlined below.
        </p>
        <h2 className="font-display text-2xl font-bold text-[#1A1A1A]">
          1. Live Availability & Price Revalidation
        </h2>
        <p className="text-sm leading-relaxed text-[#1A1A1A]/80">
          Flight offers (via Duffel) and hotel room rates (via Amadeus) reflect real-time external
          inventory. Every offer is revalidated with the provider before reservation creation. Sample
          guides and showcase hotels marked as Demo/Sample Data are for inspiration only and are not
          bookable inventory.
        </p>
        <h2 className="font-display text-2xl font-bold text-[#1A1A1A]">
          2. Cancellations & Refunds
        </h2>
        <p className="text-sm leading-relaxed text-[#1A1A1A]/80">
          Cancellations and refunds follow the specific airline tariff or hotel rate cancellation
          deadline returned by the provider at checkout. Refunds are only issued when confirmed by
          the travel provider and payment gateway.
        </p>
      </div>
    </div>
  );
}
