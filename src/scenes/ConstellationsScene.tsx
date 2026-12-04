import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Html, Line } from '@react-three/drei';
import { CONSTELLATIONS } from '../data/constellationsData';
import { ZODIAC_SIGNS } from '../data/zodiacData';
import { useObservatory } from '../state/observatoryStore';
import { projectConstellationStarToLocalView } from '../utils/orbitalMath';

const FIGURE_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/**
 * The plate is an engraving on black: luminance becomes the alpha mask, so only
 * the ink lines survive. On top of that we animate a directional draw-in, a
 * glint travelling along the strokes, a pointer parallax and a breathing halo.
 */
const FIGURE_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uTime;
  uniform float uOpacity;
  uniform float uReveal;
  uniform float uSeed;
  uniform float uWaveAmp;
  uniform float uGlintSpeed;
  uniform vec3 uElementTint;
  uniform vec2 uPointer;
  varying vec2 vUv;

  void main() {
    // Living paper: hatching drifts and ripples according to the sign's element
    vec2 wobble = vec2(
      sin(vUv.y * 9.0 + uTime * 0.45 + uSeed) * uWaveAmp,
      cos(vUv.x * 7.0 - uTime * 0.35 + uSeed * 1.3) * (uWaveAmp * 0.8)
    );
    vec2 uv = clamp(vUv + wobble + uPointer * 0.008, 0.0, 1.0);

    vec3 tex = texture2D(uMap, uv).rgb;
    float lum = max(tex.r, max(tex.g, tex.b));

    // Ink lines only: the black plate disappears
    float mask = smoothstep(0.06, 0.40, lum);
    if (mask < 0.01) discard;

    // Reveal sweeps down the plate and outward from the centre together
    float radial = distance(vUv, vec2(0.5));
    float front = (1.0 - vUv.y) * 0.6 + radial * 0.4;
    float reveal = smoothstep(uReveal, uReveal - 0.45, front);

    // A diagonal glint that runs along the engraved strokes
    float band = sin((vUv.y * 4.0 + vUv.x * 1.5) * 3.14159 - uTime * uGlintSpeed + uSeed);
    float glint = pow(max(band, 0.0), 8.0);

    // Fine shimmer tied to the line density itself
    float shimmer = 0.82 + 0.18 * sin(uTime * 1.8 + lum * 16.0 + uSeed * 2.1);

    // Warm halo breathing behind the figure
    float halo = (1.0 - smoothstep(0.0, 0.90, radial)) * (0.12 + 0.07 * sin(uTime * 1.0 + uSeed));

    vec3 col = tex * shimmer * (1.0 + glint * 2.6);
    col += uElementTint * halo * 0.55;
    col += uElementTint * 0.22 * glint;

    gl_FragColor = vec4(col, mask * uOpacity * reveal);
  }
`;

/**
 * A dashed ring of light orbiting the figure with a slow wave washing outward.
 * It is what makes the plate read as alive even from across the room.
 */
const FIGURE_AURA_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uSeed;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    float ang = atan(p.y, p.x);

    // Dashed orbit ring — sparse, so it reads as light rather than a hoop
    float ring = smoothstep(0.035, 0.0, abs(r - 0.84));
    float dashes = pow(max(0.0, sin(ang * 14.0 - uTime * 0.6 + uSeed * 5.0)), 3.0);

    // A wavefront released every few seconds
    float waveFront = mod(uTime * 0.16 + uSeed * 0.37, 1.0) * 0.95;
    float wave = smoothstep(0.06, 0.0, abs(r - waveFront)) * (1.0 - waveFront);

    float centreGlow = (1.0 - smoothstep(0.0, 0.72, r)) * 0.07;
    float a = (ring * dashes * 0.6 + wave * 0.14 + centreGlow) * uOpacity;
    if (a < 0.004) discard;

    vec3 col = mix(vec3(0.45, 0.68, 1.0), vec3(1.0, 0.78, 0.42), 0.5 + 0.5 * sin(uTime * 0.35 + uSeed));
    gl_FragColor = vec4(col, a);
  }
`;

