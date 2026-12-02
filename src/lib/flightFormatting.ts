import {
  AIRPORTS,
  FEATURED_AIRLINES,
  PILOT_PROFILES,
  type PilotProfile,
} from '../../shared/travelCatalog';

const DESTINATION_PHOTOS: Record<string, { imageUrl: string; label: string }> = {
  ISB: {
    imageUrl: 'https://images.unsplash.com/photo-1622547748225-3fc4abd2cca0?auto=format&fit=crop&w=1200&q=80',
    label: 'Islamabad Margalla Hills & International Airport (ISB)',
  },
  LHE: {
    imageUrl: 'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?auto=format&fit=crop&w=1200&q=80',
    label: 'Lahore Mughal heritage & Allama Iqbal International (LHE)',
  },
  KHI: {
    imageUrl: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1200&q=80',
    label: 'Karachi Arabian Sea & Jinnah International (KHI)',
  },
  PEW: {
    imageUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
    label: 'Peshawar & Swat Valley gateway (PEW)',
  },
  KDU: {
    imageUrl: 'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=1200&q=80',
    label: 'Skardu & Karakoram mountain approach (KDU)',
  },
  GIL: {
    imageUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1200&q=80',
    label: 'Gilgit & Hunza Valley approach (GIL)',
  },
  MUX: {
    imageUrl: 'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?auto=format&fit=crop&w=1200&q=80',
    label: 'Multan heritage city & airport (MUX)',
  },
  UET: {
    imageUrl: 'https://images.unsplash.com/photo-1556388158-158ea5ccacbd?auto=format&fit=crop&w=1200&q=80',
    label: 'Quetta highlands & airport (UET)',
  },
  SKT: {
    imageUrl: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1200&q=80',
    label: 'Sialkot International Airport (SKT)',
  },
  LYP: {
    imageUrl: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1200&q=80',
    label: 'Faisalabad International Airport (LYP)',
  },
  GWD: {
    imageUrl: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1200&q=80',
    label: 'Gwadar Arabian Sea coast (GWD)',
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
