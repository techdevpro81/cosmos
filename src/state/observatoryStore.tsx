import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type {
  AudienceLevel,
  EventId,
  FieldTripMission,
  GalaxyOutcome,
  LifecycleTrack,
  RealmId,
  ScaleMode,
  SpectralStarClass,
  StarsSubMode,
} from '../types/cosmos';
import { clamp01 } from '../utils/orbitalMath';

const STORAGE_KEY = 'cosmos-4d-completed-missions-v1';

export function loadCompletedMissions(
  storage?: Pick<Storage, 'getItem'>,
): string[] {
  try {
    const target =
      storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    if (!target) return [];
    const raw = target.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === 'string');
  } catch {
    return [];
  }
}

export function saveCompletedMission(
  missionId: string,
  current: string[],
  storage?: Pick<Storage, 'setItem'>,
): string[] {
  const next = current.includes(missionId) ? current : [...current, missionId];
  try {
    const target =
      storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    target?.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Graceful in-memory fallback when localStorage is blocked or full
  }
  return next;
}

export interface ObservatoryContextValue {
  realm: RealmId;
  setRealm: (realm: RealmId) => void;
  audienceLevel: AudienceLevel;
  setAudienceLevel: (level: AudienceLevel) => void;
  scaleMode: ScaleMode;
  setScaleMode: (mode: ScaleMode) => void;
  starsSubMode: StarsSubMode;
  setStarsSubMode: (mode: StarsSubMode) => void;

  selectedBodyId: string;
  setSelectedBodyId: (id: string) => void;
  selectedSpectralLetter: SpectralStarClass['letter'];
  setSelectedSpectralLetter: (letter: SpectralStarClass['letter']) => void;
  selectedLifecycleId: LifecycleTrack['id'];
  setSelectedLifecycleId: (id: LifecycleTrack['id']) => void;
  selectedConstellationId: string;
  setSelectedConstellationId: (id: string) => void;
  selectedGalaxyId: string;
  setSelectedGalaxyId: (id: string) => void;
  selectedEventId: EventId;
  setSelectedEventId: (id: EventId) => void;

  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
  timeSpeed: number;
  setTimeSpeed: (speed: number) => void;
  simDays: number;
  setSimDays: (days: number) => void;
  stepSimDays: (deltaDays: number) => void;
  constellationYears: number;
  setConstellationYears: (years: number) => void;
  constellation3DMode: boolean;
  setConstellation3DMode: (enabled: boolean) => void;
  lifecycleProgress: number;
  setLifecycleProgress: (progress: number) => void;
  eventProgress: number;
  setEventProgress: (progress: number) => void;
  cmeSpeedKmS: number;
  setCmeSpeedKmS: (speedKmS: number) => void;
  galaxyOutcome: GalaxyOutcome;
  setGalaxyOutcome: (outcome: GalaxyOutcome) => void;

  advanceClock: (deltaSeconds: number) => void;
  resetCurrentTimeline: () => void;
  triggerSolarStormFromSolarSystem: () => void;
  jumpToMissionTarget: (mission: FieldTripMission) => void;

  cameraResetToken: number;
  requestCameraReset: () => void;
  inspectorOpen: boolean;
  setInspectorOpen: (open: boolean) => void;
  fieldTripsOpen: boolean;
  setFieldTripsOpen: (open: boolean) => void;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  completedMissions: string[];
  completeMission: (missionId: string) => void;
}

const ObservatoryContext = createContext<ObservatoryContextValue | null>(null);

