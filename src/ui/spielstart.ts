import type { Spieler } from '../domain/ereignis';
import { aufstellungsMeldung, startEreignisse } from '../domain/kader';
import {
  SPIELTAGSKADER_MAX,
  alleSpielerinnen,
  aufgebotMerken,
  dabeiUmschalten,
  kurzdatum,
  pruefeGast,
  spieltagsHinweise,
  spieltagskader,
  vorbelegung,
} from '../domain/spieltag';
import type { Aufgebot, LetztesAufgebot } from '../domain/spieltag';
import { spielAnlegen, ereignisAnhaengen, spielzuegeLaden } from '../persistenz/speicher';
import { htmlEscapen } from './kader';
import { kopfleiste } from './kopf';

interface Gasteingabe {
  nummer: string;
  name: string;
  torwart: boolean;
}

/** Alles, was der Spielstart zeigt; `spielstartHtml` macht daraus Markup ohne DOM. */
export interface SpielstartAnsicht {
  gegner: string;
  datum: string;
  /** Stammkader und Gäste, nach Nummer sortiert. */
  alle: readonly Spieler[];
  aufgebot: Aufgebot;
  letztes?: LetztesAufgebot;
  /** Gesetzt, solange das Formular für einen Gast offen ist. */
  gast?: Gasteingabe;
  gastFehler?: string;
  meldung?: string;
}

function marken(s: Spieler): string {
  return `${s.torwart ? '<em>TW</em>' : ''}${s.gast ? '<em class="gast">Gast</em>' : ''}`;
}

function gastHtml(a: SpielstartAnsicht): string {
  if (!a.gast) {
    return '<div class="knopfzeile"><button type="button" class="knopf klein" id="gast-oeffnen">+ Gast nur für dieses Spiel</button></div>';
  }
  return `<div class="gastform">
      <label class="beschriftet">Nr. <input id="gast-nummer" class="feld" size="4" inputmode="numeric" value="${htmlEscapen(a.gast.nummer)}" /></label>
      <label class="beschriftet">Name <input id="gast-name" class="feld" value="${htmlEscapen(a.gast.name)}" /></label>
      <label class="ankreuz"><input id="gast-torwart" type="checkbox" ${a.gast.torwart ? 'checked' : ''} /> Torhüter:in</label>
      <button type="button" class="knopf" id="gast-dazu">Hinzufügen</button>
      <button type="button" class="knopf klein" id="gast-abbrechen">Abbrechen</button>
      ${a.gastFehler ? `<p class="fehler">${htmlEscapen(a.gastFehler)}</p>` : ''}
      <p class="gast-hinweis">Steht nur im Spieltagskader dieses Spiels, nicht im Stammkader.</p>
    </div>`;
}

export function spielstartHtml(a: SpielstartAnsicht): string {
  const { dabei, start } = a.aufgebot;
  const kader = spieltagskader(a.alle, dabei);
  const hinweise = spieltagsHinweise(kader);
  const vorbelegen = a.letztes
    ? `<button type="button" class="pille hinweis" id="vorbelegen">↺ wie gegen ${htmlEscapen(a.letztes.gegner)} (${htmlEscapen(kurzdatum(a.letztes.datum))})</button>`
    : '';
  return `
      <div class="seite">
        ${kopfleiste('Spiel starten')}
        <main class="inhalt">
          <section class="karte">
            <div class="formular-zeile">
              <label class="beschriftet">Gegner <input id="gegner" class="feld" placeholder="TSV Beispiel" value="${htmlEscapen(a.gegner)}" /></label>
              <label class="beschriftet">Datum <input id="datum" class="feld" type="date" value="${htmlEscapen(a.datum)}" /></label>
            </div>
          </section>
          <section class="karte">
            <h2 class="abschnitt-titel">Heute dabei <b>${dabei.size} von ${SPIELTAGSKADER_MAX}</b>
              <span class="titel-rechts">${vorbelegen}<button type="button" class="knopf klein" id="alle">Alle</button><button type="button" class="knopf klein" id="keine">Keine</button></span>
            </h2>
            <div class="chips">
              ${a.alle
                .map(
                  (s) => `<button type="button" class="chip${dabei.has(s.nummer) ? ' an' : ''}" data-dabei="${s.nummer}" aria-pressed="${dabei.has(s.nummer)}" title="${htmlEscapen(s.name)}">` +
                    `<span class="nr">${s.nummer}</span><span class="name">${htmlEscapen(s.name)}</span>${marken(s)}</button>`,
                )
                .join('')}
            </div>
            ${hinweise.length ? `<div class="meldezeile">${hinweise.map((h) => `<span class="pille warnung">${htmlEscapen(h)}</span>`).join('')}</div>` : ''}
            ${gastHtml(a)}
          </section>
          <section class="karte">
            <h2 class="abschnitt-titel">Startaufstellung <b>${start.size} von 7</b></h2>
            ${kader.length
              ? `<div class="auswahl-kacheln">${kader
                .map(
                  (s) => `<button type="button" class="kachel${start.has(s.nummer) ? ' gewaehlt' : ''}" data-nummer="${s.nummer}" aria-pressed="${start.has(s.nummer)}">` +
                    `<span class="nr">${s.nummer}</span><span class="name"><span>${htmlEscapen(s.name)}</span>${marken(s)}</span></button>`,
                )
                .join('')}</div>`
              : '<div class="frei-platz">Oben antippen, wer heute dabei ist.</div>'}
          </section>
          ${a.meldung ? `<p class="fehler">${htmlEscapen(a.meldung)}</p>` : ''}
          <div class="knopfzeile">
            <button type="button" class="knopf" id="zurueck">Zurück zum Stammkader</button>
            <button type="button" class="knopf primaer" id="los">Erfassung beginnen</button>
          </div>
        </main>
      </div>
    `;
}

