import type { Aufstellung } from '../../domain/auswertung';
import { alsUhrzeit } from '../../eingabe/grammatik';
import { htmlEscapen } from '../html';
import { abschnitt, mitVorzeichen } from './teile';

const HOECHSTENS = 5;
const MINDESTDAUER = 120;

/** Volle Siebener mit genug gemeinsamer Zeit; `aufstellungen` liefert sie schon nach Dauer sortiert. */
export function vergleichbareBesetzungen(liste: readonly Aufstellung[]): Aufstellung[] {
  return liste.filter((a) => a.nummern.length === 7 && a.dauer >= MINDESTDAUER).slice(0, HOECHSTENS);
}

const punkt = (klasse: string, r: number): string =>
  `<svg class="bs-punkt" viewBox="0 0 14 14" width="14" height="14" aria-hidden="true"><circle class="${klasse}" cx="7" cy="7" r="${r}"/></svg>`;

function differenzbalken(d: number, max: number): string {
  const laenge = Math.round((Math.abs(d) / max) * 22);
  return `<svg width="74" height="16"><line class="bs-null" x1="37" x2="37" y1="0" y2="16"/>` +
    `<rect class="${d >= 0 ? 'f-tor' : 'f-gegentor'}" x="${d >= 0 ? 38 : 36 - laenge}" y="3" width="${laenge}" height="10" rx="2"/>` +
    `<text class="bs-wert" x="${d >= 0 ? 34 : 40}" y="12" text-anchor="${d >= 0 ? 'end' : 'start'}">${mitVorzeichen(d)}</text></svg>`;
}

/** Eine Zeile je Besetzung, eine Spalte je Person. Mit nur einer Besetzung gibt es nichts zu vergleichen. */
export function besetzungstabelle(
  besetzungen: readonly Aufstellung[],
  personen: readonly { nummer: number; name: string }[],
): string {
  const [basis] = besetzungen;
  if (!basis || besetzungen.length < 2) return '';
  const max = Math.max(1, ...besetzungen.map((a) => Math.abs(a.tore - a.gegentore)));
  const zeilen = besetzungen.map((a) => {
    const zellen = personen.map(({ nummer }) => {
      if (!a.nummern.includes(nummer)) return `<td>${punkt('bs-weg', 1.6)}</td>`;
      return `<td>${punkt(basis.nummern.includes(nummer) ? 'bs-da' : 'bs-neu', 6)}</td>`;
    });
    return `<tr>${zellen.join('')}<td class="rechts">${alsUhrzeit(a.dauer)}</td><td class="rechts">${a.tore}:${a.gegentore}</td>` +
      `<td class="rechts bs-differenz">${differenzbalken(a.tore - a.gegentore, max)}</td></tr>`;
  });
  return abschnitt('Besetzungen im Vergleich', `<table class="besetzungen">
    <thead><tr>${personen.map((p) => `<th><span>${htmlEscapen(p.name)}</span><b>${p.nummer}</b></th>`).join('')}<th class="rechts">Zeit</th><th class="rechts">Tore</th><th class="rechts bs-differenz">Differenz</th></tr></thead>
    <tbody>${zeilen.join('')}</tbody>
  </table>
  <p class="fein">Oben die Sieben mit der meisten Spielzeit. ${punkt('bs-neu', 5)} Orange: neu gegenüber dieser Sieben. Ab zwei Minuten Spielzeit.</p>`);
}