/** Slow embers drifting up the plate, so the figure sits in moving air. */
function FigureEmbers({
  size,
  seed,
  animate,
}: {
  size: number;
  seed: number;
  animate: boolean;
}) {
  const pointsRef = useRef<THREE.Points>(null);
  const count = 26;

  const positions = useMemo(() => {
    let s = Math.floor(seed * 1000) + 17;
    const rand = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      arr[i * 3] = (rand() - 0.5) * size * 0.95;
      arr[i * 3 + 1] = (rand() - 0.5) * size * 0.95;
      arr[i * 3 + 2] = (rand() - 0.5) * 2.2;
    }
    return arr;
  }, [size, seed]);

  useFrame(({ clock }) => {
    if (!animate) return;
    const points = pointsRef.current;
    if (!points) return;
    const attr = points.geometry.getAttribute('position') as THREE.BufferAttribute;
    const t = clock.getElapsedTime();
    for (let i = 0; i < count; i += 1) {
      const baseY = positions[i * 3 + 1];
      const wrapped = ((baseY + size * 0.5 + t * (0.28 + i * 0.007)) % size) - size * 0.5;
      attr.setY(i, wrapped);
      attr.setX(i, positions[i * 3] + Math.sin(t * 0.65 + i) * 0.12);
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.085}
        color="#ffd7a0"
        transparent
        opacity={0.5}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
}

const ELEMENT_MOTION: Record<
  'Fire' | 'Earth' | 'Air' | 'Water',
  { waveAmp: number; glintSpeed: number; tint: [number, number, number]; swayMult: number }
> = {
  Fire: { waveAmp: 0.0028, glintSpeed: 1.45, tint: [1.0, 0.68, 0.28], swayMult: 1.2 },
  Water: { waveAmp: 0.0042, glintSpeed: 0.95, tint: [0.42, 0.86, 1.0], swayMult: 1.15 },
  Air: { waveAmp: 0.0024, glintSpeed: 1.25, tint: [0.76, 0.88, 1.0], swayMult: 1.3 },
  Earth: { waveAmp: 0.0016, glintSpeed: 0.75, tint: [1.0, 0.78, 0.42], swayMult: 0.85 },
};

/**
 * Animated star-atlas plate for a zodiac sign: the classical figure drawn in
 * engraving style, sitting behind the constellation's real stars.
 */
function ZodiacFigure({
  src,
  x,
  y,
  size,
  maxSize,
  seed,
  element,
  animate,
}: {
  src: string;
  x: number;
  y: number;
  size: number;
  maxSize: number;
  seed: number;
  element?: 'Fire' | 'Earth' | 'Air' | 'Water';
  animate: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const backMaterialRef = useRef<THREE.ShaderMaterial>(null);
  const auraRef = useRef<THREE.Mesh>(null);
  const auraMaterialRef = useRef<THREE.ShaderMaterial>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const revealRef = useRef(0);
  const motion = ELEMENT_MOTION[element ?? 'Earth'];

  const auraUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSeed: { value: seed },
      uOpacity: { value: 0.5 },
    }),
    [seed],
  );

  // Uniform objects must stay identical across renders so useFrame keeps
  // holding the same references the material is bound to.
  const uniforms = useMemo(
    () => ({
      uMap: { value: null as THREE.Texture | null },
      uTime: { value: 0 },
      uOpacity: { value: 0.92 },
      uReveal: { value: 0 },
      uSeed: { value: seed },
      uWaveAmp: { value: motion.waveAmp },
      uGlintSpeed: { value: motion.glintSpeed },
      uElementTint: { value: new THREE.Vector3(...motion.tint) },
      uPointer: { value: new THREE.Vector2(0, 0) },
    }),
    [seed, motion.waveAmp, motion.glintSpeed, motion.tint],
  );

  const { camera, size: viewport } = useThree();

  // Guarantee the whole plate fits the frame: cap it to the visible frustum at
  // the plate's depth, so no sign is cropped at the horns, wings or tail.
  const plateSize = useMemo(() => {
    const perspective = camera as THREE.PerspectiveCamera;
    const fov = (perspective.fov ?? 48) * (Math.PI / 180);
    const target = new THREE.Vector3(x, y, -2.2);
    const distance = Math.max(6, camera.position.distanceTo(target));
    const visibleHeight = 2 * Math.tan(fov / 2) * distance;
    const visibleWidth =
      visibleHeight * (viewport.width / Math.max(1, viewport.height));
    return Math.min(size, maxSize, Math.min(visibleHeight, visibleWidth) * 0.82);
  }, [camera, size, maxSize, viewport.width, viewport.height, x, y]);

  useEffect(() => {
    let cancelled = false;
    revealRef.current = 0;
    new THREE.TextureLoader().load(src, (loaded) => {
      if (cancelled) {
        loaded.dispose();
        return;
      }
      loaded.colorSpace = THREE.SRGBColorSpace;
      loaded.anisotropy = 4;
      uniforms.uMap.value = loaded;
      const mat = materialRef.current;
      if (mat) {
        mat.uniforms.uMap.value = loaded;
        mat.needsUpdate = true;
      }
      const backMat = backMaterialRef.current;
      if (backMat) {
        backMat.uniforms.uMap.value = loaded;
        backMat.needsUpdate = true;
      }
    });
    return () => {
      cancelled = true;
    };
  }, [src, uniforms]);

  useFrame(({ clock, pointer }) => {
    const t = clock.getElapsedTime();
    revealRef.current = Math.min(1.6, revealRef.current + 0.018);

    // Drive the uniforms on both front & back live materials
    for (const mat of [materialRef.current, backMaterialRef.current]) {
      if (mat) {
        mat.uniforms.uReveal.value = revealRef.current;
        mat.uniforms.uTime.value = animate ? t : 0;
        mat.uniforms.uPointer.value.set(
          animate ? pointer.x : 0,
          animate ? pointer.y : 0,
        );
      }
    }

    const auraMat = auraMaterialRef.current;
    if (auraMat) auraMat.uniforms.uTime.value = animate ? t : 0;

    const group = groupRef.current;
    if (!group) return;

    if (!animate) {
      group.position.set(x, y, -2.2);
      group.rotation.set(0, 0, 0);
      group.scale.setScalar(1);
      if (auraRef.current) auraRef.current.rotation.z = seed;
      if (outerRingRef.current) outerRingRef.current.rotation.set(0.35, 0, 0);
      return;
    }

    // Noticeable 3D figure-eight float + side-to-side turn so the plate's depth
    // and back/side faces read clearly even before dragging.
    group.position.set(
      x + Math.sin(t * 0.42 + seed) * 0.55 * motion.swayMult,
      y + Math.sin(t * 0.58 + seed * 1.7) * 0.62 * motion.swayMult,
      -2.2 + Math.sin(t * 0.46 + seed) * 0.65,
    );
    group.rotation.z = Math.sin(t * 0.32 + seed) * 0.065 * motion.swayMult;
    group.rotation.y =
      Math.sin(t * 0.48 + seed * 0.9) * 0.22 * motion.swayMult +
      pointer.x * 0.16;
    group.rotation.x =
      Math.cos(t * 0.37 + seed) * 0.08 * motion.swayMult -
      pointer.y * 0.11;
    group.scale.setScalar(1 + Math.sin(t * 0.8 + seed) * 0.038);

    if (auraRef.current) auraRef.current.rotation.z = t * 0.18 + seed;
    if (outerRingRef.current) {
      outerRingRef.current.rotation.y = t * 0.28 + seed;
      outerRingRef.current.rotation.x = 0.35 + Math.sin(t * 0.4 + seed) * 0.18;
    }
  });

  return (
    <group ref={groupRef} position={[x, y, -2.2]}>
      {/* Orbiting ring of light behind the engraving */}
      <mesh ref={auraRef} position={[0, 0, -0.45]}>
        <planeGeometry args={[plateSize * 1.1, plateSize * 1.1]} />
        <shaderMaterial
          ref={auraMaterialRef}
          uniforms={auraUniforms}
          vertexShader={FIGURE_VERTEX_SHADER}
          fragmentShader={FIGURE_AURA_FRAGMENT}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Front engraved face */}
      <mesh position={[0, 0, 0.08]}>
        <planeGeometry args={[plateSize, plateSize]} />
        <shaderMaterial
          ref={materialRef}
          uniforms={uniforms}
          vertexShader={FIGURE_VERTEX_SHADER}
          fragmentShader={FIGURE_FRAGMENT_SHADER}
          transparent
          depthWrite={false}
          side={THREE.FrontSide}
        />
      </mesh>
      {/* Back engraved face (visible when orbiting behind the plate) */}
      <mesh position={[0, 0, -0.08]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[plateSize, plateSize]} />
        <shaderMaterial
          ref={backMaterialRef}
          uniforms={uniforms}
          vertexShader={FIGURE_VERTEX_SHADER}
          fragmentShader={FIGURE_FRAGMENT_SHADER}
          transparent
          depthWrite={false}
          side={THREE.FrontSide}
        />
      </mesh>
      {/* 3D Astrolabe frame & precessing orbital ring visible from every angle */}
      <mesh>
        <torusGeometry args={[plateSize * 0.52, 0.065, 16, 72]} />
        <meshBasicMaterial
          color="#fbbf24"
          transparent
          opacity={0.42}
        />
      </mesh>
      <mesh ref={outerRingRef} rotation={[0.35, 0, 0]}>
        <torusGeometry args={[plateSize * 0.58, 0.035, 12, 72]} />
        <meshBasicMaterial
          color="#7dd3fc"
          transparent
          opacity={0.32}
        />
      </mesh>
      <FigureEmbers size={plateSize} seed={seed} animate={animate} />
    </group>
  );
}