/**
 * Gegner, Datum, wer heute dabei ist (der Spieltagskader) und die Startsieben
 * daraus. Mit dem Spiel gespeichert wird nur der Spieltagskader.
 */
export function zeigeSpielstart(
  wurzel: HTMLElement,
  stamm: readonly Spieler[],
  letztes: LetztesAufgebot | undefined,
  weiter: (spielId: string, kader: Spieler[]) => void,
  zurueck: () => void,
): void {
  const ansicht: SpielstartAnsicht = {
    gegner: '',
    datum: new Date().toISOString().slice(0, 10),
    alle: [...stamm],
    aufgebot: vorbelegung(stamm, letztes),
    letztes,
  };
  let gaeste: Spieler[] = [];

  function zeichne(): void {
    ansicht.alle = alleSpielerinnen(stamm, gaeste);
    wurzel.innerHTML = spielstartHtml(ansicht);
    // Eine Meldung gilt nur bis zum nächsten Antippen.
    delete ansicht.meldung;
    const knopf = (id: string): HTMLElement | null => wurzel.querySelector(`#${id}`);
    const eingabe = (id: string): HTMLInputElement | null => wurzel.querySelector<HTMLInputElement>(`#${id}`);

    eingabe('gegner')?.addEventListener('input', (e) => {
      ansicht.gegner = (e.target as HTMLInputElement).value;
    });
    eingabe('datum')?.addEventListener('input', (e) => {
      ansicht.datum = (e.target as HTMLInputElement).value;
    });

    wurzel.querySelectorAll<HTMLButtonElement>('button[data-dabei]').forEach((b) => {
      b.addEventListener('click', () => {
        dabeiUmschalten(ansicht.aufgebot, Number(b.dataset.dabei));
        zeichne();
      });
    });
    wurzel.querySelectorAll<HTMLButtonElement>('button[data-nummer]').forEach((b) => {
      b.addEventListener('click', () => {
        const nummer = Number(b.dataset.nummer);
        if (!ansicht.aufgebot.start.delete(nummer)) ansicht.aufgebot.start.add(nummer);
        zeichne();
      });
    });

    knopf('vorbelegen')?.addEventListener('click', () => {
      const vorher = vorbelegung(stamm, letztes);
      // Gäste dieses Spiels bleiben dabei; sie kommen im letzten Aufgebot nicht vor.
      for (const g of gaeste) if (ansicht.aufgebot.dabei.has(g.nummer)) vorher.dabei.add(g.nummer);
      ansicht.aufgebot = vorher;
      zeichne();
    });
    knopf('alle')?.addEventListener('click', () => {
      for (const s of ansicht.alle) ansicht.aufgebot.dabei.add(s.nummer);
      zeichne();
    });
    knopf('keine')?.addEventListener('click', () => {
      ansicht.aufgebot = { dabei: new Set(), start: new Set() };
      zeichne();
    });

    knopf('gast-oeffnen')?.addEventListener('click', () => {
      ansicht.gast = { nummer: '', name: '', torwart: false };
      zeichne();
      eingabe('gast-nummer')?.focus();
    });
    knopf('gast-abbrechen')?.addEventListener('click', () => {
      delete ansicht.gast;
      delete ansicht.gastFehler;
      zeichne();
    });
    eingabe('gast-nummer')?.addEventListener('input', (e) => {
      if (ansicht.gast) ansicht.gast.nummer = (e.target as HTMLInputElement).value;
    });
    eingabe('gast-name')?.addEventListener('input', (e) => {
      if (ansicht.gast) ansicht.gast.name = (e.target as HTMLInputElement).value;
    });
    eingabe('gast-torwart')?.addEventListener('change', (e) => {
      if (ansicht.gast) ansicht.gast.torwart = (e.target as HTMLInputElement).checked;
    });
    knopf('gast-dazu')?.addEventListener('click', () => {
      if (!ansicht.gast) return;
      const ergebnis = pruefeGast(ansicht.gast.nummer, ansicht.gast.name, ansicht.gast.torwart, ansicht.alle);
      if (!ergebnis.ok) {
        ansicht.gastFehler = ergebnis.fehler;
        zeichne();
        return;
      }
      gaeste = [...gaeste, ergebnis.gast];
      ansicht.aufgebot.dabei.add(ergebnis.gast.nummer);
      delete ansicht.gast;
      delete ansicht.gastFehler;
      zeichne();
    });

    knopf('zurueck')?.addEventListener('click', zurueck);

    knopf('los')?.addEventListener('click', async () => {
      const gegner = ansicht.gegner.trim();
      if (gegner === '') {
        ansicht.meldung = 'Bitte den Gegner eintragen.';
        return zeichne();
      }
      const aufstellung = aufstellungsMeldung(ansicht.aufgebot.start.size);
      if (aufstellung) {
        ansicht.meldung = aufstellung;
        return zeichne();
      }

      const kader = spieltagskader(ansicht.alle, ansicht.aufgebot.dabei);
      const start = [...ansicht.aufgebot.start].sort((a, b) => a - b);
      const aufgebot = aufgebotMerken(gegner, ansicht.datum, kader, start);
      const spiel = await spielAnlegen(gegner, ansicht.datum, kader, aufgebot, await spielzuegeLaden());
      for (const e of startEreignisse(start, new Date().toISOString())) {
        await ereignisAnhaengen(spiel.id, e);
      }
      weiter(spiel.id, kader);
    });
  }

  zeichne();
}
