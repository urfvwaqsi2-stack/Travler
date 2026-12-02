const WHATSAPP_E164_NUMBER = '923499406901';
export const WHATSAPP_OFFICIAL_URL = `https://api.whatsapp.com/send?phone=${WHATSAPP_E164_NUMBER}&text=${encodeURIComponent(
  'Assalam-o-Alaikum! I am contacting TripWise Pakistan (Designed by IIUIAINS) to share a report or encouragement.',
)}`;

export function WhatsAppIcon({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M16.01 3C8.83 3 3 8.82 3 16c0 2.54.73 4.98 2.11 7.09L3.73 28.5l5.55-1.45A12.94 12.94 0 0 0 16.01 29C23.18 29 29 23.18 29 16S23.18 3 16.01 3Zm7.57 18.29c-.32.9-1.87 1.72-2.58 1.83-.66.1-1.5.15-2.42-.15-.56-.18-1.28-.42-2.2-.82-3.87-1.67-6.39-5.58-6.58-5.84-.19-.26-1.57-2.09-1.57-3.99 0-1.9.99-2.83 1.35-3.22.35-.39.77-.49 1.03-.49h.74c.24 0 .56-.09.87.67.32.78 1.09 2.68 1.19 2.88.1.2.16.43.03.69-.13.26-.19.43-.38.66-.19.23-.4.52-.57.7-.19.19-.39.4-.17.78.22.38.99 1.63 2.12 2.64 1.46 1.3 2.69 1.7 3.07 1.89.38.19.6.16.82-.1.22-.26.95-1.1 1.2-1.48.26-.39.51-.32.86-.19.35.13 2.25 1.06 2.64 1.25.39.19.64.29.74.45.1.16.1.94-.22 1.84Z" />
    </svg>
  );
}

export function FloatingWhatsApp() {
  return (
    <div className="fixed bottom-5 right-5 z-50 print:hidden">
      <a
        href={WHATSAPP_OFFICIAL_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contact on WhatsApp for report or encouragement"
        title="Contact on WhatsApp (Report & Encouragement)"
        className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-white bg-[#25D366] text-white shadow-[0_10px_28px_rgba(37,211,102,0.5)] transition-all hover:scale-105 hover:bg-[#1EBE5D] active:scale-95"
      >
        <WhatsAppIcon className="h-7 w-7" />
      </a>
    </div>
  );
}
