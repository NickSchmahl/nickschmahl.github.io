import { describe, it, expect } from 'vitest';
import tokens from '../../design/tokens.css?raw';
import appstil from '../../stil.css?raw';
import { BEISPIEL_EREIGNISSE, BEISPIEL_KADER } from '../../domain/beispielspiel';
import type { Ereignis } from '../../domain/ereignis';
import { berichtDatei2, berichtHtml2 } from './bericht';
import { BERICHT2_CSS, bericht2Stil } from './stil';

const e = (seq: number, typ: string, t: number, rest: Partial<Ereignis> = {}): Ereignis => ({ seq, t, wall: '', typ, ...rest });
const SPIEL = { gegner: 'TSV <Beispiel> & Co', datum: '2026-09-13', ereignisse: BEISPIEL_EREIGNISSE };
const MIT_SPIELZUEGEN = {
  ...SPIEL,
  spielzuege: [{ nummer: 2, name: 'Kreuz <Mitte>' }],
  ereignisse: [
    e(1, 'X', 10, { spielzug: 2 }), e(2, 'T', 20, { spieler: 7 }),
    e(3, 'X', 50, { spielzug: 2 }), e(4, 'BV', 60, { spieler: 7 }),
    e(5, 'X', 70, { spielzug: 5 }), e(6, 'X', 75, { spielzug: 2 }), e(7, 'F', 80, { spieler: 7 }),
  ],
};

describe('Bericht, Version 2', () => {
  it('nennt Gegner, Datum und Endstand mit entschärftem Gegnernamen', () => {
    const html = berichtHtml2(SPIEL, BEISPIEL_KADER);
    expect(html).toContain('<article class="bericht2">');
    expect(html).toContain('TSV &lt;Beispiel&gt; &amp; Co');
    expect(html).not.toContain('<Beispiel>');
    expect(html).toContain('13.09.2026');
    expect(html).toContain('3:3');
  });

  it('zeigt je Spielzug einen Balken mit Namen, Ausgängen und Erfolgen', () => {
    const html = berichtHtml2(MIT_SPIELZUEGEN, BEISPIEL_KADER);
    expect(html).toContain('<h2>Was aus den Spielzügen wurde</h2>');
    expect(html).toContain('<b class="nr">2</b> Kreuz &lt;Mitte&gt;');
    expect(html).toContain('aria-label="1× Tor, 1× Fehlwurf, 1× Ballverlust"');
    expect(html).toContain('1 von 3');
    expect(html).toContain('nicht mitgezählt: 5 (nicht angelegt) 1×');
  });

  it('erklärt nur Farben, die vorkommen', () => {
    const html = berichtHtml2(MIT_SPIELZUEGEN, BEISPIEL_KADER);
    expect(html).toContain('Ballverlust</li>');
    expect(html).not.toContain('Siebenmeter geholt</li>');
  });

  it('lässt den Abschnitt ohne Ansagen weg', () => {
    expect(berichtHtml2(SPIEL, BEISPIEL_KADER)).not.toContain('Spielzügen');
  });

  it('übersteht ein Spiel ohne Ereignisse', () => {
    expect(berichtHtml2({ ...SPIEL, ereignisse: [] }, [])).toContain('0:0');
  });
});

describe('Alles an einer Stelle', () => {
  it('nennt Hinweise aus der Erfassung nicht im Bericht', () => {
    const html = berichtHtml2({ ...SPIEL, ereignisse: [e(1, 'T', 60, { spieler: 7 })] }, BEISPIEL_KADER);
    expect(html).not.toContain('Die Uhr steht');
    expect(html).not.toContain('zum Prüfen');
    expect(html).not.toContain('im Aufbau');
  });

  it('kommt mit einer Datei ohne Wechsel, Positionen und Halbzeit zurecht', () => {
    const html = berichtHtml2({ ...SPIEL, ereignisse: [e(1, 'T', 60, { spieler: 7 }), e(2, 'GT', 90), e(3, 'F', 95, { spieler: 99 })] }, []);
    expect(html).toContain('Keine Wurfpositionen erfasst');
    expect(html).toContain('Nr. 99');
    expect(html).not.toMatch(/NaN|undefined|Infinity/);
  });
});

describe('HTML-Datei, Version 2', () => {
  const datei = berichtDatei2(MIT_SPIELZUEGEN, BEISPIEL_KADER, new Date('2026-09-14T10:00:00Z'));

  it('ist eigenständig: Tokens, Schriften und Stil eingebettet, kein Netz, kein Skript', () => {
    expect(datei).toMatch(/^<!doctype html>/);
    expect(datei).toContain('--akzent: #e0552b');
    expect(datei).toContain('@font-face');
    expect(datei).toContain(BERICHT2_CSS);
    expect(datei).toContain('@bottom-left');
    expect(datei).not.toMatch(/<script|<link|url\(["']?https?:/);
    expect(datei).toContain('14.09.2026');
  });
});

describe('Stil der Version 2', () => {
  it('schreibt Gegner, Datum und Seitenzahl in die Fußzeile des Drucks', () => {
    const css = bericht2Stil({ gegner: 'TSV Musterdorf', datum: '2026-10-18' });
    expect(css).toContain('@bottom-left { content: "Spiel gegen TSV Musterdorf · 18.10.2026"');
    expect(css).toContain('"Seite " counter(page) " von " counter(pages)');
  });

  it('übersteht Anführungszeichen, Backslash, Zeilenumbruch und Markup im Gegnernamen', () => {
    const css = bericht2Stil({ gegner: 'SG "A\\B"\n</style>', datum: '2026-10-18' });
    expect(css).toContain('content: "Spiel gegen SG \\"A\\\\B\\" \\3c /style> · 18.10.2026"');
    expect(css).not.toContain('</style>');
  });

  it('nimmt Farben nur aus den Tokens, und jede ist dort definiert', () => {
    expect(BERICHT2_CSS.replace(/@media print[\s\S]*$/, '')).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i);
    for (const [, name] of BERICHT2_CSS.matchAll(/var\((--[a-z0-9-]+)\)/g)) expect(tokens).toContain(`${name}:`);
  });

  it('benutzt keine Klasse, die die App selbst gestaltet: sonst sähen App und Datei verschieden aus', () => {
    const derApp = new Set([...appstil.matchAll(/(?:^|,\s*)\.([a-z][\w-]*)/gm)].map((m) => m[1]));
    const eigene = [...BERICHT2_CSS.matchAll(/^\s*(\.bericht2 [^{]*)\{/gm)].flatMap((m) => [...m[1]!.matchAll(/\.([a-z][\w-]*)/g)].map((k) => k[1]!));
    expect(eigene).toContain('legende');
    expect(eigene.filter((k) => derApp.has(k))).toEqual([]);
  });
});
