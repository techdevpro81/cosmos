import { useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { SOLAR_BODIES } from '../data/solarSystemData';
import { useObservatory } from '../state/observatoryStore';
import {
  computeOrbitalPosition3D,
  getScaledRadiusAndDistance,
} from '../utils/orbitalMath';
import { SolarSystemScene } from './SolarSystemScene';
import { StarsScene } from './StarsScene';
import { ConstellationsScene } from './ConstellationsScene';
import { GalaxiesScene } from './GalaxiesScene';
import { EventsLabScene } from './EventsLabScene';

function ClockAndCameraController() {
  const {
    realm,
    scaleMode,
    starsSubMode,
    constellation3DMode,
    selectedBodyId,
    bodyFocusToken,
    liveClockRef,
    cameraResetToken,
    advanceClock,
  } = useObservatory();
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  useFrame((_, delta) => {
    advanceClock(delta);
  });

  // Realm / Scale / Reset framing
  useEffect(() => {
    const controls = controlsRef.current;
    if (realm === 'solar-system') {
      if (scaleMode === 'discovery') {
        camera.position.set(0, 24, 46);
      } else {
        camera.position.set(0, 95, 190);
      }
    } else if (realm === 'stars') {
      camera.position.set(
        0,
        starsSubMode === 'spectral' ? 2 : 4,
        starsSubMode === 'spectral' ? 29 : 19,
      );
    } else if (realm === 'constellations') {
      if (constellation3DMode) {
        camera.position.set(24, 9, 24);
      } else {
        camera.position.set(0, 0, 28);
      }
    } else if (realm === 'galaxies') {
      camera.position.set(0, 12, 25);
    } else if (realm === 'events-lab') {
      camera.position.set(0, 10, 30);
    }

    if (controls) {
      controls.target.set(0, 0, 0);
      controls.update();
    }
  }, [realm, scaleMode, starsSubMode, constellation3DMode, cameraResetToken, camera]);

  // Smooth camera jump onto explicitly selected Solar System planet/comet
  useEffect(() => {
    if (bodyFocusToken === 0 || realm !== 'solar-system') return;
    const body = SOLAR_BODIES.find((b) => b.id === selectedBodyId);
    const controls = controlsRef.current;
    if (!body || !controls) return;

    if (body.id === 'sun') {
      controls.target.set(0, 0, 0);
      camera.position.set(0, 16, 34);
      controls.update();
      return;
    }

    const pos = computeOrbitalPosition3D(
      body,
      liveClockRef.current.simDays,
      scaleMode,
    );
    const { radius } = getScaledRadiusAndDistance(body, scaleMode);
    const offset = Math.max(4.5, radius * 7.5);
    controls.target.set(pos[0], pos[1], pos[2]);
    camera.position.set(pos[0] + offset, pos[1] + offset * 0.55, pos[2] + offset);
    controls.update();
  }, [bodyFocusToken, realm, selectedBodyId, scaleMode, liveClockRef, camera]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      minDistance={1.5}
      maxDistance={1500}
    />
  );
}

export function CosmosViewport() {
  const { realm } = useObservatory();

  return (
    <div className="absolute inset-0 w-full h-full bg-[#030614] select-none">
      <Canvas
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
          speed={0.4}
        />

        <ClockAndCameraController />

        {realm === 'solar-system' && <SolarSystemScene />}
        {realm === 'stars' && <StarsScene />}
        {realm === 'constellations' && <ConstellationsScene />}
        {realm === 'galaxies' && <GalaxiesScene />}
        {realm === 'events-lab' && <EventsLabScene />}

        <EffectComposer multisampling={0}>
          <Bloom
            intensity={1.1}
            luminanceThreshold={0.3}
            luminanceSmoothing={0.85}
            mipmapBlur
          />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
