import { useEffect } from 'react';
import { CONSTELLATIONS } from '../data/constellationsData';
import { COSMIC_EVENTS } from '../data/eventsData';
import { GALAXY_CLASSES } from '../data/galaxiesData';
import { SOLAR_BODIES } from '../data/solarSystemData';
import { LIFECYCLE_TRACKS, SPECTRAL_CLASSES } from '../data/starsData';
import { ZODIAC_SIGNS } from '../data/zodiacData';
import { useObservatory } from '../state/observatoryStore';
import type { RealmId } from '../types/cosmos';
import { cosmicSound } from '../utils/soundEngine';

const REALM_ORDER: RealmId[] = [
  'solar-system',
  'stars',
  'constellations',
  'galaxies',
  'events-lab',
];

function isEditableTarget(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el) return false;
  const tag = el.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    el.isContentEditable
  );
}

export function useObservatoryShortcuts({
  quickJumpOpen,
  setQuickJumpOpen,
  guideOpen = false,
  setGuideOpen,
}: {
  quickJumpOpen: boolean;
  setQuickJumpOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  guideOpen?: boolean;
  setGuideOpen?: (open: boolean | ((prev: boolean) => boolean)) => void;
}) {
  const {
    realm,
    setRealm,
    starsSubMode,
    setStarsSubMode,
    isPlaying,
    setIsPlaying,
    selectedBodyId,
    setSelectedBodyId,
    selectedSpectralLetter,
    setSelectedSpectralLetter,
    selectedLifecycleId,
    setSelectedLifecycleId,
    selectedConstellationId,
    setSelectedConstellationId,
    constellationSet,
    selectedGalaxyId,
    setSelectedGalaxyId,
    selectedEventId,
    setSelectedEventId,
    interiorBodyId,
    closeInterior,
    fieldTripsOpen,
    setFieldTripsOpen,
    requestCameraReset,
  } = useObservatory();

  useEffect(() => {
    const stepSelection = (dir: -1 | 1) => {
      const wrap = <T,>(items: T[], currentIdx: number): T => {
        const base = currentIdx < 0 ? 0 : currentIdx;
        return items[(base + dir + items.length) % items.length];
      };

      if (realm === 'solar-system') {
        const idx = SOLAR_BODIES.findIndex((b) => b.id === selectedBodyId);
        setSelectedBodyId(wrap(SOLAR_BODIES, idx).id);
      } else if (realm === 'stars') {
        if (starsSubMode === 'spectral') {
          const idx = SPECTRAL_CLASSES.findIndex(
            (s) => s.letter === selectedSpectralLetter,
          );
          setSelectedSpectralLetter(wrap(SPECTRAL_CLASSES, idx).letter);
        } else {
          const idx = LIFECYCLE_TRACKS.findIndex(
            (t) => t.id === selectedLifecycleId,
          );
          setSelectedLifecycleId(wrap(LIFECYCLE_TRACKS, idx).id);
        }
      } else if (realm === 'constellations') {
        const list = constellationSet === 'zodiac' ? ZODIAC_SIGNS : CONSTELLATIONS;
        const idx = list.findIndex((c) => c.id === selectedConstellationId);
        setSelectedConstellationId(wrap(list, idx).id);
      } else if (realm === 'galaxies') {
        const idx = GALAXY_CLASSES.findIndex((g) => g.id === selectedGalaxyId);
        setSelectedGalaxyId(wrap(GALAXY_CLASSES, idx).id);
      } else if (realm === 'events-lab') {
        const idx = COSMIC_EVENTS.findIndex((e) => e.id === selectedEventId);
        setSelectedEventId(wrap(COSMIC_EVENTS, idx).id);
      }
      cosmicSound.playSelectChime(1.05);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuickJumpOpen((prev) => !prev);
        return;
      }

      if (e.key === 'Escape') {
        if (quickJumpOpen) {
          setQuickJumpOpen(false);
        } else if (guideOpen && setGuideOpen) {
          setGuideOpen(false);
        } else if (fieldTripsOpen) {
          setFieldTripsOpen(false);
        } else if (interiorBodyId) {
          closeInterior();
        }
        return;
      }

      if (quickJumpOpen || isEditableTarget(e.target)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === '?' && setGuideOpen) {
        e.preventDefault();
        setGuideOpen((prev) => !prev);
        return;
      }

      if (e.key === '/') {
        e.preventDefault();
        setQuickJumpOpen(true);
        return;
      }

      if (e.key >= '1' && e.key <= '5') {
        const nextRealm = REALM_ORDER[Number(e.key) - 1];
        if (nextRealm) {
          setRealm(nextRealm);
          cosmicSound.playSelectChime(1.0);
        }
        return;
      }

      if (e.key === ' ') {
        const targetTag = (e.target as HTMLElement | null)?.tagName;
        if (targetTag === 'BUTTON' || targetTag === 'A') return;
        if (interiorBodyId) return;
        e.preventDefault();
        if (realm === 'stars' && starsSubMode === 'spectral') {
          setStarsSubMode('lifecycle');
          setIsPlaying(true);
        } else {
          setIsPlaying(!isPlaying);
        }
        return;
      }

      if (e.key.toLowerCase() === 'r') {
        requestCameraReset();
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepSelection(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepSelection(1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    closeInterior,
    constellationSet,
    fieldTripsOpen,
    guideOpen,
    interiorBodyId,
    isPlaying,
    quickJumpOpen,
    realm,
    requestCameraReset,
    selectedBodyId,
    selectedConstellationId,
    selectedEventId,
    selectedGalaxyId,
    selectedLifecycleId,
    selectedSpectralLetter,
    setFieldTripsOpen,
    setGuideOpen,
    setIsPlaying,
    setQuickJumpOpen,
    setRealm,
    setSelectedBodyId,
    setSelectedConstellationId,
    setSelectedEventId,
    setSelectedGalaxyId,
    setSelectedLifecycleId,
    setSelectedSpectralLetter,
    setStarsSubMode,
    starsSubMode,
  ]);
}
