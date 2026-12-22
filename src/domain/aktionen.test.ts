import { describe, it, expect } from 'vitest';
import { spieleraktionen } from './aktionen';
import type { Aktionsart } from './aktionen';
import type { Ereignis } from './ereignis';
import { KATALOG } from './katalog';

let n = 0;
const e = (typ: string, t: number, rest: Partial<Ereignis> = {}): Ereignis => ({ seq: ++n, t, wall: '', typ, ...rest });

describe('Aktionen einer Person', () => {
  const ERWARTET: Record<string, [Aktionsart, boolean]> = {
    T: ['tor', true], TG: ['tor', true], ST: ['tor', true],
    P: ['parade', true], PS: ['parade', true], PG: ['parade', true],
    BG: ['ballgewinn', true], SH: ['siebenmeterGeholt', true],
    A: ['nebensache', true], B: ['nebensache', true], E: ['nebensache', true], N: ['nebensache', true], ZH: ['nebensache', true],
    F: ['fehlwurf', false], FB: ['fehlwurf', false], FG: ['fehlwurf', false], SF: ['fehlwurf', false],
    BV: ['ballverlust', false], BVP: ['ballverlust', false], BVF: ['ballverlust', false],
    TF: ['technischerFehler', false], TS: ['technischerFehler', false], TD: ['technischerFehler', false], TA: ['technischerFehler', false],
    SV: ['siebenmeterVerursacht', false], EV: ['nebensache', false],
    V: ['verwarnung', false], ZR: ['disqualifikation', false],
  };

  it.each(Object.entries(ERWARTET))('ordnet %s zu', (code, [art, gelungen]) => {
    expect(spieleraktionen([e(code, 61, { spieler: 7 })], 7, false)).toEqual([
      { t: 61, art, gelungen, text: KATALOG.find((k) => k.code === code)!.bezeichnung },
    ]);
  });

  it('kennt jeden Code mit Person: Wechsel und Zeitstrafen zeigt die Linie selbst', () => {
    const ohneSymbol = KATALOG.filter((k) => k.brauchtSpieler && !(k.code in ERWARTET)).map((k) => k.code);
    expect(ohneSymbol.sort()).toEqual(['I', 'O', 'W', 'Z']);
  });

  it('versteht alte Codes und Kleinschreibung', () => {
    expect(spieleraktionen([e('ZG', 5, { spieler: 7 }), e('t', 9, { spieler: 7 })], 7, false).map((a) => a.art)).toEqual(['verwarnung', 'tor']);
  });

  it('nimmt nur die eigenen Aktionen', () => {
    expect(spieleraktionen([e('T', 5, { spieler: 8 }), e('GT', 9)], 7, false)).toEqual([]);
  });

  it('zeigt Gegentore nur im Tor und nur, während die Person auf dem Feld steht', () => {
    const log = [e('I', 0, { spieler: 1 }), e('GT', 60), e('O', 100, { spieler: 1 }), e('GTG', 120), e('I', 130, { spieler: 1 }), e('GS', 140)];
    expect(spieleraktionen(log, 1, true).map((a) => [a.t, a.art, a.gelungen])).toEqual([[60, 'gegentor', false], [140, 'gegentor', false]]);
    expect(spieleraktionen(log, 1, false)).toEqual([]);
  });
});
