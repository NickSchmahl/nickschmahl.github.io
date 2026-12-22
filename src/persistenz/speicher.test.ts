import { describe, it, expect, beforeEach } from 'vitest';
import {
  kaderSpeichern,
  kaderLaden,
  spielAnlegen,
  ereignisAnhaengen,
  ereignisseErsetzen,
  spielLaden,
  laufendesSpiel,
  spielBeenden,
  datenbankLoeschen,
  letztesAufgebotLaden,
  spielzuegeLaden,
  spielzuegeSpeichern,
} from './speicher';
import type { Ereignis, Spieler } from '../domain/ereignis';

const KADER: Spieler[] = [
  { nummer: 7, name: 'Anna', torwart: false },
  { nummer: 12, name: 'Bea', torwart: true },
];

function e(seq: number, typ: string): Ereignis {
  return { seq, t: seq * 10, wall: new Date().toISOString(), typ };
}

beforeEach(async () => {
  await datenbankLoeschen();
});

describe('Speicher: Kader', () => {
  it('gibt ohne gespeicherten Kader eine leere Liste zurück', async () => {
    expect(await kaderLaden()).toEqual([]);
  });

  it('speichert den Kader und liest ihn wieder', async () => {
    await kaderSpeichern(KADER);
    expect(await kaderLaden()).toEqual(KADER);
  });

  it('ersetzt einen bestehenden Kader', async () => {
    await kaderSpeichern(KADER);
    await kaderSpeichern([{ nummer: 1, name: 'Dana', torwart: true }]);
    expect(await kaderLaden()).toHaveLength(1);
  });
});

describe('Speicher: Spiel', () => {
  it('merkt sich den Kader vom Spielstart, auch wenn danach ein anderer gespeichert wird', async () => {
    await kaderSpeichern(KADER);
    const spiel = await spielAnlegen('TSV Beispiel', '2026-09-06', KADER);
    await kaderSpeichern([{ nummer: 1, name: 'Dana', torwart: true }]);
    expect((await laufendesSpiel())?.kader).toEqual(KADER);
    expect((await spielLaden(spiel.id))?.kader).toEqual(KADER);
  });

  it('legt ein Spiel ohne Kader an wie bisher', async () => {
    const spiel = await spielAnlegen('TSV Beispiel', '2026-09-06');
    expect((await spielLaden(spiel.id))?.kader).toBeUndefined();
  });

  it('legt ein Spiel an und merkt es als laufend', async () => {
    const spiel = await spielAnlegen('TSV Beispiel', '2026-09-06');
    const laufend = await laufendesSpiel();
    expect(laufend?.id).toBe(spiel.id);
    expect(laufend?.gegner).toBe('TSV Beispiel');
  });

  it('hängt Ereignisse in Reihenfolge an', async () => {
    const spiel = await spielAnlegen('TSV Beispiel', '2026-09-06');
    await ereignisAnhaengen(spiel.id, e(1, 'GT'));
    await ereignisAnhaengen(spiel.id, e(2, 'T'));
    expect((await spielLaden(spiel.id))?.ereignisse.map((x) => x.seq)).toEqual([1, 2]);
  });

  it('ersetzt die Ereignisliste vollständig — für den Korrekturmodus', async () => {
    const spiel = await spielAnlegen('TSV Beispiel', '2026-09-06');
    await ereignisAnhaengen(spiel.id, e(1, 'GT'));
    await ereignisAnhaengen(spiel.id, e(2, 'T'));
    await ereignisseErsetzen(spiel.id, [e(1, 'GT')]);
    expect((await spielLaden(spiel.id))?.ereignisse).toHaveLength(1);
  });

  it('meldet nach dem Beenden kein laufendes Spiel mehr', async () => {
    await spielAnlegen('TSV Beispiel', '2026-09-06');
    await spielBeenden();
    expect(await laufendesSpiel()).toBeUndefined();
  });

  it('behält das beendete Spiel abrufbar', async () => {
    const spiel = await spielAnlegen('TSV Beispiel', '2026-09-06');
    await ereignisAnhaengen(spiel.id, e(1, 'GT'));
    await spielBeenden();
    expect((await spielLaden(spiel.id))?.ereignisse).toHaveLength(1);
  });
});

describe('Speicher: letztes Aufgebot', () => {
  it('gibt ohne bisheriges Spiel nichts zurück', async () => {
    expect(await letztesAufgebotLaden()).toBeUndefined();
  });

  it('merkt sich das Aufgebot beim Spielstart, auch über das Spielende hinaus', async () => {
    const aufgebot = { gegner: 'Eilbek', datum: '2026-12-06', dabei: [7, 12], start: [12] };
    await spielAnlegen('Eilbek', '2026-12-06', KADER, aufgebot);
    await spielBeenden();
    expect(await letztesAufgebotLaden()).toEqual(aufgebot);
  });

  it('lässt das gemerkte Aufgebot stehen, wenn ein Spiel ohne Aufgebot angelegt wird', async () => {
    const aufgebot = { gegner: 'Eilbek', datum: '2026-12-06', dabei: [7], start: [] };
    await spielAnlegen('Eilbek', '2026-12-06', KADER, aufgebot);
    await spielAnlegen('TSV Beispiel', '2026-12-13', KADER);
    expect(await letztesAufgebotLaden()).toEqual(aufgebot);
  });
});

describe('Speicher: Spielzüge', () => {
  const LISTE = [{ nummer: 1, name: 'Kreuz Mitte' }, { nummer: 2, name: 'Jugo' }];

  it('gibt ohne gespeicherte Spielzüge eine leere Liste zurück', async () => {
    expect(await spielzuegeLaden()).toEqual([]);
  });

  it('behält die Spielzüge über das Spielende hinaus', async () => {
    await spielzuegeSpeichern(LISTE);
    await spielAnlegen('TSV Beispiel', '2026-12-22', KADER);
    await spielBeenden();
    expect(await spielzuegeLaden()).toEqual(LISTE);
  });

  it('merkt sich im Spiel die Liste vom Spielstart, auch wenn sie sich danach ändert', async () => {
    const spiel = await spielAnlegen('TSV Beispiel', '2026-12-22', KADER, undefined, LISTE);
    await spielzuegeSpeichern([{ nummer: 1, name: 'Etwas anderes' }]);
    expect((await spielLaden(spiel.id))?.spielzuege).toEqual(LISTE);
  });

  it('lässt das Feld weg, wenn es keine Spielzüge gibt', async () => {
    const spiel = await spielAnlegen('TSV Beispiel', '2026-12-22', KADER, undefined, []);
    expect(spiel).not.toHaveProperty('spielzuege');
  });
});
