import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import App from '../App';

// jsdom has no WebGL2 context, so mock the 3D Canvas viewport container while testing full HUD/state integration
vi.mock('../scenes/CosmosViewport', () => ({
  CosmosViewport: () => <div data-testid="cosmos-webgl-viewport">3D Cosmos Viewport</div>,
}));

describe('Cosmos 4D Observatory App UI Integration', () => {
  it('renders Solar System realm by default and swaps Kid <-> Astrophysicist copy while preserving Saturn (293 moons)', () => {
    render(<App />);

    expect(screen.getByTestId('cosmos-webgl-viewport')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Saturn/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Saturn$/i }));
    expect(screen.getByText(/^293$/)).toBeInTheDocument();
    expect(screen.getByText(/brightest crown of rings/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Astrophysicist/i }));
    expect(screen.getByText(/Low-density gas giant/i)).toBeInTheDocument();
    expect(screen.getByText(/^293$/)).toBeInTheDocument();
  });

  it('switches across Stars, Constellations, Galaxies, and 4D Event Lab with context-aware 4D controls', () => {
    render(<App />);

    // Solar System scrubber supports full outer-planet/comet orbits (> 27,000 days) without modulo wrapping
    const solarSlider = screen.getByLabelText(/Solar System 4D Orbital Time Scrubber/i) as HTMLInputElement;
    fireEvent.change(solarSlider, { target: { value: '30000' } });
    expect(Number(solarSlider.value)).toBe(30000);

    // Stars realm: spectral mode offers explicit Play 4D Lifecycle CTA rather than misleading Pause 4D
    fireEvent.click(screen.getByRole('button', { name: /^Stars$/i }));
    expect(screen.getByRole('button', { name: /Play 4D Lifecycle/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /4D Stellar Lifecycle/i }));
    fireEvent.click(screen.getByRole('button', { name: /Pause 4D/i }));
    expect(screen.getByRole('button', { name: /Play 4D/i })).toBeInTheDocument();

    // Constellations realm
    fireEvent.click(screen.getByRole('button', { name: /^Constellations$/i }));
    expect(screen.getByRole('button', { name: /3D Depth View/i })).toBeInTheDocument();

    // Galaxies realm
    fireEvent.click(screen.getByRole('button', { name: /^Galaxies$/i }));
    expect(screen.getByRole('heading', { name: /Barred Spiral/i })).toBeInTheDocument();

    // 4D Event Lab realm: Solar Storm CME Speed + Galactic Merger/Flyby toggle
    fireEvent.click(screen.getByRole('button', { name: /4D Event Lab/i }));
    expect(screen.getByText(/CME Speed/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Milky Way & Andromeda/i }));
    expect(screen.getByRole('button', { name: /Close Flyby/i })).toBeInTheDocument();
  });

  it('drills into a planet interior from the inspector and returns to orbit', () => {
    render(<App />);

    fireEvent.click(
      screen.getByRole('button', { name: /Drill In: See the Inside of Earth/i }),
    );

    expect(screen.getByRole('heading', { name: /Inside Earth/i })).toBeInTheDocument();
    expect(screen.getByText(/Inner core/i)).toBeInTheDocument();
    expect(screen.queryByRole('complementary', { name: /Cosmic Object Inspector/i })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /Return to orbit/i }));
    expect(
      screen.getByRole('complementary', { name: /Cosmic Object Inspector/i }),
    ).toBeInTheDocument();
  });

  it('starts the star-birth sequence from the Young Explorer guide', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /^Stars$/i }));
    fireEvent.click(
      screen.getByRole('button', { name: /Watch a star being born/i }),
    );

    // The guide must have switched into the lifecycle view at its first stage
    expect(
      screen.getByRole('heading', { name: /Stellar Nursery/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Pause 4D/i })).toBeInTheDocument();
  });

  it('completes a guided Field Trip challenge and increments earned badge count to 1/5', () => {
    window.localStorage.clear();
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Field Trips/i }));
    expect(screen.getByText(/Shield Earth from a Solar Storm/i)).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', {
        name: /Earth’s global magnetic field \(Magnetosphere\)/i,
      }),
    );

    expect(screen.getByText(/Space Weather Guardian/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Field Trips.*1\/5/i })).toBeInTheDocument();
  });
});
