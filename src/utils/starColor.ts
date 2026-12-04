/**
 * Physically derived star colour from effective temperature.
 *
 * Uses the Planck-locus approximation in sRGB (Tanner Helland's fit of
 * blackbody radiation to display white point). Star colours on screen have
 * always been a rendering compromise — we see the visible spectrum through
 * a logarithmic eye response — but deriving them from temperature means the
 * O→M sequence is continuous and physically ordered rather than hand-picked
 * swatches.
 */
export function blackbodyRgb(kelvin: number): [number, number, number] {
  const t = Math.min(40000, Math.max(1000, kelvin)) / 100;
  let r: number;
  let g: number;
  let b: number;

  if (t <= 66) {
    r = 255;
    g = 99.4708025861 * Math.log(t) - 161.1195681661;
  } else {
    r = 329.698727446 * Math.pow(t - 60, -0.1332047592);
    g = 288.1221695283 * Math.pow(t - 60, -0.0755148492);
  }

  if (t >= 66) b = 255;
  else if (t <= 19) b = 0;
  else b = 138.5177312231 * Math.log(t - 10) - 305.0447927307;

  const clamp = (v: number) => Math.round(Math.min(255, Math.max(0, v)));
  return [clamp(r), clamp(g), clamp(b)];
}

export function blackbodyHex(kelvin: number): string {
  const [r, g, b] = blackbodyRgb(kelvin);
  return `#${[r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}
