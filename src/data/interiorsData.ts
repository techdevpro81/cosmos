import type { PlanetInterior } from '../types/cosmos';

/**
 * Interior structure models for every selectable Solar System body.
 *
 * Layers are ordered innermost → outermost and each layer's `outerRadiusFraction`
 * is its outer boundary as a fraction of the body's mean radius, so the cutaway
 * is drawn at true radius proportions rather than decorative ones.
 *
 * Gas and ice giants have no solid surface: their layer boundaries are pressure
 * transitions measured against the 1-bar level, which is the convention used here.
 */
export const PLANET_INTERIORS: Record<string, PlanetInterior> = {
  sun: {
    summary:
      'A ball of plasma held together by gravity, powered by hydrogen fusion in the core.',
    layers: [
      {
        id: 'sun-core',
        name: 'Core',
        outerRadiusFraction: 0.25,
        state: 'plasma',
        tempLabel: '~15,700,000 K',
        composition: 'Hydrogen fusing into helium (proton–proton chain)',
        color: '#fff7ae',
        copy: {
          kid: 'The Sun’s engine room! Here hydrogen smashes together to make helium and releases the light that reaches your eyes.',
          adult: 'Fusion region where 600 million tonnes of hydrogen convert to helium every second, releasing 3.8×10²⁶ W.',
        },
      },
      {
        id: 'sun-radiative',
        name: 'Radiative zone',
        outerRadiusFraction: 0.7,
        state: 'plasma',
        tempLabel: '2,000,000 – 7,000,000 K',
        composition: 'Dense plasma; energy carried outward by photons',
        color: '#ffd166',
        copy: {
          kid: 'Light bounces around here for thousands of years before it can escape — the sunshine on your face is very old!',
          adult: 'Energy diffuses outward as photons over ~10⁵ years; steep temperature and density gradients prevent convection.',
        },
      },
      {
        id: 'sun-convective',
        name: 'Convective zone',
        outerRadiusFraction: 0.98,
        state: 'plasma',
        tempLabel: '~5,800 – 2,000,000 K',
        composition: 'Boiling plasma cells (granulation)',
        color: '#f97316',
        copy: {
          kid: 'Giant bubbles of hot gas rise and sink here, like a pot of soup boiling on the stove.',
          adult: 'Overshooting convection transports heat mechanically; granules ~1,000 km across turn over in minutes.',
        },
      },
      {
        id: 'sun-photosphere',
        name: 'Photosphere',
        outerRadiusFraction: 1,
        state: 'plasma',
        tempLabel: '~5,772 K',
        composition: 'Visible surface; sunspots, flares and CME launch site',
        color: '#fbbf24',
        copy: {
          kid: 'This is the bright surface you can see — but never look straight at it! It is where sunspots and solar storms begin.',
          adult: 'Effective temperature 5,772 K defines the visible disk; magnetic reconnection here drives flares and CMEs.',
        },
      },
    ],
  },

  mercury: {
    summary:
      'An iron-rich world whose core fills most of the planet — proportionally the largest in the Solar System.',
    layers: [
      {
        id: 'mercury-core',
        name: 'Iron core',
        outerRadiusFraction: 0.83,
        state: 'liquid',
        tempLabel: '~1,700 – 2,000 K',
        composition: 'Iron–nickel, partly molten outer core with a possible solid inner core',
        color: '#f59e0b',
        copy: {
          kid: 'Mercury is almost all metal inside! Its giant iron heart takes up more than 4/5 of the whole planet.',
          adult: 'Core radius ~2,020 km (≈85% of planetary radius), the highest core fraction of any planet; generates a weak dipole.',
        },
      },
      {
        id: 'mercury-mantle',
        name: 'Silicate mantle',
        outerRadiusFraction: 0.97,
        state: 'solid',
        tempLabel: '~700 – 1,700 K',
        composition: 'Magnesium-iron silicate rock',
        color: '#8d6e63',
        copy: {
          kid: 'A thin rocky shell wraps the metal — like a chocolate coating on a giant metal marble.',
          adult: 'Thin silicate shell (~400 km) over the core, consistent with a giant-impact stripping event.',
        },
      },
      {
        id: 'mercury-crust',
        name: 'Crust',
        outerRadiusFraction: 1,
        state: 'solid',
        tempLabel: '−173 to 427 °C at surface',
        composition: 'Basaltic rock, sulfur-rich deposits',
        color: '#a8a29e',
        copy: {
          kid: 'The grey, cratered skin we see — scrunched up as the planet shrank when its core cooled.',
          adult: 'Thin basaltic crust (<40 km) with lobate scarps recording ~7 km of global radial contraction.',
        },
      },
    ],
  },

  venus: {
    summary:
      'A rocky world like Earth but with no plate tectonics to vent its heat.',
    layers: [
      {
        id: 'venus-core',
        name: 'Iron core',
        outerRadiusFraction: 0.55,
        state: 'liquid',
        tempLabel: '~4,000 K',
        composition: 'Iron–nickel, probably entirely liquid',
        color: '#f59e0b',
        copy: {
          kid: 'A hot metal ball at the centre, almost the same size as Earth’s core.',
          adult: 'Liquid iron–nickel core with no detected geodynamo; slow rotation limits dynamo action.',
        },
      },
      {
        id: 'venus-mantle',
        name: 'Silicate mantle',
        outerRadiusFraction: 0.96,
        state: 'plastic',
        tempLabel: '~1,200 – 4,000 K',
        composition: 'Hot silicate rock, slowly convecting',
        color: '#b45309',
        copy: {
          kid: 'Huge currents of hot rock ooze around inside, pushing heat toward the surface.',
          adult: 'Convecting silicate mantle showing episodic lid overturn rather than plate tectonics.',
        },
      },
      {
        id: 'venus-crust',
        name: 'Crust',
        outerRadiusFraction: 1,
        state: 'solid',
        tempLabel: '~465 °C at surface',
        composition: 'Basaltic rock under a crushing CO₂ atmosphere',
        color: '#d97706',
        copy: {
          kid: 'A hot stone crust hidden under those thick yellow clouds — hot enough to melt lead.',
          adult: '~30 km basaltic crust at 92 bar; surface temperature 737 K from a runaway greenhouse.',
        },
      },
    ],
  },

  earth: {
    summary:
      'The only body whose interior is mapped in detail — by seismology, not by guessing.',
    layers: [
      {
        id: 'earth-inner-core',
        name: 'Inner core',
        outerRadiusFraction: 0.19,
        state: 'solid',
        tempLabel: '~5,400 K',
        composition: 'Crystalline iron–nickel, kept solid by immense pressure',
        color: '#fef3c7',
        copy: {
          kid: 'A metal ball hotter than the surface of the Sun, squeezed so hard it stays solid.',
          adult: 'Solid iron–nickel inner core (r ≈ 1,220 km) at ~330 GPa, growing as the core slowly freezes.',
        },
      },
      {
        id: 'earth-outer-core',
        name: 'Outer core',
        outerRadiusFraction: 0.55,
        state: 'liquid',
        tempLabel: '~4,000 – 5,700 K',
        composition: 'Liquid iron–nickel; electric currents generate the magnetic field',
        color: '#fbbf24',
        copy: {
          kid: 'Swirling liquid metal here makes Earth’s invisible magnetic shield, which deflects solar storms.',
          adult: 'Liquid iron alloy convecting at ~0.05 mm/s drives the geodynamo responsible for the magnetosphere.',
        },
      },
      {
        id: 'earth-mantle',
        name: 'Mantle',
        outerRadiusFraction: 0.99,
        state: 'plastic',
        tempLabel: '~1,000 – 3,700 K',
        composition: 'Solid silicate rock that flows over millions of years',
        color: '#b45309',
        copy: {
          kid: 'Rock so slowly soft that it oozes like very thick honey — this is what moves the continents.',
          adult: 'Peridotite mantle to 2,890 km; sub-solidus convection cells drive plate tectonics.',
        },
      },
      {
        id: 'earth-crust',
        name: 'Crust',
        outerRadiusFraction: 1,
        state: 'solid',
        tempLabel: '~0 – 400 °C',
        composition: 'Continental granite and oceanic basalt',
        color: '#3f6212',
        copy: {
          kid: 'The thin skin we live on — only about as thick, relatively, as the peel of an apple.',
          adult: '5–70 km crust: ~0.5% of Earth’s radius, recycled by subduction at plate boundaries.',
        },
      },
    ],
  },

  mars: {
    summary:
      'Half core by radius, with the thinnest crust of the rocky planets.',
    layers: [
      {
        id: 'mars-core',
        name: 'Core',
        outerRadiusFraction: 0.54,
        state: 'liquid',
        tempLabel: '~1,800 K',
        composition: 'Liquid iron–nickel–sulfur, lower density than Earth’s core',
        color: '#f59e0b',
        copy: {
          kid: 'A partly molten metal core that has mostly cooled — which is why Mars lost its magnetic shield.',
          adult: 'Sulfur-rich liquid core (r ≈ 1,830 km) from InSight seismic data; no active dynamo today.',
        },
      },
      {
        id: 'mars-mantle',
        name: 'Mantle',
        outerRadiusFraction: 0.96,
        state: 'solid',
        tempLabel: '~800 – 1,800 K',
        composition: 'Silicate rock, richer in iron than Earth’s mantle',
        color: '#b45309',
        copy: {
          kid: 'A thick layer of reddish rock — the source of the rusty dust that gives Mars its colour.',
          adult: 'Fe-rich silicate mantle; Marsquake data indicate a thicker lithosphere than Earth’s.',
        },
      },
      {
        id: 'mars-crust',
        name: 'Crust',
        outerRadiusFraction: 1,
        state: 'solid',
        tempLabel: '−140 to 20 °C at surface',
        composition: 'Basaltic rock, iron-oxide dust, buried ice',
        color: '#c2410c',
        copy: {
          kid: 'A rusty, broken crust with the tallest volcano and deepest canyon in the Solar System.',
          adult: '24–72 km crust (thicker under Tharsis); global dichotomy reflects a ~4 Gyr old impact.',
        },
      },
    ],
  },

  jupiter: {
    summary:
      'No surface at all — pressure turns hydrogen into a liquid metal before you reach any core.',
    layers: [
      {
        id: 'jupiter-core',
        name: 'Dilute core',
        outerRadiusFraction: 0.2,
        state: 'supercritical',
        tempLabel: '~20,000 K',
        composition: 'Rock and ice mixed with hydrogen; probably partly dissolved',
        color: '#fde68a',
        copy: {
          kid: 'A fuzzy rocky seed, maybe a few times Earth’s size — but it may not have a sharp edge at all.',
          adult: 'Likely a dilute, partially eroded core of 10–25 Earth masses per Juno gravity data.',
        },
      },
      {
        id: 'jupiter-metallic',
        name: 'Metallic hydrogen',
        outerRadiusFraction: 0.78,
        state: 'liquid',
        tempLabel: '~10,000 – 20,000 K',
        composition: 'Hydrogen squeezed into a liquid metal that conducts electricity',
        color: '#7c3aed',
        copy: {
          kid: 'Hydrogen squashed so hard it turns into shiny metal — this ocean of metal makes Jupiter’s enormous magnetic field.',
          adult: 'Pressure-ionised hydrogen above ~100 GPa; the resulting dynamo drives a 4.3 gauss equatorial field.',
        },
      },
      {
        id: 'jupiter-molecular',
        name: 'Molecular hydrogen',
        outerRadiusFraction: 0.97,
        state: 'liquid',
        tempLabel: '~2,000 – 10,000 K',
        composition: 'Liquid hydrogen and helium, no solid boundary',
        color: '#60a5fa',
        copy: {
          kid: 'A deep ocean with no floor — the gas gets thicker and thicker until it is a liquid.',
          adult: 'Gradual transition from molecular to metallic hydrogen; helium rain depletes the outer envelope.',
        },
      },
      {
        id: 'jupiter-atmosphere',
        name: 'Atmosphere',
        outerRadiusFraction: 1,
        state: 'gas',
        tempLabel: '~165 K at the 1-bar level',
        composition: '89% hydrogen, 10% helium, ammonia and water clouds',
        color: '#dbeafe',
        copy: {
          kid: 'The familiar striped cloud tops, including the Great Red Spot — its biggest storm.',
          adult: 'Zonal jets and ammonia cloud decks; the 1-bar level is treated as the notional surface.',
        },
      },
    ],
  },

  saturn: {
    summary:
      'The least dense planet — lighter than water, with a proportionally smaller metallic hydrogen zone than Jupiter.',
    layers: [
      {
        id: 'saturn-core',
        name: 'Rocky core',
        outerRadiusFraction: 0.2,
        state: 'supercritical',
        tempLabel: '~12,000 K',
        composition: 'Rock and ice, roughly 15–18 Earth masses',
        color: '#fde68a',
        copy: {
          kid: 'A small heavy centre, wrapped in so much light gas that the whole planet could float in water.',
          adult: 'Core of ~15 M⊕ surrounded by a thick helium-depleted envelope; mean density 0.687 g/cm³.',
        },
      },
      {
        id: 'saturn-metallic',
        name: 'Metallic hydrogen',
        outerRadiusFraction: 0.62,
        state: 'liquid',
        tempLabel: '~8,000 – 12,000 K',
        composition: 'Pressure-ionised hydrogen, source of the magnetic field',
        color: '#c4b5fd',
        copy: {
          kid: 'Squashed hydrogen metal here makes a magnetic field that lines up almost exactly with Saturn’s spin axis.',
          adult: 'Metallic hydrogen layer with an unusually axisymmetric dynamo — a long-standing puzzle.',
        },
      },
      {
        id: 'saturn-molecular',
        name: 'Liquid hydrogen',
        outerRadiusFraction: 0.96,
        state: 'liquid',
        tempLabel: '~2,000 – 8,000 K',
        composition: 'Liquid molecular hydrogen and helium',
        color: '#93c5fd',
        copy: {
          kid: 'An endless ocean of cold liquid hydrogen with helium raining down through it.',
          adult: 'Helium rain depletes the outer envelope and releases latent heat, helping explain Saturn’s excess luminosity.',
        },
      },
      {
        id: 'saturn-atmosphere',
        name: 'Atmosphere',
        outerRadiusFraction: 1,
        state: 'gas',
        tempLabel: '~134 K at the 1-bar level',
        composition: '96% hydrogen, 3% helium, ammonia haze',
        color: '#e0f2fe',
        copy: {
          kid: 'The pale gold cloud tops — plus those famous rings, which float far above the “surface”.',
          adult: 'Hazy ammonia upper troposphere; rings orbit between ~66,900 and ~140,200 km from the centre.',
        },
      },
    ],
  },

  uranus: {
    summary:
      'An ice giant: most of its mass is a hot, dense fluid of water, ammonia and methane rather than gas.',
    layers: [
      {
        id: 'uranus-core',
        name: 'Rocky core',
        outerRadiusFraction: 0.2,
        state: 'solid',
        tempLabel: '~5,000 K',
        composition: 'Rock and metal, roughly one Earth mass',
        color: '#fde68a',
        copy: {
          kid: 'A rocky middle about the size of Earth, buried under a deep hot ocean.',
          adult: 'Core of ~0.5–1.5 M⊕; interior models remain degenerate between rock and ice fractions.',
        },
      },
      {
        id: 'uranus-mantle',
        name: 'Icy mantle',
        outerRadiusFraction: 0.8,
        state: 'supercritical',
        tempLabel: '~2,000 – 5,000 K',
        composition: 'Hot, dense water–ammonia–methane fluid ("ice" in name only)',
        color: '#67e8f9',
        copy: {
          kid: 'Not ice like in your freezer — a scorching hot soup of water and ammonia squeezed into a strange slush.',
          adult: 'Supercritical water–ammonia ocean; ionic water may generate the offset, tilted magnetic field.',
        },
      },
      {
        id: 'uranus-atmosphere',
        name: 'Atmosphere',
        outerRadiusFraction: 1,
        state: 'gas',
        tempLabel: '~76 K at the 1-bar level',
        composition: '83% hydrogen, 15% helium, 2% methane',
        color: '#a5f3fc',
        copy: {
          kid: 'Methane gas soaks up red light, which is why Uranus looks calm and blue-green.',
          adult: 'Methane absorption gives the cyan hue; the coldest measured planetary atmosphere (49 K at the tropopause).',
        },
      },
    ],
  },

  neptune: {
    summary:
      'The densest giant planet, with an internal heat source driving the fastest winds in the Solar System.',
    layers: [
      {
        id: 'neptune-core',
        name: 'Rocky core',
        outerRadiusFraction: 0.22,
        state: 'solid',
        tempLabel: '~5,200 K',
        composition: 'Rock and iron, somewhat larger than Earth’s mass',
        color: '#fde68a',
        copy: {
          kid: 'A heavy rocky centre, wrapped in an ocean of hot slush.',
          adult: 'Core of ~1.2 M⊕; total heat flux exceeds absorbed sunlight by a factor of ~2.6.',
        },
      },
      {
        id: 'neptune-mantle',
        name: 'Icy mantle',
        outerRadiusFraction: 0.8,
        state: 'supercritical',
        tempLabel: '~2,000 – 5,200 K',
        composition: 'Water, ammonia and methane fluid with a possible diamond mantle',
        color: '#38bdf8',
        copy: {
          kid: 'A hot, slushy ocean where carbon may be squeezed into diamonds that sink like hail.',
          adult: 'Supercritical water–ammonia ocean; high pressure may precipitate diamond at the mantle boundary.',
        },
      },
      {
        id: 'neptune-atmosphere',
        name: 'Atmosphere',
        outerRadiusFraction: 1,
        state: 'gas',
        tempLabel: '~72 K at the 1-bar level',
        composition: '80% hydrogen, 19% helium, 1.5% methane',
        color: '#60a5fa',
        copy: {
          kid: 'Deep blue methane clouds racing at 2,100 km/h — the fastest winds anywhere in the Solar System.',
          adult: 'Supersonic zonal winds to ~2,100 km/h; dark vortices form and dissipate over a few years.',
        },
      },
    ],
  },

  pluto: {
    summary:
      'A differentiated dwarf planet: rock inside, water ice outside, with a nitrogen-ice cap on top.',
    layers: [
      {
        id: 'pluto-core',
        name: 'Rocky core',
        outerRadiusFraction: 0.7,
        state: 'solid',
        tempLabel: '~1,000 K',
        composition: 'Silicate rock with some iron, possibly still warm from radioactive decay',
        color: '#78716c',
        copy: {
          kid: 'A big rocky heart — most of Pluto is stone, not ice.',
          adult: 'Rock-dominated core (~70% of radius) retaining enough heat for a subsurface ocean.',
        },
      },
      {
        id: 'pluto-mantle',
        name: 'Water-ice mantle',
        outerRadiusFraction: 0.95,
        state: 'solid',
        tempLabel: '~170 – 280 K',
        composition: 'Water ice, possibly a liquid ocean at depth',
        color: '#7dd3fc',
        copy: {
          kid: 'A thick shell of ice that may hide a slushy ocean underneath, like Europa.',
          adult: 'Water-ice shell; a possible ammonia-rich subsurface ocean is favoured by Sputnik Planitia’s alignment.',
        },
      },
      {
        id: 'pluto-crust',
        name: 'Surface ices',
        outerRadiusFraction: 1,
        state: 'solid',
        tempLabel: '~40 K at surface',
        composition: 'Nitrogen, methane and carbon-monoxide ices',
        color: '#e2e8f0',
        copy: {
          kid: 'A frosty coating of nitrogen ice — the famous heart-shaped glacier Tombaugh Regio.',
          adult: 'Volatile N₂/CH₄/CO ice veneer; Sputnik Planitia’s convecting nitrogen glacier is ~1 km deep.',
        },
      },
    ],
  },

  comet: {
    summary:
      'Not a planet but a rubble pile: dust and ice glued together, with no layers in the planetary sense.',
    layers: [
      {
        id: 'comet-core',
        name: 'Rocky refractory core',
        outerRadiusFraction: 0.6,
        state: 'solid',
        tempLabel: '~10 – 100 K',
        composition: 'Aggregated silicate and carbonaceous dust grains',
        color: '#57534e',
        copy: {
          kid: 'A lump of dust and grit at the middle, left over from the birth of the Solar System.',
          adult: 'Refractory dust aggregate ( chondritic ), undifferentiated since accretion 4.57 Gyr ago.',
        },
      },
      {
        id: 'comet-ice',
        name: 'Ice matrix',
        outerRadiusFraction: 0.9,
        state: 'solid',
        tempLabel: '~30 – 100 K',
        composition: 'Water ice with CO₂, CO and methane clathrates',
        color: '#93c5fd',
        copy: {
          kid: 'Dirty ice that turns straight into gas when the comet gets close to the Sun — that is the tail!',
          adult: 'Volatile ice matrix sublimating at perihelion; CO₂ and water drive distinct activity regimes.',
        },
      },
      {
        id: 'comet-crust',
        name: 'Dust mantle',
        outerRadiusFraction: 1,
        state: 'solid',
        tempLabel: '~200 – 400 K when sunlit',
        composition: 'Refractory dust crust, patchy and fractured',
        color: '#78716c',
        copy: {
          kid: 'A crunchy dark crust that cracks open in jets, blasting dust and gas into space.',
          adult: 'Thermally processed refractory mantle; pit and jet morphology mapped by Rosetta at 67P.',
        },
      },
    ],
  },
};

export function getInterior(bodyId: string): PlanetInterior | undefined {
  return PLANET_INTERIORS[bodyId];
}
