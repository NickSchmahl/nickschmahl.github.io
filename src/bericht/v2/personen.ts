import { spieleraktionen } from '../../domain/aktionen';
import { UEBERHANG, aufstellungen, endeT, spielerereignisse, spielerverlauf } from '../../domain/auswertung';
import type { Ereignis, Spieler } from '../../domain/ereignis';
import { PARADEN } from '../../domain/katalog';
import { leistungsindex, statistik } from '../../domain/statistik';
import type { SpielerStatistik } from '../../domain/statistik';
import { POSITIONEN, alsUhrzeit } from '../../eingabe/grammatik';
import { dezimal, htmlEscapen, prozent } from '../html';
import { besetzungstabelle, vergleichbareBesetzungen } from './besetzung';
import { spur, spurlegende } from './spur';
import { abschnitt, mitVorzeichen, seite, zeitlage } from './teile';

/** Ab hier rücken die Zeilen im Druck enger zusammen, damit die Seite reicht. */
const VIELE_PERSONEN = 14;

const wert = (gross: string, rest = '', klein = ''): string =>
  `<div class="person-wert"><b>${gross}</b>${rest}${klein && `<small>${klein}</small>`}</div>`;

const wuerfe = (w: SpielerStatistik): string =>
  wert(String(w.tore), `/${w.wuerfe}`, w.siebenmeterVersuche > 0 ? `7m ${w.siebenmeterTore}/${w.siebenmeterVersuche}` : '');

/** Ohne erfassten Einsatz wäre „0“ eine Behauptung, deshalb der Strich. */
const plusMinus = (w: SpielerStatistik): string =>
  w.einsatzzeit === 0 ? wert('–') : wert(mitVorzeichen(w.plusMinus), '', `${w.plusMinus + w.gegentoreImEinsatz}:${w.gegentoreImEinsatz}`);

function feldwerte(w: SpielerStatistik): string {
  const index = leistungsindex(w);
  return wuerfe(w) + plusMinus(w) + wert(index === null ? '–' : dezimal(index).replace('-', '−'));
}

function torwerte(w: SpielerStatistik): string {
  const gehalten = PARADEN.reduce((summe, code) => summe + (w.zaehler[code] ?? 0), 0);
  const aufsTor = gehalten + w.gegentoreImEinsatz;
  const gegenstoss = w.zaehler.PG ?? 0;
  const gegenstoesse = gegenstoss + w.gegenstossGegentoreImEinsatz;
  return wert(String(gehalten), `/${aufsTor}`, aufsTor > 0 ? prozent(gehalten / aufsTor) : '') + plusMinus(w) +
    (gegenstoesse > 0 ? wert(String(gegenstoss), `/${gegenstoesse}`) : wert('–'));
}

function eintragsliste(ereignisse: readonly Ereignis[], nummer: number): string {
  const liste = spielerereignisse(ereignisse, nummer);
  if (liste.length === 0) return '';
  const zeilen = liste.map((x) =>
    `<li><span>${alsUhrzeit(x.t)}</span> ${htmlEscapen(x.bezeichnung)}${x.pos === undefined ? '' : ` · ${POSITIONEN[x.pos] ?? x.pos}`} <em>${x.stand}</em></li>`);
  return `<details class="nur-schirm"><summary>${liste.length === 1 ? 'Einen Eintrag zeigen' : `Alle ${liste.length} Einträge`}</summary><ul>${zeilen.join('')}</ul></details>`;
}

export function seitePersonen(ereignisse: readonly Ereignis[], kader: readonly Spieler[]): string {
  const letzteT = ereignisse.at(-1)?.t ?? 0;
  const ende = endeT(ereignisse, UEBERHANG);
  const halbzeitT = ereignisse.find((e) => e.typ.toUpperCase() === 'HZ')?.t;
  const werte = statistik(ereignisse, kader, letzteT);
  const dabei = werte.filter((w) => w.einsatzzeit > 0 || Object.keys(w.zaehler).length > 0);
  if (dabei.length === 0) return '';
  const feld = dabei.filter((w) => !w.torwart);
  const tor = dabei.filter((w) => w.torwart);
  const aktionen = new Map(dabei.map((w) => [w.nummer, spieleraktionen(ereignisse, w.nummer, w.torwart)]));

  const zeile = (w: SpielerStatistik): string => {
    const geworfen = w.tore + w.siebenmeterTore;
    const versuche = w.wuerfe + w.siebenmeterVersuche;
    const zusatz = w.torwart && versuche > 0 ? ` · Tore ${geworfen}/${versuche}` : '';
    const name = htmlEscapen(w.name);
    const spurdaten = {
      name: `${w.nummer} ${w.name}`, phasen: spielerverlauf(ereignisse, w.nummer, letzteT).phasen,
      aktionen: aktionen.get(w.nummer)!, ende, ...(halbzeitT === undefined ? {} : { halbzeitT }),
    };
    return `<div class="person" id="nr-${w.nummer}"><div class="person-name"><b class="nr">${w.nummer}</b><span>${name}<small>${alsUhrzeit(w.einsatzzeit)} min${zusatz}</small></span></div>` +
      `${spur(spurdaten)}${w.torwart ? torwerte(w) : feldwerte(w)}${eintragsliste(ereignisse, w.nummer)}</div>`;
  };

  const minuten = Array.from({ length: Math.floor(ende / 600) + 1 }, (_, i) => i * 10);
  const achse = `<div class="minuten">${minuten.map((m) => `<span style="left:${zeitlage(m * 60, ende)}">${m}</span>`).join('')}</div>`;
  const spalten = (links: string, mitte: string, namen: readonly string[]): string =>
    `<div class="person person-kopf"><div>${links}</div>${mitte}${namen.map((s) => `<div>${s}</div>`).join('')}</div>`;

  const nichtDabei = kader.filter((s) => !dabei.some((w) => w.nummer === s.nummer)).sort((a, b) => a.nummer - b.nummer);
  const fehlt = nichtDabei.length === 0 ? '' : `Nicht eingesetzt: ${nichtDabei.map((s) => `${s.nummer} ${htmlEscapen(s.name)}`).join(', ')}. `;

  const tabelle = `<div class="personen${dabei.length >= VIELE_PERSONEN ? ' eng' : ''}">
    ${feld.length === 0 ? '' : spalten('', achse, ['Tore', '+/−', 'Index']) + feld.map(zeile).join('')}
    ${tor.length === 0 ? '' : spalten('Tor', feld.length === 0 ? achse : '<div></div>', ['Paraden', '+/−', 'Gegenstoß']) + tor.map(zeile).join('')}
  </div>
  <p class="fein">${fehlt}Tore: Treffer und Würfe aus dem Feld, Siebenmeter darunter. +/−: Tore und Gegentore, während die Person auf dem Feld stand. Index: Tore, Ballgewinne und geholte Siebenmeter minus Fehlwürfe, Ballverluste, technische Fehler und verursachte Siebenmeter, auf 60 Minuten gerechnet und erst ab fünf Minuten Einsatz.</p>`;

  return seite('Spieler:innen',
    abschnitt('Wer wann was gemacht hat', spurlegende([...aktionen.values()].flat()) + tabelle) +
    besetzungstabelle(vergleichbareBesetzungen(aufstellungen(ereignisse)), [...feld, ...tor]));
}
