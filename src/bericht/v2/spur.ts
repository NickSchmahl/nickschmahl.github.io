import type { Aktion, Aktionsart } from '../../domain/aktionen';
import type { Einsatzphase } from '../../domain/auswertung';
import { htmlEscapen } from '../html';
import { anteilProzent, spielminute, zeitlage } from './teile';

/** Formen um den Nullpunkt, höchstens 6 px in jede Richtung. Jede Bedeutung ist auch ohne Farbe zu erkennen. */
const FORM: Record<Aktionsart, string> = {
  tor: '<circle r="5"/>',
  parade: '<circle r="5"/>',
  ballgewinn: '<path d="M0,-5.5 L5,4 L-5,4 Z"/>',
  siebenmeterGeholt: '<path d="M0,-6 L5.4,0 L0,6 L-5.4,0 Z"/>',
  fehlwurf: '<path d="M-3.6,-3.6 L3.6,3.6 M3.6,-3.6 L-3.6,3.6"/>',
  ballverlust: '<path d="M0,5.5 L5,-4 L-5,-4 Z"/>',
  technischerFehler: '<rect x="-4.3" y="-4.3" width="8.6" height="8.6" rx="1"/>',
  siebenmeterVerursacht: '<path d="M0,-6 L5.4,0 L0,6 L-5.4,0 Z"/>',
  verwarnung: '<rect x="-3" y="-4.5" width="6" height="9" rx="1"/>',
  disqualifikation: '<rect x="-3" y="-4.5" width="6" height="9" rx="1"/>',
  gegentor: '<circle r="3.2"/>',
  nebensache: '<circle r="2.8"/>',
};

const LEGENDE: readonly { art: Aktionsart; gelungen: boolean; text: string }[] = [
  { art: 'tor', gelungen: true, text: 'Tor' },
  { art: 'parade', gelungen: true, text: 'Parade' },
  { art: 'ballgewinn', gelungen: true, text: 'Ballgewinn' },
  { art: 'siebenmeterGeholt', gelungen: true, text: '7m geholt' },
  { art: 'nebensache', gelungen: true, text: 'Assist, Block und Ähnliches' },
  { art: 'fehlwurf', gelungen: false, text: 'Fehlwurf' },
  { art: 'ballverlust', gelungen: false, text: 'Ballverlust' },
  { art: 'technischerFehler', gelungen: false, text: 'Techn. Fehler' },
  { art: 'siebenmeterVerursacht', gelungen: false, text: '7m verursacht' },
  { art: 'nebensache', gelungen: false, text: 'Eins-gegen-eins verloren' },
  { art: 'verwarnung', gelungen: false, text: 'Verwarnung' },
  { art: 'disqualifikation', gelungen: false, text: 'Disqualifikation' },
  { art: 'gegentor', gelungen: false, text: 'Gegentor' },
];

/** Näher beieinander würden sich zwei Symbole überdecken: gut 12 px auf einer 460 px breiten Spur. */
const MINDESTABSTAND = 95;
const EBENEN = 3;
const EBENENHOEHE = 9;
const RAND = 9;
const LINIE = 6;

/** Verteilt Aktionen auf Ebenen; ist keine frei, kommt die, deren letztes Symbol am weitesten zurückliegt. */
function verteilen(aktionen: readonly Aktion[]): { aktion: Aktion; ebene: number }[] {
  const zuletzt: number[] = [];
  return aktionen.map((aktion) => {
    let ebene = zuletzt.findIndex((t) => Math.abs(aktion.t - t) >= MINDESTABSTAND);
    if (ebene < 0) ebene = zuletzt.length < EBENEN ? zuletzt.length : zuletzt.indexOf(Math.min(...zuletzt));
    zuletzt[ebene] = aktion.t;
    return { aktion, ebene };
  });
}

export interface Spurdaten {
  /** Für Vorleseprogramme. */
  name: string;
  phasen: readonly Einsatzphase[];
  aktionen: readonly Aktion[];
  ende: number;
  halbzeitT?: number;
}

/** Spielzeit einer Person als Linie; Gelungenes steht darüber, Misslungenes darunter. */
export function spur({ name, phasen, aktionen, ende, halbzeitT }: Spurdaten): string {
  const oben = verteilen(aktionen.filter((a) => a.gelungen));
  const unten = verteilen(aktionen.filter((a) => !a.gelungen));
  const platz = (liste: typeof oben): number => RAND + 8 + EBENENHOEHE * Math.max(0, ...liste.map((x) => x.ebene));
  const linieY = platz(oben);
  const hoehe = linieY + LINIE + platz(unten);

  const balken = phasen.map((p) => {
    const von = Math.min(p.von, ende);
    // Auch ein Einsatz von wenigen Sekunden soll zu sehen sein.
    const dauer = Math.max(8, Math.min(p.bis, ende) - von);
    return `<rect class="spur-${p.art}" x="${zeitlage(von, ende)}" width="${anteilProzent(dauer / ende)}" y="${linieY}" height="${LINIE}" rx="2"/>`;
  });
  const marke = (a: Aktion, y: number): string =>
    `<svg class="marke m-${a.art}" x="${zeitlage(a.t, ende)}" y="${y}" overflow="visible"><title>${spielminute(a.t)}. Minute: ${htmlEscapen(a.text)}</title>${FORM[a.art]}</svg>`;
  const halbzeit = halbzeitT === undefined ? ''
    : `<line class="spur-halbzeit" x1="${zeitlage(halbzeitT, ende)}" x2="${zeitlage(halbzeitT, ende)}" y1="0" y2="${hoehe}"/>`;

  return `<svg class="spur" width="100%" height="${hoehe}" role="img"><title>Aktionen von ${htmlEscapen(name)}</title>` +
    `<rect class="spur-grund" x="0" width="100%" y="${linieY}" height="${LINIE}" rx="3"/>${balken.join('')}${halbzeit}` +
    oben.map(({ aktion, ebene }) => marke(aktion, linieY - 8 - ebene * EBENENHOEHE)).join('') +
    unten.map(({ aktion, ebene }) => marke(aktion, linieY + LINIE + 8 + ebene * EBENENHOEHE)).join('') +
    `</svg>`;
}

export function spurlegende(aktionen: readonly Aktion[]): string {
  const teil = (titel: string, gelungen: boolean): string => {
    const vorhanden = LEGENDE.filter((l) => l.gelungen === gelungen && aktionen.some((a) => a.art === l.art && a.gelungen === gelungen));
    if (vorhanden.length === 0) return '';
    const punkte = vorhanden.map((l) =>
      `<li><svg width="14" height="14" aria-hidden="true"><svg class="marke m-${l.art}" x="7" y="7" overflow="visible">${FORM[l.art]}</svg></svg>${l.text}</li>`);
    return `<ul class="legende"><li class="legende-titel">${titel}</li>${punkte.join('')}</ul>`;
  };
  return teil('Über der Linie: gelungen', true) + teil('Unter der Linie: misslungen', false);
}
