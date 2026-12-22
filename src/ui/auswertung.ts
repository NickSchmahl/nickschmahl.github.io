import type { Spieler } from '../domain/ereignis';
import { berichtDatei, berichtHtml } from '../bericht/auswertung';
import { BERICHT_CSS } from '../bericht/stil';
import { berichtDatei2, berichtHtml2 } from '../bericht/v2/bericht';
import { bericht2Stil } from '../bericht/v2/stil';
import { alsJsonl, dateiname } from '../persistenz/export';
import type { Spiel } from '../persistenz/speicher';
import { fassungLaden, fassungSpeichern, fassungswahlHtml } from './fassung';
import type { Fassung } from './fassung';
import { herunterladen } from './kader';
import { kopfleiste } from './kopf';
import { pruefkastenHtml } from './pruefkasten';
import { lokaleAblage } from './thema';

export interface AuswertungOptionen {
  /** Zurück zur Erfassung — nur, wenn die Auswertung aus ihr geöffnet wurde. */
  zurueck?: () => void;
  /** Spiel abschließen; danach führt der Aufrufer weiter. */
  beenden?: () => Promise<void> | void;
  /** Nach einem Import: zurück zum Start. */
  zumStart?: () => void;
}

/** Was sich zwischen den beiden Fassungen des Berichts unterscheidet; alles andere ist gleich. */
const BERICHTE = {
  v1: { html: berichtHtml, datei: berichtDatei, css: () => BERICHT_CSS, zusatz: '-v1' },
  v2: { html: berichtHtml2, datei: berichtDatei2, css: bericht2Stil, zusatz: '' },
} satisfies Record<Fassung, unknown>;

/**
 * Das Berichts-CSS kommt als Text mit und liegt in einem einzigen Element im
 * Kopf; die Tokens liegen schon global. Beim Wechsel wird es ersetzt, sonst
 * gälten die `@page`-Regeln beider Fassungen zugleich.
 */
function stilEinhaengen(css: string): void {
  let stil = document.getElementById('bericht-stil');
  if (!stil) {
    stil = document.createElement('style');
    stil.id = 'bericht-stil';
    document.head.appendChild(stil);
  }
  stil.textContent = css;
}

/** Der Titel der App, wie er in `index.html` steht. */
const APPTITEL = 'Handball-Tracker';

export function zeigeAuswertung(
  wurzel: HTMLElement,
  spiel: Spiel,
  kader: readonly Spieler[],
  optionen: AuswertungOptionen,
  fassung: Fassung = fassungLaden(lokaleAblage()),
): void {
  const bericht = BERICHTE[fassung];
  stilEinhaengen(bericht.css(spiel));
  // Browser schlagen den Seitentitel als Namen der PDF-Datei vor; Version 1 bleibt, wie sie war.
  document.title = fassung === 'v2' ? dateiname(spiel, 'html').replace(/\.html$/, '') : APPTITEL;
  const knoepfe = [
    '<button type="button" class="knopf" id="html-speichern">Als HTML speichern</button>',
    '<button type="button" class="knopf" id="jsonl-speichern">Ereignisse (JSONL)</button>',
    '<button type="button" class="knopf" id="drucken">Drucken</button>',
    optionen.zurueck ? '<button type="button" class="knopf primaer" id="zurueck">Zurück zur Erfassung</button>' : '',
    optionen.beenden ? '<button type="button" class="knopf gefahr" id="beenden">Spiel beenden</button>' : '',
    optionen.zumStart ? '<button type="button" class="knopf" id="zum-start">Zum Start</button>' : '',
  ].join('');
  wurzel.innerHTML = `<div class="seite">${kopfleiste('Auswertung', knoepfe)}${fassungswahlHtml(fassung)}${fassung === 'v2' ? pruefkastenHtml(spiel.ereignisse) : ''}<main class="bericht-rahmen">${bericht.html(spiel, kader)}</main></div>`;
  for (const knopf of wurzel.querySelectorAll<HTMLButtonElement>('[data-fassung]')) {
    knopf.addEventListener('click', () => {
      const neu = knopf.dataset.fassung as Fassung;
      if (neu === fassung) return;
      fassungSpeichern(lokaleAblage(), neu);
      zeigeAuswertung(wurzel, spiel, kader, optionen, neu);
      wurzel.querySelector<HTMLElement>(`[data-fassung="${neu}"]`)?.focus();
    });
  }
  wurzel.querySelector('#html-speichern')?.addEventListener('click', () => {
    herunterladen(dateiname(spiel, 'html', bericht.zusatz), bericht.datei(spiel, kader));
  });
  wurzel.querySelector('#jsonl-speichern')?.addEventListener('click', () => {
    herunterladen(dateiname(spiel, 'jsonl'), alsJsonl(spiel, kader));
  });
  wurzel.querySelector('#drucken')?.addEventListener('click', () => window.print());
  wurzel.querySelector('#zurueck')?.addEventListener('click', () => {
    document.title = APPTITEL;
    optionen.zurueck?.();
  });
  wurzel.querySelector<HTMLButtonElement>('#beenden')?.addEventListener('click', async (ev) => {
    const knopf = ev.currentTarget as HTMLButtonElement;
    if (!window.confirm('Spiel beenden? Die Erfassung ist danach abgeschlossen.')) return;
    knopf.disabled = true;
    await optionen.beenden?.();
  });
  wurzel.querySelector('#zum-start')?.addEventListener('click', () => {
    document.title = APPTITEL;
    optionen.zumStart?.();
  });
  window.scrollTo(0, 0);
}
