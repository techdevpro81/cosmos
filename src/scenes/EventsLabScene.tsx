import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, Line } from '@react-three/drei';
import * as THREE from 'three';
import { GALAXY_CLASSES } from '../data/galaxiesData';
import { useObservatory } from '../state/observatoryStore';
import {
  clamp01,
  computeGalacticEncounterState,
  computeSolarStormTelemetry,
} from '../utils/orbitalMath';
import { getProceduralBodyTexture } from '../utils/proceduralTextures';
import { cosmicSound } from '../utils/soundEngine';
import { generateGalaxyParticles } from './GalaxiesScene';

export const GALACTIC_COLLISION_PARTICLE_COUNTS = {
  milkyWay: 3200,
  andromeda: 3400,
  mergedElliptical: 5200,
} as const;

function SolarStormSimulation() {
  const { eventProgress, cmeSpeedKmS } = useObservatory();
  const earthRef = useRef<THREE.Mesh>(null);

  const sunTex = useMemo(() => getProceduralBodyTexture('sun'), []);
  const earthTex = useMemo(() => getProceduralBodyTexture('earth'), []);

  const telemetry = computeSolarStormTelemetry(eventProgress, cmeSpeedKmS);

  const cmeParticles = useMemo(() => {
    const count = 2600;
    const arr = new Float32Array(count * 3);
    let s = 99;
    const rand = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
    for (let i = 0; i < count; i += 1) {
      const angle = (rand() - 0.5) * Math.PI * 0.95;
      const phi = rand() * Math.PI * 2;
      const shellR = 0.65 + rand() * 0.45;
      arr[i * 3] = Math.cos(angle) * shellR;
      arr[i * 3 + 1] = Math.sin(angle) * Math.cos(phi) * shellR;
      arr[i * 3 + 2] = Math.sin(angle) * Math.sin(phi) * shellR;
    }
    return arr;
  }, []);

  // Build base dipole arcs ONCE (relative to Earth at [0,0,0]) and scale dayside/nightside groups cleanly
  const { daysideArcs, nightsideArcs } = useMemo(() => {
    const day: [number, number, number][][] = [];
    const night: [number, number, number][][] = [];
    const azimuths = [
      0,
      Math.PI / 3,
      (2 * Math.PI) / 3,
      Math.PI,
      (4 * Math.PI) / 3,
      (5 * Math.PI) / 3,
    ];

    azimuths.forEach((az) => {
      const isDayside = Math.cos(az) < 0;
      const baseR = isDayside ? 4.8 : 6.4;
      const pts: [number, number, number][] = [];
      for (let step = 0; step <= 36; step += 1) {
        const lat = (step / 36 - 0.5) * Math.PI * 0.88;
        const r = baseR * Math.cos(lat) * Math.cos(lat);
        const lx = r * Math.cos(lat) * Math.cos(az);
        const ly = r * Math.sin(lat) * 1.15;
        const lz = r * Math.cos(lat) * Math.sin(az);
        pts.push([lx, ly, lz]);
      }
      if (isDayside) {
        day.push(pts);
      } else {
        night.push(pts);
      }
    });
    return { daysideArcs: day, nightsideArcs: night };
  }, []);

  useFrame((_, delta) => {
    if (earthRef.current) {
      earthRef.current.rotation.y += delta * 0.45;
    }
  });

  const flareFlash = Math.exp(-Math.pow((eventProgress - 0.12) / 0.08, 2));
  const comp = telemetry.magnetosphereCompression;
  const magColor = comp > 0.15 ? '#38bdf8' : '#6366f1';

  return (
    <group>
      <ambientLight intensity={0.28} />
      <pointLight
        position={[-14, 0, 0]}
        intensity={3.8}
        distance={200}
        decay={0}
        color="#ffedd5"
      />

      <group position={[-14, 0, 0]}>
        <mesh>
          <sphereGeometry args={[4.6, 40, 40]} />
          <meshBasicMaterial map={sunTex} color="#ffbe3b" />
        </mesh>
        <mesh scale={1.18 + flareFlash * 0.25}>
          <sphereGeometry args={[4.8, 32, 32]} />
          <meshBasicMaterial
            color="#ff6b00"
            transparent
            opacity={0.32 + flareFlash * 0.4}
            side={THREE.BackSide}
          />
        </mesh>
        <Html distanceFactor={36} position={[0, 5.9, 0]} center>
          <div className="px-2.5 py-1 rounded-full bg-orange-500/25 border border-orange-300/60 text-orange-100 text-xs font-semibold whitespace-nowrap pointer-events-none">
            ☀️ Active Sunspot &amp; Flare Region
          </div>
        </Html>
      </group>

      {eventProgress > 0.06 && (
        <group
          position={[telemetry.cmeFrontX - 2.2, 0, 0]}
          scale={telemetry.cmeRadiusScene}
        >
          <points>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                args={[cmeParticles, 3]}
              />
            </bufferGeometry>
            <pointsMaterial
              color="#fb923c"
              size={0.22}
              transparent
              opacity={0.75 * (1 - clamp01((eventProgress - 0.85) / 0.2))}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </points>
        </group>
      )}

      {/* Dayside compressed + Nightside stretched dipole magnetosphere */}
      <group position={[12, 0, 0]}>
        <group scale={[1 - comp * 0.48, 1, 1]}>
          {daysideArcs.map((pts, idx) => (
            <Line
              key={`day-mag-${idx}`}
              points={pts}
              color={magColor}
              lineWidth={1.8}
              transparent
              opacity={0.72}
            />
          ))}
        </group>
        <group scale={[1 + comp * 0.42, 1, 1]}>
          {nightsideArcs.map((pts, idx) => (
            <Line
              key={`night-mag-${idx}`}
              points={pts}
              color={magColor}
              lineWidth={1.8}
              transparent
              opacity={0.72}
            />
          ))}
        </group>
      </group>

      <group position={[12, 0, 0]} rotation={[0, 0, 0.41]}>
        <mesh ref={earthRef}>
          <sphereGeometry args={[2.1, 36, 36]} />
          <meshStandardMaterial map={earthTex} roughness={0.75} />
        </mesh>

        {telemetry.auroraIntensity > 0.02 && (
          <>
            <mesh position={[0, 1.82, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.92, 0.16, 16, 48]} />
              <meshBasicMaterial
                color="#22c55e"
                transparent
                opacity={telemetry.auroraIntensity * 0.95}
              />
            </mesh>
            <mesh position={[0, -1.82, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.92, 0.16, 16, 48]} />
              <meshBasicMaterial
                color="#22c55e"
                transparent
                opacity={telemetry.auroraIntensity * 0.95}
              />
            </mesh>
          </>
        )}

        <Html distanceFactor={36} position={[0, 3.6, 0]} center>
          <div className="px-2.5 py-1 rounded-full bg-emerald-500/25 border border-emerald-300/60 text-emerald-100 text-xs font-semibold whitespace-nowrap pointer-events-none">
            🌍 Earth Magnetosphere{' '}
            {telemetry.auroraIntensity > 0.2 ? '• Auroras Active!' : ''}
          </div>
        </Html>
      </group>
    </group>
  );
}

