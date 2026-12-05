import {
  Component,
  Suspense,
  lazy,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { SOLAR_BODIES } from '../data/solarSystemData';
import { useObservatory } from '../state/observatoryStore';
import type { RealmId } from '../types/cosmos';
import {
  computeOrbitalPosition3D,
  getScaledRadiusAndDistance,
} from '../utils/orbitalMath';
import { getLiveHeliocentricAnglesRad } from '../utils/liveEphemeris';
import { SolarSystemScene } from './SolarSystemScene';

const InteriorCutaway = lazy(() =>
  import('./InteriorCutaway').then((m) => ({ default: m.InteriorCutaway })),
);
const StarsScene = lazy(() =>
  import('./StarsScene').then((m) => ({ default: m.StarsScene })),
);
const ConstellationsScene = lazy(() =>
  import('./ConstellationsScene').then((m) => ({
    default: m.ConstellationsScene,
  })),
);
const GalaxiesScene = lazy(() =>
  import('./GalaxiesScene').then((m) => ({ default: m.GalaxiesScene })),
);
const EventsLabScene = lazy(() =>
  import('./EventsLabScene').then((m) => ({ default: m.EventsLabScene })),
);

const REALM_VIEWPORT_LABELS: Record<RealmId, string> = {
  'solar-system': 'Interactive 3D Solar System Observatory',
  stars: 'Interactive 3D Stars & Stellar Lifecycle Observatory',
  constellations: 'Interactive 3D Constellations & Zodiac Sky Observatory',
  galaxies: 'Interactive 3D Galaxy Classification Observatory',
  'events-lab': 'Interactive 4D Cosmic Event Lab Observatory',
};

function getPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function ClockAndCameraController() {
  const {
    realm,
    scaleMode,
    starsSubMode,
    constellation3DMode,
    selectedBodyId,
    bodyFocusToken,
    followSelectedBody,
    interiorBodyId,
    liveClockRef,
    liveSkyDate,
    cameraResetToken,
    advanceClock,
  } = useObservatory();
  const liveAngles = useMemo(
    () => (liveSkyDate ? getLiveHeliocentricAnglesRad(liveSkyDate) : null),
    [liveSkyDate],
  );
  const { camera, size } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const flyGoalRef = useRef<{
    position: THREE.Vector3;
    target: THREE.Vector3;
  } | null>(null);
  const prevTrackedRef = useRef<{
    bodyId: string;
    scaleMode: string;
    pos: THREE.Vector3;
  } | null>(null);

  // Portrait/narrow viewports shrink the horizontal field of view, so pull the camera
  // back to keep each realm's subject inside the frame. 1 on landscape/desktop.
  const aspect = size.width / Math.max(1, size.height);
  const fit = aspect < 1.15 ? Math.min(2.4, 1.15 / aspect) : 1;

  useFrame((_, delta) => {
    advanceClock(delta);

    const controls = controlsRef.current;
    if (!controls || interiorBodyId) {
      prevTrackedRef.current = null;
      return;
    }

    // Track moving Solar System body by applying its frame-to-frame orbital delta
    if (followSelectedBody && realm === 'solar-system') {
      const body = SOLAR_BODIES.find((b) => b.id === selectedBodyId);
      if (body && body.id !== 'sun') {
        const curr = computeOrbitalPosition3D(
          body,
          liveClockRef.current.simDays,
          scaleMode,
          true,
          liveAngles?.[body.id],
        );
        const currVec = new THREE.Vector3(curr[0], curr[1], curr[2]);
        const prev = prevTrackedRef.current;
        if (
          prev &&
          prev.bodyId === body.id &&
          prev.scaleMode === scaleMode
        ) {
          const dx = currVec.x - prev.pos.x;
          const dy = currVec.y - prev.pos.y;
          const dz = currVec.z - prev.pos.z;
          controls.target.x += dx;
          controls.target.y += dy;
          controls.target.z += dz;
          camera.position.x += dx;
          camera.position.y += dy;
          camera.position.z += dz;
          if (flyGoalRef.current) {
            flyGoalRef.current.target.x += dx;
            flyGoalRef.current.target.y += dy;
            flyGoalRef.current.target.z += dz;
            flyGoalRef.current.position.x += dx;
            flyGoalRef.current.position.y += dy;
            flyGoalRef.current.position.z += dz;
          }
          controls.update();
        }
        prevTrackedRef.current = {
          bodyId: body.id,
          scaleMode,
          pos: currVec,
        };
      } else {
        prevTrackedRef.current = null;
      }
    } else {
      prevTrackedRef.current = null;
    }

    // Smoothly damp camera toward the selected body's fly-to goal
    const goal = flyGoalRef.current;
    if (goal) {
      const alpha = 1 - Math.exp(-Math.min(0.1, delta) * 6.5);
      camera.position.lerp(goal.position, alpha);
      controls.target.lerp(goal.target, alpha);
      controls.update();
      if (
        camera.position.distanceTo(goal.position) < 0.05 &&
        controls.target.distanceTo(goal.target) < 0.05
      ) {
        camera.position.copy(goal.position);
        controls.target.copy(goal.target);
        controls.update();
        flyGoalRef.current = null;
      }
    }
  });

  // Realm / Scale / Reset framing
  useEffect(() => {
    // Interior mode owns the camera (the cutaway flies itself in)
    if (interiorBodyId) return;
    flyGoalRef.current = null;
    prevTrackedRef.current = null;
    const controls = controlsRef.current;
    if (realm === 'solar-system') {
      if (scaleMode === 'discovery') {
        camera.position.set(0, 24 * fit, 46 * fit);
      } else {
        camera.position.set(0, 95 * fit, 190 * fit);
      }
    } else if (realm === 'stars') {
      camera.position.set(
        0,
        (starsSubMode === 'spectral' ? 2 : 4) * fit,
        (starsSubMode === 'spectral' ? 29 : 19) * fit,
      );
    } else if (realm === 'constellations') {
      if (constellation3DMode) {
        camera.position.set(24 * fit, 9 * fit, 24 * fit);
      } else {
        camera.position.set(0, 0, 28 * fit);
      }
    } else if (realm === 'galaxies') {
      camera.position.set(0, 12 * fit, 25 * fit);
    } else if (realm === 'events-lab') {
      camera.position.set(0, 10 * fit, 30 * fit);
    }

    if (controls) {
      controls.target.set(0, 0, 0);
      controls.update();
    }
  }, [
    realm,
    scaleMode,
    starsSubMode,
    constellation3DMode,
    cameraResetToken,
    camera,
    fit,
    interiorBodyId,
  ]);

  // Smooth camera jump onto explicitly selected Solar System planet/comet
  useEffect(() => {
    if (interiorBodyId || bodyFocusToken === 0 || realm !== 'solar-system') return;
    const body = SOLAR_BODIES.find((b) => b.id === selectedBodyId);
    const controls = controlsRef.current;
    if (!body || !controls) return;

    if (body.id === 'sun') {
      flyGoalRef.current = {
        target: new THREE.Vector3(0, 0, 0),
        position: new THREE.Vector3(0, 16 * fit, 34 * fit),
      };
      return;
    }

    const pos = computeOrbitalPosition3D(
      body,
      liveClockRef.current.simDays,
      scaleMode,
      true,
      liveAngles?.[body.id],
    );
    const { radius } = getScaledRadiusAndDistance(body, scaleMode);
    const offset = Math.max(4.5, radius * 7.5) * fit;
    flyGoalRef.current = {
      target: new THREE.Vector3(pos[0], pos[1], pos[2]),
      position: new THREE.Vector3(
        pos[0] + offset,
        pos[1] + offset * 0.55,
        pos[2] + offset,
      ),
    };
  }, [
    bodyFocusToken,
    realm,
    selectedBodyId,
    scaleMode,
    liveClockRef,
    camera,
    fit,
    interiorBodyId,
  ]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      minDistance={1.5}
      maxDistance={1500}
      onStart={() => {
        flyGoalRef.current = null;
      }}
      // Full 360° orbit so constellations and double-sided zodiac plates can be inspected front-to-back and side-to-side.
      minAzimuthAngle={-Infinity}
      maxAzimuthAngle={Infinity}
      minPolarAngle={0}
      maxPolarAngle={Math.PI}
    />
  );
}

interface WebGLErrorBoundaryProps {
  children: ReactNode;
  onRetry: () => void;
}

interface WebGLErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<
  WebGLErrorBoundaryProps,
  WebGLErrorBoundaryState
> {
  state: WebGLErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): WebGLErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full items-center justify-center bg-[#030614] px-6 text-center">
          <div className="max-w-sm space-y-3 rounded-2xl border border-indigo-500/35 bg-slate-950/90 p-5 text-slate-200 shadow-2xl">
            <h2 className="text-base font-bold text-white">
              3D WebGL Viewport Unavailable
            </h2>
            <p className="text-xs leading-relaxed text-slate-400">
              Your browser or graphics driver could not initialize a 3D WebGL
              context. You can still browse all Field Notes, Telemetry, and
              Field Trips in the panels.
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false });
                this.props.onRetry();
              }}
              className="rounded-xl bg-sky-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-sky-400 transition cursor-pointer"
            >
              Retry 3D View
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function CosmosViewport() {
  const { realm, interiorBodyId } = useObservatory();
  const [canvasKey, setCanvasKey] = useState(0);
  const reducedMotion = getPrefersReducedMotion();
  const viewportLabel = interiorBodyId
    ? `Interactive 3D interior cutaway of ${interiorBodyId}`
    : REALM_VIEWPORT_LABELS[realm];

  return (
    <div
      role="region"
      aria-label={viewportLabel}
      className="absolute inset-0 w-full h-full bg-[#030614] select-none"
    >
      <WebGLErrorBoundary onRetry={() => setCanvasKey((k) => k + 1)}>
        <Canvas
          key={canvasKey}
          camera={{ position: [0, 24, 46], fov: 48, near: 0.1, far: 6000 }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
        >
        <color attach="background" args={['#030614']} />
        <Stars
          radius={1400}
          depth={320}
          count={4500}
          factor={4}
          saturation={0.5}
          fade
          speed={reducedMotion ? 0 : 0.4}
        />

        <ClockAndCameraController />

        <Suspense fallback={null}>
          {realm === 'solar-system' &&
            (interiorBodyId ? <InteriorCutaway /> : <SolarSystemScene />)}
          {realm === 'stars' && <StarsScene />}
          {realm === 'constellations' && <ConstellationsScene />}
          {realm === 'galaxies' && <GalaxiesScene />}
          {realm === 'events-lab' && <EventsLabScene />}
        </Suspense>

        <EffectComposer multisampling={0}>
          <Bloom
            intensity={reducedMotion ? 0.55 : 1.1}
            luminanceThreshold={0.3}
            luminanceSmoothing={0.85}
            mipmapBlur
          />
        </EffectComposer>
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
}