export function ObservatoryProvider({ children }: { children: ReactNode }) {
  const [realm, setRealmState] = useState<RealmId>('solar-system');
  const [audienceLevel, setAudienceLevel] = useState<AudienceLevel>('kid');
  const [scaleMode, setScaleMode] = useState<ScaleMode>('discovery');
  const [starsSubMode, setStarsSubMode] = useState<StarsSubMode>('spectral');

  const [selectedBodyId, setSelectedBodyId] = useState<string>('earth');
  const [selectedSpectralLetter, setSelectedSpectralLetter] =
    useState<SpectralStarClass['letter']>('G');
  const [selectedLifecycleId, setSelectedLifecycleId] =
    useState<LifecycleTrack['id']>('sun-like');
  const [selectedConstellationId, setSelectedConstellationId] =
    useState<string>('orion');
  const [selectedGalaxyId, setSelectedGalaxyId] = useState<string>(
    'barred-spiral-sbbc',
  );
  const [selectedEventId, setSelectedEventIdState] =
    useState<EventId>('solar-storm');

  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [timeSpeed, setTimeSpeed] = useState<number>(1);
  const [simDays, setSimDays] = useState<number>(0);
  const [constellationYears, setConstellationYearsState] = useState<number>(0);
  const [constellation3DMode, setConstellation3DMode] = useState<boolean>(false);
  const [lifecycleProgress, setLifecycleProgressState] = useState<number>(0.42);
  const [eventProgress, setEventProgressState] = useState<number>(0);
  const [cmeSpeedKmS, setCmeSpeedKmS] = useState<number>(850);
  const [galaxyOutcome, setGalaxyOutcome] = useState<GalaxyOutcome>('merger');

  const [cameraResetToken, setCameraResetToken] = useState<number>(0);
  const [inspectorOpen, setInspectorOpen] = useState<boolean>(true);
  const [fieldTripsOpen, setFieldTripsOpen] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [completedMissions, setCompletedMissions] = useState<string[]>(() =>
    loadCompletedMissions(),
  );

  const setRealm = useCallback((nextRealm: RealmId) => {
    setRealmState(nextRealm);
    if (nextRealm === 'constellations') {
      // Start constellations paused at present-day sky (Year 0) so pattern is recognizable first
      setIsPlaying(false);
    } else if (nextRealm === 'events-lab') {
      setIsPlaying(true);
    }
  }, []);

  const setSelectedEventId = useCallback((id: EventId) => {
    setSelectedEventIdState(id);
    setEventProgressState(0);
    setIsPlaying(true);
  }, []);

  const setConstellationYears = useCallback((years: number) => {
    const safe = Number.isFinite(years)
      ? Math.max(-100_000, Math.min(100_000, years))
      : 0;
    setConstellationYearsState(safe);
  }, []);

  const setLifecycleProgress = useCallback((p: number) => {
    setLifecycleProgressState(clamp01(p));
  }, []);

  const setEventProgress = useCallback((p: number) => {
    setEventProgressState(clamp01(p));
  }, []);

  const stepSimDays = useCallback((deltaDays: number) => {
    setSimDays((prev) => prev + deltaDays);
  }, []);

  const advanceClock = useCallback(
    (deltaSeconds: number) => {
      if (!isPlaying || !Number.isFinite(deltaSeconds) || deltaSeconds <= 0) {
        return;
      }
      const clampedDelta = Math.min(0.1, deltaSeconds);
      if (realm === 'solar-system') {
        setSimDays((prev) => prev + clampedDelta * 22 * timeSpeed);
      } else if (realm === 'stars' && starsSubMode === 'lifecycle') {
        setLifecycleProgressState((prev) => {
          const next = prev + clampedDelta * 0.055 * Math.min(4, timeSpeed);
          return next > 1 ? 0 : next;
        });
      } else if (realm === 'constellations') {
        setConstellationYearsState((prev) => {
          const next = prev + clampedDelta * 18_000 * Math.min(4, timeSpeed);
          return next > 100_000 ? -100_000 : next;
        });
      } else if (realm === 'events-lab') {
        setEventProgressState((prev) => {
          const next = prev + clampedDelta * 0.065 * Math.min(4, timeSpeed);
          return next > 1 ? 0 : next;
        });
      }
    },
    [isPlaying, realm, starsSubMode, timeSpeed],
  );

  const resetCurrentTimeline = useCallback(() => {
    if (realm === 'solar-system') {
      setSimDays(0);
      setTimeSpeed(1);
    } else if (realm === 'stars') {
      setLifecycleProgressState(0);
    } else if (realm === 'constellations') {
      setConstellationYearsState(0);
      setConstellation3DMode(false);
      setIsPlaying(false);
    } else if (realm === 'events-lab') {
      setEventProgressState(0);
      setIsPlaying(true);
    }
    setCameraResetToken((c) => c + 1);
  }, [realm]);

  const triggerSolarStormFromSolarSystem = useCallback(() => {
    setRealmState('events-lab');
    setSelectedEventIdState('solar-storm');
    setEventProgressState(0);
    setIsPlaying(true);
  }, []);

  const jumpToMissionTarget = useCallback((mission: FieldTripMission) => {
    setRealmState(mission.targetRealm);
    if (mission.targetRealm === 'solar-system') {
      setSelectedBodyId(mission.targetSelectionId);
      setIsPlaying(true);
    } else if (mission.targetRealm === 'stars') {
      setStarsSubMode('spectral');
      setSelectedSpectralLetter(
        mission.targetSelectionId as SpectralStarClass['letter'],
      );
    } else if (mission.targetRealm === 'constellations') {
      setSelectedConstellationId(mission.targetSelectionId);
      setConstellationYearsState(0);
      setIsPlaying(false);
    } else if (mission.targetRealm === 'galaxies') {
      setSelectedGalaxyId(mission.targetSelectionId);
    } else if (mission.targetRealm === 'events-lab') {
      setSelectedEventIdState(mission.targetSelectionId as EventId);
      setEventProgressState(0);
      setIsPlaying(true);
    }
    setInspectorOpen(true);
  }, []);

  const requestCameraReset = useCallback(() => {
    setCameraResetToken((c) => c + 1);
  }, []);

  const completeMission = useCallback((missionId: string) => {
    setCompletedMissions((prev) => saveCompletedMission(missionId, prev));
  }, []);

  const value = useMemo<ObservatoryContextValue>(
    () => ({
      realm,
      setRealm,
      audienceLevel,
      setAudienceLevel,
      scaleMode,
      setScaleMode,
      starsSubMode,
      setStarsSubMode,
      selectedBodyId,
      setSelectedBodyId,
      selectedSpectralLetter,
      setSelectedSpectralLetter,
      selectedLifecycleId,
      setSelectedLifecycleId,
      selectedConstellationId,
      setSelectedConstellationId,
      selectedGalaxyId,
      setSelectedGalaxyId,
      selectedEventId,
      setSelectedEventId,
      isPlaying,
      setIsPlaying,
      timeSpeed,
      setTimeSpeed,
      simDays,
      setSimDays,
      stepSimDays,
      constellationYears,
      setConstellationYears,
      constellation3DMode,
      setConstellation3DMode,
      lifecycleProgress,
      setLifecycleProgress,
      eventProgress,
      setEventProgress,
      cmeSpeedKmS,
      setCmeSpeedKmS,
      galaxyOutcome,
      setGalaxyOutcome,
      advanceClock,
      resetCurrentTimeline,
      triggerSolarStormFromSolarSystem,
      jumpToMissionTarget,
      cameraResetToken,
      requestCameraReset,
      inspectorOpen,
      setInspectorOpen,
      fieldTripsOpen,
      setFieldTripsOpen,
      soundEnabled,
      setSoundEnabled,
      completedMissions,
      completeMission,
    }),
    [
      realm,
      setRealm,
      audienceLevel,
      scaleMode,
      starsSubMode,
      selectedBodyId,
      selectedSpectralLetter,
      selectedLifecycleId,
      selectedConstellationId,
      selectedGalaxyId,
      selectedEventId,
      setSelectedEventId,
      isPlaying,
      timeSpeed,
      simDays,
      stepSimDays,
      constellationYears,
      setConstellationYears,
      constellation3DMode,
      lifecycleProgress,
      setLifecycleProgress,
      eventProgress,
      setEventProgress,
      cmeSpeedKmS,
      galaxyOutcome,
      advanceClock,
      resetCurrentTimeline,
      triggerSolarStormFromSolarSystem,
      jumpToMissionTarget,
      cameraResetToken,
      requestCameraReset,
      inspectorOpen,
      fieldTripsOpen,
      soundEnabled,
      completedMissions,
      completeMission,
    ],
  );

  return (
    <ObservatoryContext.Provider value={value}>
      {children}
    </ObservatoryContext.Provider>
  );
}

export function useObservatory(): ObservatoryContextValue {
  const ctx = useContext(ObservatoryContext);
  if (!ctx) {
    throw new Error('useObservatory must be used inside ObservatoryProvider');
  }
  return ctx;
}
