import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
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

export function clearCompletedMissions(
  storage?: Pick<Storage, 'removeItem'>,
): string[] {
  try {
    const target =
      storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    target?.removeItem(STORAGE_KEY);
  } catch {
    // Graceful in-memory fallback when localStorage is blocked
  }
  return [];
}

export interface LiveClockSnapshot {
  simDays: number;
  constellationYears: number;
  lifecycleProgress: number;
  eventProgress: number;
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
  bodyFocusToken: number;
  interiorBodyId: string | null;
  openInterior: (bodyId: string) => void;
  closeInterior: () => void;
  selectedSpectralLetter: SpectralStarClass['letter'];
  setSelectedSpectralLetter: (letter: SpectralStarClass['letter']) => void;
  selectedLifecycleId: LifecycleTrack['id'];
  setSelectedLifecycleId: (id: LifecycleTrack['id']) => void;
  selectedConstellationId: string;
  setSelectedConstellationId: (id: string) => void;
  /** Star currently drilled into in the zodiac anatomy panel, if any */
  selectedZodiacPartId: string | null;
  setSelectedZodiacPartId: (id: string | null) => void;
  /** Drives the animated zodiac atlas plates (user can switch it off) */
  figureAnimation: boolean;
  setFigureAnimation: (enabled: boolean) => void;
  constellationSet: 'classic' | 'zodiac';
  setConstellationSet: (set: 'classic' | 'zodiac') => void;
  selectedGalaxyId: string;
  setSelectedGalaxyId: (id: string) => void;
  selectedEventId: EventId;
  setSelectedEventId: (id: EventId) => void;

  liveClockRef: MutableRefObject<LiveClockSnapshot>;
  setIsScrubbing: (scrubbing: boolean) => void;

  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
  timeSpeed: number;
  setTimeSpeed: (speed: number) => void;
  simDays: number;
  setSimDays: (days: number) => void;
  liveSkyDate: Date | null;
  setLiveSkyDate: (date: Date | null) => void;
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
  followSelectedBody: boolean;
  setFollowSelectedBody: (follow: boolean) => void;
  inspectorOpen: boolean;
  setInspectorOpen: (open: boolean) => void;
  fieldTripsOpen: boolean;
  setFieldTripsOpen: (open: boolean) => void;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  completedMissions: string[];
  completeMission: (missionId: string) => void;
  resetCompletedMissions: () => void;
}

const ObservatoryContext = createContext<ObservatoryContextValue | null>(null);

