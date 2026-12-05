export interface LiveSpaceWeatherReading {
  kpIndex: number;
  gScale: string;
  suggestedCmeSpeedKmS: number;
  observedAt: string;
  source: string;
}

export type SpaceWeatherResult =
  | { ok: true; data: LiveSpaceWeatherReading }
  | { ok: false; error: string };

const NOAA_KP_1M_URL =
  'https://services.swpc.noaa.gov/json/planetary_k_index_1m.json';

export function kpToGeomagneticScale(kp: number): string {
  if (kp >= 9) return 'G5 (Extreme)';
  if (kp >= 8) return 'G4 (Severe)';
  if (kp >= 7) return 'G3 (Strong)';
  if (kp >= 6) return 'G2 (Moderate)';
  if (kp >= 5) return 'G1 (Minor)';
  return 'G0 (Quiet)';
}

export function kpToCmeSpeedKmS(kp: number): number {
  const clamped = Math.max(0, Math.min(9, kp));
  return Math.round(420 + (clamped / 9) * 780);
}

/**
 * Fetches live geomagnetic Kp index from NOAA SWPC (U.S. Government Public Domain,
 * no API key required) and maps it to Cosmos 4D's Solar Storm CME speed.
 */
export async function fetchLiveSpaceWeather(
  fetcher: typeof fetch = fetch,
): Promise<SpaceWeatherResult> {
  try {
    const res = await fetcher(NOAA_KP_1M_URL, {
      signal:
        typeof AbortSignal !== 'undefined' && 'timeout' in AbortSignal
          ? AbortSignal.timeout(6000)
          : undefined,
    });
    if (!res.ok) {
      return { ok: false, error: `NOAA SWPC returned HTTP ${res.status}` };
    }
    const payload: unknown = await res.json();
    if (!Array.isArray(payload) || payload.length === 0) {
      return { ok: false, error: 'NOAA SWPC returned an empty dataset' };
    }

    const latest = payload[payload.length - 1] as Record<string, unknown>;
    const rawKp = Number(latest.kp_index ?? latest.estimated_kp);
    if (!Number.isFinite(rawKp)) {
      return { ok: false, error: 'Latest NOAA Kp reading was unavailable' };
    }

    const kpIndex = Math.max(0, Math.min(9, rawKp));
    const observedAt =
      typeof latest.time_tag === 'string'
        ? latest.time_tag
        : new Date().toISOString();

    return {
      ok: true,
      data: {
        kpIndex,
        gScale: kpToGeomagneticScale(kpIndex),
        suggestedCmeSpeedKmS: kpToCmeSpeedKmS(kpIndex),
        observedAt,
        source: 'NOAA SWPC (Public Domain)',
      },
    };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error ? err.message : 'Unable to reach NOAA SWPC feed',
    };
  }
}
