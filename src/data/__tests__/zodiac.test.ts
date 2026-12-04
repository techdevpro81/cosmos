import { describe, expect, it } from 'vitest';
import { ZODIAC_SIGNS } from '../zodiacData';

const EXPECTED = [
  'Aries',
  'Taurus',
  'Gemini',
  'Cancer',
  'Leo',
  'Virgo',
  'Libra',
  'Scorpius',
  'Sagittarius',
  'Capricornus',
  'Aquarius',
  'Pisces',
];

const GLYPHS = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];

describe('zodiac constellations', () => {
  it('contains all twelve signs in ecliptic order', () => {
    expect(ZODIAC_SIGNS).toHaveLength(12);
    expect(ZODIAC_SIGNS.map((s) => s.name)).toEqual(EXPECTED);
    expect(ZODIAC_SIGNS.map((s) => s.symbol)).toEqual(GLYPHS);
  });

  it('assigns each sign its 30° ecliptic sector', () => {
    ZODIAC_SIGNS.forEach((sign, index) => {
      // Midpoint of the sign's sector: Aries 0–30° → 15°, Taurus 30–60° → 45°
      expect(sign.eclipticLonDeg).toBe(15 + index * 30);
      expect(sign.dateRange).toMatch(/\w{3} \d{1,2} – \w{3} \d{1,2}/);
    });
  });

  it('draws every sign from real, in-range star coordinates', () => {
    for (const sign of ZODIAC_SIGNS) {
      expect(sign.stars.length, `${sign.name} star count`).toBeGreaterThanOrEqual(4);
      for (const star of sign.stars) {
        expect(star.raDeg, `${star.name} RA`).toBeGreaterThanOrEqual(0);
        expect(star.raDeg, `${star.name} RA`).toBeLessThan(360);
        expect(star.decDeg, `${star.name} Dec`).toBeGreaterThanOrEqual(-90);
        expect(star.decDeg, `${star.name} Dec`).toBeLessThanOrEqual(90);
        expect(star.distanceLy).toBeGreaterThan(0);
        expect(star.magnitude).toBeGreaterThan(-2);
        expect(star.magnitude).toBeLessThan(7);
      }
    }
  });

  it('only connects stars that exist in the same sign', () => {
    for (const sign of ZODIAC_SIGNS) {
      const ids = new Set(sign.stars.map((s) => s.id));
      expect(sign.lines.length, `${sign.name} lines`).toBeGreaterThanOrEqual(3);
      for (const [a, b] of sign.lines) {
        expect(ids.has(a), `${sign.name}: ${a}`).toBe(true);
        expect(ids.has(b), `${sign.name}: ${b}`).toBe(true);
      }
    }
  });

  it('places each sign’s brightest star on its true coordinates', () => {
    const bright = (signName: string) => {
      const sign = ZODIAC_SIGNS.find((s) => s.name === signName)!;
      return [...sign.stars].sort((a, b) => a.magnitude - b.magnitude)[0];
    };

    const aldebaran = bright('Taurus');
    expect(aldebaran.name).toBe('Aldebaran');
    expect(aldebaran.raDeg).toBeCloseTo(68.98, 1);

    const regulus = bright('Leo');
    expect(regulus.name).toBe('Regulus');
    expect(regulus.raDeg).toBeCloseTo(152.09, 1);

    const spica = bright('Virgo');
    expect(spica.name).toBe('Spica');
    expect(spica.decDeg).toBeCloseTo(-11.16, 1);

    const antares = bright('Scorpius');
    expect(antares.name).toBe('Antares');
    expect(antares.raDeg).toBeCloseTo(247.4, 1);

    const nunki = ZODIAC_SIGNS.find((s) => s.name === 'Sagittarius')!.stars.find(
      (s) => s.name === 'Nunki',
    );
    expect(nunki?.decDeg).toBeCloseTo(-26.3, 1);
  });

  it('keeps every sign compact on the sky across the 0°/360° RA seam', () => {
    // Pisces straddles RA 0h, so a naive averaging of 343° and 26° lands ~70° away
    // and smears the figure across the sky. Measured from the circular mean, every
    // star of a sign must sit inside a small patch.
    for (const sign of ZODIAC_SIGNS) {
      const sx = sign.stars.reduce(
        (acc, s) => acc + Math.cos((s.raDeg * Math.PI) / 180),
        0,
      );
      const sy = sign.stars.reduce(
        (acc, s) => acc + Math.sin((s.raDeg * Math.PI) / 180),
        0,
      );
      const meanRa = (Math.atan2(sy, sx) * 180) / Math.PI;

      for (const star of sign.stars) {
        let delta = star.raDeg - meanRa;
        while (delta > 180) delta -= 360;
        while (delta < -180) delta += 360;
        // Pisces is a genuinely sprawling sign — its two fish are ~35° apart —
        // but a seam-smear puts stars 70°+ out, so 45° still catches the bug.
        expect(
          Math.abs(delta),
          `${sign.name}/${star.name} is ${delta.toFixed(1)}° from the sign centre`,
        ).toBeLessThan(45);
      }
    }
  });
});
