import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, Line } from '@react-three/drei';
import { CONSTELLATIONS } from '../data/constellationsData';
import { useObservatory } from '../state/observatoryStore';
import { computeConstellationStarPosition3D } from '../utils/orbitalMath';

export function ConstellationsScene() {
  const {
    selectedConstellationId,
    constellationYears,
    constellation3DMode,
  } = useObservatory();

  const [depthBlend, setDepthBlend] = useState(constellation3DMode ? 1 : 0);
  const depthRef = useRef(constellation3DMode ? 1 : 0);

  useFrame((_, delta) => {
    const target = constellation3DMode ? 1 : 0;
    if (Math.abs(depthRef.current - target) > 0.004) {
      depthRef.current += (target - depthRef.current) * Math.min(1, delta * 5.5);
      setDepthBlend(depthRef.current);
    } else if (depthRef.current !== target) {
      depthRef.current = target;
      setDepthBlend(target);
    }
  });

  const constellation = useMemo(
    () =>
      CONSTELLATIONS.find((c) => c.id === selectedConstellationId) ??
      CONSTELLATIONS[0],
    [selectedConstellationId],
  );

  // Compute centroid at Year 0 so the active constellation sits centered in front of the viewer!
  const centroidOffset = useMemo(() => {
    let sx = 0;
    let sy = 0;
    let sz = 0;
    constellation.stars.forEach((star) => {
      const [x, y, z] = computeConstellationStarPosition3D(star, 0, 0);
      sx += x;
      sy += y;
      sz += z;
    });
    const n = constellation.stars.length || 1;
    return [sx / n, sy / n, sz / n] as [number, number, number];
  }, [constellation]);

  // Amplify angular spread around Earth origin so smaller constellations like Crux & Orion fill the viewport clearly
  const projectStar = (
    star: (typeof constellation.stars)[number],
    years: number,
    depth: number,
  ): [number, number, number] => {
    const raw = computeConstellationStarPosition3D(star, years, depth);
    // Keep radial depth true along Earth->star sightline while expanding transverse sky angle 2.1x
    const dx = raw[0] - centroidOffset[0] * (1 - depth * 0.35);
    const dy = raw[1] - centroidOffset[1] * (1 - depth * 0.35);
    const dz = raw[2] - centroidOffset[2] * (1 - depth * 0.35);
    return [dx * 1.9, dy * 1.9, dz * 1.9];
  };

  const starPositions = useMemo(() => {
    const map = new Map<string, [number, number, number]>();
    constellation.stars.forEach((star) => {
      map.set(star.id, projectStar(star, constellationYears, depthBlend));
    });
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [constellation, constellationYears, depthBlend, centroidOffset]);

  const presentDayGhostPositions = useMemo(() => {
    const map = new Map<string, [number, number, number]>();
    constellation.stars.forEach((star) => {
      map.set(star.id, projectStar(star, 0, depthBlend));
    });
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [constellation, depthBlend, centroidOffset]);

  const earthOrigin: [number, number, number] = [
    -centroidOffset[0] * 1.9 * (1 - depthBlend * 0.35),
    -centroidOffset[1] * 1.9 * (1 - depthBlend * 0.35),
    -centroidOffset[2] * 1.9 * (1 - depthBlend * 0.35),
  ];

  return (
    <group>
      <ambientLight intensity={0.5} />

      {/* Earth Vantage Point Marker in 3D Depth Mode */}
      {depthBlend > 0.1 && (
        <group position={earthOrigin}>
          <mesh>
            <sphereGeometry args={[0.7, 24, 24]} />
            <meshBasicMaterial color="#3b82f6" />
          </mesh>
          <Html distanceFactor={38} position={[0, 1.3, 0]} center>
            <div className="px-2 py-0.5 rounded-full bg-blue-500/30 border border-blue-300/70 text-blue-100 text-xs font-semibold whitespace-nowrap pointer-events-none">
              🌍 Earth Vantage (0 ly)
            </div>
          </Html>
        </group>
      )}

      {/* Faint Present-Day (Year 0) Ghost Lines when scrubbing ±100,000 years */}
      {Math.abs(constellationYears) > 1500 &&
        constellation.lines.map(([a, b]) => {
          const pa = presentDayGhostPositions.get(a);
          const pb = presentDayGhostPositions.get(b);
          if (!pa || !pb) return null;
          return (
            <Line
              key={`ghost-${a}-${b}`}
              points={[pa, pb]}
              color="#475569"
              lineWidth={1.1}
              dashed
              dashSize={0.5}
              gapSize={0.4}
              transparent
              opacity={0.5}
            />
          );
        })}

      {/* Active Constellation Stick Lines */}
      {constellation.lines.map(([a, b]) => {
        const pa = starPositions.get(a);
        const pb = starPositions.get(b);
        if (!pa || !pb) return null;
        return (
          <Line
            key={`${a}-${b}`}
            points={[pa, pb]}
            color="#38bdf8"
            lineWidth={2.2}
            transparent
            opacity={0.85}
          />
        );
      })}

      {/* Constellation Stars + 3D Sightlines from Earth */}
      {constellation.stars.map((star) => {
        const pos = starPositions.get(star.id);
        if (!pos) return null;
        const starRadius = Math.max(0.28, 0.72 - star.magnitude * 0.13);

        return (
          <group key={star.id}>
            {depthBlend > 0.15 && (
              <Line
                points={[earthOrigin, pos]}
                color="#6366f1"
                lineWidth={0.8}
                transparent
                opacity={0.28 * depthBlend}
              />
            )}

            <group position={pos}>
              <mesh>
                <sphereGeometry args={[starRadius, 24, 24]} />
                <meshBasicMaterial color={star.colorHex} />
              </mesh>
              <mesh>
                <sphereGeometry args={[starRadius * 1.6, 16, 16]} />
                <meshBasicMaterial
                  color={star.colorHex}
                  transparent
                  opacity={0.26}
                />
              </mesh>
              <Html distanceFactor={34} position={[0, starRadius + 0.7, 0]} center>
                <div className="px-2 py-0.5 rounded-md bg-slate-950/80 border border-slate-700/80 text-slate-100 text-xs whitespace-nowrap pointer-events-none">
                  <span className="font-semibold">{star.name}</span>
                  <span className="ml-1.5 text-sky-300 font-mono">
                    {Math.round(star.distanceLy)} ly
                  </span>
                </div>
              </Html>
            </group>
          </group>
        );
      })}
    </group>
  );
}
