import type { Spieler } from '../domain/ereignis';
import { pruefeKader, zeileEinsortieren } from '../domain/kader';
import type { Rohzeile } from '../domain/kader';
import { naechsteFreie, pruefeSpielzuege } from '../domain/spielzug';
import type { Spielzug, Spielzugzeile } from '../domain/spielzug';
import { kaderLaden, kaderSpeichern, spielzuegeLaden, spielzuegeSpeichern } from '../persistenz/speicher';
import { htmlEscapen } from '../bericht/html';
import { kopfleiste } from './kopf';
import { spielzugkarteHtml } from './spielzuege';

export { htmlEscapen };

const alsZeilen = (spielzuege: readonly Spielzug[]): Spielzugzeile[] =>
  spielzuege.map((s) => ({ nummer: String(s.nummer), name: s.name }));

/**
 * Eine Zeile der Maske. `offen` heißt: noch nicht übernommen und einsortiert,
 * entweder gerade hinzugefügt (`neu`) oder in Nummer oder Name geändert.
 * `vorher` hält bei einer Änderung den alten Stand, damit Zurücktippen sie aufhebt.
 */
export type Kaderzeile = Rohzeile & { offen?: 'neu' | 'geaendert'; vorher?: { nummer: string; name: string } };

/** Alles, was die Stammkader-Seite zeigt; `kaderHtml` macht daraus Markup ohne DOM. */
export interface KaderAnsicht {
  zeilen: readonly Kaderzeile[];
  spielzuege?: readonly Spielzugzeile[];
  fehler?: readonly string[];
  /** Die gerade einsortierte Zeile; sie leuchtet kurz auf. */
  frisch?: number;
  /** Bestätigung in der Leiste, etwa „Nr. 7 Lena einsortiert“. */
  meldung?: string;
  /** Ob „Spiel aus Datei auswerten“ angeboten wird. */
  auswerten?: boolean;
}

/** Wie viele Zeilen ausgefüllt sind und wie viele davon Torhüterinnen. */
export function kaderZaehlen(zeilen: readonly Rohzeile[]): { spielerinnen: number; torhueterinnen: number } {
  const belegt = zeilen.filter((z) => z.nummer.trim() !== '' || z.name.trim() !== '');
  return { spielerinnen: belegt.length, torhueterinnen: belegt.filter((z) => z.torwart).length };
}

function zaehlerHtml(zeilen: readonly Rohzeile[]): string {
  const { spielerinnen, torhueterinnen } = kaderZaehlen(zeilen);
  return `<b>${spielerinnen}</b> ${spielerinnen === 1 ? 'Spieler:in' : 'Spieler:innen'} · ` +
    `<b>${torhueterinnen}</b> ${torhueterinnen === 1 ? 'Torhüter:in' : 'Torhüter:innen'}`;
}

function klassen(z: Kaderzeile, frisch: boolean): string {
  const liste = [z.torwart && 'torwart', z.offen && 'offen', frisch && 'frisch'].filter(Boolean);
  return liste.length ? ` class="${liste.join(' ')}"` : '';
}

