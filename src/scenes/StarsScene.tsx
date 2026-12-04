import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { LIFECYCLE_TRACKS, SPECTRAL_CLASSES } from '../data/starsData';
import { useObservatory } from '../state/observatoryStore';
import { getLifecycleStageAtProgress } from '../utils/orbitalMath';
import { cosmicSound } from '../utils/soundEngine';

function SpectralLineupView() {
  const {
    selectedSpectralLetter,
    setSelectedSpectralLetter,
    setInspectorOpen,
  } = useObservatory();

  // Visual radii mapped gently so M dwarf (0.55) and O star (3.2) sit clearly side-by-side
  const visualRadii: Record<string, number> = {
    O: 3.1,
    B: 2.35,
    A: 1.75,
    F: 1.4,
    G: 1.15,
    K: 0.92,
    M: 0.65,
  };

  const xPositions = [-16.5, -10.2, -4.6, 0.3, 4.7, 8.7, 12.3];

  return (
    <group>
      <ambientLight intensity={0.4} />
      {SPECTRAL_CLASSES.map((starClass, index) => {
        const radius = visualRadii[starClass.letter] ?? 1.2;
        const x = xPositions[index];
        const isSelected = selectedSpectralLetter === starClass.letter;

        return (
          <group key={starClass.letter} position={[x, 0, 0]}>
            <mesh
              onClick={(e) => {
                e.stopPropagation();
                setSelectedSpectralLetter(starClass.letter);
                setInspectorOpen(true);
                cosmicSound.playSelectChime(1.4 - index * 0.12);
              }}
            >
              <sphereGeometry args={[radius, 36, 36]} />
              <meshBasicMaterial color={starClass.colorHex} />
            </mesh>

            {/* Glowing Stellar Corona */}
            <mesh>
              <sphereGeometry args={[radius * 1.24, 28, 28]} />
              <meshBasicMaterial
                color={starClass.colorHex}
                transparent
                opacity={isSelected ? 0.38 : 0.2}
                side={THREE.BackSide}
              />
            </mesh>

            {isSelected && (
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <ringGeometry args={[radius * 1.42, radius * 1.54, 48]} />
                <meshBasicMaterial
                  color="#ffffff"
                  side={THREE.DoubleSide}
                  transparent
                  opacity={0.85}
                />
              </mesh>
            )}

            <Html distanceFactor={32} position={[0, -(radius + 1.3), 0]} center>
              <button
                type="button"
                onClick={() => {
                  setSelectedSpectralLetter(starClass.letter);
                  setInspectorOpen(true);
                  cosmicSound.playSelectChime(1.4 - index * 0.12);
                }}
                className={`px-2.5 py-1 rounded-xl text-xs font-semibold whitespace-nowrap border transition cursor-pointer ${
                  isSelected
                    ? 'bg-sky-500/30 border-sky-300 text-white shadow-lg'
                    : 'bg-slate-950/75 border-slate-700 text-slate-200 hover:border-sky-400'
                }`}
              >
                <div>
                  Class {starClass.letter} {starClass.letter === 'G' ? '☀️' : ''}
                </div>
                <div className="text-[12px] font-mono text-slate-300">
                  {starClass.tempRangeK}
                </div>
              </button>
            </Html>
          </group>
        );
      })}

      {/* Off-Main-Sequence Reference Landmarks (H-R Diagram Context: Red Supergiant & White Dwarf) */}
      <group position={[12.3, 6.8, -4.5]}>
        <mesh>
          <sphereGeometry args={[3.4, 32, 32]} />
          <meshBasicMaterial color="#ef4444" transparent opacity={0.88} />
        </mesh>
        <Html distanceFactor={36} position={[0, 4.1, 0]} center>
          <div className="px-2 py-0.5 rounded bg-red-950/80 border border-red-400/50 text-red-100 text-xs whitespace-nowrap pointer-events-none">
            Red Supergiant (e.g. Betelgeuse: Cool M, Huge!)
          </div>
        </Html>
      </group>

      <group position={[-4.6, -5.8, -2]}>
        <mesh>
          <sphereGeometry args={[0.32, 20, 20]} />
          <meshBasicMaterial color="#e0f2fe" />
        </mesh>
        <Html distanceFactor={32} position={[0, -0.9, 0]} center>
          <div className="px-2 py-0.5 rounded bg-sky-950/80 border border-sky-400/50 text-sky-100 text-xs whitespace-nowrap pointer-events-none">
            White Dwarf (e.g. Sirius B: Hot, Earth-sized!)
          </div>
        </Html>
      </group>
    </group>
  );
}

