import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { LIFECYCLE_TRACKS, SPECTRAL_CLASSES } from '../data/starsData';
import { useObservatory } from '../state/observatoryStore';
import { getLifecycleStageAtProgress } from '../utils/orbitalMath';
import { cosmicSound } from '../utils/soundEngine';

const STAR_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  void main() {
    vLocalPos = position;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

/**
 * Physically motivated stellar photosphere shader:
 * - Limb darkening (center brighter, limb dimmer & slightly cooler)
 * - 3D animated convective granulation (absent in hot O/B/A radiative stars,
 *   fine in F/G, deep/large in K/M dwarfs & Red Supergiants)
 * - Magnetic starspots for convective F-M stars
 */
const STAR_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  uniform float uTime;
  uniform float uGranuleAmp;
  uniform float uGranuleScale;
  uniform float uSpotAmp;
  uniform float uLimbPower;
  uniform float uSeed;

  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
          mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
          mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.05 + vec3(1.7, 9.2, 4.3);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 n = normalize(vNormal);
    vec3 v = normalize(vViewDir);
    float mu = max(dot(n, v), 0.0);

    // Eddington-style limb darkening
    float limb = mix(0.28, 1.15, pow(mu, uLimbPower));

    vec3 p = normalize(vLocalPos) * uGranuleScale + vec3(uSeed * 3.1);
    float boil = fbm(p + vec3(uTime * 0.14, -uTime * 0.11, uTime * 0.09));
    float cell = smoothstep(0.25, 0.78, boil);

    // Hot rising convective granules vs. cooler dark intergranular lanes
    float granFactor = mix(1.0, mix(0.68, 1.24, cell), uGranuleAmp);

    // Magnetic starspots (cool dark patches on F/G/K/M convective stars)
    float spotField = fbm(normalize(vLocalPos) * 2.6 + vec3(uSeed * 7.3, uTime * 0.02, 0.0));
    float spotMask = smoothstep(0.69, 0.77, spotField);
    float spotFactor = mix(1.0, 0.28, spotMask * uSpotAmp);

    // Limb shifts slightly warmer/redder as optical depth drops
    vec3 limbTint = mix(uColor * vec3(1.08, 0.72, 0.52), uColor, pow(mu, 0.55));
    vec3 finalCol = limbTint * limb * granFactor * spotFactor;

    gl_FragColor = vec4(finalCol, 1.0);
  }
`;

const CORONA_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  uniform float uTime;
  uniform float uIntensity;
  uniform float uSeed;

  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    float ndv = abs(dot(normalize(vNormal), normalize(vViewDir)));
    float rim = pow(clamp(1.0 - ndv, 0.0, 1.0), 2.6);
    float pulse = 0.88 + 0.12 * sin(uTime * 1.9 + uSeed * 4.0);
    float alpha = rim * uIntensity * pulse;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(uColor * 1.25, alpha);
  }
`;

interface StarPhysicsProfile {
  granuleAmp: number;
  granuleScale: number;
  spotAmp: number;
  limbPower: number;
  rotSpeed: number;
  oblateness: number;
}

function getStarPhysics(key: string): StarPhysicsProfile {
  switch (key) {
    case 'O':
      return { granuleAmp: 0.08, granuleScale: 4.5, spotAmp: 0.0, limbPower: 0.42, rotSpeed: 0.75, oblateness: 0.91 };
    case 'B':
      return { granuleAmp: 0.1, granuleScale: 5.0, spotAmp: 0.0, limbPower: 0.45, rotSpeed: 0.62, oblateness: 0.94 };
    case 'A':
      return { granuleAmp: 0.14, granuleScale: 5.5, spotAmp: 0.02, limbPower: 0.5, rotSpeed: 0.48, oblateness: 0.97 };
    case 'F':
      return { granuleAmp: 0.42, granuleScale: 6.5, spotAmp: 0.18, limbPower: 0.58, rotSpeed: 0.34, oblateness: 1.0 };
    case 'G':
      return { granuleAmp: 0.68, granuleScale: 7.5, spotAmp: 0.35, limbPower: 0.66, rotSpeed: 0.24, oblateness: 1.0 };
    case 'K':
      return { granuleAmp: 0.82, granuleScale: 5.8, spotAmp: 0.62, limbPower: 0.74, rotSpeed: 0.18, oblateness: 1.0 };
    case 'M':
      return { granuleAmp: 0.95, granuleScale: 4.2, spotAmp: 0.85, limbPower: 0.82, rotSpeed: 0.28, oblateness: 1.0 };
    case 'supergiant':
      // Giant convective super-cells (Betelgeuse-style boiling envelope)
      return { granuleAmp: 1.0, granuleScale: 2.3, spotAmp: 0.45, limbPower: 0.88, rotSpeed: 0.08, oblateness: 1.0 };
    case 'white-dwarf':
      return { granuleAmp: 0.06, granuleScale: 6.0, spotAmp: 0.0, limbPower: 0.38, rotSpeed: 1.15, oblateness: 1.0 };
    default:
      return { granuleAmp: 0.65, granuleScale: 6.5, spotAmp: 0.3, limbPower: 0.65, rotSpeed: 0.25, oblateness: 1.0 };
  }
}

