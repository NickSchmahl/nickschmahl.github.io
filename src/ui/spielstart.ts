import type { Spieler } from '../domain/ereignis';
import { aufstellungsMeldung, kaderGroessenHinweis, pruefeGast, spieltagskader, startEreignisse } from '../domain/kader';
import { ereignisAnhaengen, fehltenLaden, fehltenMerken, spielAnlegen } from '../persistenz/speicher';
import { htmlEscapen } from './kader';
import { kopfleiste } from './kopf';

/**
 * Spielstart in zwei Schritten auf einem Bildschirm: erst der Spieltagskader
 * (wer ist heute dabei, dazu Gäste), dann die Startaufstellung aus genau diesen.
 * `weiter` bekommt den Spieltagskader — nur er gilt für das Spiel.
 */
export async function zeigeSpielstart(
  wurzel: HTMLElement,
  stamm: readonly Spieler[],
  weiter: (spielId: string, kader: Spieler[]) => void,
  zurueck: () => void,
): Promise<void> {
  // Voreinstellung: wie beim letzten Spiel. Wer neu im Stammkader ist, ist dabei.
  const fehlen = new Set<number>(await fehltenLaden());
  const gaeste: Spieler[] = [];
  const gewaehlt = new Set<number>();
  let gegner = '';
  let datum = new Date().toISOString().slice(0, 10);
  let gastNummer = '';
  let gastName = '';
  let gastTorwart = false;
  let gastFehler = '';

  const heute = (): Spieler[] => [...stamm.filter((s) => !fehlen.has(s.nummer)), ...gaeste].sort((a, b) => a.nummer - b.nummer);

  function kachel(s: Spieler, attribut: string, aktiv: boolean, extra = '', klasse = ''): string {
    return `<button type="button" class="kachel${aktiv ? ' gewaehlt' : ''}${klasse}" ${attribut}="${s.nummer}" aria-pressed="${aktiv}">` +
      `<span class="nr">${s.nummer}</span><span class="name"><span>${htmlEscapen(s.name)}</span>${s.torwart ? '<em>TW</em>' : ''}${extra}</span></button>`;
  }

  function zeichne(meldung = ''): void {
    const dabei = heute();
    // Wer nicht mehr dabei ist, kann nicht mehr in der Startaufstellung stehen.
    for (const nummer of [...gewaehlt]) if (!dabei.some((s) => s.nummer === nummer)) gewaehlt.delete(nummer);

    wurzel.innerHTML = `
      <div class="seite">
        ${kopfleiste('Spiel starten')}
        <main class="inhalt">
          <section class="karte">
            <div class="formular-zeile">
              <label class="beschriftet">Gegner <input id="gegner" class="feld" placeholder="TSV Beispiel" value="${htmlEscapen(gegner)}" /></label>
              <label class="beschriftet">Datum <input id="datum" class="feld" type="date" value="${htmlEscapen(datum)}" /></label>
            </div>
          </section>
          <section class="karte">
            <h2 class="abschnitt-titel">Wer ist heute dabei? <b>${dabei.length} dabei</b></h2>
            ${kaderGroessenHinweis(dabei.length) ? `<p class="warnung">${htmlEscapen(kaderGroessenHinweis(dabei.length)!)}</p>` : ''}
            <div class="knopfzeile kopf-knoepfe">
              <button type="button" class="knopf klein" id="alle">Alle</button>
              <button type="button" class="knopf klein" id="keine">Keine</button>
            </div>
            <div class="auswahl-kacheln">
              ${stamm.map((s) => kachel(s, 'data-dabei', !fehlen.has(s.nummer), '', fehlen.has(s.nummer) ? ' fehlt' : '')).join('')}
              ${gaeste.map((s) => kachel(s, 'data-gast', true, '<em>Gast</em>')).join('')}
            </div>
            ${stamm.length === 0 && gaeste.length === 0 ? '<p class="hinweis">Der Kader ist leer. Unter „Zurück zum Kader“ Spielerinnen eintragen.</p>' : ''}
            <details class="gast-bereich"${gastNummer || gastName || gastFehler ? ' open' : ''}>
              <summary>Gastspielerin für dieses Spiel hinzufügen</summary>
              <div class="formular-zeile">
                <label class="beschriftet">Nr. <input id="gast-nummer" class="feld" size="4" inputmode="numeric" value="${htmlEscapen(gastNummer)}" /></label>
                <label class="beschriftet">Name <input id="gast-name" class="feld" value="${htmlEscapen(gastName)}" /></label>
                <label class="beschriftet">Torhüterin <input id="gast-torwart" type="checkbox"${gastTorwart ? ' checked' : ''} /></label>
                <button type="button" class="knopf" id="gast-dazu">Hinzufügen</button>
              </div>
              ${gastFehler ? `<p class="fehler">${htmlEscapen(gastFehler)}</p>` : ''}
              <p class="hinweis">Gilt nur für dieses Spiel und kommt nicht in den Stammkader. Ein Tipp auf eine Gast-Kachel nimmt sie wieder heraus.</p>
            </details>
          </section>
          <section class="karte">
            <h2 class="abschnitt-titel">Startaufstellung <b>${gewaehlt.size} von 7</b></h2>
            <div class="auswahl-kacheln">
              ${dabei.map((s) => kachel(s, 'data-start', gewaehlt.has(s.nummer))).join('')}
            </div>
          </section>
          ${meldung ? `<p class="fehler">${htmlEscapen(meldung)}</p>` : ''}
          <div class="knopfzeile">
            <button type="button" class="knopf" id="zurueck">Zurück zum Kader</button>
            <button type="button" class="knopf primaer" id="los">Erfassung beginnen</button>
          </div>
        </main>
      </div>
    `;
    wurzel.querySelector<HTMLInputElement>('#gegner')?.addEventListener('input', (ereignis) => {
      gegner = (ereignis.target as HTMLInputElement).value;
    });
    wurzel.querySelector<HTMLInputElement>('#datum')?.addEventListener('input', (ereignis) => {
      datum = (ereignis.target as HTMLInputElement).value;
    });

    wurzel.querySelector('#alle')?.addEventListener('click', () => {
      fehlen.clear();
      zeichne(konflikt());
    });
    wurzel.querySelector('#keine')?.addEventListener('click', () => {
      stamm.forEach((s) => fehlen.add(s.nummer));
      zeichne();
    });

    wurzel.querySelectorAll<HTMLButtonElement>('button[data-dabei]').forEach((knopf) => {
      knopf.addEventListener('click', () => {
        const nummer = Number(knopf.dataset.dabei);
        if (fehlen.has(nummer)) {
          if (gaeste.some((g) => g.nummer === nummer)) {
            return zeichne(`Nr. ${nummer} ist heute schon an eine Gastspielerin vergeben. Erst die Gast-Kachel herausnehmen.`);
          }
          fehlen.delete(nummer);
        } else fehlen.add(nummer);
        zeichne();
      });
    });

    wurzel.querySelectorAll<HTMLButtonElement>('button[data-gast]').forEach((knopf) => {
      knopf.addEventListener('click', () => {
        const nummer = Number(knopf.dataset.gast);
        gaeste.splice(0, gaeste.length, ...gaeste.filter((g) => g.nummer !== nummer));
        zeichne();
      });
    });

    wurzel.querySelectorAll<HTMLButtonElement>('button[data-start]').forEach((knopf) => {
      knopf.addEventListener('click', () => {
        const nummer = Number(knopf.dataset.start);
        if (gewaehlt.has(nummer)) gewaehlt.delete(nummer);
        else gewaehlt.add(nummer);
        zeichne();
      });
    });

    wurzel.querySelector<HTMLInputElement>('#gast-nummer')?.addEventListener('input', (e) => { gastNummer = (e.target as HTMLInputElement).value; });
    wurzel.querySelector<HTMLInputElement>('#gast-name')?.addEventListener('input', (e) => { gastName = (e.target as HTMLInputElement).value; });
    wurzel.querySelector<HTMLInputElement>('#gast-torwart')?.addEventListener('change', (e) => { gastTorwart = (e.target as HTMLInputElement).checked; });
    wurzel.querySelector('#gast-dazu')?.addEventListener('click', () => {
      const ergebnis = pruefeGast({ nummer: gastNummer, name: gastName, torwart: gastTorwart }, heute());
      if (!ergebnis.ok) {
        gastFehler = ergebnis.fehler;
        return zeichne();
      }
      gaeste.push(ergebnis.gast);
      gastNummer = gastName = gastFehler = '';
      gastTorwart = false;
      zeichne();
    });

    wurzel.querySelector('#zurueck')?.addEventListener('click', zurueck);

    wurzel.querySelector('#los')?.addEventListener('click', async () => {
      const gewaehlterGegner = gegner.trim();
      if (gewaehlterGegner === '') return zeichne('Bitte den Gegner eintragen.');
      const aufstellung = aufstellungsMeldung(gewaehlt.size);
      if (aufstellung) return zeichne(aufstellung);
      const kader = spieltagskader(stamm, fehlen, gaeste);
      if (!kader.ok) return zeichne(kader.fehler.join(' '));

      const spiel = await spielAnlegen(gewaehlterGegner, datum, kader.kader);
      await fehltenMerken(stamm.filter((s) => fehlen.has(s.nummer)).map((s) => s.nummer));
      for (const e of startEreignisse([...gewaehlt].sort((a, b) => a - b), new Date().toISOString())) {
        await ereignisAnhaengen(spiel.id, e);
      }
      weiter(spiel.id, kader.kader);
    });
  }

  /** „Alle“ darf keine Nummer doppelt belegen: Gäste mit gleicher Nummer bleiben dann draußen. */
  function konflikt(): string {
    const doppelt = gaeste.filter((g) => stamm.some((s) => s.nummer === g.nummer));
    if (doppelt.length === 0) return '';
    const nummern = new Set(doppelt.map((g) => g.nummer));
    stamm.forEach((s) => { if (nummern.has(s.nummer)) fehlen.add(s.nummer); });
    return `Nr. ${[...nummern].join(', ')} ist an eine Gastspielerin vergeben und bleibt als Stammspielerin draußen.`;
  }

  zeichne();
}
