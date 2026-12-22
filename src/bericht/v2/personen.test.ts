import { describe, it, expect } from 'vitest';
import { BEISPIEL_EREIGNISSE, BEISPIEL_KADER } from '../../domain/beispielspiel';
import type { Ereignis, Spieler } from '../../domain/ereignis';
import { seitePersonen } from './personen';

const e = (seq: number, typ: string, t: number, rest: Partial<Ereignis> = {}): Ereignis => ({ seq, t, wall: '', typ, ...rest });
const zeile = (html: string, nummer: number): string => {
  const ab = html.indexOf(`id="nr-${nummer}"`);
  const bis = html.indexOf('id="nr-', ab + 1);
  return html.slice(ab, bis < 0 ? undefined : bis);
};

describe('Seite Spieler:innen', () => {
  const html = seitePersonen(BEISPIEL_EREIGNISSE, BEISPIEL_KADER);

  it('hat je eingesetzter Person eine Zeile, die Torhüter:innen zuletzt', () => {
    const reihe = [...html.matchAll(/id="nr-(\d+)"/g)].map((m) => Number(m[1]));
    expect(reihe).toEqual([7, 12, 77, 1]);
  });

  it('zeigt Feldwürfe, Siebenmeter, +/− mit Toren und Index', () => {
    const nr7 = zeile(html, 7);
    expect(nr7).toContain('<b>1</b>/1');
    expect(nr7).toContain('7m 1/2');
    expect(nr7).toMatch(/<b>[+−]?\d+<\/b><small>\d+:\d+<\/small>/);
  });

  it('zeigt im Tor Paraden mit Fangquote', () => {
    expect(zeile(html, 1)).toMatch(/<b>1<\/b>\/4<small>25 %<\/small>/);
  });

  it('klappt die Liste aller Einträge nur am Bildschirm auf', () => {
    expect(zeile(html, 7)).toContain('<details class="nur-schirm"><summary>Alle 5 Einträge</summary>');
    expect(zeile(html, 7)).toContain('Rückraum links');
  });

  it('nennt, wer nicht eingesetzt war, und entschärft Namen', () => {
    const kader: Spieler[] = [...BEISPIEL_KADER, { nummer: 5, name: 'Fünf <b>', torwart: false }];
    const h = seitePersonen(BEISPIEL_EREIGNISSE, kader);
    expect(h).toContain('Nicht eingesetzt: 5 Fünf &lt;b&gt;.');
    expect(h).not.toContain('id="nr-5"');
  });

  it('zeigt Personen mit Aktion ohne erfassten Einsatz und solche mit Einsatz ohne Aktion', () => {
    const h = seitePersonen([e(1, 'I', 0, { spieler: 12 }), e(2, 'T', 400, { spieler: 7 })], BEISPIEL_KADER);
    expect(zeile(h, 7)).toContain('<b>1</b>/1');
    expect(zeile(h, 7)).toContain('<b>–</b>');
    expect(zeile(h, 12)).toContain('06:40 min');
  });

  it('nennt Nummern außerhalb des Kaders', () => {
    expect(seitePersonen([e(1, 'T', 40, { spieler: 99 })], [])).toContain('Nr. 99');
  });

  it('nennt bei einer Torhüter:in, die selbst geworfen hat, die Tore beim Namen', () => {
    const h = seitePersonen([e(1, 'I', 0, { spieler: 1 }), e(2, 'T', 40, { spieler: 1 }), e(3, 'F', 80, { spieler: 1 })], BEISPIEL_KADER);
    expect(zeile(h, 1)).toContain('Tore 1/2');
  });

  it('entfällt ohne eingesetzte Personen', () => {
    expect(seitePersonen([], BEISPIEL_KADER)).toBe('');
  });
});
