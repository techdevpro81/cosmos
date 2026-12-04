import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { GALAXY_CLASSES } from '../data/galaxiesData';
import type { GalaxyClassData } from '../types/cosmos';
import { useObservatory } from '../state/observatoryStore';

function createSeededRng(seedStr: string): () => number {
  let seed = 2166136261;
  for (let i = 0; i < seedStr.length; i += 1) {
    seed ^= seedStr.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }
  let state = Math.abs(seed) || 1234567;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

export function generateGalaxyParticles(
  galaxy: GalaxyClassData,
  count = 8500,
): { positions: Float32Array; colors: Float32Array } {
  const safeCount = Math.max(100, Math.min(12_000, Math.floor(count)));
  const positions = new Float32Array(safeCount * 3);
  const colors = new Float32Array(safeCount * 3);

  const rng = createSeededRng(galaxy.id);
  const coreCol = new THREE.Color(galaxy.coreColor);
  const armCol = new THREE.Color(galaxy.armColor);
  const dustCol = new THREE.Color(galaxy.dustColor);
  const tmpCol = new THREE.Color();

  const maxRadius = 15;

  for (let i = 0; i < safeCount; i += 1) {
    const idx = i * 3;
    const u = rng();

    if (galaxy.family === 'Elliptical') {
      // 3D dispersion-supported ellipsoid
      const r = Math.pow(rng(), 1.55) * maxRadius * 0.88;
      const theta = rng() * Math.PI * 2;
      const cosPhi = rng() * 2 - 1;
      const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));

      const x = r * sinPhi * Math.cos(theta);
      const y = r * cosPhi * galaxy.diskThickness;
      const z = r * sinPhi * Math.sin(theta) * (1 - galaxy.ellipticity * 0.55);

      positions[idx] = x;
      positions[idx + 1] = y;
      positions[idx + 2] = z;

      tmpCol.copy(coreCol).lerp(armCol, Math.min(1, r / (maxRadius * 0.8)));
      colors[idx] = tmpCol.r;
      colors[idx + 1] = tmpCol.g;
      colors[idx + 2] = tmpCol.b;
      continue;
    }

    if (galaxy.family === 'Irregular') {
      // Clumpy starburst irregular (LMC-like)
      const clumpCenters = [
        [-2.5, 0.4, 1.2],
        [1.8, -0.6, -1.5],
        [0.4, 0.8, 2.8],
        [-3.8, -0.5, -2.2],
        [3.6, 0.3, 1.4],
      ];
      const clump = clumpCenters[i % clumpCenters.length];
      const spread = 1.6 + rng() * 5.2;
      const angle = rng() * Math.PI * 2;
      const zAngle = (rng() - 0.5) * Math.PI;

      positions[idx] = clump[0] + Math.cos(angle) * Math.cos(zAngle) * spread;
      positions[idx + 1] =
        clump[1] + Math.sin(zAngle) * spread * galaxy.diskThickness;
      positions[idx + 2] = clump[2] + Math.sin(angle) * Math.cos(zAngle) * spread;

      if (rng() > 0.78) {
        tmpCol.copy(dustCol);
      } else {
        tmpCol.copy(coreCol).lerp(armCol, rng());
      }
      colors[idx] = tmpCol.r;
      colors[idx + 1] = tmpCol.g;
      colors[idx + 2] = tmpCol.b;
      continue;
    }

    // Lenticular, Spiral, or Barred Spiral
    if (u < galaxy.bulgeRatio) {
      // 3D central bulge
      const br = Math.pow(rng(), 1.8) * (2.6 + galaxy.bulgeRatio * 3.5);
      const theta = rng() * Math.PI * 2;
      const cosPhi = rng() * 2 - 1;
      const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));

      positions[idx] = br * sinPhi * Math.cos(theta);
      positions[idx + 1] = br * cosPhi * 0.68;
      positions[idx + 2] = br * sinPhi * Math.sin(theta);

      tmpCol.copy(coreCol);
      colors[idx] = tmpCol.r;
      colors[idx + 1] = tmpCol.g;
      colors[idx + 2] = tmpCol.b;
      continue;
    }

    // Central stellar bar for SB galaxies (like our Milky Way!)
    if (galaxy.barLength > 0 && u < galaxy.bulgeRatio + 0.16) {
      const along = (rng() * 2 - 1) * galaxy.barLength;
      const perp = (rng() - 0.5) * 1.15;
      const vert = (rng() - 0.5) * 0.8;
      positions[idx] = along;
      positions[idx + 1] = vert;
      positions[idx + 2] = perp;

      tmpCol.copy(coreCol).lerp(armCol, 0.25);
      colors[idx] = tmpCol.r;
      colors[idx + 1] = tmpCol.g;
      colors[idx + 2] = tmpCol.b;
      continue;
    }

    const r = 1.6 + Math.pow(rng(), 0.85) * (maxRadius - 1.6);
    const thickness = galaxy.diskThickness * (1.2 + r * 0.08);
    const y = (rng() - 0.5) * 2 * thickness;

    if (galaxy.armCount === 0) {
      // Smooth Lenticular S0 disk
      const angle = rng() * Math.PI * 2;
      positions[idx] = Math.cos(angle) * r;
      positions[idx + 1] = y;
      positions[idx + 2] = Math.sin(angle) * r;

      tmpCol.copy(coreCol).lerp(armCol, r / maxRadius);
    } else {
      const armIndex = i % galaxy.armCount;
      const baseArmAngle = (armIndex / galaxy.armCount) * Math.PI * 2;
      const barStart = galaxy.barLength > 0 ? galaxy.barLength * 0.85 : 0;
      const effectiveR = Math.max(0.2, r - barStart);
      const twist = effectiveR * (galaxy.armTightness * 0.28);
      const scatter =
        (rng() - 0.5) * (0.42 + galaxy.irregularChaos * 1.4) * (1 + r * 0.04);
      const angle = baseArmAngle + twist + scatter;

      positions[idx] = Math.cos(angle) * r;
      positions[idx + 1] = y;
      positions[idx + 2] = Math.sin(angle) * r;

      // Star-forming H II pink knots along spiral arms
      if (rng() > 0.87 && r > 3.5) {
        tmpCol.copy(dustCol);
      } else {
        tmpCol.copy(coreCol).lerp(armCol, Math.min(1, r / (maxRadius * 0.75)));
      }
    }

    colors[idx] = tmpCol.r;
    colors[idx + 1] = tmpCol.g;
    colors[idx + 2] = tmpCol.b;
  }

  return { positions, colors };
}

