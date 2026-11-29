import {
  AIRPORTS,
  FEATURED_AIRLINES,
  PILOT_PROFILES,
  type PilotProfile,
} from '../../shared/travelCatalog';

const DESTINATION_PHOTOS: Record<string, { imageUrl: string; label: string }> = {
  DXB: {
    imageUrl: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80',
    label: 'Dubai skyline & Emirates Terminal 3 hub',
  },
  DWC: {
    imageUrl: 'https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=1200&q=80',
    label: 'Dubai South & Arabian Gulf skyline',
  },
  AUH: {
    imageUrl: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80',
    label: 'Abu Dhabi coastal horizon',
  },
  ISB: {
    imageUrl: 'https://images.unsplash.com/photo-1622547748225-3fc4abd2cca0?auto=format&fit=crop&w=1200&q=80',
    label: 'Islamabad Margalla Hills gateway',
  },
  LHE: {
    imageUrl: 'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?auto=format&fit=crop&w=1200&q=80',
    label: 'Lahore Mughal heritage & aviation gateway',
  },
  KHI: {
    imageUrl: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1200&q=80',
    label: 'Karachi Arabian Sea aviation hub',
  },
  DEL: {
    imageUrl: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1200&q=80',
    label: 'New Delhi monuments & Indira Gandhi International (DEL)',
  },
  BOM: {
    imageUrl: 'https://images.unsplash.com/photo-1529253355930-ddbe423a2ac7?auto=format&fit=crop&w=1200&q=80',
    label: 'Mumbai Marine Drive & Chhatrapati Shivaji Maharaj International (BOM)',
  },
  CDG: {
    imageUrl: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80',
    label: 'Paris Charles de Gaulle & Eiffel skyline',
  },
  JFK: {
    imageUrl: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=1200&q=80',
    label: 'New York JFK & Manhattan skyline',
  },
  LHR: {
    imageUrl: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1200&q=80',
    label: 'London Heathrow & Thames bridges',
  },
  CPT: {
    imageUrl: 'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?auto=format&fit=crop&w=1200&q=80',
    label: 'Cape Town & Table Mountain',
  },
  NRT: {
    imageUrl: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80',
    label: 'Tokyo & Kyoto cultural gateway',
  },
};

const DEFAULT_FLIGHT_PHOTO =
  'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1200&q=80';

/**
 * Formats an ISO-8601 duration (e.g. "PT3H25M" or "P1DT2H10M") or two timestamps into
 * a human-readable flight hours string like "3h 25m (3.4 hrs)".
 */
export function formatFlightDuration(
  isoDuration?: string | null,
  startIso?: string | null,
  endIso?: string | null,
): string {
  let totalMinutes = 0;

  if (isoDuration) {
    const match = isoDuration.match(/^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?/i);
    if (match) {
      const days = Number(match[1] || 0);
      const hours = Number(match[2] || 0);
      const mins = Number(match[3] || 0);
      totalMinutes = days * 24 * 60 + hours * 60 + mins;
    }
  }

  if (totalMinutes <= 0 && startIso && endIso) {
    const startMs = Date.parse(startIso);
    const endMs = Date.parse(endIso);
    if (Number.isFinite(startMs) && Number.isFinite(endMs) && endMs > startMs) {
      totalMinutes = Math.round((endMs - startMs) / 60000);
    }
  }

  if (totalMinutes <= 0) {
    return 'Duration provided at checkout';
  }

  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  const decimalHours = (totalMinutes / 60).toFixed(1);
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h 00m (${h}.0 hrs)`;
  return `${h}h ${String(m).padStart(2, '0')}m (${decimalHours} hrs)`;
}

export function getAirportLabel(code: string): string {
  const upper = code.toUpperCase();
  const match = AIRPORTS.find((a) => a.code === upper);
  return match ? `${match.city}, ${match.country} (${match.code})` : upper;
}

export function getFlightVisualInfo(params: {
  airlineCode?: string;
  ownerName?: string;
  originIata?: string;
  destinationIata?: string;
  cabinClass?: string;
  durationLabel?: string;
}): { imageUrl: string; caption: string } {
  const code = (params.airlineCode || '').toUpperCase();
  const dest = (params.destinationIata || '').toUpperCase();
  const orig = (params.originIata || '').toUpperCase();

  const airlineMatch = FEATURED_AIRLINES.find((a) => a.code === code);
  const destPhoto = DESTINATION_PHOTOS[dest];

  const imageUrl = destPhoto?.imageUrl || airlineMatch?.imageUrl || DEFAULT_FLIGHT_PHOTO;

  const carrierText = airlineMatch?.name || params.ownerName || 'Live Airline Carrier';
  const routeText = orig && dest ? `${orig} → ${dest}` : dest || orig || 'International Route';
  const hoursPart = params.durationLabel ? ` · Flight Time: ${params.durationLabel}` : '';
  const cabinPart = params.cabinClass ? ` · ${params.cabinClass}` : '';
  const scenePart = destPhoto?.label ? ` (${destPhoto.label})` : '';

  return {
    imageUrl,
    caption: `${carrierText} operating ${routeText}${cabinPart}${hoursPart}${scenePart}.`,
  };
}

const PILOT_STORAGE_KEY = 'roamora_selected_pilot';

export function getPilotsForAirline(airlineCode?: string): PilotProfile[] {
  const code = (airlineCode || '').trim().toUpperCase();
  if (!code) return PILOT_PROFILES;
  const matched = PILOT_PROFILES.filter((p) => p.airlineCode === code);
  return matched.length > 0 ? matched : PILOT_PROFILES;
}

export function getSavedPreferredPilot(): PilotProfile | null {
  try {
    const raw = sessionStorage.getItem(PILOT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { id?: string };
    return PILOT_PROFILES.find((p) => p.id === parsed.id) || null;
  } catch {
    return null;
  }
}

export function savePreferredPilot(pilot: PilotProfile | null): void {
  try {
    if (!pilot) {
      sessionStorage.removeItem(PILOT_STORAGE_KEY);
    } else {
      sessionStorage.setItem(PILOT_STORAGE_KEY, JSON.stringify(pilot));
    }
  } catch {
    // Ignore storage unavailability
  }
}
