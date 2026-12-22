import type { Marke, Standmoment, Verlaufspunkt, Zahlspanne } from '../../domain/auswertung';
import { htmlEscapen } from '../html';
import { anteilProzent, ebenen, mitVorzeichen, spielminute, zeitlage } from './teile';

export interface Kurvendaten {
  punkte: readonly Verlaufspunkt[];
  marken: readonly Marke[];
  spannen: readonly Zahlspanne[];
  notizen: readonly { t: number; text: string }[];
  ende: number;
  /** Bis hierhin ist gespielt; danach zeigt die Kurve nichts. */
  gespieltBis: number;
  vorsprung?: Standmoment;
  rueckstand?: Standmoment;
}

/** Platz über der Kurve für den Halbzeitstand und die obere Beschriftung. */
const OBEN = 34;
const KURVE = 200;
/** Platz unter der Kurve für die Beschriftung des größten Rückstands. */
const UNTEN = 24;
const DREIECK = 'M0,-6 L5,4 L-5,4 Z';
/** Ein Notizkreis ist 16 px breit; auf dem Handy sind das knapp drei Minuten. */
const NOTIZABSTAND = 170;
const NOTIZEBENEN = 3;

const runde = (x: number): number => Math.round(x * 10) / 10;

/** Treppenkurve der Tordifferenz; darunter eine Spur für Notizen, Auszeiten sowie Über- und Unterzahl. */
export function kurve({ punkte, marken, spannen, notizen, ende, gespieltBis, vorsprung, rueckstand }: Kurvendaten): string {
  const x = (t: number): string => zeitlage(t, ende);
  const differenzen = punkte.map((p) => p.eigen - p.gegner);
  const max = Math.max(1, ...differenzen);
  const min = Math.min(-1, ...differenzen);
  const y = (d: number): number => runde(OBEN + ((max - d) / (max - min)) * KURVE);
  const boden = OBEN + KURVE;
  const halbzeit = marken.find((m) => m.art === 'halbzeit');
  const auszeiten = marken.filter((m) => m.art === 'auszeit' || m.art === 'gegnerauszeit');

  // Die Spur wächst von oben nach unten: Notizen, Auszeiten, Über- und Unterzahl.
  const notizlagen = ebenen(notizen.map((n) => n.t), NOTIZABSTAND, NOTIZEBENEN);
  const notizY = boden + UNTEN + 8;
  const auszeitY = boden + UNTEN + (notizen.length === 0 ? 0 : (Math.max(...notizlagen) + 1) * 18) + 8;
  const spannenY = auszeitY - 8 + (auszeiten.length === 0 ? 0 : 16);
  const hoehe = spannenY + (spannen.length === 0 ? 2 : 12);

  const raster: string[] = [];
  for (let t = 600; t < ende; t += 600) {
    if (t !== halbzeit?.t) raster.push(`<line class="vk-raster" x1="${x(t)}" x2="${x(t)}" y1="${OBEN - 14}" y2="${boden + 8}"/>`);
  }
  const schritt = max - min > 14 ? 5 : max - min > 7 ? 3 : 2;
  const achse: string[] = [];
  for (let d = Math.ceil(min / schritt) * schritt; d <= max; d += schritt) {
    achse.push(`<text class="vk-achse" x="2" y="${y(d) - 3}">${mitVorzeichen(d)}</text>`);
  }

  let pfad = `M0,${y(0)}`;
  const flaechen = punkte.map((p, i) => {
    const bis = Math.min(ende, punkte[i + 1]?.t ?? gespieltBis);
    const von = Math.min(ende, p.t);
    const d = differenzen[i]!;
    pfad += ` V${y(d)} H${bis}`;
    if (d === 0 || bis <= von) return '';
    return `<rect class="${d > 0 ? 'vk-plus' : 'vk-minus'}" x="${x(von)}" width="${anteilProzent((bis - von) / ende)}" y="${Math.min(y(d), y(0))}" height="${runde(Math.abs(y(d) - y(0)))}"/>`;
  });

  const beschriftung = (m: Standmoment | undefined, vorzeichen: 1 | -1): string => {
    if (!m || m.differenz < 2) return '';
    const d = vorzeichen * m.differenz;
    const anteil = m.t / ende;
    const [anker, dx] = anteil < 0.15 ? ['start', -4] : anteil > 0.85 ? ['end', 4] : ['middle', 0];
    return `<circle class="vk-punkt" cx="${x(m.t)}" cy="${y(d)}" r="4"/>` +
      `<text class="vk-marke" x="${x(m.t)}" dx="${dx}" y="${y(d) + (d > 0 ? -8 : 18)}" text-anchor="${anker}">${mitVorzeichen(d)} beim ${m.stand}</text>`;
  };

  const spur = [
    ...spannen.map((s) =>
      `<rect class="vk-${s.art}" x="${x(s.von)}" width="${anteilProzent((Math.min(s.bis, ende) - Math.min(s.von, ende)) / ende)}" y="${spannenY + 2}" height="6" rx="2"><title>${s.art === 'unterzahl' ? 'Unterzahl' : 'Überzahl'} ab der ${spielminute(s.von)}. Minute</title></rect>`),
    ...auszeiten.map((m) =>
      `<svg x="${x(m.t)}" y="${auszeitY}" overflow="visible"><title>${m.text}</title><path class="vk-${m.art}" d="${DREIECK}"/></svg>`),
    ...notizen.map((n, i) => {
      const zeile = notizY + notizlagen[i]! * 18;
      return `<svg class="vk-notiz" x="${x(n.t)}" y="${zeile}" overflow="visible"><title>${spielminute(n.t)}. Minute: ${htmlEscapen(n.text)}</title>` +
        `<circle r="8"/><text y="4" text-anchor="middle">${i + 1}</text></svg>`;
    }),
  ];

  return `<svg class="kurve" width="100%" height="${hoehe}" role="img"><title>Tordifferenz über die Spielzeit</title>` +
    raster.join('') + flaechen.join('') +
    `<line class="vk-null" x1="0" x2="100%" y1="${y(0)}" y2="${y(0)}"/>` +
    // Nur die Linie wird mit der Breite gestreckt; ihre Strichstärke bleibt.
    `<svg width="100%" height="${hoehe}" viewBox="0 0 ${ende} ${hoehe}" preserveAspectRatio="none"><path class="vk-linie" d="${pfad}" vector-effect="non-scaling-stroke"/></svg>` +
    (halbzeit ? `<line class="vk-halbzeit" x1="${x(halbzeit.t)}" x2="${x(halbzeit.t)}" y1="16" y2="${hoehe}"/><text class="vk-achse" x="${x(halbzeit.t)}" y="11" text-anchor="middle">${halbzeit.text}</text>` : '') +
    achse.join('') + beschriftung(vorsprung, 1) + beschriftung(rueckstand, -1) + spur.join('') + `</svg>`;
}

