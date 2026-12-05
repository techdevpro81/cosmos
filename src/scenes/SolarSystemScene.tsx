import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, Line } from '@react-three/drei';
import * as THREE from 'three';
import { SOLAR_BODIES } from '../data/solarSystemData';
import type { SolarBody } from '../types/cosmos';
import { useObservatory } from '../state/observatoryStore';
import {
  computeCometTailVectors,
  computeOrbitalPosition3D,
  computeOrbitPathPoints,
  getScaledRadiusAndDistance,
} from '../utils/orbitalMath';
import { getLiveHeliocentricAnglesRad } from '../utils/liveEphemeris';
import {
  getProceduralBodyTexture,
  getProceduralRingTexture,
} from '../utils/proceduralTextures';
import { cosmicSound } from '../utils/soundEngine';

const UP_AXIS = new THREE.Vector3(0, 1, 0);

function createBeltPositions(
  innerR: number,
  outerR: number,
  count: number,
  thickness: number,
): Float32Array {
  const arr = new Float32Array(count * 3);
  let s = Math.floor(innerR * 97 + count);
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  for (let i = 0; i < count; i += 1) {
    const r = innerR + rand() * (outerR - innerR);
    const theta = rand() * Math.PI * 2;
    arr[i * 3] = Math.cos(theta) * r;
    arr[i * 3 + 1] = (rand() - 0.5) * thickness;
    arr[i * 3 + 2] = Math.sin(theta) * r;
  }
  return arr;
}

function PlanetNode({
  body,
  liveAngleRad,
}: {
  body: SolarBody;
  liveAngleRad?: number;
}) {
  const {
    simDays,
    liveClockRef,
    scaleMode,
    selectedBodyId,
    setSelectedBodyId,
    setInspectorOpen,
  } = useObservatory();

  const groupRef = useRef<THREE.Group>(null);
  const spinRef = useRef<THREE.Mesh>(null);
  const coronaRef = useRef<THREE.Mesh>(null);
  const ionTailRef = useRef<THREE.Group>(null);
  const dustTailRef = useRef<THREE.Group>(null);

  const tmpDir = useMemo(() => new THREE.Vector3(), []);

  const texture = useMemo(() => getProceduralBodyTexture(body.id), [body.id]);
  const ringTexture = useMemo(
    () => (body.hasRings ? getProceduralRingTexture(body.id) : null),
    [body.hasRings, body.id],
  );

  const orbitPoints = useMemo(
    () => computeOrbitPathPoints(body, scaleMode, 140),
    [body, scaleMode],
  );

  const { radius } = getScaledRadiusAndDistance(body, scaleMode);
  const isSelected = selectedBodyId === body.id;
  const initialPos = useMemo(
    () =>
      computeOrbitalPosition3D(body, simDays, scaleMode, true, liveAngleRad),
    [body, simDays, scaleMode, liveAngleRad],
  );

  useFrame(({ clock }, delta) => {
    const currentDays = liveClockRef.current.simDays;
    const pos = computeOrbitalPosition3D(
      body,
      currentDays,
      scaleMode,
      true,
      liveAngleRad,
    );
    if (groupRef.current) {
      groupRef.current.position.set(pos[0], pos[1], pos[2]);
    }

    if (spinRef.current && body.rotationPeriodHours !== 0) {
      const dir = body.rotationPeriodHours < 0 ? -1 : 1;
      const rate = Math.min(2.5, 18 / Math.abs(body.rotationPeriodHours));
      spinRef.current.rotation.y += dir * rate * delta;
    }

    if (coronaRef.current) {
      const pulse = 1 + Math.sin(clock.getElapsedTime() * 2.6) * 0.045;
      coronaRef.current.scale.setScalar(pulse);
    }

    // Zero-allocation 60Hz orientation of Comet anti-solar ion & dust tail cones
    if (body.id === 'comet' && ionTailRef.current && dustTailRef.current) {
      const tails = computeCometTailVectors(pos);
      tmpDir.set(tails.ionDir[0], tails.ionDir[1], tails.ionDir[2]).normalize();
      ionTailRef.current.quaternion.setFromUnitVectors(UP_AXIS, tmpDir);
      ionTailRef.current.scale.set(1, 0.5 + tails.intensity * 1.1, 1);

      tmpDir
        .set(tails.dustDir[0], tails.dustDir[1], tails.dustDir[2])
        .normalize();
      dustTailRef.current.quaternion.setFromUnitVectors(UP_AXIS, tmpDir);
      dustTailRef.current.scale.set(1, 0.45 + tails.intensity * 0.9, 1);
    }
  });

  const handleSelect = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    setSelectedBodyId(body.id);
    setInspectorOpen(true);
    cosmicSound.playSelectChime(body.id === 'sun' ? 0.7 : 1.1);
  };

  const tiltRad = (body.axialTiltDeg * Math.PI) / 180;

  return (
    <group>
      {orbitPoints.length > 0 && (
        <Line
          points={orbitPoints}
          color={isSelected ? body.primaryColor : '#334155'}
          lineWidth={isSelected ? 1.8 : 0.9}
          transparent
          opacity={isSelected ? 0.88 : 0.42}
        />
      )}

      <group ref={groupRef} position={initialPos}>
        <group rotation={[0, 0, tiltRad]}>
          <mesh ref={spinRef} onClick={handleSelect}>
            <sphereGeometry args={[radius, 40, 32]} />
            {body.id === 'sun' ? (
              <meshBasicMaterial map={texture} color="#ffd166" />
            ) : (
              <meshStandardMaterial
                map={texture}
                roughness={body.category === 'gas-giant' ? 0.65 : 0.78}
                metalness={0.05}
              />
            )}
          </mesh>

          {body.id === 'sun' && (
            <mesh ref={coronaRef}>
              <sphereGeometry args={[radius * 1.24, 32, 32]} />
              <meshBasicMaterial
                color="#ff8800"
                transparent
                opacity={0.28}
                side={THREE.BackSide}
              />
            </mesh>
          )}

          {body.hasRings && ringTexture && (
            <mesh rotation={[Math.PI / 2, 0, 0]} onClick={handleSelect}>
              <ringGeometry
                args={[
                  radius * 1.28,
                  radius * (body.id === 'saturn' ? 2.45 : 1.85),
                  72,
                ]}
              />
              <meshBasicMaterial
                map={ringTexture}
                side={THREE.DoubleSide}
                transparent
                opacity={body.id === 'saturn' ? 0.95 : 0.4}
              />
            </mesh>
          )}
        </group>

        {isSelected && (
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[radius * 1.45, radius * 1.56, 48]} />
            <meshBasicMaterial
              color="#38bdf8"
              side={THREE.DoubleSide}
              transparent
              opacity={0.85}
            />
          </mesh>
        )}

        {/* Zero-allocation 4D Anti-Solar Comet Tails */}
        {body.id === 'comet' && (
          <group>
            <mesh>
              <sphereGeometry args={[radius * 1.8, 18, 18]} />
              <meshBasicMaterial color="#67e8f9" transparent opacity={0.28} />
            </mesh>
            <group ref={ionTailRef}>
              <mesh position={[0, 4.5, 0]}>
                <coneGeometry args={[0.38, 9, 16, 1, true]} />
                <meshBasicMaterial
                  color="#38bdf8"
                  transparent
                  opacity={0.55}
                  side={THREE.DoubleSide}
                />
              </mesh>
            </group>
            <group ref={dustTailRef}>
              <mesh position={[0, 3.6, 0]}>
                <coneGeometry args={[0.62, 7.2, 16, 1, true]} />
                <meshBasicMaterial
                  color="#fde047"
                  transparent
                  opacity={0.38}
                  side={THREE.DoubleSide}
                />
              </mesh>
            </group>
          </group>
        )}

        {scaleMode === 'discovery' &&
          (isSelected ||
            body.id === 'earth' ||
            body.id === 'jupiter' ||
            body.id === 'saturn') &&
          body.notableMoons.map((moon) => {
            const mAngle =
              (simDays / moon.orbitPeriodDays) * Math.PI * 2 * 0.08;
            const mx = Math.cos(mAngle) * moon.orbitRadiusScene;
            const mz = Math.sin(mAngle) * moon.orbitRadiusScene;
            return (
              <group key={moon.name} position={[mx, 0, mz]}>
                <mesh>
                  <sphereGeometry args={[0.16, 16, 16]} />
                  <meshStandardMaterial color={moon.color} roughness={0.8} />
                </mesh>
                {isSelected && (
                  <Html distanceFactor={24} position={[0, 0.35, 0]} center>
                    <span className="px-1.5 py-0.5 rounded bg-slate-900/80 text-[12px] text-slate-200 whitespace-nowrap pointer-events-none border border-slate-700/60">
                      {moon.name}
                    </span>
                  </Html>
                )}
              </group>
            );
          })}

        {(scaleMode === 'discovery' || isSelected || body.distanceAu >= 5) && (
          <Html
            distanceFactor={scaleMode === 'discovery' ? 38 : 140}
            position={[0, radius + 0.9, 0]}
            center
          >
            <button
              type="button"
              onClick={() => {
                setSelectedBodyId(body.id);
                setInspectorOpen(true);
                cosmicSound.playSelectChime(1.1);
              }}
              className={`px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap transition border backdrop-blur-sm cursor-pointer ${
                isSelected
                  ? 'bg-sky-500/30 border-sky-300 text-white shadow-md shadow-sky-500/20'
                  : 'bg-slate-950/70 border-slate-700/70 text-slate-200 hover:border-sky-400/70'
              }`}
            >
              {body.name}
            </button>
          </Html>
        )}
      </group>
    </group>
  );
}

