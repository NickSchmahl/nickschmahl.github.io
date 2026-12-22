import type { Wurfbild } from '../../domain/auswertung';
import { POSITIONEN, POSITIONEN_KURZ } from '../../eingabe/grammatik';

const BREITE = 600;
const HOEHE = 398;
/** Pixel je Meter: 20 m Feldbreite auf 600. */
const METER = 30;
const TORLINIE = 16;
const PFOSTEN_L = BREITE / 2 - 1.5 * METER;
const PFOSTEN_R = BREITE / 2 + 1.5 * METER;

/** Aus Sicht des Angriffs, Tor oben. Der Gegenstoß hat keinen festen Ort. */
const ORTE: readonly { pos: number; x: number; y: number }[] = [
  { pos: 1, x: 52, y: 112 },
  { pos: 2, x: 160, y: 292 },
  { pos: 3, x: 300, y: 322 },
  { pos: 4, x: 440, y: 292 },
  { pos: 5, x: 548, y: 112 },
  { pos: 6, x: 300, y: 212 },
];

const runde = (x: number): number => Math.round(x * 10) / 10;

/** Linie im Abstand r vom Tor: Viertelkreise um die Pfosten, dazwischen gerade; am Seitenrand abgeschnitten. */
function linie(r: number): string {
  const x = Math.max(0, PFOSTEN_L - r);
  const y = runde(TORLINIE + Math.sqrt(r * r - (PFOSTEN_L - x) ** 2));
  return `M${x},${y} A${r},${r} 0 0 0 ${PFOSTEN_L},${TORLINIE + r} H${PFOSTEN_R} A${r},${r} 0 0 0 ${BREITE - x},${y}`;
}

/** Je Position ein Ring: grün der Anteil der Tore, die Fläche wächst mit der Zahl der Würfe. */
export function wurfringe(w: Wurfbild): string {
  const bilanz = (pos: number) => w.positionen[pos] ?? { tore: 0, wuerfe: 0 };
  const max = Math.max(1, ...ORTE.map((o) => bilanz(o.pos).wuerfe));
  const ringe = ORTE.map(({ pos, x, y }) => {
    const { tore, wuerfe } = bilanz(pos);
    if (wuerfe === 0) return `<text class="wb-name" x="${x}" y="${y}" text-anchor="middle">${POSITIONEN_KURZ[pos]} –</text>`;
    const r = runde(20 + 17 * Math.sqrt(wuerfe / max));
    const ring = r - 4;
    const umfang = runde(2 * Math.PI * ring);
    const titel = `${POSITIONEN[pos]}: ${tore} ${tore === 1 ? 'Tor' : 'Tore'} aus ${wuerfe} ${wuerfe === 1 ? 'Wurf' : 'Würfen'}`;
    return `<g><title>${titel}</title><circle class="wb-grund" cx="${x}" cy="${y}" r="${r + 2}"/>` +
      `<circle class="wb-ring wb-fehlwurf" cx="${x}" cy="${y}" r="${ring}"/>` +
      (tore === 0 ? '' : `<circle class="wb-ring wb-tor" cx="${x}" cy="${y}" r="${ring}" stroke-dasharray="${runde((tore / wuerfe) * umfang)} ${umfang}" transform="rotate(-90 ${x} ${y})"/>`) +
      `<text class="wb-wert" x="${x}" y="${y + 7}" text-anchor="middle">${tore}/${wuerfe}</text>` +
      `<text class="wb-name" x="${x}" y="${runde(y + r + 18)}" text-anchor="middle">${POSITIONEN_KURZ[pos]}</text></g>`;
  });
  return `<svg class="wurfbild" viewBox="0 0 ${BREITE} ${HOEHE}" width="100%" role="img"><title>Eigene Würfe nach Position</title>` +
    `<rect class="wb-feld" x="1" y="${TORLINIE}" width="${BREITE - 2}" height="${HOEHE - TORLINIE - 2}" rx="4"/>` +
    `<path class="wb-torraum" d="${linie(6 * METER)} V${TORLINIE} H${PFOSTEN_L - 6 * METER} Z"/>` +
    `<path class="wb-freiwurf" d="${linie(9 * METER)}"/>` +
    `<rect class="wb-gehaeuse" x="${PFOSTEN_L}" y="4" width="${PFOSTEN_R - PFOSTEN_L}" height="12"/>${ringe.join('')}</svg>`;
}
