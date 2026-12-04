import { describe, expect, it } from 'vitest';
import { blackbodyHex, blackbodyRgb } from '../starColor';

describe('blackbody star colour', () => {
  it('reddens as temperature falls', () => {
    const [hotR, , hotB] = blackbodyRgb(38000);
    expect(hotB).toBeGreaterThan(hotR);

    const [coolR, , coolB] = blackbodyRgb(3100);
    expect(coolR).toBeGreaterThan(coolB);
  });

  it('increases blue output monotonically with temperature', () => {
    const blues = [3100, 4400, 5778, 9000, 18000, 38000].map(
      (k) => blackbodyRgb(k)[2],
    );
    for (let i = 1; i < blues.length; i += 1) {
      expect(blues[i]).toBeGreaterThanOrEqual(blues[i - 1]);
    }
  });

  it('renders the Sun as a warm white, not a pure yellow', () => {
    const hex = blackbodyHex(5778);
    expect(hex).toMatch(/^#[0-9a-f]{6}$/);
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    expect(r).toBe(255);
    expect(g).toBeGreaterThan(200);
    expect(b).toBeGreaterThan(200);
    expect(b).toBeLessThan(g);
  });

  it('clamps extremes instead of producing invalid hex', () => {
    for (const k of [0, 500, 100000]) {
      expect(blackbodyHex(k)).toMatch(/^#[0-9a-f]{6}$/);
    }
  });
});
