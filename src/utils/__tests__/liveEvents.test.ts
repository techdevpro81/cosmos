import { describe, expect, it } from 'vitest';
import {
  getLiveHeliocentricAnglesRad,
  getUpcomingPlanetaryEvents,
} from '../liveEphemeris';
import {
  fetchLiveSpaceWeather,
  kpToCmeSpeedKmS,
  kpToGeomagneticScale,
} from '../spaceWeather';

describe('Live Ephemeris & NOAA Space Weather', () => {
  it('computes finite heliocentric angles and chronological upcoming planetary events', () => {
    const refDate = new Date('2026-12-05T12:00:00Z');
    const angles = getLiveHeliocentricAnglesRad(refDate);
    expect(Object.keys(angles)).toEqual(
      expect.arrayContaining(['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn']),
    );
    for (const rad of Object.values(angles)) {
      expect(Number.isFinite(rad)).toBe(true);
    }

    const events = getUpcomingPlanetaryEvents(refDate);
    expect(events.length).toBeGreaterThanOrEqual(6);
    for (let i = 1; i < events.length; i += 1) {
      expect(events[i].date.getTime()).toBeGreaterThanOrEqual(
        events[i - 1].date.getTime(),
      );
    }
  });

  it('maps NOAA Kp readings to G-scale and CME speed and handles offline failures gracefully', async () => {
    expect(kpToGeomagneticScale(2)).toBe('G0 (Quiet)');
    expect(kpToGeomagneticScale(7)).toBe('G3 (Strong)');
    expect(kpToCmeSpeedKmS(0)).toBe(420);
    expect(kpToCmeSpeedKmS(9)).toBe(1200);

    const okResult = await fetchLiveSpaceWeather(async () =>
      new Response(
        JSON.stringify([{ kp_index: 6, time_tag: '2026-12-05T12:00:00Z' }]),
        { status: 200 },
      ),
    );
    expect(okResult.ok).toBe(true);
    if (okResult.ok) {
      expect(okResult.data.kpIndex).toBe(6);
      expect(okResult.data.gScale).toBe('G2 (Moderate)');
      expect(okResult.data.suggestedCmeSpeedKmS).toBe(940);
    }

    const offlineResult = await fetchLiveSpaceWeather(async () => {
      throw new Error('Network offline');
    });
    expect(offlineResult.ok).toBe(false);
  });
});