function SupernovaSimulation() {
  const { eventProgress } = useObservatory();
  const pulsarRef = useRef<THREE.Group>(null);
  const pulsarActive = eventProgress > 0.55;

  useEffect(() => {
    if (pulsarActive) {
      cosmicSound.playPulsarPulse();
    }
  }, [pulsarActive]);

  const ejecta = useMemo(() => {
    const count = 5200;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const palette = [
      new THREE.Color('#38bdf8'),
      new THREE.Color('#c084fc'),
      new THREE.Color('#fbbf24'),
      new THREE.Color('#fb7185'),
    ];
    let s = 31415;
    const rand = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
    for (let i = 0; i < count; i += 1) {
      const r = 0.45 + Math.pow(rand(), 0.6) * 0.85;
      const theta = rand() * Math.PI * 2;
      const cosPhi = rand() * 2 - 1;
      const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
      pos[i * 3] = r * sinPhi * Math.cos(theta);
      pos[i * 3 + 1] = r * cosPhi;
      pos[i * 3 + 2] = r * sinPhi * Math.sin(theta);

      const c = palette[i % palette.length];
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    return { pos, col };
  }, []);

  useFrame((_, delta) => {
    if (pulsarRef.current) {
      pulsarRef.current.rotation.y += delta * 9.0;
      pulsarRef.current.rotation.z = 0.52;
    }
  });

  const preCollapse = eventProgress < 0.26;
  const implosionFlash = Math.exp(-Math.pow((eventProgress - 0.3) / 0.06, 2));
  const blastProgress = clamp01((eventProgress - 0.28) / 0.72);
  const shellScale = 1 + blastProgress * 15.5;

  const starRadius = preCollapse
    ? 4.6 + Math.sin(eventProgress * 50) * 0.28
    : Math.max(0.38, 4.6 * (1 - clamp01((eventProgress - 0.24) / 0.08)));

  return (
    <group>
      <mesh>
        <sphereGeometry args={[starRadius, 36, 36]} />
        <meshBasicMaterial color={preCollapse ? '#ef4444' : '#e0f2fe'} />
      </mesh>

      {implosionFlash > 0.02 && (
        <mesh scale={2 + implosionFlash * 8}>
          <sphereGeometry args={[1, 32, 32]} />
          <meshBasicMaterial
            color="#ffffff"
            transparent
            opacity={implosionFlash * 0.9}
          />
        </mesh>
      )}

      {blastProgress > 0.01 && (
        <points scale={shellScale}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[ejecta.pos, 3]} />
            <bufferAttribute attach="attributes-color" args={[ejecta.col, 3]} />
          </bufferGeometry>
          <pointsMaterial
            size={0.22}
            vertexColors
            transparent
            opacity={0.85}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </points>
      )}

      {pulsarActive && (
        <group ref={pulsarRef}>
          <mesh position={[0, 6.5, 0]}>
            <coneGeometry args={[0.85, 13, 24, 1, true]} />
            <meshBasicMaterial
              color="#38bdf8"
              transparent
              opacity={0.45}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh position={[0, -6.5, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.85, 13, 24, 1, true]} />
            <meshBasicMaterial
              color="#38bdf8"
              transparent
              opacity={0.45}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}

function GalacticCollisionSimulation() {
  const { eventProgress, galaxyOutcome } = useObservatory();

  const mwBase = useMemo(() => {
    const mwClass = GALAXY_CLASSES.find((g) => g.id === 'barred-spiral-sbbc')!;
    return generateGalaxyParticles(
      mwClass,
      GALACTIC_COLLISION_PARTICLE_COUNTS.milkyWay,
    );
  }, []);

  const m31Base = useMemo(() => {
    const m31Class = GALAXY_CLASSES.find((g) => g.id === 'spiral-sb')!;
    return generateGalaxyParticles(
      m31Class,
      GALACTIC_COLLISION_PARTICLE_COUNTS.andromeda,
    );
  }, []);

  const ellipticalTarget = useMemo(() => {
    const e0Class = GALAXY_CLASSES.find((g) => g.id === 'elliptical-e0')!;
    return generateGalaxyParticles(
      e0Class,
      GALACTIC_COLLISION_PARTICLE_COUNTS.mergedElliptical,
    );
  }, []);

  const state = computeGalacticEncounterState(eventProgress, galaxyOutcome);

  return (
    <group>
      {state.mergedEllipticalMix < 0.95 && (
        <>
          <group
            position={state.mwCenter}
            rotation={[
              0.35 + state.tidalDistortion * 0.4,
              eventProgress * 4.2,
              0.2,
            ]}
            scale={0.62 * (1 - state.mergedEllipticalMix * 0.45)}
          >
            <points>
              <bufferGeometry>
                <bufferAttribute
                  attach="attributes-position"
                  args={[mwBase.positions, 3]}
                />
                <bufferAttribute
                  attach="attributes-color"
                  args={[mwBase.colors, 3]}
                />
              </bufferGeometry>
              <pointsMaterial
                size={0.18}
                vertexColors
                transparent
                opacity={0.9 * (1 - state.mergedEllipticalMix * 0.8)}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </points>
            {state.mergedEllipticalMix < 0.65 && (
              <Html distanceFactor={38} position={[0, 2.5, 0]} center>
                <span className="px-2 py-0.5 rounded-full bg-sky-500/25 border border-sky-300/60 text-sky-100 text-xs font-semibold whitespace-nowrap pointer-events-none">
                  Milky Way
                </span>
              </Html>
            )}
          </group>

          <group
            position={state.m31Center}
            rotation={[
              -0.45 - state.tidalDistortion * 0.35,
              -eventProgress * 3.8,
              -0.25,
            ]}
            scale={0.72 * (1 - state.mergedEllipticalMix * 0.45)}
          >
            <points>
              <bufferGeometry>
                <bufferAttribute
                  attach="attributes-position"
                  args={[m31Base.positions, 3]}
                />
                <bufferAttribute
                  attach="attributes-color"
                  args={[m31Base.colors, 3]}
                />
              </bufferGeometry>
              <pointsMaterial
                size={0.18}
                vertexColors
                transparent
                opacity={0.9 * (1 - state.mergedEllipticalMix * 0.8)}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </points>
            {state.mergedEllipticalMix < 0.65 && (
              <Html distanceFactor={38} position={[0, 2.5, 0]} center>
                <span className="px-2 py-0.5 rounded-full bg-pink-500/25 border border-pink-300/60 text-pink-100 text-xs font-semibold whitespace-nowrap pointer-events-none">
                  Andromeda (M31)
                </span>
              </Html>
            )}
          </group>
        </>
      )}

      {state.mergedEllipticalMix > 0.05 && (
        <group scale={0.95 + state.mergedEllipticalMix * 0.35}>
          <points>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                args={[ellipticalTarget.positions, 3]}
              />
              <bufferAttribute
                attach="attributes-color"
                args={[ellipticalTarget.colors, 3]}
              />
            </bufferGeometry>
            <pointsMaterial
              size={0.2}
              vertexColors
              transparent
              opacity={state.mergedEllipticalMix * 0.92}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </points>
          {state.mergedEllipticalMix > 0.65 && (
            <Html distanceFactor={38} position={[0, 4.2, 0]} center>
              <span className="px-3 py-1 rounded-full bg-amber-500/30 border border-amber-300/70 text-amber-100 text-xs font-semibold whitespace-nowrap pointer-events-none">
                ✨ Merged Giant Elliptical Galaxy (&ldquo;Milkomeda&rdquo;)
              </span>
            </Html>
          )}
        </group>
      )}
    </group>
  );
}

function BlackHoleSimulation() {
  const { eventProgress } = useObservatory();
  const diskRef = useRef<THREE.Points>(null);

  const diskData = useMemo(() => {
    const count = 6500;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const hot = new THREE.Color('#fef08a');
    const warm = new THREE.Color('#f97316');
    const rim = new THREE.Color('#dc2626');
    const tmp = new THREE.Color();

    let s = 777;
    const rand = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };

    for (let i = 0; i < count; i += 1) {
      const r = 3.4 + Math.pow(rand(), 1.3) * 10.5;
      const angle = rand() * Math.PI * 2;
      pos[i * 3] = Math.cos(angle) * r;
      pos[i * 3 + 1] = (rand() - 0.5) * 0.38;
      pos[i * 3 + 2] = Math.sin(angle) * r;

      const t = (r - 3.4) / 10.5;
      tmp
        .copy(hot)
        .lerp(warm, Math.min(1, t * 1.6))
        .lerp(rim, Math.max(0, t - 0.45));
      col[i * 3] = tmp.r;
      col[i * 3 + 1] = tmp.g;
      col[i * 3 + 2] = tmp.b;
    }
    return { pos, col };
  }, []);

  useFrame((_, delta) => {
    if (diskRef.current) {
      diskRef.current.rotation.y += delta * (1.2 + eventProgress * 2.2);
    }
  });

  const diskBrightness = clamp01(0.35 + eventProgress * 0.95);
  const jetScale = clamp01((eventProgress - 0.58) / 0.38);

  return (
    <group>
      <mesh>
        <sphereGeometry args={[2.75, 40, 40]} />
        <meshBasicMaterial color="#000000" />
      </mesh>

      <mesh>
        <torusGeometry args={[3.05, 0.16, 20, 72]} />
        <meshBasicMaterial color="#fde047" transparent opacity={0.88} />
      </mesh>
      <mesh rotation={[0.18, 0, 0]}>
        <torusGeometry args={[3.8, 0.28, 16, 72]} />
        <meshBasicMaterial
          color="#fb923c"
          transparent
          opacity={0.48 * diskBrightness}
        />
      </mesh>

      <points ref={diskRef} rotation={[0.14, 0, 0]}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[diskData.pos, 3]} />
          <bufferAttribute attach="attributes-color" args={[diskData.col, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.18}
          vertexColors
          transparent
          opacity={0.9 * diskBrightness}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {jetScale > 0.02 && (
        <group>
          <mesh position={[0, 8.5 * jetScale, 0]}>
            <coneGeometry args={[1.1, 17 * jetScale, 28, 1, true]} />
            <meshBasicMaterial
              color="#60a5fa"
              transparent
              opacity={0.55 * jetScale}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh position={[0, -8.5 * jetScale, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[1.1, 17 * jetScale, 28, 1, true]} />
            <meshBasicMaterial
              color="#60a5fa"
              transparent
              opacity={0.55 * jetScale}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}

export function EventsLabScene() {
  const { selectedEventId } = useObservatory();

  if (selectedEventId === 'solar-storm') return <SolarStormSimulation />;
  if (selectedEventId === 'supernova') return <SupernovaSimulation />;
  if (selectedEventId === 'galaxy-collision') return <GalacticCollisionSimulation />;
  return <BlackHoleSimulation />;
}
