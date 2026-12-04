import { useMemo } from 'react';
import { Html, Line } from '@react-three/drei';
import { CONSTELLATIONS } from '../data/constellationsData';
import { useObservatory } from '../state/observatoryStore';
import { projectConstellationStarToLocalView } from '../utils/orbitalMath';

export function ConstellationsScene() {
  const {
    selectedConstellationId,
    constellationYears,
    constellation3DMode,
  } = useObservatory();

  const depthFactor = constellation3DMode ? 1 : 0;

  const constellation = useMemo(
    () =>
      CONSTELLATIONS.find((c) => c.id === selectedConstellationId) ??
      CONSTELLATIONS[0],
    [selectedConstellationId],
  );

  const { meanRa, meanDec } = useMemo(() => {
    const n = constellation.stars.length || 1;
    const raSum = constellation.stars.reduce((acc, s) => acc + s.raDeg, 0);
    const decSum = constellation.stars.reduce((acc, s) => acc + s.decDeg, 0);
    return { meanRa: raSum / n, meanDec: decSum / n };
  }, [constellation]);

  const starPositions = useMemo(() => {
    const map = new Map<string, [number, number, number]>();
    constellation.stars.forEach((star) => {
      map.set(
        star.id,
        projectConstellationStarToLocalView(
          star,
          meanRa,
          meanDec,
          constellationYears,
          depthFactor,
        ),
      );
    });
    return map;
  }, [constellation, meanRa, meanDec, constellationYears, depthFactor]);

  const presentDayGhostPositions = useMemo(() => {
    const map = new Map<string, [number, number, number]>();
    constellation.stars.forEach((star) => {
      map.set(
        star.id,
        projectConstellationStarToLocalView(
          star,
          meanRa,
          meanDec,
          0,
          depthFactor,
        ),
      );
    });
    return map;
  }, [constellation, meanRa, meanDec, depthFactor]);

  // In local view, Earth sits at [0, 0, +24] looking down -Z toward the constellation plane at z ≈ 0
  const earthOrigin: [number, number, number] = [0, -2.5, 22];

  return (
    <group>
      <ambientLight intensity={0.5} />

      {/* Earth Vantage Point Marker in 3D Depth Mode */}
      {constellation3DMode && (
        <group position={earthOrigin}>
          <mesh>
            <sphereGeometry args={[0.85, 24, 24]} />
            <meshBasicMaterial color="#3b82f6" />
          </mesh>
          <Html distanceFactor={38} position={[0, 1.4, 0]} center>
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
              opacity={0.55}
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
            opacity={0.88}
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
            {constellation3DMode && (
              <Line
                points={[earthOrigin, pos]}
                color="#6366f1"
                lineWidth={0.85}
                transparent
                opacity={0.32}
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
              <Html distanceFactor={34} position={[0, starRadius + 0.75, 0]} center>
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