export function kaderHtml(a: KaderAnsicht): string {
  const fehler = a.fehler ?? [];
  return `
      <div class="seite">
        ${kopfleiste('Stammkader')}
        <main class="inhalt mit-leiste">
          <div class="spalte">
          <section class="karte kader-karte">
            <h2 class="abschnitt-titel">Spieler:innen</h2>
            <table class="tabelle kader-tabelle">
              <thead><tr><th class="spalte-nr">Nr.</th><th>Name</th><th class="spalte-tw" title="Torhüter:in">TW</th><th class="spalte-weg"><span class="unsichtbar">Entfernen</span></th></tr></thead>
              <tbody>
                ${a.zeilen
                  .map(
                    (z, i) => `
                <tr${klassen(z, i === a.frisch)}>
                  <td class="spalte-nr"><input class="feld nummer" data-feld="nummer" data-i="${i}" value="${htmlEscapen(z.nummer)}" inputmode="numeric" placeholder="–" aria-label="Nummer, Zeile ${i + 1}" /></td>
                  <td><input class="feld" data-feld="name" data-i="${i}" value="${htmlEscapen(z.name)}" placeholder="Name" aria-label="Name, Zeile ${i + 1}" /></td>
                  <td class="spalte-tw"><input data-feld="torwart" data-i="${i}" type="checkbox" ${z.torwart ? 'checked' : ''} aria-label="Torhüter:in, Zeile ${i + 1}" /></td>
                  <td class="spalte-weg"><button type="button" class="uebernehmen" data-uebernehmen="${i}" title="Übernehmen und nach Nummer einsortieren (Enter im Namen)" aria-label="Zeile ${i + 1} übernehmen">✓</button><button type="button" class="entfernen" data-loeschen="${i}" title="Entfernen" aria-label="Zeile ${i + 1} entfernen">×</button></td>
                </tr>`,
                  )
                  .join('')}
              </tbody>
            </table>
            <button type="button" class="zeile-dazu" data-dazu>+ Spieler:in hinzufügen</button>
          </section>
          ${spielzugkarteHtml(a.spielzuege ?? [])}
          </div>
          <aside class="leiste">
            <section class="karte">
              <h2 class="abschnitt-titel">Kader</h2>
              <p class="zaehler" id="zaehler">${zaehlerHtml(a.zeilen)}</p>
              ${a.meldung ? `<p class="meldung-gut">✓ ${htmlEscapen(a.meldung)}</p>` : ''}
              ${fehler.length ? `<ul class="fehler">${fehler.map((f) => `<li>${htmlEscapen(f)}</li>`).join('')}</ul>` : ''}
              <div class="knopfspalte">
                <button type="button" class="knopf primaer" id="speichern">Speichern und weiter zum Spieltag</button>
                <button type="button" class="knopf" data-dazu>+ Spieler:in hinzufügen</button>
              </div>
            </section>
            <section class="karte">
              <h2 class="abschnitt-titel">Dateien</h2>
              <div class="knopfspalte">
                <button type="button" class="knopf" id="ausgeben">Kader als JSON sichern</button>
                <label class="knopf datei">Kader aus JSON laden<input id="einlesen" type="file" accept="application/json" /></label>
                <button type="button" class="knopf" id="spielzuege-ausgeben">Spielzüge als JSON sichern</button>
                <label class="knopf datei">Spielzüge aus JSON laden<input id="spielzuege-einlesen" type="file" accept="application/json" /></label>
                ${a.auswerten ? '<label class="knopf datei">Spiel aus Datei auswerten<input id="spiel-einlesen" type="file" accept=".jsonl" /></label>' : ''}
              </div>
            </section>
          </aside>
        </main>
      </div>
    `;
}