export function SolarSystemScene() {
  const { scaleMode, liveSkyDate } = useObservatory();

  const liveAngles = useMemo(
    () => (liveSkyDate ? getLiveHeliocentricAnglesRad(liveSkyDate) : null),
    [liveSkyDate],
  );

  const asteroidPositions = useMemo(
    () =>
      scaleMode === 'discovery'
        ? createBeltPositions(20.8, 22.8, 1600, 0.9)
        : createBeltPositions(2.2 * 18, 3.2 * 18, 1600, 2.2),
    [scaleMode],
  );

  const kuiperPositions = useMemo(
    () =>
      scaleMode === 'discovery'
        ? createBeltPositions(53.0, 61.0, 2000, 2.8)
        : createBeltPositions(32 * 18, 48 * 18, 2000, 12.0),
    [scaleMode],
  );

  return (
    <group>
      <ambientLight intensity={0.26} />
      <pointLight
        position={[0, 0, 0]}
        intensity={3.2}
        distance={3000}
        decay={0}
        color="#fff4db"
      />

      {SOLAR_BODIES.map((body) => (
        <PlanetNode
          key={body.id}
          body={body}
          liveAngleRad={liveAngles?.[body.id]}
        />
      ))}

      <points key={`asteroids-${scaleMode}`}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[asteroidPositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#a8a29e"
          size={scaleMode === 'discovery' ? 0.14 : 0.45}
          transparent
          opacity={0.65}
        />
      </points>

      <points key={`kuiper-${scaleMode}`}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[kuiperPositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#7dd3fc"
          size={scaleMode === 'discovery' ? 0.16 : 0.6}
          transparent
          opacity={0.5}
        />
      </points>
    </group>
  );
}
