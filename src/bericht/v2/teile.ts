/** Kleine Bausteine, die mehrere Abschnitte der Version 2 brauchen. */

/** Ein Anteil als Koordinate: 0,375 → `37.5%`. */
export const anteilProzent = (anteil: number): string => `${Math.round(anteil * 100_000) / 1000}%`;

/** Lage auf der Zeitachse; was nach dem Ende liegt, sitzt am Rand. */
export const zeitlage = (t: number, ende: number): string => anteilProzent(Math.min(1, Math.max(0, t / ende)));

/** Mit echtem Minuszeichen, damit Plus und Minus gleich breit stehen. */
export const mitVorzeichen = (n: number): string => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');

/** Spielminute, in der eine Spielzeit liegt: 0–60 s ist die erste. */
export const spielminute = (t: number): number => Math.max(1, Math.ceil(t / 60));

export const abschnitt = (titel: string, inhalt: string, klasse = ''): string =>
  `<section class="abschnitt${klasse && ` ${klasse}`}"><h2>${titel}</h2>${inhalt}</section>`;

/** Ein Thema, im Druck ein eigenes Blatt. Ohne Inhalt entfällt es samt Überschrift. */
export const seite = (titel: string, inhalt: string): string =>
  inhalt.trim() === '' ? '' : `<div class="thema"><h1 class="seitentitel">${titel}</h1>${inhalt}</div>`;
