import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { getInterior } from '../data/interiorsData';
import { SOLAR_BODIES } from '../data/solarSystemData';
import { useObservatory } from '../state/observatoryStore';
import {
  getInteriorShellTexture,
  getInteriorSliceTexture,
} from '../utils/interiorTextures';
import { getProceduralBodyTexture } from '../utils/proceduralTextures';

/** Every body is drawn at the same size so the eye compares proportions, not scale. */
const MODEL_RADIUS = 5;

/** Three quarters of a sphere are kept, so the missing wedge exposes the interior. */
const CUT_PHI = Math.PI * 1.5;

const CAMERA_BASE: [number, number, number] = [7, 6.2, 13];

/**
 * A quarter-section cutaway. The outermost layer keeps the body's real procedural
 * surface (continents, cloud bands, craters) so the skin matches the planet you
 * drilled into; inner layers use mottled grain tinted by layer colour and glow
 * with increasing heat toward the core.
 */
export function InteriorCutaway() {
  const { interiorBodyId } = useObservatory();
  const { size, controls, camera } = useThree();
  const interior = interiorBodyId ? getInterior(interiorBodyId) : undefined;
  const body = SOLAR_BODIES.find((b) => b.id === interiorBodyId);

  // Portrait viewports lose horizontal field of view, so back the camera off.
  const aspect = size.width / Math.max(1, size.height);
  const fit = aspect < 1.15 ? Math.min(2.1, 1.15 / aspect) : 1;
  const cameraTarget = useMemo<[number, number, number]>(
    () => [CAMERA_BASE[0] * fit, CAMERA_BASE[1] * fit, CAMERA_BASE[2] * fit],
    [fit],
  );

  // The solar-system focus effect parks the orbit target on a planet; the cutaway
  // is always centred at the origin, so reclaim the target before diving.
  useEffect(() => {
    const orbit = controls as unknown as
      | { target: THREE.Vector3; update: () => void }
      | null;
    if (!orbit) return;
    orbit.target.set(0, 0, 0);
    orbit.update();
  }, [controls]);

  // On phones the legend is a bottom sheet, so lift the rendered model into the
  // band that is still visible instead of letting the sheet cover it.
  useEffect(() => {
    const perspective = camera as THREE.PerspectiveCamera;
    if (typeof perspective.setViewOffset !== 'function') return;
    const { width: w, height: h } = size;
    // Sheet covers the bottom ~46%; the realm pills cover the top ~18%,
    // so the usable band is centred at about 36% of the viewport height.
    const sheet = w < 640 ? h * 0.14 : 0;
    if (sheet > 0) {
      perspective.setViewOffset(w, h, 0, sheet, w, h);
    } else {
      perspective.clearViewOffset();
    }
    perspective.updateProjectionMatrix();

    return () => {
      perspective.clearViewOffset();
      perspective.updateProjectionMatrix();
    };
  }, [camera, size]);

  const grain = useMemo(() => getInteriorShellTexture(), []);
  const sliceGrain = useMemo(() => getInteriorSliceTexture(), []);
  const surfaceTexture = useMemo(
    () => (interiorBodyId ? getProceduralBodyTexture(interiorBodyId) : null),
    [interiorBodyId],
  );

  if (!interior || !body || !surfaceTexture) return null;

  const layers = interior.layers;
  const surfaceIndex = layers.length - 1;

  return (
    <group>
      <ambientLight intensity={0.5} />
      <directionalLight position={[8, 12, 10]} intensity={2.3} />
      <directionalLight position={[-9, -5, -7]} intensity={0.7} color="#93c5fd" />
      {/* Core light: warms the inside faces of every shell as you look into the slice */}
      <pointLight position={[0, 0, 0]} intensity={1.6} distance={28} decay={0} color="#ffb066" />

      {/* Rotated so the open wedge faces the camera */}
      <group rotation={[0.1, Math.PI, 0]}>
        {layers.map((layer, index) => {
          const outer =
            Math.max(0.02, Math.min(1, layer.outerRadiusFraction)) * MODEL_RADIUS;
          const inner =
            index === 0
              ? 0
              : Math.max(0.02, layers[index - 1].outerRadiusFraction) * MODEL_RADIUS;
          const isSurface = index === surfaceIndex;
          // Innermost layer runs hottest; the skin gets no emission at all.
          const heat = 1 - index / Math.max(1, surfaceIndex);
          const emissiveIntensity = isSurface ? 0 : 0.08 + heat * 0.34;

          const surfaceProps = isSurface
            ? {
                map: surfaceTexture,
                color: '#ffffff',
                roughness: 0.92,
                metalness: 0.03,
              }
            : {
                map: grain,
                color: layer.color,
                roughness: 0.82,
                metalness: 0.08,
              };

          return (
            <group key={layer.id}>
              {/* Cut shell */}
              <mesh>
                <sphereGeometry args={[outer, 72, 56, 0, CUT_PHI]} />
                <meshStandardMaterial
                  {...surfaceProps}
                  emissive={layer.color}
                  emissiveIntensity={emissiveIntensity}
                  side={THREE.DoubleSide}
                />
              </mesh>

              {/* Cut face at phi = 0 (the z = 0 plane, x ≤ 0) */}
              <mesh>
                <ringGeometry
                  args={[Math.max(0.0001, inner), outer, 72, 1, Math.PI / 2, Math.PI]}
                />
                <meshStandardMaterial
                  map={sliceGrain}
                  color={layer.color}
                  emissive={layer.color}
                  emissiveIntensity={emissiveIntensity * 0.75}
                  roughness={0.9}
                  metalness={0.04}
                  side={THREE.DoubleSide}
                />
              </mesh>

              {/* Cut face at phi = 1.5π (the x = 0 plane, z ≤ 0) */}
              <mesh rotation={[0, -Math.PI / 2, 0]}>
                <ringGeometry
                  args={[Math.max(0.0001, inner), outer, 72, 1, Math.PI / 2, Math.PI]}
                />
                <meshStandardMaterial
                  map={sliceGrain}
                  color={layer.color}
                  emissive={layer.color}
                  emissiveIntensity={emissiveIntensity * 0.75}
                  roughness={0.9}
                  metalness={0.04}
                  side={THREE.DoubleSide}
                />
              </mesh>
            </group>
          );
        })}

        {/* Thin atmospheric rim, cut with the rest so the silhouette still reads */}
        {body.category !== 'comet' && (
          <mesh>
            <sphereGeometry args={[MODEL_RADIUS * 1.045, 64, 48, 0, CUT_PHI]} />
            <meshBasicMaterial
              color={body.primaryColor}
              transparent
              opacity={0.14}
              side={THREE.BackSide}
              depthWrite={false}
            />
          </mesh>
        )}
      </group>

      <FlyInCamera target={cameraTarget} />
    </group>
  );
}

/**
 * Dives from the current solar-system camera position to the cutaway viewpoint,
 * then hands control back to OrbitControls so the user can orbit the slice.
 */
function FlyInCamera({ target }: { target: [number, number, number] }) {
  const { camera } = useThree();
  const startRef = useRef<THREE.Vector3 | null>(null);
  const targetRef = useMemo(() => new THREE.Vector3(...target), [target]);
  const progress = useRef(0);
  const settled = useRef(false);

  // Re-fit (dive again from the current position) when the viewport changes shape
  useEffect(() => {
    startRef.current = null;
    progress.current = 0;
    settled.current = false;
  }, [targetRef]);

  useFrame((_, delta) => {
    if (settled.current) return;
    if (!startRef.current) startRef.current = camera.position.clone();

    progress.current = Math.min(1, progress.current + delta / 1.15);
    const eased = 1 - Math.pow(1 - progress.current, 3);
    camera.position.lerpVectors(startRef.current, targetRef, eased);
    camera.lookAt(0, 0, 0);

    if (progress.current >= 1) settled.current = true;
  });

  return null;
}
