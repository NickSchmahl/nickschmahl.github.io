import { describe, it, expect } from 'vitest';
import { ballverluste, leistungsindex, statistik, teamstatistik } from './statistik';
import type { Ereignis, Spieler } from './ereignis';

let seq = 0;
function e(typ: string, t: number, rest: Partial<Ereignis> = {}): Ereignis {
  return { seq: ++seq, t, wall: new Date(t * 1000).toISOString(), typ, ...rest };
}

const KADER: Spieler[] = [
  { nummer: 7, name: 'Anna', torwart: false },
  { nummer: 12, name: 'Bea', torwart: true },
  { nummer: 77, name: 'Cem', torwart: false },
];

/** Holt eine Spielerzeile aus dem Ergebnis. */
function von(s: ReturnType<typeof statistik>, nummer: number) {
  const zeile = s.find((x) => x.nummer === nummer);
  if (!zeile) throw new Error(`Nr. ${nummer} fehlt in der Statistik`);
  return zeile;
}

describe('Statistik: Zählungen', () => {
  it('führt jeden Kaderspieler auf, auch ohne Aktion', () => {
    expect(statistik([], KADER).map((s) => s.nummer)).toEqual([7, 12, 77]);
  });

  it('zählt Tore und Würfe und rechnet die Quote', () => {
    const s = statistik(
      [e('I', 0, { spieler: 7 }), e('T', 10, { spieler: 7 }), e('F', 20, { spieler: 7 }), e('FB', 30, { spieler: 7 })],
      KADER,
    );
    expect(von(s, 7).tore).toBe(1);
    expect(von(s, 7).wuerfe).toBe(3);
    expect(von(s, 7).wurfquote).toBeCloseTo(1 / 3);
  });

  it('lässt die Wurfquote ohne Wurf offen', () => {
    expect(von(statistik([], KADER), 7).wurfquote).toBeNull();
  });

  it('führt Siebenmeter getrennt von den Feldwürfen', () => {
    const s = statistik(
      [e('I', 0, { spieler: 7 }), e('ST', 10, { spieler: 7 }), e('SF', 20, { spieler: 7 })],
      KADER,
    );
    expect(von(s, 7).siebenmeterTore).toBe(1);
    expect(von(s, 7).siebenmeterVersuche).toBe(2);
    expect(von(s, 7).wuerfe).toBe(0);
  });

  it('fasst die technischen Fehler zusammen', () => {
    const s = statistik(
      [e('I', 0, { spieler: 7 }), e('TF', 10, { spieler: 7 }), e('TS', 20, { spieler: 7 }), e('TD', 30, { spieler: 7 })],
      KADER,
    );
    expect(von(s, 7).technischeFehler).toBe(3);
  });

  it('hält jeden Code auch einzeln fest', () => {
    const s = statistik([e('I', 0, { spieler: 7 }), e('BG', 10, { spieler: 7 })], KADER);
    expect(von(s, 7).zaehler.BG).toBe(1);
  });

  it('trennt Nr. 7 und Nr. 77 sauber', () => {
    const s = statistik(
      [e('I', 0, { spieler: 7 }), e('I', 0, { spieler: 77 }), e('T', 10, { spieler: 77 })],
      KADER,
    );
    expect(von(s, 7).tore).toBe(0);
    expect(von(s, 77).tore).toBe(1);
  });

  it('erstellt eine synthetisierte Zeile für Spieler außerhalb des Kaders', () => {
    const s = statistik([e('I', 0, { spieler: 99 }), e('T', 10, { spieler: 99 })], KADER);
    expect(von(s, 99).name).toBe('Nr. 99');
    expect(von(s, 99).tore).toBe(1);
  });
});