export function ObservatoryProvider({ children }: { children: ReactNode }) {
  const [realm, setRealmState] = useState<RealmId>('solar-system');
  const [audienceLevel, setAudienceLevel] = useState<AudienceLevel>('kid');
  const [scaleMode, setScaleMode] = useState<ScaleMode>('discovery');
  const [starsSubMode, setStarsSubMode] = useState<StarsSubMode>('spectral');

  const [selectedBodyId, setSelectedBodyIdState] = useState<string>('earth');
  const [bodyFocusToken, setBodyFocusToken] = useState<number>(0);
  const [selectedSpectralLetter, setSelectedSpectralLetter] =
    useState<SpectralStarClass['letter']>('G');
  const [selectedLifecycleId, setSelectedLifecycleId] =
    useState<LifecycleTrack['id']>('sun-like');
  const [selectedConstellationIdState, setSelectedConstellationIdState] =
    useState<string>('orion');
  const [selectedZodiacPartId, setSelectedZodiacPartId] = useState<
    string | null
  >(null);
  const [figureAnimation, setFigureAnimation] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return true;
    }
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [constellationSet, setConstellationSetState] = useState<
    'classic' | 'zodiac'
  >('classic');
  const [selectedGalaxyId, setSelectedGalaxyId] = useState<string>(
    'barred-spiral-sbbc',
  );
  const [selectedEventId, setSelectedEventIdState] =
    useState<EventId>('solar-storm');
  const [interiorBodyId, setInteriorBodyId] = useState<string | null>(null);

  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [timeSpeed, setTimeSpeed] = useState<number>(1);
  const [simDays, setSimDaysState] = useState<number>(0);
  const [liveSkyDate, setLiveSkyDateState] = useState<Date | null>(null);
  const [constellationYears, setConstellationYearsState] = useState<number>(0);
  const [constellation3DMode, setConstellation3DMode] = useState<boolean>(false);
  const [lifecycleProgress, setLifecycleProgressState] = useState<number>(0.42);
  const [eventProgress, setEventProgressState] = useState<number>(0);
  const [cmeSpeedKmS, setCmeSpeedKmS] = useState<number>(850);
  const [galaxyOutcome, setGalaxyOutcome] = useState<GalaxyOutcome>('merger');

  const liveClockRef = useRef<LiveClockSnapshot>({
    simDays: 0,
    constellationYears: 0,
    lifecycleProgress: 0.42,
    eventProgress: 0,
  });
  const isScrubbingRef = useRef<boolean>(false);
  const hudSyncAccumRef = useRef<number>(0);

  const [cameraResetToken, setCameraResetToken] = useState<number>(0);
  const [followSelectedBody, setFollowSelectedBody] = useState<boolean>(false);
  // Phones open with the 3D scene unobstructed; the inspector becomes a bottom sheet on demand.
  const [inspectorOpen, setInspectorOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return window.innerWidth >= 768;
  });
  const [fieldTripsOpen, setFieldTripsOpen] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [completedMissions, setCompletedMissions] = useState<string[]>(() =>
    loadCompletedMissions(),
  );

  const setSelectedBodyId = useCallback((id: string) => {
    setSelectedBodyIdState(id);
    setBodyFocusToken((c) => c + 1);
    // While inside a cutaway, picking another body swaps the cross-section in place
    setInteriorBodyId((prev) => (prev ? id : prev));
  }, []);

  const setIsScrubbing = useCallback((scrubbing: boolean) => {
    isScrubbingRef.current = scrubbing;
  }, []);

  const setSimDays = useCallback((days: number) => {
    const safe = Number.isFinite(days) ? days : 0;
    setLiveSkyDateState(null);
    liveClockRef.current.simDays = safe;
    setSimDaysState(safe);
  }, []);

  const setLiveSkyDate = useCallback((date: Date | null) => {
    setLiveSkyDateState(date);
    if (date) {
      setIsPlaying(false);
    }
  }, []);

  const setConstellationYears = useCallback((years: number) => {
    const safe = Number.isFinite(years)
      ? Math.max(-100_000, Math.min(100_000, years))
      : 0;
    liveClockRef.current.constellationYears = safe;
    setConstellationYearsState(safe);
  }, []);

  const setLifecycleProgress = useCallback((p: number) => {
    const safe = clamp01(p);
    liveClockRef.current.lifecycleProgress = safe;
    setLifecycleProgressState(safe);
  }, []);

  const setEventProgress = useCallback((p: number) => {
    const safe = clamp01(p);
    liveClockRef.current.eventProgress = safe;
    setEventProgressState(safe);
  }, []);

  const setRealm = useCallback((nextRealm: RealmId) => {
    setRealmState(nextRealm);
    setInteriorBodyId(null);
    hudSyncAccumRef.current = 0;
    // Constellations are inspected at a fixed epoch; every other realm is a
    // running timeline, so leaving the sky must resume playback rather than
    // returning the user to a frozen clock.
    setIsPlaying(nextRealm !== 'constellations');
  }, []);

  const setSelectedConstellationId = useCallback((id: string) => {
    setSelectedConstellationIdState(id);
    // A sign's anatomy panel belongs to that sign only
    setSelectedZodiacPartId(null);
  }, []);

  const setConstellationSet = useCallback(
    (set: 'classic' | 'zodiac') => {
      setConstellationSetState(set);
      // Each set has its own star patterns, so the old selection cannot carry over
      setSelectedConstellationIdState(set === 'zodiac' ? 'aries' : 'orion');
      setSelectedZodiacPartId(null);
      setConstellationYears(0);
    },
    [setConstellationYears],
  );

  const setSelectedEventId = useCallback(
    (id: EventId) => {
      setSelectedEventIdState(id);
      setEventProgress(0);
      setIsPlaying(true);
    },
    [setEventProgress],
  );

  const advanceClock = useCallback(
    (deltaSeconds: number) => {
      if (
        !isPlaying ||
        isScrubbingRef.current ||
        !Number.isFinite(deltaSeconds) ||
        deltaSeconds <= 0
      ) {
        return;
      }
      const clampedDelta = Math.min(0.1, deltaSeconds);
      hudSyncAccumRef.current += clampedDelta;
      const shouldFlushHud = hudSyncAccumRef.current >= 0.1;
      if (shouldFlushHud) {
        hudSyncAccumRef.current = 0;
      }

      if (realm === 'solar-system') {
        const next =
          liveClockRef.current.simDays + clampedDelta * 22 * timeSpeed;
        liveClockRef.current.simDays = next;
        if (shouldFlushHud) setSimDaysState(next);
      } else if (realm === 'stars' && starsSubMode === 'lifecycle') {
        const raw =
          liveClockRef.current.lifecycleProgress +
          clampedDelta * 0.045 * timeSpeed;
        const next = raw > 1 ? 0 : raw;
        liveClockRef.current.lifecycleProgress = next;
        if (shouldFlushHud) setLifecycleProgressState(next);
      } else if (realm === 'constellations') {
        const raw =
          liveClockRef.current.constellationYears +
          clampedDelta * 14_000 * timeSpeed;
        const next = raw > 100_000 ? -100_000 : raw;
        liveClockRef.current.constellationYears = next;
        if (shouldFlushHud) setConstellationYearsState(next);
      } else if (realm === 'events-lab') {
        const raw =
          liveClockRef.current.eventProgress +
          clampedDelta * 0.055 * timeSpeed;
        const next = raw > 1 ? 0 : raw;
        liveClockRef.current.eventProgress = next;
        if (shouldFlushHud) setEventProgressState(next);
      }
    },
    [isPlaying, realm, starsSubMode, timeSpeed],
  );

  const resetCurrentTimeline = useCallback(() => {
    hudSyncAccumRef.current = 0;
    if (realm === 'solar-system') {
      setLiveSkyDateState(null);
      setSimDays(0);
      setTimeSpeed(1);
    } else if (realm === 'stars') {
      setLifecycleProgress(0);
    } else if (realm === 'constellations') {
      setConstellationYears(0);
      setConstellation3DMode(false);
      setIsPlaying(false);
    } else if (realm === 'events-lab') {
      setEventProgress(0);
      setIsPlaying(true);
    }
    setCameraResetToken((c) => c + 1);
  }, [realm, setConstellationYears, setEventProgress, setLifecycleProgress, setSimDays]);

  const triggerSolarStormFromSolarSystem = useCallback(() => {
    setRealmState('events-lab');
    setSelectedEventIdState('solar-storm');
    setEventProgress(0);
    setIsPlaying(true);
  }, [setEventProgress]);

  const jumpToMissionTarget = useCallback(
    (mission: FieldTripMission) => {
      setRealmState(mission.targetRealm);
      if (mission.targetRealm === 'solar-system') {
        setSelectedBodyIdState(mission.targetSelectionId);
        setBodyFocusToken((c) => c + 1);
        setIsPlaying(true);
      } else if (mission.targetRealm === 'stars') {
        setStarsSubMode('spectral');
        setSelectedSpectralLetter(
          mission.targetSelectionId as SpectralStarClass['letter'],
        );
      } else if (mission.targetRealm === 'constellations') {
        setSelectedConstellationId(mission.targetSelectionId);
        setConstellationYears(0);
        setIsPlaying(false);
      } else if (mission.targetRealm === 'galaxies') {
        setSelectedGalaxyId(mission.targetSelectionId);
      } else if (mission.targetRealm === 'events-lab') {
        setSelectedEventIdState(mission.targetSelectionId as EventId);
        setEventProgress(0);
        setIsPlaying(true);
      }
      setFieldTripsOpen(false);
      setInspectorOpen(true);
    },
    [setConstellationYears, setEventProgress],
  );

  const requestCameraReset = useCallback(() => {
    setFollowSelectedBody(false);
    setCameraResetToken((c) => c + 1);
  }, []);

  const openInterior = useCallback((bodyId: string) => {
    setSelectedBodyIdState(bodyId);
    setInteriorBodyId(bodyId);
  }, []);

  const closeInterior = useCallback(() => {
    setInteriorBodyId(null);
    // Reframe the Solar System on the way back out of the dive
    setCameraResetToken((c) => c + 1);
  }, []);

  const completeMission = useCallback((missionId: string) => {
    setCompletedMissions((prev) => saveCompletedMission(missionId, prev));
  }, []);

  const resetCompletedMissions = useCallback(() => {
    setCompletedMissions(clearCompletedMissions());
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
      bodyFocusToken,
      interiorBodyId,
      openInterior,
      closeInterior,
      selectedSpectralLetter,
      setSelectedSpectralLetter,
      selectedLifecycleId,
      setSelectedLifecycleId,
      selectedConstellationId: selectedConstellationIdState,
      setSelectedConstellationId,
      selectedZodiacPartId,
      setSelectedZodiacPartId,
      figureAnimation,
      setFigureAnimation,
      constellationSet,
      setConstellationSet,
      selectedGalaxyId,
      setSelectedGalaxyId,
      selectedEventId,
      setSelectedEventId,
      liveClockRef,
      setIsScrubbing,
      isPlaying,
      setIsPlaying,
      timeSpeed,
      setTimeSpeed,
      simDays,
      setSimDays,
      liveSkyDate,
      setLiveSkyDate,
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
      followSelectedBody,
      setFollowSelectedBody,
      inspectorOpen,
      setInspectorOpen,
      fieldTripsOpen,
      setFieldTripsOpen,
      soundEnabled,
      setSoundEnabled,
      completedMissions,
      completeMission,
      resetCompletedMissions,
    }),
    [
      realm,
      setRealm,
      audienceLevel,
      scaleMode,
      starsSubMode,
      selectedBodyId,
      setSelectedBodyId,
      bodyFocusToken,
      interiorBodyId,
      openInterior,
      closeInterior,
      selectedSpectralLetter,
      selectedLifecycleId,
      selectedConstellationIdState,
      setSelectedConstellationId,
      selectedZodiacPartId,
      figureAnimation,
      constellationSet,
      setConstellationSet,
      selectedGalaxyId,
      selectedEventId,
      setSelectedEventId,
      setIsScrubbing,
      isPlaying,
      timeSpeed,
      simDays,
      setSimDays,
      liveSkyDate,
      setLiveSkyDate,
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
      followSelectedBody,
      inspectorOpen,
      fieldTripsOpen,
      soundEnabled,
      completedMissions,
      completeMission,
      resetCompletedMissions,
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
