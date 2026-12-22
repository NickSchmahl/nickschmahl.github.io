import { describe, it, expect } from 'vitest';
import { balkenzeile, legende, stapelbalken } from './balken';

const TOR = { art: 'tor', text: 'Tor' };
const FEHLWURF = { art: 'fehlwurf', text: 'Fehlwurf' };

describe('Gestapelter Balken', () => {
  const svg = stapelbalken([{ ...TOR, n: 3 }, { ...FEHLWURF, n: 1 }, { art: 'offen', text: 'offen', n: 0 }], 8);

  it('legt die Segmente in Prozent der größten Zeile nebeneinander', () => {
    expect(svg).toContain('<svg x="0%" width="37.5%"');
    expect(svg).toContain('<svg x="37.5%" width="12.5%"');
  });

  it('kommt ohne viewBox aus, damit die Schrift nicht mitschrumpft', () => {
    expect(svg).not.toContain('viewBox');
  });

  it('lässt leere Segmente weg und nennt die übrigen auch Vorleseprogrammen', () => {
    expect(svg).not.toContain('offen');
    expect(svg).toContain('aria-label="3× Tor, 1× Fehlwurf"');
    expect(svg).toContain('<title>3× Tor</title>');
  });

  it('schreibt die Zahl nur in Segmente, in die sie passt', () => {
    const wert = (n: number, max: number, halb = false): boolean =>
      stapelbalken([{ ...TOR, n }], max, halb).includes('</text>');
    expect(wert(1, 20)).toBe(true);
    expect(wert(1, 60)).toBe(false);
    expect(wert(1, 20, true)).toBe(false);
    expect(wert(10, 300)).toBe(false);
  });

  it('teilt bei einem leeren Maßstab nicht durch null', () => {
    expect(stapelbalken([{ ...TOR, n: 0 }], 0)).not.toContain('NaN');
  });
});

describe('Legende und Zeile', () => {
  it('nennt jede Farbe mit Text', () => {
    const html = legende([TOR, FEHLWURF]);
    expect(html.match(/<li>/g)).toHaveLength(2);
    expect(html).toContain('class="f-fehlwurf"');
    expect(html).toContain('Fehlwurf</li>');
  });

  it('setzt Kopf, Balken und Ende in eine Zeile', () => {
    expect(balkenzeile('Kopf', '<svg></svg>', 'Ende')).toBe(
      '<div class="bzeile"><div class="bz-kopf">Kopf</div><div class="bz-mitte"><svg></svg></div><div class="bz-ende">Ende</div></div>');
  });
});