describe('Statistik: Einsatzzeit', () => {
  it('zählt nur die Zeit auf dem Feld', () => {
    const s = statistik(
      [e('I', 0, { spieler: 7 }), e('O', 300, { spieler: 7 }), e('GT', 600)],
      KADER,
      900,
    );
    expect(von(s, 7).einsatzzeit).toBe(300);
  });

  it('rechnet bis zum angegebenen Zeitpunkt weiter, wenn der Spieler noch steht', () => {
    const s = statistik([e('I', 0, { spieler: 7 })], KADER, 600);
    expect(von(s, 7).einsatzzeit).toBe(600);
  });

  it('zählt keine Zeit, solange die Uhr steht — die Spielzeit rückt dann nicht vor', () => {
    const s = statistik(
      [e('I', 0, { spieler: 7 }), e('AZ', 300), e('GT', 300)],
      KADER,
      300,
    );
    expect(von(s, 7).einsatzzeit).toBe(300);
  });

  it('rechnet einen Uhrsprung nach vorn der Einsatzzeit zu', () => {
    const s = statistik(
      [e('I', 0, { spieler: 7 }), e('U', 100, { zeit: 400 }), e('GT', 400)],
      KADER,
      400,
    );
    expect(von(s, 7).einsatzzeit).toBe(400);
  });

  it('zählt bei einem Uhrsprung zurück keine negative Zeit', () => {
    const s = statistik(
      [e('I', 0, { spieler: 7 }), e('GT', 400), e('U', 100, { zeit: 100 }), e('GT', 100)],
      KADER,
      100,
    );
    expect(von(s, 7).einsatzzeit).toBe(400);
  });

  it('rechnet die Strafzeit nicht als Einsatzzeit', () => {
    const s = statistik(
      [e('I', 0, { spieler: 7 }), e('Z', 100, { spieler: 7 })],
      KADER,
      400,
    );
    expect(von(s, 7).einsatzzeit).toBe(100);
  });
});

describe('Statistik: Plus/Minus und Torwartquote', () => {
  it('schreibt ein eigenes Tor allen auf dem Feld gut', () => {
    const s = statistik(
      [e('I', 0, { spieler: 7 }), e('I', 0, { spieler: 12 }), e('T', 100, { spieler: 7 })],
      KADER,
    );
    expect(von(s, 7).plusMinus).toBe(1);
    expect(von(s, 12).plusMinus).toBe(1);
    expect(von(s, 77).plusMinus).toBe(0);
  });

  it('schreibt ein Gegentor allen auf dem Feld an', () => {
    const s = statistik([e('I', 0, { spieler: 12 }), e('GT', 100)], KADER);
    expect(von(s, 12).plusMinus).toBe(-1);
  });

  it('zählt Gegentore während der Einsatzzeit für die Torwartquote', () => {
    const s = statistik(
      [e('I', 0, { spieler: 12 }), e('GT', 100), e('O', 200, { spieler: 12 }), e('GT', 300)],
      KADER,
    );
    expect(von(s, 12).gegentoreImEinsatz).toBe(1);
    expect(von(s, 12).zaehler.P ?? 0).toBe(0);
  });
});

describe('Statistik: Gegenstöße', () => {
  it('zählt TG als Tor, Wurf und Gegenstoß', () => {
    const s = statistik([e('I', 0, { spieler: 7 }), e('TG', 10, { spieler: 7 }), e('FG', 20, { spieler: 7 })], KADER);
    expect(von(s, 7)).toMatchObject({ tore: 1, wuerfe: 2, gegenstossTore: 1, gegenstossWuerfe: 2 });
  });

  it('behandelt die Wurfposition 7 wie den Gegenstoß-Code', () => {
    const s = statistik([
      e('I', 0, { spieler: 7 }), e('T', 10, { spieler: 7, pos: 7 }), e('F', 20, { spieler: 7, pos: 7 }), e('FB', 30, { spieler: 7, pos: 7 }),
    ], KADER);
    expect(von(s, 7)).toMatchObject({ tore: 1, wuerfe: 3, gegenstossTore: 1, gegenstossWuerfe: 3 });
  });

  it('zählt einen Wurf ohne Position nicht als Gegenstoß', () => {
    const s = statistik([e('I', 0, { spieler: 7 }), e('F', 10, { spieler: 7 }), e('T', 20, { spieler: 7, pos: 2 })], KADER);
    expect(von(s, 7)).toMatchObject({ gegenstossTore: 0, gegenstossWuerfe: 0 });
  });

  it('rechnet die Gegenstöße beider Mannschaften — eine Parade beim Gegenstoß ist ein Gegnerwurf', () => {
    const t = teamstatistik([
      e('I', 0, { spieler: 7 }), e('I', 0, { spieler: 12 }),
      e('TG', 10, { spieler: 7 }), e('T', 20, { spieler: 7, pos: 7 }), e('FG', 30, { spieler: 7 }), e('T', 40, { spieler: 7 }),
      e('GTG', 50), e('GFG', 60), e('GT', 70), e('PG', 80, { spieler: 12 }),
    ]);
    expect(t).toEqual({ wuerfe: 4, gegenstossTore: 2, gegenstossWuerfe: 3, gegnerGegenstossTore: 1, gegnerGegenstossWuerfe: 3 });
  });

  it('zählt alle eigenen Würfe einschließlich Siebenmeter, aber keine Würfe des Gegners', () => {
    const t = teamstatistik([
      e('I', 0, { spieler: 7 }), e('I', 0, { spieler: 12 }),
      e('T', 10, { spieler: 7, pos: 3 }), e('F', 20, { spieler: 7, pos: 2 }), e('FB', 25, { spieler: 7, pos: 2 }),
      e('ST', 30, { spieler: 7 }), e('SF', 40, { spieler: 7 }), e('TF', 45, { spieler: 7 }),
      e('GT', 50), e('GF', 60), e('GSF', 65), e('P', 70, { spieler: 12 }),
    ]);
    expect(t.wuerfe).toBe(5);
  });

  it('zählt Gegentore aus Gegenstoß nur für Spielerinnen auf dem Feld', () => {
    const s = statistik([e('I', 0, { spieler: 12 }), e('PG', 10, { spieler: 12 }), e('GTG', 20), e('GT', 30)], KADER);
    expect(von(s, 12).zaehler.PG).toBe(1);
    expect(von(s, 12).gegenstossGegentoreImEinsatz).toBe(1);
    expect(von(s, 12).gegentoreImEinsatz).toBe(2);
    expect(von(s, 7).gegenstossGegentoreImEinsatz).toBe(0);
  });
});