export function GalaxiesScene() {
  const { selectedGalaxyId, isPlaying, timeSpeed } = useObservatory();
  const groupRef = useRef<THREE.Group>(null);

  const galaxy = useMemo(
    () =>
      GALAXY_CLASSES.find((g) => g.id === selectedGalaxyId) ??
      GALAXY_CLASSES[5],
    [selectedGalaxyId],
  );

  const { positions, colors } = useMemo(
    () => generateGalaxyParticles(galaxy, 9500),
    [galaxy],
  );

  useFrame((_, delta) => {
    if (groupRef.current && isPlaying) {
      groupRef.current.rotation.y += delta * 0.14 * Math.min(4, timeSpeed);
    }
  });

  return (
    <group>
      <group ref={groupRef} rotation={[0.38, 0, 0.12]}>
        <points key={galaxy.id}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[positions, 3]}
            />
            <bufferAttribute attach="attributes-color" args={[colors, 3]} />
          </bufferGeometry>
          <pointsMaterial
            size={0.19}
            vertexColors
            transparent
            opacity={0.92}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>

        {/* Glowing Galactic Nucleus */}
        <mesh>
          <sphereGeometry args={[0.75 + galaxy.bulgeRatio * 0.9, 24, 24]} />
          <meshBasicMaterial
            color={galaxy.coreColor}
            transparent
            opacity={0.55}
          />
        </mesh>

        {/* "You Are Here" Solar System marker on our Barred Spiral Milky Way */}
        {galaxy.id === 'barred-spiral-sbbc' && (
          <group position={[6.8, 0.2, 3.2]}>
            <mesh>
              <sphereGeometry args={[0.24, 16, 16]} />
              <meshBasicMaterial color="#fde047" />
            </mesh>
            <Html distanceFactor={28} position={[0, 0.8, 0]} center>
              <div className="px-2.5 py-1 rounded-full bg-amber-500/25 border border-amber-300/60 text-amber-100 text-xs font-semibold whitespace-nowrap backdrop-blur-md pointer-events-none shadow-lg">
                ☀️ Our Solar System (~26,000 ly out!)
              </div>
            </Html>
          </group>
        )}

        {/* M87 Supermassive Black Hole callout on E0 */}
        {galaxy.id === 'elliptical-e0' && (
          <Html distanceFactor={30} position={[0, 2.2, 0]} center>
            <div className="px-2.5 py-1 rounded-full bg-orange-500/20 border border-orange-300/50 text-orange-100 text-xs font-semibold whitespace-nowrap backdrop-blur-md pointer-events-none">
              ⚫ M87* Core: 6.5 Billion Solar-Mass Black Hole
            </div>
          </Html>
        )}
      </group>
    </group>
  );
}
