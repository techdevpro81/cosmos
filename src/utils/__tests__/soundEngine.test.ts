import { describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { SOLAR_BODIES } from '../../data/solarSystemData';
import {
  getProceduralBodyTexture,
  getProceduralRingTexture,
} from '../proceduralTextures';
import { CosmicSoundEngine } from '../soundEngine';

describe('Clean-Room Procedural Textures & Web Audio Synthesizer', () => {
  it('safely no-ops all CosmicSoundEngine calls when AudioContext is unavailable', () => {
    const engine = new CosmicSoundEngine();
    expect(() => {
      engine.setEnabled(true);
      engine.playSelectChime(1.2);
      engine.playSolarStorm();
      engine.playSupernova();
      engine.playPulsarPulse();
      engine.setEnabled(false);
    }).not.toThrow();
  });

  it('synthesizes audio nodes when enabled with a valid AudioContext and mutes cleanly', () => {
    const createOscillator = vi.fn(() => ({
      type: 'sine',
      frequency: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
      connect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
    }));
    const createGain = vi.fn(() => ({
      gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn() },
      connect: vi.fn(),
    }));
    const createBuffer = vi.fn(() => ({
      getChannelData: () => new Float32Array(256),
    }));
    const createBufferSource = vi.fn(() => ({
      buffer: null,
      connect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
    }));
    const createBiquadFilter = vi.fn(() => ({
      type: 'bandpass',
      frequency: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
      Q: { value: 1 },
      connect: vi.fn(),
    }));

    class FakeAudioContext {
      currentTime = 0;
      sampleRate = 44100;
      state = 'running';
      destination = {};
      resume = vi.fn();
      createOscillator = createOscillator;
      createGain = createGain;
      createBuffer = createBuffer;
      createBufferSource = createBufferSource;
      createBiquadFilter = createBiquadFilter;
    }

    const engine = new CosmicSoundEngine(() => new FakeAudioContext() as unknown as AudioContext);
    engine.setEnabled(true);
    engine.playSelectChime(1.0);
    expect(createOscillator).toHaveBeenCalledTimes(2);

    engine.setEnabled(false);
    engine.playSelectChime(1.0);
    expect(createOscillator).toHaveBeenCalledTimes(2);
  });

  it('generates and caches deterministic Three.js textures for all Solar System bodies and rings', () => {
    SOLAR_BODIES.forEach((body) => {
      const tex1 = getProceduralBodyTexture(body.id);
      const tex2 = getProceduralBodyTexture(body.id);
      expect(tex1).toBeInstanceOf(THREE.Texture);
      expect(tex1).toBe(tex2);
    });

    const saturnRing = getProceduralRingTexture('saturn');
    expect(saturnRing).toBeInstanceOf(THREE.Texture);
  });

  it('catches rejected Promises from AudioContext.resume() without unhandled rejections', async () => {
    const resume = vi.fn(() => Promise.reject(new Error('Autoplay blocked')));
    const engine = new CosmicSoundEngine(
      () =>
        ({
          state: 'suspended',
          resume,
        }) as unknown as AudioContext,
    );
    engine.setEnabled(true);
    await Promise.resolve();
    expect(resume).toHaveBeenCalledTimes(1);
  });
});