/** Stick-figure segment with a gliding starlight spark when animated. */
function AnimatedConstellationLine({
  start,
  end,
  index,
  animate,
}: {
  start: [number, number, number];
  end: [number, number, number];
  index: number;
  animate: boolean;
}) {
  const sparkRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const spark = sparkRef.current;
    if (!spark) return;
    if (!animate) {
      spark.visible = false;
      return;
    }
    spark.visible = true;
    const t = clock.getElapsedTime();
    const u = (t * 0.38 + index * 0.27) % 1;
    spark.position.set(
      THREE.MathUtils.lerp(start[0], end[0], u),
      THREE.MathUtils.lerp(start[1], end[1], u),
      THREE.MathUtils.lerp(start[2], end[2], u),
    );
    const fade = Math.sin(u * Math.PI);
    spark.scale.setScalar(0.55 + fade * 0.75);
  });

  return (
    <group>
      <Line
        points={[start, end]}
        color="#38bdf8"
        lineWidth={2.2}
        transparent
        opacity={animate ? 0.82 : 0.88}
      />
      <mesh ref={sparkRef} visible={animate}>
        <sphereGeometry args={[0.14, 12, 12]} />
        <meshBasicMaterial
          color="#bae6fd"
          transparent
          opacity={0.9}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

/**
 * One star of the drawn figure. It pulses so the sign never looks like a static
 * picture, and clicking it drills into that star's part of the figure.
 */
function ZodiacStar({
  position,
  radius,
  color,
  selected,
  animate,
  selectable,
  onSelect,
  children,
}: {
  position: [number, number, number];
  radius: number;
  color: string;
  selected: boolean;
  animate: boolean;
  selectable: boolean;
  onSelect: () => void;
  children?: ReactNode;
}) {
  const glowRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const glow = glowRef.current;
    if (glow) {
      const pulse = animate ? 1 + Math.sin(t * 1.7 + radius * 9) * 0.22 : 1;
      glow.scale.setScalar(pulse);
    }
    const ring = ringRef.current;
    if (ring) {
      ring.rotation.z = animate ? t * 0.5 : 0;
      ring.scale.setScalar(animate ? 1 + Math.sin(t * 1.2) * 0.1 : 1);
    }
  });

  return (
    <group position={position}>
      <mesh>
        <sphereGeometry args={[radius, 24, 24]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh
        ref={glowRef}
        onClick={
          selectable
            ? (event) => {
                event.stopPropagation();
                onSelect();
              }
            : undefined
        }
        onPointerOver={
          selectable
            ? () => {
                document.body.style.cursor = 'pointer';
              }
            : undefined
        }
        onPointerOut={
          selectable
            ? () => {
                document.body.style.cursor = '';
              }
            : undefined
        }
      >
        <sphereGeometry args={[radius * 1.6, 16, 16]} />
        <meshBasicMaterial color={color} transparent opacity={0.26} />
      </mesh>
      {selected && (
        <mesh ref={ringRef} position={[0, 0, 0.05]}>
          <ringGeometry args={[radius * 2.1, radius * 2.45, 32]} />
          <meshBasicMaterial
            color="#fbbf24"
            transparent
            opacity={0.85}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}
      {children}
    </group>
  );
}

export function ConstellationsScene() {
  const {
    selectedConstellationId,
    constellationYears,
    constellation3DMode,
    constellationSet,
    figureAnimation,
    selectedZodiacPartId,
    setSelectedZodiacPartId,
    setInspectorOpen,
  } = useObservatory();

  const depthFactor = constellation3DMode ? 1 : 0;

  const constellation = useMemo(() => {
    const set = constellationSet === 'zodiac' ? ZODIAC_SIGNS : CONSTELLATIONS;
    return (
      set.find((c) => c.id === selectedConstellationId) ??
      set[0]
    );
  }, [selectedConstellationId, constellationSet]);

  // Right ascension wraps at 0°/360°, and Pisces straddles that seam. A plain
  // average would put its centre ~70° away and smear the pattern across the sky,
  // so take a circular mean and unwrap each star's RA next to it.
  const { size: viewport, camera } = useThree();

  // The realm camera is re-positioned after mount, so track its real distance
  // instead of sampling it once (a stale solar-system distance throws the
  // framing off by 7x and pushes the figure out of the frame).
  const [cameraDistance, setCameraDistance] = useState(() =>
    Math.max(6, camera.position.length()),
  );
  useFrame(({ camera: liveCamera }) => {
    const distance = Math.max(6, liveCamera.position.length());
    setCameraDistance((prev) => (Math.abs(prev - distance) > 0.75 ? distance : prev));
  });

  // The inspector is a right-hand panel from 640px up and a bottom sheet below
  // that, so the sky has to be framed inside the space the UI leaves clear —
  // otherwise the widest signs run under the panel.
  const framing = useMemo(() => {
    const perspective = camera as THREE.PerspectiveCamera;
    const fov = (perspective.fov ?? 48) * (Math.PI / 180);
    const distance = cameraDistance + 2.2;
    const visibleHeight = 2 * Math.tan(fov / 2) * distance;
    const visibleWidth =
      visibleHeight * (viewport.width / Math.max(1, viewport.height));
    const worldPerPxX = visibleWidth / Math.max(1, viewport.width);
    const worldPerPxY = visibleHeight / Math.max(1, viewport.height);

    const sidePanel = viewport.width >= 640;
    const rightInset = sidePanel ? Math.min(384, viewport.width * 0.42) : 0;
    const bottomInset = sidePanel ? 8 : viewport.height * 0.46;
    const topInset = sidePanel ? 132 : 208;

    const freeWidth = Math.max(260, viewport.width - rightInset - 28);
    const freeHeight = Math.max(220, viewport.height - topInset - bottomInset);

    return {
      worldPerPxX,
      worldPerPxY,
      rightInset,
      bottomInset,
      maxSize: Math.min(freeWidth * worldPerPxX, freeHeight * worldPerPxY) * 0.88,
    };
  }, [camera, cameraDistance, viewport.width, viewport.height]);

  const { meanRa, meanDec, stars } = useMemo(() => {
    let sx = 0;
    let sy = 0;
    for (const star of constellation.stars) {
      const raRad = (star.raDeg * Math.PI) / 180;
      sx += Math.cos(raRad);
      sy += Math.sin(raRad);
    }
    const meanRaDeg = (Math.atan2(sy, sx) * 180) / Math.PI;
    const n = constellation.stars.length || 1;
    const meanDecDeg =
      constellation.stars.reduce((acc, s) => acc + s.decDeg, 0) / n;

    const unwrapped = constellation.stars.map((star) => {
      let raDeg = star.raDeg;
      while (raDeg - meanRaDeg > 180) raDeg -= 360;
      while (raDeg - meanRaDeg < -180) raDeg += 360;
      return raDeg === star.raDeg ? star : { ...star, raDeg };
    });

    return { meanRa: meanRaDeg, meanDec: meanDecDeg, stars: unwrapped };
  }, [constellation]);

  const starPositions = useMemo(() => {
    const map = new Map<string, [number, number, number]>();
    stars.forEach((star) => {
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
  }, [stars, meanRa, meanDec, constellationYears, depthFactor]);

  // Frame the atlas plate to the star pattern so the figure sits behind the stars
  const figureBounds = useMemo(() => {
    const xs = [...starPositions.values()].map((p) => p[0]);
    const ys = [...starPositions.values()].map((p) => p[1]);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const span = Math.max(maxX - minX, maxY - minY, 6);
    return { cx: (minX + maxX) / 2, cy: (minY + maxY) / 2, size: span * 1.55 };
  }, [starPositions]);

  const presentDayGhostPositions = useMemo(() => {
    const map = new Map<string, [number, number, number]>();
    stars.forEach((star) => {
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
  }, [stars, meanRa, meanDec, depthFactor]);

  // Distinct motion/glint phase per sign so each plate feels individual
  const figureSeed = useMemo(
    () =>
      (constellation.id.split('').reduce((acc, ch) => acc * 33 + ch.charCodeAt(0), 7) % 97) / 13,
    [constellation.id],
  );

  // In local view, Earth sits at [0, 0, +24] looking down -Z toward the constellation plane at z ≈ 0
  const earthOrigin: [number, number, number] = [0, -2.5, 22];

  // Centre the *pattern* (not the projection origin) in the clear area: some
  // signs sit off-centre in their own bounding box, e.g. the two fishes.
  const groupPosition: [number, number, number] = [
    -figureBounds.cx - (framing.rightInset / 2) * framing.worldPerPxX,
    -figureBounds.cy + (framing.bottomInset / 2) * framing.worldPerPxY,
    0,
  ];

  return (
    <group position={groupPosition}>
      <ambientLight intensity={0.5} />

      {/* Zodiac portrait: the classical atlas figure behind the real star pattern */}
      {constellation.symbol && (
        <ZodiacFigure
          key={constellation.id}
          src={`/zodiac/${constellation.id}.jpg`}
          x={figureBounds.cx}
          y={figureBounds.cy}
          size={figureBounds.size}
          maxSize={framing.maxSize}
          seed={figureSeed}
          element={constellation.zodiacFacts?.element}
          animate={figureAnimation}
        />
      )}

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
      {constellation.lines.map(([a, b], idx) => {
        const pa = starPositions.get(a);
        const pb = starPositions.get(b);
        if (!pa || !pb) return null;
        return (
          <AnimatedConstellationLine
            key={`${a}-${b}`}
            start={pa}
            end={pb}
            index={idx}
            animate={figureAnimation}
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

            <ZodiacStar
              position={pos}
              radius={starRadius}
              color={star.colorHex}
              selected={selectedZodiacPartId === star.id}
              animate={figureAnimation}
              selectable={Boolean(constellation.symbol)}
              onSelect={() => {
                if (!constellation.symbol) return;
                setSelectedZodiacPartId(star.id);
                setInspectorOpen(true);
              }}
            >
              <Html distanceFactor={34} position={[0, starRadius + 0.75, 0]} center>
                {constellation.symbol ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedZodiacPartId(star.id);
                      setInspectorOpen(true);
                    }}
                    aria-label={`Open ${star.name}, ${star.role}`}
                    className={`px-2 py-0.5 rounded-md bg-slate-950/80 border text-xs whitespace-nowrap pointer-events-auto cursor-pointer ${
                      selectedZodiacPartId === star.id
                        ? 'border-amber-400/80 text-white'
                        : 'border-slate-700/80 text-slate-100 hover:border-sky-400/80'
                    }`}
                  >
                    <span className="font-semibold">{star.name}</span>
                    <span className="ml-1.5 text-sky-300 font-mono">
                      {Math.round(star.distanceLy)} ly
                    </span>
                  </button>
                ) : (
                  <div className="px-2 py-0.5 rounded-md bg-slate-950/80 border border-slate-700/80 text-slate-100 text-xs whitespace-nowrap pointer-events-none">
                    <span className="font-semibold">{star.name}</span>
                    <span className="ml-1.5 text-sky-300 font-mono">
                      {Math.round(star.distanceLy)} ly
                    </span>
                  </div>
                )}
              </Html>
            </ZodiacStar>
          </group>
        );
      })}
    </group>
  );
}
