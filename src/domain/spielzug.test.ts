import { describe, it, expect } from 'vitest';
import type { Ereignis } from './ereignis';
import { ZUSTAND_ANFANG, schritt } from './reduzierer';
import {
  ansageZuAbschluss, ansagen, istAbschluss, laufenderSpielzug, naechsteFreie, pruefeSpielzuege, spielzugName, spielzugSetzen, spielzugbilanz,
} from './spielzug';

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

/** Ein Log aus Kurzschrift: `[Code, Zeit]`, bei `X` mit der Nummer des Spielzugs. */
function log(...eintraege: [typ: string, t: number, spielzug?: number][]): Ereignis[] {
  return eintraege.map(([typ, t, spielzug], i) => ({
    seq: i + 1, t, wall: '', typ, ...(spielzug === undefined ? {} : { spielzug }),
  }));
}
const ausgaenge = (e: Ereignis[]): string[] => ansagen(e).map((a) => a.ausgang);

describe('Was aus einer Ansage wurde', () => {
  it.each([
    ['T', 'tor'], ['TG', 'tor'],
    ['SH', 'siebenmeter'], ['ST', 'siebenmeter'], ['SF', 'siebenmeter'],
    ['F', 'fehlwurf'], ['FB', 'fehlwurf'], ['FG', 'fehlwurf'],
    ['BV', 'ballverlust'], ['BVP', 'ballverlust'], ['BVF', 'ballverlust'],
    ['TF', 'technischerFehler'], ['TS', 'technischerFehler'], ['TD', 'technischerFehler'], ['TA', 'technischerFehler'],
  ])('%s ergibt %s', (code, ausgang) => {
    expect(ausgaenge(log(['X', 100, 2], [code, 120]))).toEqual([ausgang]);
  });

  it.each(['GT', 'GTG', 'GS', 'GF', 'GFG', 'GSF', 'GAZ', 'SV', 'P', 'PS', 'PG', 'BG', 'HZ'])(
    '%s lässt sie ohne erfasstes Ende', (code) => {
      expect(ausgaenge(log(['X', 100, 2], [code, 120], ['T', 125]))).toEqual(['offen']);
    });

  it.each(['W', 'I', 'O', '#', 'U', 'UL', 'US', 'AZ', 'Z', 'V', 'ZH', 'GZ', 'A', 'B', 'E'])(
    '%s lässt sie weiterlaufen', (code) => {
      expect(ausgaenge(log(['X', 100, 2], [code, 120], ['T', 125]))).toEqual(['tor']);
    });

  it('bleibt nach einem geholten Siebenmeter ein Erfolg, auch wenn er verworfen wird', () => {
    expect(ausgaenge(log(['X', 100, 2], ['SH', 110], ['SF', 130]))).toEqual(['siebenmeter']);
  });

  it('gibt das Ergebnis der letzten Ansage, die frühere ist abgelöst', () => {
    expect(ansagen(log(['X', 100, 2], ['X', 110, 5], ['T', 120])))
      .toEqual([{ seq: 1, t: 100, spielzug: 2, ausgang: 'abgeloest' }, { seq: 2, t: 110, spielzug: 5, ausgang: 'tor' }]);
  });

  it('endet mit dem Abschluss: der nächste Angriff beginnt ohne Spielzug', () => {
    expect(ausgaenge(log(['X', 100, 2], ['T', 110], ['GT', 140], ['BV', 170]))).toEqual(['tor']);
  });

  it('ist am Ende des Logs noch offen', () => {
    expect(ausgaenge(log(['X', 100, 2]))).toEqual(['offen']);
  });
});

