import { describe, it, expect } from 'vitest';
import type { Spieler } from './ereignis';
import {
  aufgebotMerken,
  alleSpielerinnen,
  dabeiUmschalten,
  kurzdatum,
  pruefeGast,
  spieltagsHinweise,
  spieltagskader,
  vorbelegung,
} from './spieltag';

const STAMM: Spieler[] = [
  { nummer: 4, name: 'Rheanne', torwart: false },
  { nummer: 6, name: 'Lotte', torwart: false },
  { nummer: 12, name: 'Annika', torwart: true },
  { nummer: 19, name: 'Julka', torwart: false },
];

const nummern = (s: Iterable<number>): number[] => [...s].sort((a, b) => a - b);

describe('Vorbelegung des Spieltagskaders', () => {
  it('nimmt ohne letztes Spiel alle aus dem Stammkader, aber niemanden in die Startaufstellung', () => {
    const a = vorbelegung(STAMM);
    expect(nummern(a.dabei)).toEqual([4, 6, 12, 19]);
    expect(a.start.size).toBe(0);
  });

  it('übernimmt das Aufgebot vom letzten Spiel', () => {
    const a = vorbelegung(STAMM, { gegner: 'Eilbek', datum: '2026-12-06', dabei: [4, 12, 19], start: [4, 12] });
    expect(nummern(a.dabei)).toEqual([4, 12, 19]);
    expect(nummern(a.start)).toEqual([4, 12]);
  });

  it('lässt weg, wer inzwischen nicht mehr im Stammkader steht', () => {
    const a = vorbelegung(STAMM, { gegner: 'Eilbek', datum: '2026-12-06', dabei: [4, 23, 12], start: [23, 12] });
    expect(nummern(a.dabei)).toEqual([4, 12]);
    expect(nummern(a.start)).toEqual([12]);
  });
});

describe('Spieltagskader zusammenstellen', () => {
  it('sortiert Gäste nach Nummer zwischen den Stammkader', () => {
    const gast: Spieler = { nummer: 5, name: 'Paula', torwart: false, gast: true };
    expect(alleSpielerinnen(STAMM, [gast]).map((s) => s.nummer)).toEqual([4, 5, 6, 12, 19]);
  });

  it('enthält nur, wer angetippt ist', () => {
    expect(spieltagskader(STAMM, new Set([12, 4])).map((s) => s.name)).toEqual(['Rheanne', 'Annika']);
  });

  it('nimmt beim Abwählen auch aus der Startaufstellung', () => {
    const a = { dabei: new Set([4, 12]), start: new Set([4, 12]) };
    dabeiUmschalten(a, 4);
    expect(nummern(a.dabei)).toEqual([12]);
    expect(nummern(a.start)).toEqual([12]);
    dabeiUmschalten(a, 4);
    expect(nummern(a.dabei)).toEqual([4, 12]);
    expect(nummern(a.start)).toEqual([12]);
  });
});

describe('Hinweise zum Spieltagskader', () => {
  const feld = (n: number): Spieler => ({ nummer: n, name: `S${n}`, torwart: false });

  it('meldet nichts bei 16 mit Torhüterin', () => {
    const kader = [...Array.from({ length: 15 }, (_, i) => feld(i + 1)), { nummer: 99, name: 'T', torwart: true }];
    expect(spieltagsHinweise(kader)).toEqual([]);
  });

  it('weist auf mehr als 16 hin', () => {
    const kader = [...Array.from({ length: 16 }, (_, i) => feld(i + 1)), { nummer: 99, name: 'T', torwart: true }];
    expect(spieltagsHinweise(kader)).toEqual(['17 dabei – auf den Spielbericht passen 16']);
  });

  it('weist auf eine fehlende Torhüterin hin, aber nicht bei leerem Kader', () => {
    expect(spieltagsHinweise([feld(4)])).toEqual(['Keine Torhüter*in dabei']);
    expect(spieltagsHinweise([])).toEqual([]);
  });
});

describe('Gast für ein Spiel', () => {
  it('nimmt eine freie Nummer mit Namen an und markiert sie als Gast', () => {
    expect(pruefeGast('023', ' Paula ', false, STAMM)).toEqual({
      ok: true,
      gast: { nummer: 23, name: 'Paula', torwart: false, gast: true },
    });
  });

  it('weist eine vergebene Nummer zurück', () => {
    expect(pruefeGast('6', 'Paula', false, STAMM)).toEqual({ ok: false, fehler: 'Nr. 6 trägt schon Lotte' });
  });

  it('weist fehlende Nummer oder fehlenden Namen zurück', () => {
    expect(pruefeGast('x', 'Paula', false, STAMM).ok).toBe(false);
    expect(pruefeGast('23', '  ', false, STAMM).ok).toBe(false);
  });
});

describe('Aufgebot fürs nächste Spiel merken', () => {
  it('merkt sich Gäste nicht', () => {
    const kader: Spieler[] = [STAMM[0]!, { nummer: 23, name: 'Paula', torwart: false, gast: true }];
    expect(aufgebotMerken('Eilbek', '2026-12-06', kader, [4, 23])).toEqual({
      gegner: 'Eilbek',
      datum: '2026-12-06',
      dabei: [4],
      start: [4, 23],
    });
  });

  it('kürzt das Datum für den Knopf', () => {
    expect(kurzdatum('2026-12-06')).toBe('6.12.');
  });
});
