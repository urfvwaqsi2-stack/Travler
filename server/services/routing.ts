import { env } from '../config/env.js';

export interface RouteStopCoord {
  title: string;
  latitude: number | null;
  longitude: number | null;
}

export interface RouteLegDistance {
  from: string;
  to: string;
  distanceKm: number;
  durationMinutes: number;
}

export interface RouteDistanceResult {
  configured: boolean;
  provider: 'openrouteservice' | null;
  legs: RouteLegDistance[];
  message?: string;
}

export async function computeRouteDistances(stops: RouteStopCoord[]): Promise<RouteDistanceResult> {
  if (!env.openRouteServiceApiKey) {
    return {
      configured: false,
      provider: null,
      legs: [],
      message:
        'Route distance calculation requires OPENROUTESERVICE_API_KEY on the backend. Distances are not fabricated when unconfigured.',
    };
  }

  const validStops = stops.filter(
    (s): s is { title: string; latitude: number; longitude: number } =>
      typeof s.latitude === 'number' && typeof s.longitude === 'number',
  );

  if (validStops.length < 2) {
    return {
      configured: true,
      provider: 'openrouteservice',
      legs: [],
    };
  }

  const legs: RouteLegDistance[] = [];
  for (let i = 0; i < validStops.length - 1; i++) {
    const a = validStops[i];
    const b = validStops[i + 1];
    try {
      const resp = await fetch('https://api.openrouteservice.org/v2/directions/driving-car', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: env.openRouteServiceApiKey,
        },
        body: JSON.stringify({
          coordinates: [
            [a.longitude, a.latitude],
            [b.longitude, b.latitude],
          ],
        }),
      });
      if (!resp.ok) continue;
      const data = (await resp.json()) as {
        routes?: Array<{ summary?: { distance?: number; duration?: number } }>;
      };
      const summary = data.routes?.[0]?.summary;
      if (summary?.distance != null && summary?.duration != null) {
        legs.push({
          from: a.title,
          to: b.title,
          distanceKm: Number((summary.distance / 1000).toFixed(1)),
          durationMinutes: Math.round(summary.duration / 60),
        });
      }
    } catch {
      // Skip leg if route is unreachable (e.g., transoceanic)
    }
  }

  return {
    configured: true,
    provider: 'openrouteservice',
    legs,
  };
}
