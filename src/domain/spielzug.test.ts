import { describe, it, expect } from 'vitest';
import { naechsteFreie, pruefeSpielzuege, spielzugName } from './spielzug';

describe('Spielzugliste prüfen', () => {
  it('nimmt gültige Zeilen an, sortiert nach Nummer und ohne führende Nullen', () => {
    expect(pruefeSpielzuege([{ nummer: '12', name: 'Jugo' }, { nummer: '02', name: ' Leerkreuzung ' }]))
      .toEqual({ ok: true, spielzuege: [{ nummer: 2, name: 'Leerkreuzung' }, { nummer: 12, name: 'Jugo' }] });
  });

  it('übergeht ganz leere Zeilen, auch wenn sonst nichts dasteht', () => {
    expect(pruefeSpielzuege([{ nummer: '', name: ' ' }])).toEqual({ ok: true, spielzuege: [] });
  });

  it('weist Nummern außerhalb von 1 bis 99 ab', () => {
    for (const nummer of ['', '0', '100', 'a']) {
      const p = pruefeSpielzuege([{ nummer, name: 'Jugo' }]);
      expect(p).toEqual({ ok: false, fehler: [`Spielzug „Jugo“: Die Nummer muss zwischen 1 und 99 liegen`] });
    }
  });

  it('weist fehlende Namen und doppelte Nummern ab und nennt alle Fehler', () => {
    const p = pruefeSpielzuege([{ nummer: '1', name: '' }, { nummer: '2', name: 'A' }, { nummer: '02', name: 'B' }]);
    expect(p).toEqual({ ok: false, fehler: ['Spielzug 1 hat keinen Namen', 'Spielzug 2 ist doppelt vergeben'] });
  });
});

describe('Name eines Spielzugs', () => {
  it('nennt Nummer und Namen', () => {
    expect(spielzugName([{ nummer: 2, name: 'Leerkreuzung' }], 2)).toBe('2 Leerkreuzung');
  });

  it('sagt es, wenn die Nummer nicht angelegt ist', () => {
    expect(spielzugName([], 7)).toBe('7 (nicht angelegt)');
  });
});

describe('Nächste freie Nummer', () => {
  it('füllt die kleinste Lücke, damit die häufigsten Spielzüge einstellig bleiben', () => {
    expect(naechsteFreie([])).toBe('1');
    expect(naechsteFreie([{ nummer: '1', name: 'A' }, { nummer: '03', name: 'B' }])).toBe('2');
    expect(naechsteFreie([{ nummer: '1', name: 'A' }, { nummer: '', name: '' }, { nummer: '2', name: 'B' }])).toBe('3');
  });
});