function LifecycleSimulatorView() {
  const { selectedLifecycleId, lifecycleProgress } = useObservatory();
  const pulsarRef = useRef<THREE.Group>(null);
  const cloudRef = useRef<THREE.Points>(null);

  const track = useMemo(
    () =>
      LIFECYCLE_TRACKS.find((t) => t.id === selectedLifecycleId) ??
      LIFECYCLE_TRACKS[0],
    [selectedLifecycleId],
  );

  const stage = getLifecycleStageAtProgress(track, lifecycleProgress);

  const shellParticles = useMemo(() => {
    const count = 3200;
    const arr = new Float32Array(count * 3);
    let s = 42;
    const rand = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
    for (let i = 0; i < count; i += 1) {
      const r = 1.0 + rand() * 2.4;
      const theta = rand() * Math.PI * 2;
      const cosPhi = rand() * 2 - 1;
      const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
      arr[i * 3] = r * sinPhi * Math.cos(theta);
      arr[i * 3 + 1] = r * cosPhi;
      arr[i * 3 + 2] = r * sinPhi * Math.sin(theta);
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    if (pulsarRef.current) {
      pulsarRef.current.rotation.y += delta * 6.5;
      pulsarRef.current.rotation.z = 0.45;
    }
    if (cloudRef.current) {
      cloudRef.current.rotation.y += delta * 0.18;
    }
  });

  return (
    <group>
      {/* Central Evolving Star / Remnant */}
      <mesh>
        <sphereGeometry args={[stage.visualRadius, 40, 40]} />
        <meshBasicMaterial color={stage.coreColor} />
      </mesh>

      <mesh>
        <sphereGeometry args={[stage.visualRadius * 1.25, 32, 32]} />
        <meshBasicMaterial
          color={stage.shellColor}
          transparent
          opacity={0.3}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Expanding Nebula / Collapse Cloud Shell */}
      {stage.shellExpansion > 0.25 && (
        <points ref={cloudRef} scale={stage.shellExpansion}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[shellParticles, 3]}
            />
          </bufferGeometry>
          <pointsMaterial
            color={stage.shellColor}
            size={0.16}
            transparent
            opacity={0.68}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </points>
      )}

      {/* Spinning Lighthouse Pulsar Beams for Massive Star End-State */}
      {stage.isRemnant === 'pulsar' && (
        <group ref={pulsarRef}>
          <mesh position={[0, 5.5, 0]}>
            <coneGeometry args={[0.9, 11, 24, 1, true]} />
            <meshBasicMaterial
              color="#38bdf8"
              transparent
              opacity={0.42}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh position={[0, -5.5, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.9, 11, 24, 1, true]} />
            <meshBasicMaterial
              color="#38bdf8"
              transparent
              opacity={0.42}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      )}

      <Html distanceFactor={28} position={[0, -6.5, 0]} center>
        <div className="px-3 py-1.5 rounded-xl bg-slate-950/85 border border-indigo-400/50 text-indigo-100 text-xs font-semibold whitespace-nowrap backdrop-blur-md pointer-events-none">
          {stage.title} • {stage.tempK.toLocaleString()} K ({stage.durationLabel})
        </div>
      </Html>
    </group>
  );
}

export function StarsScene() {
  const { starsSubMode } = useObservatory();
  return starsSubMode === 'spectral' ? (
    <SpectralLineupView />
  ) : (
    <LifecycleSimulatorView />
  );
}
