import { describe, it, expect } from 'vitest';
import type { SpielerStatistik } from '../domain/statistik';
import { feldUndBank, kachelwertKnopf, kennzahlen, meldungenHtml, uhrStatus, strafanzeigen, eigeneZeile, gegenstossZeile, gegnerZeile, tastenhilfe, verlaufText } from './erfassung';
import { ZUSTAND_ANFANG } from '../domain/reduzierer';

const ZEILE: SpielerStatistik = {
  nummer: 7, name: 'Sieben', torwart: false, einsatzzeit: 750, tore: 4, wuerfe: 6, wurfquote: 4 / 6,
  siebenmeterTore: 0, siebenmeterVersuche: 0, gegenstossTore: 0, gegenstossWuerfe: 0, gegenstossGegentoreImEinsatz: 0,
  technischeFehler: 0, gegentoreImEinsatz: 0, plusMinus: 2, zaehler: {},
};

describe('Strafanzeige', () => {
  it('zählt die Restzeit einer laufenden Strafe herunter', () => {
    expect(strafanzeigen([{ spieler: 7, endeT: 220 }], 160))
      .toEqual([{ nummer: 7, rest: 60, frei: false }]);
  });

  it('meldet den Spieler frei, sobald die zwei Minuten um sind', () => {
    expect(strafanzeigen([{ spieler: 7, endeT: 220 }], 220))
      .toEqual([{ nummer: 7, rest: 0, frei: true }]);
  });

  it('lässt die Restzeit nicht negativ werden', () => {
    expect(strafanzeigen([{ spieler: 7, endeT: 220 }], 400))
      .toEqual([{ nummer: 7, rest: 0, frei: true }]);
  });
});

describe('Meldungen im Kopf', () => {
  it('zeigt laufende Strafen mit Restzeit und abgelaufene als „darf rein"', () => {
    const html = meldungenHtml(strafanzeigen([{ spieler: 7, endeT: 220 }, { spieler: 12, endeT: 100 }], 160));
    expect(html).toBe('<span class="pille schlecht">Nr. 7 · 01:00</span><span class="pille gut">Nr. 12 darf rein</span>');
  });

  it('bleibt ohne Strafen leer', () => {
    expect(meldungenHtml([])).toBe('');
  });

  it('stellt die offene Aufstellung nach der Pause voran, anklickbar zum Schließen', () => {
    const html = meldungenHtml(strafanzeigen([{ spieler: 7, endeT: 220 }], 160), true);
    expect(html.startsWith('<button type="button" class="pille hinweis" data-aktion="aufstellung-schliessen"')).toBe(true);
    expect(html).toContain('Wechsel zählen zum Anpfiff');
    expect(html.endsWith('<span class="pille schlecht">Nr. 7 · 01:00</span>')).toBe(true);
  });

  it('bietet nach Ablauf der Zeit den Abschnittswechsel an, vor allem anderen', () => {
    const html = meldungenHtml(strafanzeigen([{ spieler: 7, endeT: 1900 }], 1800), false, true);
    expect(html.startsWith('<button type="button" class="pille hinweis" data-aktion="abschnitt-wechseln"')).toBe(true);
    expect(html).toContain('<kbd>H</kbd><kbd>Z</kbd>');
    expect(html.endsWith('<span class="pille schlecht">Nr. 7 · 01:40</span>')).toBe(true);
  });
});

describe('Status der Uhr', () => {
  it('sagt, ob die Uhr läuft, steht oder die Zeit abgelaufen ist', () => {
    expect(uhrStatus({ uhrLaeuft: true, abgelaufen: false })).toBe('läuft');
    expect(uhrStatus({ uhrLaeuft: false, abgelaufen: false })).toBe('Uhr steht');
    expect(uhrStatus({ uhrLaeuft: true, abgelaufen: true })).toBe('Zeit abgelaufen');
    expect(uhrStatus({ uhrLaeuft: false, abgelaufen: true })).toBe('Zeit abgelaufen');
  });
});

