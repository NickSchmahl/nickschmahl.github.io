import { describe, it, expect } from 'vitest';
import type { Ereignis } from '../../domain/ereignis';
import { spielkopf, spielverlauf, ballabschnitte } from './spielverlauf';

let n = 0;
const e = (typ: string, t: number, rest: Partial<Ereignis> = {}): Ereignis => ({ seq: ++n, t, wall: '', typ, ...rest });
const tore = (typ: string, ...zeiten: number[]): Ereignis[] => zeiten.map((t) => e(typ, t, typ === 'T' ? { spieler: 7 } : {}));
const kopf = (ereignisse: Ereignis[]): string => spielkopf({ gegner: 'A & B', datum: '2026-09-13', ereignisse });
const ZU_ENDE = [e('HZ', 1800), e('HZ', 3600)];

describe('Kopf', () => {
  it('nennt Ausgang, Datum und Halbzeitstand', () => {
    const html = kopf([...tore('T', 10, 20), ...tore('GT', 30), ...ZU_ENDE]);
    expect(html).toContain('>2:1<');
    expect(html).toContain('<h1>Sieg gegen A &amp; B</h1>');
    expect(html).toContain('13.09.2026 · Halbzeit 2:1');
    expect(kopf([...tore('GT', 30), ...ZU_ENDE])).toContain('Niederlage gegen');
    expect(kopf(ZU_ENDE)).toContain('Unentschieden gegen');
  });

  it('nennt keinen Ausgang, solange das Spiel läuft', () => {
    expect(kopf(tore('T', 10))).toContain('<h1>Spiel gegen A &amp; B</h1>');
    expect(kopf([...tore('T', 10), e('HZ', 1800), ...tore('T', 2000)])).toContain('<h1>Spiel gegen');
    expect(kopf([...tore('T', 10), e('HZ', 1800), ...tore('T', 3560)])).toContain('<h1>Sieg gegen');
  });
});

describe('Wie das Spiel lief', () => {
  it('beschriftet größten Vorsprung und Rückstand ab zwei Toren', () => {
    const html = spielverlauf([...tore('T', 100, 200, 300), ...tore('GT', 400, 500, 600, 700, 800), ...ZU_ENDE]);
    expect(html).toContain('>+3 beim 3:0</text>');
    expect(html).toContain('>−2 beim 3:5</text>');
    expect(spielverlauf([...tore('T', 100), ...ZU_ENDE])).not.toContain('beim 1:0</text>');
  });

  it('teilt in Zehn-Minuten-Felder und unterstreicht ab zwei Toren Unterschied', () => {
    const html = spielverlauf([...tore('T', 100, 200), ...tore('GT', 700, 800), e('BV', 810, { spieler: 7 }), ...tore('T', 1300), e('HZ', 1800), e('HZ', 3605)]);
    expect(html.match(/class="phase[ "]/g)).toHaveLength(6);
    expect(html).toContain('0–10<span');
    expect(html).toContain('50–60<span');
    expect(html.match(/phase-wir/g)).toHaveLength(1);
    expect(html.match(/phase-gegner/g)).toHaveLength(1);
    expect(html).toContain('1 Fehler');
  });

  it('nummeriert Notizen in der Spur und darunter gleich', () => {
    const html = spielverlauf([...tore('T', 100), e('#', 630, { text: 'Abwehr <6:0>' }), e('#', 640, { text: 'Zweite' }), ...ZU_ENDE]);
    expect(html).toContain('>1</text>');
    expect(html).toContain('>2</text>');
    expect(html).toContain('<b>11. Minute</b> Abwehr &lt;6:0&gt;');
    const y = [...html.matchAll(/class="vk-notiz" x="[^"]+%" y="([\d.]+)"/g)].map((m) => m[1]);
    expect(new Set(y).size).toBe(2);
  });

  it('nennt Auszeiten mit Verlauf und Serien ab drei Toren', () => {
    const html = spielverlauf([...tore('GT', 100, 200, 300), e('AZ', 310), ...tore('T', 400, 500), ...ZU_ENDE]);
    expect(html).toContain('<b>Auszeit 6. Minute</b> beim 0:3: danach 2:0 in fünf Minuten');
    expect(html).toContain('<b>Serie des Gegners</b> 3 Tore in Folge, 2.–5. Minute');
    expect(html).not.toContain('Beste Serie');
  });

  it('behauptet nach einer späten Auszeit keine fünf Minuten', () => {
    expect(spielverlauf([...tore('GT', 100), e('AZ', 3500), ...ZU_ENDE])).toContain('danach 0:0 bis zum Schluss');
  });

  it('erklärt nur Zeichen, die vorkommen', () => {
    const html = spielverlauf([...tore('T', 100), e('GAZ', 200), ...ZU_ENDE]);
    expect(html).toContain('Auszeit Gegner</li>');
    expect(html).not.toContain('unsere Auszeit</li>');
    expect(html).not.toContain('Überzahl</li>');
  });

  it('behauptet über noch nicht gespielte Zeit nichts', () => {
    const html = spielverlauf([...tore('T', 100), e('AZ', 1700), e('HZ', 1800)]);
    expect(html).toMatch(/ H1800"/);
    expect(html.match(/<b>–<\/b>/g)).toHaveLength(3);
    expect(html).toContain('danach 0:0 bis jetzt');
  });

  it('ersetzt die Kurve ohne Tor durch einen Satz und behält die Notizen', () => {
    const html = spielverlauf([e('#', 60, { text: 'Hallo' }), ...ZU_ENDE]);
    expect(html).toContain('Kein Tor erfasst.');
    expect(html).not.toContain('class="kurve"');
    expect(html).toContain('Hallo');
  });
});

describe('Was aus den Bällen wurde', () => {
  it('zeigt je Halbzeit einen Balken und die Quote mit Siebenmetern', () => {
    const html = ballabschnitte([...tore('T', 10, 20), e('ST', 30, { spieler: 7 }), e('F', 40, { spieler: 7 }), e('HZ', 1800), e('BV', 1900, { spieler: 7 }), e('GT', 2000), e('P', 2100, { spieler: 1 })]);
    expect(html).toContain('Was aus unseren Bällen wurde');
    expect(html).toContain('3 von 4<small>Würfen, 75 %</small>');
    expect(html).toContain('aria-label="3× Tor, 1× Fehlwurf"');
    expect(html).toContain('Was aus den Bällen des Gegners wurde');
    expect(html).toContain('1 von 2<small>Würfen, 50 %</small>');
  });

  it('benutzt für beide Seiten denselben Maßstab', () => {
    const html = ballabschnitte([...tore('T', 1, 2, 3, 4), ...tore('GT', 5)]);
    expect(html).toContain('x="0%" width="100%"');
    expect(html).toContain('x="0%" width="25%"');
  });

  it('benennt eine Verlängerung und lässt Leeres weg', () => {
    const html = ballabschnitte([...tore('T', 1), e('HZ', 1800), e('HZ', 3600), ...tore('T', 3700)]);
    expect(html).toContain('3. Abschnitt');
    expect(html).not.toContain('des Gegners');
    expect(ballabschnitte([])).toBe('');
  });
});