/** Nur die Zeichen, die in dieser Kurve vorkommen. */
export function kurvenlegende({ marken, spannen, notizen }: Kurvendaten): string {
  const hat = (art: Marke['art']): boolean => marken.some((m) => m.art === art);
  const dreieck = (art: string): string => `<svg width="12" height="12" aria-hidden="true"><svg x="6" y="7" overflow="visible"><path class="vk-${art}" d="${DREIECK}"/></svg></svg>`;
  const strich = (art: string): string => `<svg width="16" height="12" aria-hidden="true"><rect class="vk-${art}" y="3" width="16" height="6" rx="2"/></svg>`;
  const punkte = [
    notizen.length > 0 ? '<svg width="16" height="16" aria-hidden="true"><svg class="vk-notiz" x="8" y="8" overflow="visible"><circle r="7"/><text y="4" text-anchor="middle">1</text></svg></svg>Notiz' : '',
    hat('auszeit') ? `${dreieck('auszeit')}unsere Auszeit` : '',
    hat('gegnerauszeit') ? `${dreieck('gegnerauszeit')}Auszeit Gegner` : '',
    spannen.some((s) => s.art === 'unterzahl') ? `${strich('unterzahl')}Unterzahl` : '',
    spannen.some((s) => s.art === 'ueberzahl') ? `${strich('ueberzahl')}Überzahl` : '',
  ].filter((p) => p !== '');
  return punkte.length === 0 ? '' : `<ul class="legende">${punkte.map((p) => `<li>${p}</li>`).join('')}</ul>`;
}