describe('Kennzahlen der Kachel', () => {
  it('zeigt Tore, Siebenmeter, Zeit und den Leistungsindex je 60 Minuten', () => {
    // (4 Tore − 2 Fehlwürfe) in 12:30 → 2 / 750 s × 3600 s = 9,6
    expect(kennzahlen(ZEILE)).toEqual([
      { titel: 'Tore', wert: '4/6' },
      { titel: '7m', wert: '–' },
      { titel: 'Zeit', wert: '12:30' },
      { titel: 'Index', wert: '+9,6' },
    ]);
  });

  it('lässt den Index unter fünf Minuten Einsatz offen', () => {
    expect(kennzahlen({ ...ZEILE, einsatzzeit: 299 })[3]).toEqual({ titel: 'Index', wert: '–' });
  });

  it('zeigt auf Wunsch das Plus/Minus statt des Index', () => {
    expect(kennzahlen(ZEILE, 'plusminus')).toEqual([
      { titel: 'Tore', wert: '4/6' },
      { titel: '7m', wert: '–' },
      { titel: 'Zeit', wert: '12:30' },
      { titel: '+/−', wert: '+2' },
    ]);
  });

  it('zeigt die Siebenmeter, sobald einer geworfen wurde', () => {
    expect(kennzahlen({ ...ZEILE, siebenmeterTore: 1, siebenmeterVersuche: 2 })[1]).toEqual({ titel: '7m', wert: '1/2' });
  });

  it('zeigt bei der Torhüterin Paraden und Gegentore statt Würfen', () => {
    expect(kennzahlen({ ...ZEILE, torwart: true, zaehler: { P: 3, PG: 1 }, gegentoreImEinsatz: 9, plusMinus: -1 })).toEqual([
      { titel: 'Paraden', wert: '4' },
      { titel: 'Gegentore', wert: '9' },
      { titel: 'Zeit', wert: '12:30' },
      { titel: '+/−', wert: '-1' },
    ]);
  });

  it('bleibt ohne Statistik leer', () => {
    expect(kennzahlen(undefined)).toEqual([]);
  });

  it('beschriftet den Umschalter mit dem gezeigten und dem anderen Wert', () => {
    expect(kachelwertKnopf('index')).toContain('>Index ⇄ +/−</button>');
    expect(kachelwertKnopf('plusminus')).toContain('>+/− ⇄ Index</button>');
  });
});

describe('Gegnerzeile im Kopf', () => {
  it('nennt Würfe und Quote des Gegners', () => {
    expect(gegnerZeile({ ...ZUSTAND_ANFANG, toreGegner: 11, wuerfeGegner: 23 })).toBe('Würfe Gegner 23 · 48 %');
  });

  it('lässt die Quote ohne Gegnerwurf weg', () => {
    expect(gegnerZeile(ZUSTAND_ANFANG)).toBe('Würfe Gegner 0');
  });
});

describe('Eigene Wurfzeile im Kopf', () => {
  const team = { wuerfe: 25, gegenstossTore: 0, gegenstossWuerfe: 0, gegnerGegenstossTore: 0, gegnerGegenstossWuerfe: 0 };

  it('nennt Würfe und Quote der eigenen Mannschaft', () => {
    expect(eigeneZeile({ ...ZUSTAND_ANFANG, toreEigen: 12 }, team)).toBe('Würfe 25 · 48 %');
  });

  it('lässt die Quote ohne eigenen Wurf weg', () => {
    expect(eigeneZeile(ZUSTAND_ANFANG, { ...team, wuerfe: 0 })).toBe('Würfe 0');
  });
});

describe('Gegenstoßzeile im Kopf', () => {
  it('nennt Tore je Würfe beider Seiten', () => {
    expect(gegenstossZeile({ wuerfe: 0, gegenstossTore: 4, gegenstossWuerfe: 5, gegnerGegenstossTore: 2, gegnerGegenstossWuerfe: 3 }))
      .toBe('Gegenstoß 4/5 · Gegner 2/3');
  });
});