describe('Statistik: Leistungsindex', () => {
  it('rechnet Tore − Fehlwürfe − technische Fehler − Ballverluste − 7m verursacht + Ballgewinne + 7m herausgeholt, hochgerechnet auf 60 Minuten', () => {
    const s = statistik([
      e('I', 0, { spieler: 7 }),
      e('T', 10, { spieler: 7 }), e('TG', 20, { spieler: 7 }), e('ST', 30, { spieler: 7 }), e('ST', 40, { spieler: 7 }),
      e('F', 50, { spieler: 7 }), e('SF', 60, { spieler: 7 }),
      e('TS', 70, { spieler: 7 }), e('BV', 80, { spieler: 7 }), e('SV', 90, { spieler: 7 }),
      e('BG', 100, { spieler: 7 }), e('BG', 110, { spieler: 7 }), e('SH', 120, { spieler: 7 }),
    ], KADER, 900);
    // 4 Tore − 2 Fehlwürfe − 1 − 1 − 1 + 2 + 1 = 2 in 15 Minuten
    expect(leistungsindex(von(s, 7))).toBeCloseTo(8);
  });

  it('zieht alle technischen Fehler und geblockte sowie Gegenstoß-Fehlwürfe ab', () => {
    const s = statistik([
      e('I', 0, { spieler: 7 }),
      e('FB', 10, { spieler: 7 }), e('FG', 20, { spieler: 7 }),
      e('TF', 30, { spieler: 7 }), e('TD', 40, { spieler: 7 }), e('TA', 50, { spieler: 7 }),
    ], KADER, 3600);
    expect(leistungsindex(von(s, 7))).toBeCloseTo(-5);
  });

  it('zieht Fehlpass und nicht gefangen als Ballverluste ab', () => {
    const s = statistik([
      e('I', 0, { spieler: 7 }),
      e('BV', 10, { spieler: 7 }), e('BVP', 20, { spieler: 7 }), e('BVF', 30, { spieler: 7 }),
    ], KADER, 3600);
    expect(von(s, 7).zaehler).toMatchObject({ BV: 1, BVP: 1, BVF: 1 });
    expect(ballverluste(von(s, 7))).toBe(3);
    expect(leistungsindex(von(s, 7))).toBeCloseTo(-3);
  });

  it('bleibt unter fünf Minuten Einsatz offen', () => {
    const s = statistik([e('I', 0, { spieler: 7 }), e('T', 10, { spieler: 7 })], KADER, 299);
    expect(leistungsindex(von(s, 7))).toBeNull();
  });
});
