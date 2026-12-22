import type { Spielzugzeile } from '../domain/spielzug';
import { htmlEscapen } from '../bericht/html';

/** Die Karte in der Stammkader-Maske. Die Nummer wird im Spiel hinter `X` getippt. */
export function spielzugkarteHtml(zeilen: readonly Spielzugzeile[]): string {
  const tabelle = zeilen.length === 0 ? '' : `<table class="tabelle">
              <thead><tr><th>Nr.</th><th>Name</th><th></th></tr></thead>
              <tbody>
                ${zeilen.map((z, i) => `
                <tr>
                  <td><input class="feld" data-spielzug="nummer" data-i="${i}" size="4" value="${htmlEscapen(z.nummer)}" inputmode="numeric" /></td>
                  <td><input class="feld" data-spielzug="name" data-i="${i}" size="28" value="${htmlEscapen(z.name)}" /></td>
                  <td><button type="button" class="knopf gefahr klein" data-spielzug-loeschen="${i}">Entfernen</button></td>
                </tr>`).join('')}
              </tbody>
            </table>`;
  return `<section class="karte">
            <h2 class="abschnitt-titel">Spielzüge</h2>
            <p class="kartenhinweis">Freiwillig. Im Spiel sagst du sie per Klick oder mit <kbd>X</kbd> und der Nummer an.</p>
            ${tabelle}
            <div class="knopfzeile">
              <button type="button" class="knopf" id="spielzug-dazu">Spielzug hinzufügen</button>
              <button type="button" class="knopf" id="spielzuege-ausgeben">Spielzüge als JSON sichern</button>
              <label class="knopf datei">Spielzüge aus JSON laden<input id="spielzuege-einlesen" type="file" accept="application/json" /></label>
            </div>
          </section>`;
}
