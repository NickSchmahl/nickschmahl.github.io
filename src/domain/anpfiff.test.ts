import { describe, it, expect } from 'vitest';
import type { Ereignis } from './ereignis';
import { ANPFIFF_VORLAUF_MS, SIEBENMETER_WURF, anpfiffNachholen } from './anpfiff';
import { UHR_ANFANG, spielzeit, starten } from './uhr';
import { reduziere } from './reduzierer';

const T0 = 1_000_000_000_000;
const E = (seq: number, t: number, typ: string, rest: Partial<Ereignis> = {}): Ereignis => ({ seq, t, wall: '', typ, ...rest });

/** Uhr bei 12:00 angehalten, zwei Minuten Echtzeit danach wird der Siebenmeter gebucht. */
const STEHT = { ...UHR_ANFANG, basisT: 720, basisWall: T0 - 120_000 };
const LOG = [E(1, 0, 'UL'), E(2, 720, 'US'), E(3, 720, 'SH', { spieler: 7 })];

describe('Anpfiff beim Siebenmeter nachholen', () => {
  it.each(SIEBENMETER_WURF)('startet die stehende Uhr bei %s', (code) => {
    const r = anpfiffNachholen(LOG, E(4, 720, code, { spieler: 7 }), STEHT, T0);
    expect(r).toBeDefined();
    expect(r!.uhr.laeuft).toBe(true);
  });

  it('schreibt ein UL zur stehenden Zeit, eine Sekunde vor dem Wurf', () => {
    const r = anpfiffNachholen(LOG, E(4, 720, 'ST', { spieler: 7 }), STEHT, T0)!;
    expect(r.ereignisse).toHaveLength(4);
    expect(r.ereignisse[3]).toEqual({
      seq: 4, t: 720, wall: new Date(T0 - ANPFIFF_VORLAUF_MS).toISOString(), typ: 'UL',
    });
    expect(r.ereignis).toMatchObject({ seq: 5, t: 721, typ: 'ST', spieler: 7 });
    expect(spielzeit(r.uhr, T0)).toBe(721);
    expect(spielzeit(r.uhr, T0 + 10_000)).toBe(731);
  });

  it('lässt keinen Hinweis „Die Uhr steht“ mehr zurück', () => {
    const r = anpfiffNachholen(LOG, E(4, 720, 'GS'), STEHT, T0)!;
    const hinweise = reduziere([...r.ereignisse, r.ereignis]).hinweise;
    expect(hinweise.map((h) => h.text)).not.toContain('Die Uhr steht');
  });

  it('tut nichts, wenn die Uhr schon läuft', () => {
    const laeuft = starten(STEHT, T0 - 5_000);
    expect(anpfiffNachholen(LOG, E(4, 725, 'ST', { spieler: 7 }), laeuft, T0)).toBeUndefined();
  });

  it('tut nichts bei SH, SV oder anderen Codes', () => {
    for (const code of ['SH', 'SV', 'T', 'P', 'GT']) {
      expect(anpfiffNachholen(LOG, E(4, 720, code, { spieler: 7 }), STEHT, T0)).toBeUndefined();
    }
  });

  it('lässt die Uhr nach Ablauf der Spielzeit stehen', () => {
    const ende = { ...UHR_ANFANG, basisT: 1800 };
    expect(anpfiffNachholen(LOG, E(4, 1800, 'ST', { spieler: 7 }), ende, T0)).toBeUndefined();
  });
});
