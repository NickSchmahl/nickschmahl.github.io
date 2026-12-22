import type { Ereignis } from '../domain/ereignis';
import { ansageZuAbschluss, istAbschluss, istAnsage } from '../domain/spielzug';
import type { Spielzug, Spielzugzeile } from '../domain/spielzug';
import { htmlEscapen } from '../bericht/html';

/** Die Karte unter der Kaderliste. Die Nummer wird im Spiel hinter `X` getippt. */
export function spielzugkarteHtml(zeilen: readonly Spielzugzeile[]): string {
  const tabelle = zeilen.length === 0 ? '' : `<table class="tabelle kader-tabelle">
              <thead><tr><th class="spalte-nr">Nr.</th><th>Name</th><th class="spalte-weg"><span class="unsichtbar">Entfernen</span></th></tr></thead>
              <tbody>
                ${zeilen.map((z, i) => `
                <tr>
                  <td class="spalte-nr"><input class="feld nummer" data-spielzug="nummer" data-i="${i}" value="${htmlEscapen(z.nummer)}" inputmode="numeric" placeholder="–" aria-label="Nummer, Spielzug ${i + 1}" /></td>
                  <td><input class="feld" data-spielzug="name" data-i="${i}" value="${htmlEscapen(z.name)}" placeholder="Name" aria-label="Name, Spielzug ${i + 1}" /></td>
                  <td class="spalte-weg"><button type="button" class="entfernen" data-spielzug-loeschen="${i}" title="Entfernen" aria-label="Spielzug ${i + 1} entfernen">×</button></td>
                </tr>`).join('')}
              </tbody>
            </table>`;
  return `<section class="karte kader-karte">
            <h2 class="abschnitt-titel">Spielzüge</h2>
            <p class="kartenhinweis">Freiwillig. Im Spiel sagst du sie per Klick oder mit <kbd>X</kbd> und der Nummer an.</p>
            ${tabelle}
            <button type="button" class="zeile-dazu" id="spielzug-dazu">+ Spielzug hinzufügen</button>
          </section>`;
}

export interface Leistenstand {
  jetztT: number;
  /** `X` ist getippt, die Leiste fragt nach der Nummer. */
  gefragt: boolean;
  /** Die hinter `X` getippte Nummer. */
  gewaehlt?: number | undefined;
  laufend?: { spielzug: number; t: number } | undefined;
}

/** Spielzeit seit der Ansage; eine Uhrkorrektur kann sie rechnerisch unter null drücken. */
export function seitAnsage(t: number, jetztT: number): string {
  const sekunden = Math.max(0, jetztT - t);
  return `${Math.floor(sekunden / 60)}:${String(sekunden % 60).padStart(2, '0')}`;
}

/** Die Zeile über der Eingabe. Wer keine Spielzüge angelegt hat, sieht sie nie. */
export function spielzugleisteHtml(spielzuege: readonly Spielzug[], s: Leistenstand): string {
  if (spielzuege.length === 0) return '';
  const laufend = s.laufend;
  const fremd = laufend && !spielzuege.some((x) => x.nummer === laufend.spielzug)
    ? [{ nummer: laufend.spielzug, name: 'nicht angelegt' }]
    : [];
  const knoepfe = [...spielzuege, ...fremd].map((x) => {
    const laeuft = laufend?.spielzug === x.nummer;
    const klassen = ['spielzug', laeuft ? 'laeuft' : '', s.gewaehlt === x.nummer ? 'wahl' : ''].filter(Boolean).join(' ');
    const zeit = laeuft ? `<time>${seitAnsage(laufend.t, s.jetztT)}</time>` : '';
    return `<button type="button" class="${klassen}" data-aktion="spielzug" data-nr="${x.nummer}"><b>${x.nummer}</b>${htmlEscapen(x.name)}${zeit}</button>`;
  }).join('');
  return `<div class="spielzugleiste${s.gefragt ? ' fragt' : ''}"><span class="leistentitel">Spielzug <kbd>X</kbd></span>${knoepfe}</div>`;
}

/** Unter der gewählten Verlaufszeile: der Spielzug einer Ansage oder eines eigenen Abschlusses. */
export function spielzugwahlHtml(ereignisse: readonly Ereignis[], seq: number, spielzuege: readonly Spielzug[]): string {
  const e = ereignisse.find((x) => x.seq === seq);
  if (!e || spielzuege.length === 0 || !(istAnsage(e) || istAbschluss(e))) return '';
  const aktuell = istAnsage(e) ? e.spielzug : ansageZuAbschluss(ereignisse, seq)?.spielzug;
  const nummern = spielzuege.map((x) =>
    `<button type="button" class="nummer${x.nummer === aktuell ? ' aktuell' : ''}" data-aktion="spielzug-setzen" data-nr="${x.nummer}" title="${htmlEscapen(x.name)}">${x.nummer}</button>`,
  ).join('');
  return `<span class="bearbeiten-titel">Spielzug ${aktuell === undefined ? 'nachtragen' : 'ändern'}</span><div class="nummernwahl spielzugwahl">${nummern}</div>`;
}
