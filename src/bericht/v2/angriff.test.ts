import { describe, it, expect } from 'vitest';
import type { Ereignis } from '../../domain/ereignis';
import { seiteAngriff } from './angriff';

let n = 0;
const e = (typ: string, t: number, rest: Partial<Ereignis> = {}): Ereignis => ({ seq: ++n, t, wall: '', typ, ...rest });
const KADER = [{ nummer: 7, name: 'Sieben <b>', torwart: false }];

describe('Wurfbild mit Ringen', () => {
  const html = seiteAngriff([
    e('T', 10, { spieler: 7, pos: 2 }), e('F', 20, { spieler: 7, pos: 2 }), e('F', 30, { spieler: 7, pos: 2 }), e('F', 40, { spieler: 7, pos: 2 }),
    e('T', 50, { spieler: 7, pos: 6 }), e('F', 60, { spieler: 7 }),
  ], [], KADER);

  it('nennt Tore und Würfe je Position und wächst mit der Zahl der Würfe', () => {
    expect(html).toContain('>1/4</text>');
    expect(html).toContain('>1/1</text>');
    expect(html).toContain('<title>Rückraum links: 1 Tor aus 4 Würfen</title>');
    const r = (name: string): number => Number(html.match(new RegExp(`<title>${name}[^<]*</title><circle class="wb-grund"[^>]* r="([\\d.]+)"`))![1]);
    expect(r('Rückraum links')).toBeGreaterThan(r('Kreis'));
  });

  it('zeichnet den grünen Teil des Rings so groß wie den Anteil der Tore', () => {
    const [, tor, umfang] = html.match(/class="wb-ring wb-tor"[^>]*stroke-dasharray="([\d.]+) ([\d.]+)"/)!;
    expect(Number(tor) / Number(umfang)).toBeCloseTo(0.25, 2);
  });

  it('nennt Würfe ohne Position', () => {
    expect(html).toContain('1 Wurf ohne Position');
  });

  it('sagt, wenn keine Position erfasst wurde, und schweigt ohne Würfe', () => {
    expect(seiteAngriff([e('T', 10, { spieler: 7 })], [], KADER)).toContain('Keine Wurfpositionen erfasst');
    expect(seiteAngriff([e('BV', 10, { spieler: 7 })], [], KADER)).not.toContain('Von wo wir werfen');
  });
});

describe('Fehlerarten', () => {
  it('teilt jede Art nach Halbzeiten', () => {
    const html = seiteAngriff([e('BVP', 10, { spieler: 7 }), e('HZ', 1800), e('BVP', 1900, { spieler: 7 })], [], KADER);
    expect(html).toContain('Wie wir Bälle verlieren');
    expect(html).toContain('aria-label="1× 1. Halbzeit, 1× 2. Halbzeit"');
  });

  it('nennt die zweite Farbe bei einer Verlängerung „ab 2. Halbzeit“', () => {
    const html = seiteAngriff([e('HZ', 1800), e('HZ', 3600), e('BV', 3700, { spieler: 7 })], [], KADER);
    expect(html).toContain('ab 2. Halbzeit</li>');
  });
});

describe('Besondere Situationen', () => {
  it('stellt Siebenmeter beider Seiten als Punkte dar und nennt, wer geworfen hat', () => {
    const html = seiteAngriff([e('ST', 10, { spieler: 7 }), e('SF', 20, { spieler: 7 }), e('GS', 30), e('PS', 40, { spieler: 1 }), e('GSF', 50)], [], KADER);
    expect(html).toContain('Sieben &lt;b&gt; 1/2');
    expect(html).toContain('<b>1/2</b>');
    expect(html).toContain('<b>1/3</b>');
    expect(html.match(/class="f-tor"/g)).toHaveLength(1);
    expect(html.match(/class="f-gegentor"/g)).toHaveLength(1);
    expect(html.match(/class="hohl"/g)).toHaveLength(3);
  });

  it('nennt bei Über- und Unterzahl Tore beider Seiten, Anzahl und Dauer', () => {
    const html = seiteAngriff([e('GZ', 100), e('T', 130, { spieler: 7 }), e('GT', 150), e('T', 200, { spieler: 7 }), e('T', 400, { spieler: 7 })], [], KADER);
    expect(html).toContain('Überzahl<small>1-mal, 02:00 min</small>');
    expect(html).toContain('<b>2</b> Tore');
    expect(html).toContain('<b>1</b> Tor<');
    expect(html).not.toContain('Unterzahl<small>');
  });

  it('entfällt ohne Sondersituationen, und ohne jeden Inhalt entfällt die Seite', () => {
    expect(seiteAngriff([e('T', 10, { spieler: 7 })], [], KADER)).not.toContain('Besondere Situationen</h2>');
    expect(seiteAngriff([], [], KADER)).toBe('');
  });
});
