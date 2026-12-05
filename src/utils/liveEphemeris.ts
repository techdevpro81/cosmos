import * as Astronomy from 'astronomy-engine';

export type PlanetaryEventCategory =
  | 'opposition'
  | 'elongation'
  | 'eclipse'
  | 'season';

export interface UpcomingPlanetaryEvent {
  id: string;
  title: string;
  category: PlanetaryEventCategory;
  date: Date;
  daysUntil: number;
  bodyId: string;
  kidSummary: string;
  adultSummary: string;
}

const PLANET_BODY_MAP: Record<string, Astronomy.Body> = {
  mercury: Astronomy.Body.Mercury,
  venus: Astronomy.Body.Venus,
  earth: Astronomy.Body.Earth,
  mars: Astronomy.Body.Mars,
  jupiter: Astronomy.Body.Jupiter,
  saturn: Astronomy.Body.Saturn,
  uranus: Astronomy.Body.Uranus,
  neptune: Astronomy.Body.Neptune,
  pluto: Astronomy.Body.Pluto,
};

/**
 * Returns real heliocentric ecliptic longitudes (radians) for all major planets
 * and Pluto at the given UTC Date using the MIT-licensed astronomy-engine (VSOP87).
 */
export function getLiveHeliocentricAnglesRad(
  date: Date = new Date(),
): Record<string, number> {
  const angles: Record<string, number> = {};
  for (const [id, body] of Object.entries(PLANET_BODY_MAP)) {
    const vec = Astronomy.HelioVector(body, date);
    angles[id] = Math.atan2(vec.y, vec.x);
  }
  return angles;
}

/**
 * Computes real upcoming planetary & sky events (oppositions, max elongations,
 * solar/lunar eclipses, and equinoxes/solstices) offline using astronomy-engine.
 */
export function getUpcomingPlanetaryEvents(
  fromDate: Date = new Date(),
): UpcomingPlanetaryEvent[] {
  const nowMs = fromDate.getTime();
  const daysFromNow = (d: Date) =>
    Math.max(0, Math.round((d.getTime() - nowMs) / 86_400_000));

  const events: UpcomingPlanetaryEvent[] = [];

  // 1. Planetary Oppositions (Mars, Jupiter, Saturn)
  const oppositions: {
    id: string;
    body: Astronomy.Body;
    name: string;
    kid: string;
  }[] = [
    {
      id: 'mars',
      body: Astronomy.Body.Mars,
      name: 'Mars Opposition',
      kid: 'Earth passes right between the Sun and Mars, making Mars look extra bright and rusty-red all night!',
    },
    {
      id: 'jupiter',
      body: Astronomy.Body.Jupiter,
      name: 'Jupiter Opposition',
      kid: 'Jupiter lines up opposite the Sun, shining at its brightest of the whole year!',
    },
    {
      id: 'saturn',
      body: Astronomy.Body.Saturn,
      name: 'Saturn Opposition',
      kid: 'Saturn is directly opposite the Sun in our sky—prime time to spot its golden rings!',
    },
  ];

  for (const op of oppositions) {
    const astroTime = Astronomy.SearchRelativeLongitude(op.body, 180, fromDate);
    const d = astroTime.date;
    events.push({
      id: `opp-${op.id}`,
      title: op.name,
      category: 'opposition',
      date: d,
      daysUntil: daysFromNow(d),
      bodyId: op.id,
      kidSummary: op.kid,
      adultSummary: `Heliocentric longitude alignment (Δλ = 180°) placing ${op.name.split(' ')[0]} at minimum Earth distance and peak opposition brightness.`,
    });
  }

  // 2. Venus Greatest Elongation
  const venusElong = Astronomy.SearchMaxElongation(
    Astronomy.Body.Venus,
    fromDate,
  );
  const venusDate = venusElong.time.date;
  events.push({
    id: 'elong-venus',
    title: `Venus Max ${venusElong.visibility === 'morning' ? 'Morning' : 'Evening'} Elongation`,
    category: 'elongation',
    date: venusDate,
    daysUntil: daysFromNow(venusDate),
    bodyId: 'venus',
    kidSummary: `Venus reaches its widest angle from the Sun, shining like a bright jewel in the ${venusElong.visibility} sky!`,
    adultSummary: `Greatest ${venusElong.visibility} elongation at ${venusElong.elongation.toFixed(1)}° angular separation from the Sun.`,
  });

  // 3. Next Global Solar Eclipse
  const solarEc = Astronomy.SearchGlobalSolarEclipse(fromDate);
  const solarDate = solarEc.peak.date;
  const solarKind = String(solarEc.kind);
  events.push({
    id: 'eclipse-solar',
    title: `${solarKind} Solar Eclipse`,
    category: 'eclipse',
    date: solarDate,
    daysUntil: daysFromNow(solarDate),
    bodyId: 'sun',
    kidSummary:
      'The Moon slides directly in front of the Sun, casting a dramatic shadow across Earth!',
    adultSummary: `Global ${solarKind.toLowerCase()} solar eclipse peak (shadow axis distance ${Math.round(solarEc.distance).toLocaleString()} km from geocenter).`,
  });

  // 4. Next Lunar Eclipse
  const lunarEc = Astronomy.SearchLunarEclipse(fromDate);
  const lunarDate = lunarEc.peak.date;
  const lunarKind = String(lunarEc.kind);
  events.push({
    id: 'eclipse-lunar',
    title: `${lunarKind} Lunar Eclipse`,
    category: 'eclipse',
    date: lunarDate,
    daysUntil: daysFromNow(lunarDate),
    bodyId: 'earth',
    kidSummary:
      'Earth passes between the Sun and Moon, painting the Full Moon with a coppery shadow!',
    adultSummary: `${lunarKind} lunar eclipse peak (obscuration ${(lunarEc.obscuration * 100).toFixed(0)}%).`,
  });

  // 5. Next Equinox / Solstice
  const year = fromDate.getUTCFullYear();
  const s1 = Astronomy.Seasons(year);
  const s2 = Astronomy.Seasons(year + 1);
  const seasonCandidates: { label: string; time: Astronomy.AstroTime }[] = [
    { label: 'March Equinox', time: s1.mar_equinox },
    { label: 'June Solstice', time: s1.jun_solstice },
    { label: 'September Equinox', time: s1.sep_equinox },
    { label: 'December Solstice', time: s1.dec_solstice },
    { label: 'March Equinox', time: s2.mar_equinox },
    { label: 'June Solstice', time: s2.jun_solstice },
  ];
  const nextSeason = seasonCandidates.find(
    (s) => s.time.date.getTime() > nowMs,
  );
  if (nextSeason) {
    const d = nextSeason.time.date;
    events.push({
      id: 'next-season',
      title: nextSeason.label,
      category: 'season',
      date: d,
      daysUntil: daysFromNow(d),
      bodyId: 'earth',
      kidSummary:
        'Earth’s 23.4° tilt reaches a seasonal turning point, changing daylight hours around the globe!',
      adultSummary: `Exact astronomical ${nextSeason.label.toLowerCase()} (solar ecliptic longitude milestone).`,
    });
  }

  return events.sort((a, b) => a.date.getTime() - b.date.getTime());
}