/** Zeigt die Maske für den Stammkader. Ruft `weiter` mit dem geprüften Kader auf, sobald gespeichert wurde. */
export async function zeigeKader(
  wurzel: HTMLElement,
  weiter: (kader: Spieler[]) => void,
  auswerten?: (datei: File, ersatzKader: readonly Spieler[]) => Promise<void>,
): Promise<void> {
  let zeilen: Kaderzeile[] = (await kaderLaden()).map((s) => ({
    nummer: String(s.nummer),
    name: s.name,
    torwart: s.torwart,
  }));
  if (zeilen.length === 0) zeilen = [{ nummer: '', name: '', torwart: false, offen: 'neu' }];
  let spielzugzeilen = alsZeilen(await spielzuegeLaden());

  interface Zeichnen {
    fehler?: string[];
    /** Setzt den Cursor in dieses Feld dieser Zeile. */
    fokus?: { i: number; feld: 'nummer' | 'name' };
    /** Lässt diese Zeile kurz aufleuchten und holt sie ins Bild. */
    frisch?: number;
    meldung?: string;
  }

  function zeichne({ fehler = [], fokus, frisch, meldung }: Zeichnen = {}): void {
    wurzel.innerHTML = kaderHtml({ zeilen, spielzuege: spielzugzeilen, fehler, frisch, meldung, auswerten: auswerten !== undefined });

    const feldIn = (i: number, feld: 'nummer' | 'name'): HTMLInputElement | null =>
      wurzel.querySelector<HTMLInputElement>(`input[data-feld="${feld}"][data-i="${i}"]`);
    const zaehler = wurzel.querySelector('#zaehler');
    const neuZaehlen = (): void => {
      if (zaehler) zaehler.innerHTML = zaehlerHtml(zeilen);
    };
    const zeileDazu = (): void => {
      zeilen.push({ nummer: '', name: '', torwart: false, offen: 'neu' });
      zeichne({ fokus: { i: zeilen.length - 1, feld: 'nummer' } });
    };
    /** Übernimmt eine offene Zeile; mit `weiter` steht danach gleich die nächste leere bereit. */
    const uebernehmen = (i: number, weiter: boolean): void => {
      const ergebnis = zeileEinsortieren(zeilen, i);
      if (!ergebnis.ok) {
        zeichne({ fehler: [ergebnis.fehler], fokus: { i, feld: ergebnis.feld } });
        return;
      }
      zeilen = ergebnis.zeilen;
      const zeile = zeilen[ergebnis.index];
      if (!zeile) return zeichne();
      const war = zeile.offen;
      delete zeile.offen;
      delete zeile.vorher;
      const meldung = `Nr. ${zeile.nummer.trim()} ${zeile.name.trim()} ${war === 'neu' ? 'einsortiert' : 'übernommen'}`;
      if (!weiter) return zeichne({ frisch: ergebnis.index, meldung });
      zeilen.push({ nummer: '', name: '', torwart: false, offen: 'neu' });
      zeichne({ frisch: ergebnis.index, meldung, fokus: { i: zeilen.length - 1, feld: 'nummer' } });
    };

    wurzel.querySelectorAll<HTMLInputElement>('input[data-feld]').forEach((feld) => {
      feld.addEventListener('input', () => {
        const i = Number(feld.dataset.i);
        const zeile = zeilen[i];
        if (!zeile) return;
        if (feld.dataset.feld === 'torwart') {
          zeile.torwart = feld.checked;
          feld.closest('tr')?.classList.toggle('torwart', feld.checked);
          neuZaehlen();
          return;
        }
        if (zeile.offen === undefined) {
          zeile.offen = 'geaendert';
          zeile.vorher = { nummer: zeile.nummer, name: zeile.name };
        }
        if (feld.dataset.feld === 'nummer') zeile.nummer = feld.value;
        else zeile.name = feld.value;
        // Wer zum alten Stand zurücktippt, hat nichts zu übernehmen.
        if (zeile.offen === 'geaendert' && zeile.vorher?.nummer === zeile.nummer && zeile.vorher.name === zeile.name) {
          delete zeile.offen;
          delete zeile.vorher;
        }
        feld.closest('tr')?.classList.toggle('offen', zeile.offen !== undefined);
        neuZaehlen();
      });
      // Offene Zeile: Enter in der Nummer springt zum Namen, Enter im Namen übernimmt;
      // bei einer neuen steht danach gleich die nächste leere bereit.
      // Sonst springt Enter in die nächste Zeile; in der letzten legt es eine neue an.
      feld.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' || feld.type === 'checkbox') return;
        e.preventDefault();
        const i = Number(feld.dataset.i);
        const offen = zeilen[i]?.offen;
        if (offen) {
          if (feld.dataset.feld === 'nummer') feldIn(i, 'name')?.focus();
          else uebernehmen(i, offen === 'neu');
        } else if (i >= zeilen.length - 1) zeileDazu();
        else feldIn(i + 1, 'nummer')?.focus();
      });
    });

    wurzel.querySelectorAll<HTMLButtonElement>('button[data-uebernehmen]').forEach((knopf) => {
      knopf.addEventListener('click', () => uebernehmen(Number(knopf.dataset.uebernehmen), false));
    });

    wurzel.querySelectorAll<HTMLButtonElement>('button[data-loeschen]').forEach((knopf) => {
      knopf.addEventListener('click', () => {
        zeilen.splice(Number(knopf.dataset.loeschen), 1);
        zeichne();
      });
    });

    wurzel.querySelectorAll('[data-dazu]').forEach((knopf) => knopf.addEventListener('click', zeileDazu));

    wurzel.querySelectorAll<HTMLInputElement>('input[data-spielzug]').forEach((feld) => {
      feld.addEventListener('input', () => {
        const zeile = spielzugzeilen[Number(feld.dataset.i)];
        if (!zeile) return;
        if (feld.dataset.spielzug === 'nummer') zeile.nummer = feld.value;
        else zeile.name = feld.value;
      });
    });

    wurzel.querySelectorAll<HTMLButtonElement>('button[data-spielzug-loeschen]').forEach((knopf) => {
      knopf.addEventListener('click', () => {
        spielzugzeilen.splice(Number(knopf.dataset.spielzugLoeschen), 1);
        zeichne();
      });
    });

    wurzel.querySelector('#spielzug-dazu')?.addEventListener('click', () => {
      spielzugzeilen.push({ nummer: naechsteFreie(spielzugzeilen), name: '' });
      zeichne();
      wurzel.querySelector<HTMLInputElement>(`input[data-spielzug="name"][data-i="${spielzugzeilen.length - 1}"]`)?.focus();
    });

    wurzel.querySelector('#spielzuege-ausgeben')?.addEventListener('click', () => {
      const ergebnis = pruefeSpielzuege(spielzugzeilen);
      if (!ergebnis.ok) {
        zeichne({ fehler: ergebnis.fehler });
        return;
      }
      herunterladen('spielzuege.json', JSON.stringify(ergebnis.spielzuege, null, 2));
    });

    wurzel.querySelector<HTMLInputElement>('#spielzuege-einlesen')?.addEventListener('change', async (ereignis) => {
      const datei = (ereignis.target as HTMLInputElement).files?.[0];
      if (!datei) return;
      try {
        spielzugzeilen = alsZeilen(JSON.parse(await datei.text()) as Spielzug[]);
        zeichne();
      } catch {
        zeichne({ fehler: ['Die Datei enthält keine Spielzüge.'] });
      }
    });

    wurzel.querySelector('#speichern')?.addEventListener('click', async () => {
      const ergebnis = pruefeKader(zeilen);
      const spielzuege = pruefeSpielzuege(spielzugzeilen);
      if (!ergebnis.ok || !spielzuege.ok) {
        zeichne({ fehler: [...(ergebnis.ok ? [] : ergebnis.fehler), ...(spielzuege.ok ? [] : spielzuege.fehler)] });
        return;
      }
      await kaderSpeichern(ergebnis.kader);
      await spielzuegeSpeichern(spielzuege.spielzuege);
      weiter(ergebnis.kader);
    });

    wurzel.querySelector('#ausgeben')?.addEventListener('click', () => {
      const ergebnis = pruefeKader(zeilen);
      if (!ergebnis.ok) {
        zeichne({ fehler: ergebnis.fehler });
        return;
      }
      herunterladen('kader.json', JSON.stringify(ergebnis.kader, null, 2));
    });

    wurzel.querySelector<HTMLInputElement>('#einlesen')?.addEventListener('change', async (ereignis) => {
      const datei = (ereignis.target as HTMLInputElement).files?.[0];
      if (!datei) return;
      try {
        const gelesen = JSON.parse(await datei.text()) as Spieler[];
        zeilen = gelesen.map((s) => ({ nummer: String(s.nummer), name: s.name, torwart: Boolean(s.torwart) }));
        zeichne();
      } catch (fehler) {
        zeichne({ fehler: [`Kader konnte nicht gelesen werden: ${fehler instanceof Error ? fehler.message : String(fehler)}`] });
      }
    });

    wurzel.querySelector<HTMLInputElement>('#spiel-einlesen')?.addEventListener('change', async (ereignis) => {
      const datei = (ereignis.target as HTMLInputElement).files?.[0];
      if (!datei || !auswerten) return;
      // Für alte Dateien ohne Kopfzeile löst der angezeigte Kader die Nummern auf.
      const geprueft = pruefeKader(zeilen);
      const ersatz = geprueft.ok ? geprueft.kader : await kaderLaden();
      try {
        await auswerten(datei, ersatz);
      } catch (fehler) {
        zeichne({ fehler: [`Datei konnte nicht gelesen werden: ${fehler instanceof Error ? fehler.message : String(fehler)}`] });
      }
    });

    // Wer weitertippt, braucht die neue Zeile im Bild; sonst die gerade einsortierte.
    if (fokus) {
      const feld = feldIn(fokus.i, fokus.feld);
      feld?.focus();
      feld?.scrollIntoView({ block: 'nearest' });
    } else if (frisch !== undefined) {
      wurzel.querySelector('tr.frisch')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }

  zeichne();
}

export function herunterladen(name: string, inhalt: string): void {
  const url = URL.createObjectURL(new Blob([inhalt], { type: 'text/plain;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}