describe('Text einer Verlaufszeile', () => {
  it('zeigt bei einer Notiz den entschärften Text', () => {
    expect(verlaufText({ seq: 1, t: 0, wall: '', typ: '#', text: 'Gegner <5:1>' })).toBe('Gegner &lt;5:1&gt;');
  });

  it('nennt die Aktion ohne Nummer, die steht in eigener Spalte', () => {
    expect(verlaufText({ seq: 1, t: 0, wall: '', typ: 'T', spieler: 7 })).toBe('Tor');
  });

  it('hängt die Wurfposition an', () => {
    expect(verlaufText({ seq: 1, t: 0, wall: '', typ: 'T', spieler: 7, pos: 2 })).toBe('Tor <small>· Rückraum links</small>');
  });

  it('nennt beim Wechsel die zweite Nummer ohne Richtung', () => {
    expect(verlaufText({ seq: 1, t: 0, wall: '', typ: 'W', spieler: 7, ein: 12 })).toBe('Wechsel ⇄ Nr. 12');
  });

  it('zeigt bei der Uhrkorrektur die neue Zeit', () => {
    expect(verlaufText({ seq: 1, t: 900, wall: '', typ: 'U', zeit: 900 })).toBe('Uhrkorrektur <small>· 15:00</small>');
  });
});

describe('Tastenhilfe', () => {
  it('zeigt die Positionen mit ihrer Ziffer, sobald ein Wurfcode steht', () => {
    const h = tastenhilfe(false, true);
    expect(h).toContain('<kbd>1</kbd> LA');
    expect(h).toContain('<kbd>6</kbd> Kreis');
    expect(h).toContain('<kbd>7</kbd> Gegenstoß');
    expect(h).toContain('<kbd>⏎</kbd> buchen');
  });

  it('bleibt sonst bei der üblichen Hilfe', () => {
    const h = tastenhilfe(false, false);
    expect(h).not.toContain('LA');
    expect(h).toContain('<kbd>#</kbd> Notiz');
  });

  it('zeigt beim Bearbeiten im Verlauf dessen Tasten', () => {
    expect(tastenhilfe(true, true)).toContain('<kbd>Esc</kbd> zurück zur Eingabe');
  });
});

describe('Feld und Bank', () => {
  const KADER = [
    { nummer: 7, name: 'Anna', torwart: false },
    { nummer: 9, name: 'Bea', torwart: false },
    { nummer: 12, name: 'Cleo', torwart: true },
  ];

  it('teilt den Kader nach der Feldbesetzung', () => {
    const { aufDemFeld, bank } = feldUndBank(KADER, [7, 12]);
    expect(aufDemFeld.map((s) => s.nummer)).toEqual([7, 12]);
    expect(bank.map((s) => s.nummer)).toEqual([9]);
  });

  it('zeigt Spielerinnen auf dem Feld, die im Kader fehlen, als „Nr. X"', () => {
    const { aufDemFeld, bank } = feldUndBank(KADER, [4, 7, 12]);
    expect(aufDemFeld).toEqual([
      { nummer: 4, name: 'Nr. 4', torwart: false },
      KADER[0],
      KADER[2],
    ]);
    expect(bank.map((s) => s.nummer)).toEqual([9]);
  });
});

describe('Ansagen in der Erfassung', () => {
  it('nennt im Verlauf den Spielzug mit entschärftem Namen', () => {
    const x = { seq: 1, t: 0, wall: '', typ: 'X', spielzug: 2 };
    expect(verlaufText(x, [{ nummer: 2, name: 'A <B>' }])).toBe('Spielzug <small>· 2 A &lt;B&gt;</small>');
    expect(verlaufText(x)).toBe('Spielzug <small>· 2 (nicht angelegt)</small>');
  });

  it('erklärt nach X die Nummer statt der üblichen Tasten', () => {
    const html = tastenhilfe(false, false, true);
    expect(html).toContain('Nummer des Spielzugs');
    expect(html).not.toContain('Leertaste');
  });
});
