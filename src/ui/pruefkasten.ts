import type { Ereignis } from '../domain/ereignis';
import { findeEintrag } from '../domain/katalog';
import { reduziere } from '../domain/reduzierer';
import { alsUhrzeit } from '../eingabe/grammatik';
import { notizen } from '../eingabe/notiz';
import { htmlEscapen } from '../bericht/html';

/**
 * Hilft vor dem Weitergeben, Fehler der Erfassung und offene Notizen zu finden.
 * Der Kasten gehört zur App, nicht zum Bericht: Datei und Druck enthalten ihn nicht.
 */
export function pruefkastenHtml(ereignisse: readonly Ereignis[]): string {
  const nachSeq = new Map(ereignisse.map((e) => [e.seq, e]));
  const hinweise = reduziere(ereignisse).hinweise.map((h) => {
    const e = nachSeq.get(h.seq);
    const eintrag = e ? `${findeEintrag(e.typ)?.bezeichnung ?? e.typ}${e.spieler === undefined ? '' : `, Nr. ${e.spieler}`}` : '';
    return `<li><b>${alsUhrzeit(e?.t ?? 0)}</b> ${htmlEscapen(h.text)} <small>${htmlEscapen(eintrag)}</small></li>`;
  });
  const notizliste = notizen(ereignisse).map((n) => `<li><b>${alsUhrzeit(n.t)}</b> ${htmlEscapen(n.text)}</li>`);
  if (hinweise.length + notizliste.length === 0) return '';
  const teil = (titel: string, punkte: readonly string[]): string =>
    punkte.length === 0 ? '' : `<div><h3>${titel}</h3><ul>${punkte.join('')}</ul></div>`;
  return `<aside class="pruefkasten"><h2>Vor dem Weitergeben prüfen</h2><p>Diesen Kasten siehst nur du. Im Druck und in der HTML-Datei fehlt er.</p>` +
    `<div class="pruefkasten-teile">${teil('Hinweise aus der Erfassung', hinweise)}${teil('Notizen, sie stehen auch im Bericht', notizliste)}</div></aside>`;
}
