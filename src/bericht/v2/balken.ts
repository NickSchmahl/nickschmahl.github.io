import { htmlEscapen } from '../html';

/** Eine Farbe mit ihrer Bedeutung; `art` wählt die CSS-Klasse `f-…`. */
export interface Eintrag {
  art: string;
  text: string;
}

export interface Segment extends Eintrag {
  n: number;
}

const HOEHE = 24;
/** Ab diesem Anteil an der Breite passt eine Ziffer ins Segment; im halb so breiten Feld braucht sie mehr. */
const ANTEIL_JE_ZIFFER = 0.028;
const ANTEIL_JE_ZIFFER_HALB = 0.075;

const prozentwert = (anteil: number): string => `${Math.round(anteil * 100_000) / 1000}%`;

/**
 * Ein gestapelter Balken, `max` ist der Wert der vollen Breite. Er hat bewusst
 * keine `viewBox`: Lagen und Breiten stehen in Prozent, deshalb bleibt die
 * Schrift auf dem Handy und auf Papier so groß, wie sie ist.
 */
export function stapelbalken(segmente: readonly Segment[], max: number, halb = false): string {
  const belegt = segmente.filter((s) => s.n > 0);
  const jeZiffer = halb ? ANTEIL_JE_ZIFFER_HALB : ANTEIL_JE_ZIFFER;
  let x = 0;
  const teile = belegt.map((s) => {
    const anteil = s.n / max;
    const passt = anteil >= jeZiffer * String(s.n).length;
    const teil = `<svg x="${prozentwert(x)}" width="${prozentwert(anteil)}" height="${HOEHE}"><title>${s.n}× ${htmlEscapen(s.text)}</title>` +
      `<rect class="f-${s.art} segment" x="1" width="100%" height="${HOEHE}" rx="3"/>` +
      (passt ? `<text class="t-${s.art} wert" x="50%" y="${HOEHE / 2 + 5.5}" text-anchor="middle">${s.n}</text>` : '') +
      `</svg>`;
    x += anteil;
    return teil;
  });
  const beschreibung = belegt.map((s) => `${s.n}× ${htmlEscapen(s.text)}`).join(', ');
  return `<svg class="balken" width="100%" height="${HOEHE}" role="img" aria-label="${beschreibung}">${teile.join('')}</svg>`;
}

export function legende(eintraege: readonly Eintrag[]): string {
  const punkte = eintraege.map((e) =>
    `<li><svg width="12" height="12" aria-hidden="true"><rect class="f-${e.art}" width="12" height="12" rx="3"/></svg>${htmlEscapen(e.text)}</li>`);
  return `<ul class="legende">${punkte.join('')}</ul>`;
}

/** Beschriftung, Balken, Ergebnis. Alle drei sind fertiges HTML; auf schmalen Schirmen rückt der Balken darunter. */
export function balkenzeile(kopf: string, balken: string, ende: string): string {
  return `<div class="bzeile"><div class="bz-kopf">${kopf}</div><div class="bz-mitte">${balken}</div><div class="bz-ende">${ende}</div></div>`;
}