function AnimatedStarSphere({
  radius,
  colorHex,
  physicsKey,
  seed,
  coronaColorHex,
  coronaIntensity = 0.55,
  onClick,
}: {
  radius: number;
  colorHex: string;
  physicsKey: string;
  seed: number;
  coronaColorHex?: string;
  coronaIntensity?: number;
  onClick?: (e: { stopPropagation: () => void }) => void;
}) {
  const starGroupRef = useRef<THREE.Group>(null);
  const starMatRef = useRef<THREE.ShaderMaterial>(null);
  const coronaMatRef = useRef<THREE.ShaderMaterial>(null);
  const profile = getStarPhysics(physicsKey);

  const uniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color(colorHex) },
      uTime: { value: 0 },
      uGranuleAmp: { value: profile.granuleAmp },
      uGranuleScale: { value: profile.granuleScale },
      uSpotAmp: { value: profile.spotAmp },
      uLimbPower: { value: profile.limbPower },
      uSeed: { value: seed },
    }),
    // Keep uniform object identity stable; updated live in useFrame below
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [seed],
  );

  const coronaUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color(coronaColorHex ?? colorHex) },
      uTime: { value: 0 },
      uIntensity: { value: coronaIntensity },
      uSeed: { value: seed },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [seed],
  );

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    if (starGroupRef.current) {
      starGroupRef.current.rotation.y += delta * profile.rotSpeed;
    }
    if (starMatRef.current) {
      starMatRef.current.uniforms.uTime.value = t;
      starMatRef.current.uniforms.uColor.value.set(colorHex);
      starMatRef.current.uniforms.uGranuleAmp.value = profile.granuleAmp;
      starMatRef.current.uniforms.uGranuleScale.value = profile.granuleScale;
      starMatRef.current.uniforms.uSpotAmp.value = profile.spotAmp;
      starMatRef.current.uniforms.uLimbPower.value = profile.limbPower;
    }
    if (coronaMatRef.current) {
      coronaMatRef.current.uniforms.uTime.value = t;
      coronaMatRef.current.uniforms.uColor.value.set(coronaColorHex ?? colorHex);
      coronaMatRef.current.uniforms.uIntensity.value = coronaIntensity;
    }
  });

  return (
    <group>
      <group ref={starGroupRef} scale={[1, profile.oblateness, 1]}>
        <mesh onClick={onClick}>
          <sphereGeometry args={[radius, 40, 40]} />
          <shaderMaterial
            ref={starMatRef}
            uniforms={uniforms}
            vertexShader={STAR_VERTEX_SHADER}
            fragmentShader={STAR_FRAGMENT_SHADER}
          />
        </mesh>
      </group>

      {/* Animated Fresnel Stellar Corona */}
      <mesh>
        <sphereGeometry args={[radius * 1.28, 32, 32]} />
        <shaderMaterial
          ref={coronaMatRef}
          uniforms={coronaUniforms}
          vertexShader={STAR_VERTEX_SHADER}
          fragmentShader={CORONA_FRAGMENT_SHADER}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
        />
      </mesh>
    </group>
  );
}

function SpectralLineupView() {
  const {
    selectedSpectralLetter,
    setSelectedSpectralLetter,
    setInspectorOpen,
  } = useObservatory();

  // Visual radii mapped gently so M dwarf (0.65) and O star (3.1) sit clearly side-by-side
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
            <AnimatedStarSphere
              radius={radius}
              colorHex={starClass.colorHex}
              physicsKey={starClass.letter}
              seed={index + 1.3}
              coronaIntensity={isSelected ? 0.85 : 0.45}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedSpectralLetter(starClass.letter);
                setInspectorOpen(true);
                cosmicSound.playSelectChime(1.4 - index * 0.12);
              }}
            />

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
        <AnimatedStarSphere
          radius={3.4}
          colorHex="#ef4444"
          physicsKey="supergiant"
          seed={11.7}
          coronaIntensity={0.55}
        />
        <Html distanceFactor={36} position={[0, 4.1, 0]} center>
          <div className="px-2 py-0.5 rounded bg-red-950/80 border border-red-400/50 text-red-100 text-xs whitespace-nowrap pointer-events-none">
            Red Supergiant (e.g. Betelgeuse: Cool M, Huge!)
          </div>
        </Html>
      </group>

      <group position={[-4.6, -5.8, -2]}>
        <AnimatedStarSphere
          radius={0.32}
          colorHex="#e0f2fe"
          physicsKey="white-dwarf"
          seed={19.4}
          coronaIntensity={0.75}
        />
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

  const physicsKey = useMemo(() => {
    if (stage.isRemnant === 'white-dwarf' || stage.isRemnant === 'pulsar') {
      return 'white-dwarf';
    }
    if (stage.tempK < 4200 && stage.visualRadius >= 2.2) return 'supergiant';
    if (stage.tempK >= 25000) return 'O';
    if (stage.tempK >= 10000) return 'B';
    if (stage.tempK >= 7000) return 'A';
    if (stage.tempK >= 5500) return 'G';
    if (stage.tempK >= 4000) return 'K';
    return 'M';
  }, [stage.isRemnant, stage.tempK, stage.visualRadius]);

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

  useFrame(({ clock }, delta) => {
    if (pulsarRef.current) {
      pulsarRef.current.rotation.y += delta * 6.5;
      pulsarRef.current.rotation.z = 0.45;
    }
    if (cloudRef.current) {
      cloudRef.current.rotation.y += delta * 0.22;
      const pulse = 1 + Math.sin(clock.getElapsedTime() * 1.4) * 0.04;
      cloudRef.current.scale.setScalar(stage.shellExpansion * pulse);
    }
  });

  return (
    <group>
      {/* Central Evolving Star / Remnant with Live Photosphere & Corona */}
      <AnimatedStarSphere
        radius={stage.visualRadius}
        colorHex={stage.coreColor}
        coronaColorHex={stage.shellColor}
        physicsKey={physicsKey}
        seed={7.2}
        coronaIntensity={0.65}
      />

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
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.4, 0.04, 12, 48]} />
            <meshBasicMaterial color="#7dd3fc" transparent opacity={0.6} />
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