describe('Zweite Chance nach einem Fehlwurf', () => {
  it('nimmt bis 20 Sekunden danach das neue Ergebnis', () => {
    expect(ausgaenge(log(['X', 100, 2], ['F', 110], ['T', 130]))).toEqual(['tor']);
    expect(ausgaenge(log(['X', 100, 2], ['F', 110], ['SH', 115], ['ST', 140]))).toEqual(['siebenmeter']);
    expect(ausgaenge(log(['X', 100, 2], ['F', 110], ['F', 125], ['T', 140]))).toEqual(['tor']);
  });

  it('gilt nicht mehr nach 21 Sekunden', () => {
    expect(ausgaenge(log(['X', 100, 2], ['F', 110], ['T', 131]))).toEqual(['fehlwurf']);
  });

  it('gilt nicht, wenn der Gegner den Ball hatte oder neu angesagt wurde', () => {
    expect(ausgaenge(log(['X', 100, 2], ['F', 110], ['BG', 114], ['T', 118]))).toEqual(['fehlwurf']);
    expect(ausgaenge(log(['X', 100, 2], ['F', 110], ['X', 114, 3], ['T', 118]))).toEqual(['fehlwurf', 'tor']);
  });

  it('gibt es nur nach einem Fehlwurf, nicht nach einem Ballverlust', () => {
    expect(ausgaenge(log(['X', 100, 2], ['BV', 110], ['T', 115]))).toEqual(['ballverlust']);
  });
});

describe('Zu früh gebucht', () => {
  it('übersteht Gegentor und Ballgewinn, die bis 10 Sekunden später im Log stehen', () => {
    expect(ausgaenge(log(['X', 100, 2], ['GT', 103], ['T', 130]))).toEqual(['tor']);
    expect(ausgaenge(log(['X', 100, 2], ['BG', 110], ['T', 130]))).toEqual(['tor']);
    expect(ausgaenge(log(['X', 100, 2], ['BG', 111], ['T', 130]))).toEqual(['offen']);
  });

  it('übersteht eine Uhrkorrektur rückwärts', () => {
    expect(ausgaenge(log(['X', 100, 2], ['U', 80], ['T', 95]))).toEqual(['tor']);
  });

  it('gilt nicht für den Abschnittswechsel', () => {
    expect(ausgaenge(log(['X', 1795, 2], ['HZ', 1800], ['T', 1830]))).toEqual(['offen']);
  });
});

describe('Laufender Spielzug', () => {
  it('läuft ab der Ansage bis zum Abschluss', () => {
    expect(laufenderSpielzug(log(['GT', 90], ['X', 100, 2]))).toEqual({ spielzug: 2, t: 100 });
    expect(laufenderSpielzug(log(['X', 100, 2], ['SH', 110]))).toBeUndefined();
    expect(laufenderSpielzug(log(['X', 100, 2], ['F', 110]))).toBeUndefined();
    expect(laufenderSpielzug([])).toBeUndefined();
  });
});

describe('Ansage und Abschluss gehören zusammen', () => {
  it('erkennt Abschlüsse', () => {
    expect(log(['T', 1], ['SH', 1], ['TF', 1], ['BVP', 1]).every(istAbschluss)).toBe(true);
    expect(log(['X', 1, 2], ['GT', 1], ['BG', 1], ['W', 1], ['QQ', 1]).some(istAbschluss)).toBe(false);
  });

  it('findet die Ansage zu Tor, zweiter Chance und beiden Teilen eines Siebenmeters', () => {
    const e = log(['X', 100, 2], ['F', 110], ['SH', 115], ['ST', 140], ['GT', 170], ['T', 200]);
    expect([2, 3, 4].map((seq) => ansageZuAbschluss(e, seq)?.seq)).toEqual([1, 1, 1]);
    expect(ansageZuAbschluss(e, 6)).toBeUndefined();
  });
});

