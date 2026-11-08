import { describe, it, expect } from 'vitest';
import type { Ereignis } from './ereignis';
import { ereignisEinfuegen, offeneAufstellung } from './aufstellung';
import { reduziere } from './reduzierer';

function e(typ: string, t: number, rest: Partial<Ereignis> = {}): Ereignis {
  return { seq: 0, t, wall: '2026-11-08T16:00:00.000Z', typ, ...rest };
}

/** Nummeriert wie das Log: lückenlos ab 1. */
const log = (...ereignisse: Ereignis[]): Ereignis[] => ereignisse.map((x, i) => ({ ...x, seq: i + 1 }));

const ERSTE_HALBZEIT = [
  e('I', 0, { spieler: 4 }), e('I', 0, { spieler: 7 }), e('I', 0, { spieler: 22 }), e('UL', 0),
  e('T', 600, { spieler: 7, pos: 3 }),
  e('US', 1800), e('HZ', 1800),
];

describe('Offene Aufstellung nach der Pause', () => {
  it('ist vor dem ersten Abschnittswechsel nicht offen', () => {
    expect(offeneAufstellung(log(e('UL', 0), e('T', 60, { spieler: 7 })), 100)).toBeUndefined();
  });

  it('ist nach HZ offen, bis zwei Minuten Spielzeit vergangen sind', () => {
    const l = log(...ERSTE_HALBZEIT, e('UL', 1800));
    expect(offeneAufstellung(l, 1800)).toEqual({ t: 1800, index: 6 });
    expect(offeneAufstellung(l, 1919)).toEqual({ t: 1800, index: 6 });
    expect(offeneAufstellung(l, 1920)).toBeUndefined();
  });

  it('schließt mit AF', () => {
    const l = log(...ERSTE_HALBZEIT, e('UL', 1800), e('AF', 1830));
    expect(offeneAufstellung(l, 1840)).toBeUndefined();
  });

  it('öffnet nach jedem HZ neu', () => {
    const l = log(...ERSTE_HALBZEIT, e('UL', 1800), e('AF', 1830), e('US', 3600), e('HZ', 3600));
    expect(offeneAufstellung(l, 3600)?.t).toBe(3600);
  });
});

describe('Ereignis einfügen', () => {
  it('hängt ohne offene Aufstellung einfach an', () => {
    const l = log(e('I', 0, { spieler: 4 }), e('UL', 0));
    const r = ereignisEinfuegen(l, e('W', 300, { spieler: 4, ein: 8, seq: 3 }));
    expect(r.zumAnpfiff).toBe(false);
    expect(r.ereignisse.at(-1)).toMatchObject({ typ: 'W', t: 300, seq: 3 });
  });

  it('verlegt einen Wechsel bei offener Aufstellung hinter das HZ, auch nach einer ersten Aktion', () => {
    const l = log(...ERSTE_HALBZEIT, e('UL', 1800), e('F', 1846, { spieler: 4, pos: 5 }));
    const r = ereignisEinfuegen(l, e('W', 1870, { spieler: 7, ein: 37, seq: 10 }));
    expect(r.zumAnpfiff).toBe(true);
    expect(r.ereignisse.map((x) => `${x.typ}@${x.t}`)).toEqual([
      'I@0', 'I@0', 'I@0', 'UL@0', 'T@600', 'US@1800', 'HZ@1800', 'W@1800', 'UL@1800', 'F@1846',
    ]);
    expect(r.ereignisse.map((x) => x.seq)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(reduziere(r.ereignisse).aufDemFeld).toEqual([4, 22, 37]);
  });

  it('reiht mehrere Halbzeitwechsel in Eingabereihenfolge hintereinander', () => {
    let l = log(...ERSTE_HALBZEIT, e('UL', 1800));
    l = ereignisEinfuegen(l, e('W', 1806, { spieler: 4, ein: 8 })).ereignisse;
    l = ereignisEinfuegen(l, e('W', 1815, { spieler: 7, ein: 19 })).ereignisse;
    expect(l.slice(6).map((x) => `${x.typ}@${x.t}:${x.ein ?? ''}`)).toEqual(['HZ@1800:', 'W@1800:8', 'W@1800:19', 'UL@1800:']);
  });

  it('lässt Wechsel nach zwei Minuten Spielzeit an ihrer echten Zeit', () => {
    const l = log(...ERSTE_HALBZEIT, e('UL', 1800));
    const r = ereignisEinfuegen(l, e('W', 1920, { spieler: 7, ein: 37 }));
    expect(r.zumAnpfiff).toBe(false);
    expect(r.ereignisse.at(-1)).toMatchObject({ typ: 'W', t: 1920 });
  });

  it('lässt Wechsel nach AF an ihrer echten Zeit', () => {
    const l = log(...ERSTE_HALBZEIT, e('UL', 1800), e('AF', 1810));
    expect(ereignisEinfuegen(l, e('W', 1830, { spieler: 7, ein: 37 })).zumAnpfiff).toBe(false);
  });

  it('verlegt keine anderen Ereignisse', () => {
    const l = log(...ERSTE_HALBZEIT, e('UL', 1800));
    const r = ereignisEinfuegen(l, e('T', 1830, { spieler: 7, pos: 2 }));
    expect(r.zumAnpfiff).toBe(false);
    expect(r.ereignisse.at(-1)).toMatchObject({ typ: 'T', t: 1830 });
  });

  it('lässt die Rückkehr nach einer Zeitstrafe über die Pause bei ihrer echten Zeit', () => {
    const l = log(
      e('I', 0, { spieler: 4 }), e('I', 0, { spieler: 7 }), e('UL', 0),
      e('Z', 1770, { spieler: 7 }),
      e('US', 1800), e('HZ', 1800), e('UL', 1800),
    );
    const r = ereignisEinfuegen(l, e('I', 1895, { spieler: 7 }));
    expect(r.zumAnpfiff).toBe(false);
    expect(r.ereignisse.at(-1)).toMatchObject({ typ: 'I', t: 1895 });
    expect(reduziere(r.ereignisse).hinweise).toEqual([]);
  });

  it('erkennt die Strafe auch beim Wechsel mit zwei Nummern', () => {
    const l = log(
      e('I', 0, { spieler: 4 }), e('I', 0, { spieler: 7 }), e('UL', 0),
      e('Z', 1770, { spieler: 7 }),
      e('US', 1800), e('HZ', 1800), e('UL', 1800),
    );
    expect(ereignisEinfuegen(l, e('W', 1895, { spieler: 4, ein: 7 })).zumAnpfiff).toBe(false);
  });
});
