import { describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import {
  loadCompletedMissions,
  ObservatoryProvider,
  saveCompletedMission,
  useObservatory,
} from '../observatoryStore';
import { FIELD_TRIP_MISSIONS } from '../../data/missionsData';

describe('Observatory Store & Mission Persistence', () => {
  it('recovers gracefully from corrupted or non-array localStorage JSON', () => {
    expect(loadCompletedMissions({ getItem: () => '{corrupted-json' })).toEqual([]);
    expect(loadCompletedMissions({ getItem: () => '{"not":"an-array"}' })).toEqual([]);
    expect(
      loadCompletedMissions({
        getItem: () => {
          throw new Error('SecurityError');
        },
      }),
    ).toEqual([]);
  });

  it('deduplicates completed missions even when storage setItem throws QuotaExceededError', () => {
    const brokenStorage = {
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    const first = saveCompletedMission('mission-solar-storm', [], brokenStorage);
    expect(first).toEqual(['mission-solar-storm']);
    const duplicate = saveCompletedMission('mission-solar-storm', first, brokenStorage);
    expect(duplicate).toEqual(['mission-solar-storm']);
  });

  it('preserves 4D simulation clock and selected planet when toggling Kid <-> Adult mode', () => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <ObservatoryProvider>{children}</ObservatoryProvider>
    );
    const { result } = renderHook(() => useObservatory(), { wrapper });

    act(() => {
      result.current.setSelectedBodyId('saturn');
      result.current.setSimDays(420);
      result.current.setAudienceLevel('adult');
    });

    expect(result.current.audienceLevel).toBe('adult');
    expect(result.current.selectedBodyId).toBe('saturn');
    expect(result.current.simDays).toBe(420);
  });

  it('launches Solar Storm directly from Solar System into Events Lab and jumps to mission targets', () => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <ObservatoryProvider>{children}</ObservatoryProvider>
    );
    const { result } = renderHook(() => useObservatory(), { wrapper });

    act(() => {
      result.current.setEventProgress(0.8);
      result.current.setIsPlaying(false);
      result.current.triggerSolarStormFromSolarSystem();
    });

    expect(result.current.realm).toBe('events-lab');
    expect(result.current.selectedEventId).toBe('solar-storm');
    expect(result.current.eventProgress).toBe(0);
    expect(result.current.isPlaying).toBe(true);

    const dipperMission = FIELD_TRIP_MISSIONS.find((m) => m.id === 'mission-big-dipper-4d')!;
    act(() => {
      result.current.setFieldTripsOpen(true);
      result.current.jumpToMissionTarget(dipperMission);
    });
    expect(result.current.realm).toBe('constellations');
    expect(result.current.selectedConstellationId).toBe('ursa-major');
    expect(result.current.fieldTripsOpen).toBe(false);
  });

  it('updates liveClockRef on sub-frame ticks without 60Hz state churn and honors full speed range', () => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <ObservatoryProvider>{children}</ObservatoryProvider>
    );
    const { result } = renderHook(() => useObservatory(), { wrapper });

    act(() => {
      result.current.setRealm('events-lab');
      result.current.setEventProgress(0);
      result.current.setTimeSpeed(4);
    });
    act(() => {
      result.current.advanceClock(0.02);
    });
    const speed4Progress = result.current.liveClockRef.current.eventProgress;
    expect(speed4Progress).toBeGreaterThan(0);
    // React state stays throttled until >= 0.1s elapsed
    expect(result.current.eventProgress).toBe(0);

    act(() => {
      result.current.setEventProgress(0);
      result.current.setTimeSpeed(15);
    });
    act(() => {
      result.current.advanceClock(0.02);
    });
    expect(result.current.liveClockRef.current.eventProgress).toBeGreaterThan(
      speed4Progress * 2,
    );

    // Accumulate past 0.1s threshold to flush throttled HUD state
    act(() => {
      result.current.advanceClock(0.1);
    });
    expect(result.current.eventProgress).toBeGreaterThan(0);
  });
});