describe('Spielzug ändern und nachtragen', () => {
  it('ändert die gewählte Ansage', () => {
    const e = log(['X', 100, 2], ['T', 110]);
    expect(spielzugSetzen(e, 1, 5, 'jetzt')).toEqual(log(['X', 100, 5], ['T', 110]));
  });

  it('ändert über den Abschluss die Ansage, die zu ihm gehört', () => {
    const e = log(['X', 100, 2], ['T', 110]);
    expect(spielzugSetzen(e, 2, 5, 'jetzt')).toEqual(log(['X', 100, 5], ['T', 110]));
  });

  it('trägt eine vergessene Ansage direkt vor dem Abschluss nach und nummeriert neu', () => {
    const neu = spielzugSetzen(log(['GT', 90], ['T', 110], ['GT', 140]), 2, 5, 'jetzt');
    expect(neu.map((x) => [x.seq, x.typ, x.t])).toEqual([[1, 'GT', 90], [2, 'X', 110], [3, 'T', 110], [4, 'GT', 140]]);
    expect(neu[1]).toEqual({ seq: 2, t: 110, wall: 'jetzt', typ: 'X', spielzug: 5 });
    expect(ansagen(neu)).toEqual([{ seq: 2, t: 110, spielzug: 5, ausgang: 'tor' }]);
  });

  it('trägt beim Siebenmeter vor dem Herausholen nach, auch über einen Wechsel hinweg', () => {
    const neu = spielzugSetzen(log(['GT', 90], ['SH', 110], ['W', 115], ['SF', 120]), 4, 5, 'jetzt');
    expect(neu.map((x) => x.typ)).toEqual(['GT', 'X', 'SH', 'W', 'SF']);
    expect(ausgaenge(neu)).toEqual(['siebenmeter']);
  });

  it('nimmt kein SH aus einem früheren Angriff', () => {
    const neu = spielzugSetzen(log(['SH', 50], ['GT', 90], ['ST', 120]), 3, 5, 'jetzt');
    expect(neu.map((x) => x.typ)).toEqual(['SH', 'GT', 'X', 'ST']);
  });

  it('lässt andere Einträge in Ruhe', () => {
    const e = log(['GT', 90]);
    expect(spielzugSetzen(e, 1, 5, 'jetzt')).toEqual(e);
  });
});

describe('Ansage im Zustand', () => {
  it('ändert nichts am Spiel und mahnt keine stehende Uhr an', () => {
    expect(schritt(ZUSTAND_ANFANG, log(['X', 0, 2])[0]!)).toEqual(ZUSTAND_ANFANG);
  });
});

describe('Bilanz je Spielzug', () => {
  it('zählt die Ausgänge, der häufigste zuerst, bei Gleichstand die kleinere Nummer', () => {
    const b = spielzugbilanz(log(
      ['X', 10, 5], ['T', 20], ['X', 60, 2], ['F', 70], ['GT', 100],
      ['X', 110, 2], ['SH', 120], ['ST', 130], ['X', 170, 1], ['BV', 180], ['X', 220, 2],
    ));
    expect(b.zeilen).toEqual([
      { spielzug: 2, anzahl: 3, erfolge: 1, ausgaenge: { tor: 0, siebenmeter: 1, fehlwurf: 1, ballverlust: 0, technischerFehler: 0, offen: 1 } },
      { spielzug: 1, anzahl: 1, erfolge: 0, ausgaenge: { tor: 0, siebenmeter: 0, fehlwurf: 0, ballverlust: 1, technischerFehler: 0, offen: 0 } },
      { spielzug: 5, anzahl: 1, erfolge: 1, ausgaenge: { tor: 1, siebenmeter: 0, fehlwurf: 0, ballverlust: 0, technischerFehler: 0, offen: 0 } },
    ]);
    expect(b.abgeloest).toEqual([]);
  });

  it('führt abgelöste Ansagen getrennt, nicht in den Zeilen', () => {
    const b = spielzugbilanz(log(['X', 10, 5], ['X', 12, 2], ['X', 14, 5], ['T', 20]));
    expect(b.zeilen.map((z) => [z.spielzug, z.anzahl])).toEqual([[5, 1]]);
    expect(b.abgeloest).toEqual([{ spielzug: 2, anzahl: 1 }, { spielzug: 5, anzahl: 1 }]);
  });
});
