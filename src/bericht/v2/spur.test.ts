import { describe, it, expect } from 'vitest';
import type { Aktion } from '../../domain/aktionen';
import { spur, spurlegende } from './spur';

const tor = (t: number): Aktion => ({ t, art: 'tor', gelungen: true, text: 'Tor' });
const fehlwurf = (t: number): Aktion => ({ t, art: 'fehlwurf', gelungen: false, text: 'Fehlwurf' });
const lagen = (svg: string): number[] => [...svg.matchAll(/<svg class="marke [^>]* y="([\d.]+)"/g)].map((m) => Number(m[1]));

describe('Spur einer Person', () => {
  it('zeichnet Einsätze und Strafen in Prozent der Spielzeit', () => {
    const svg = spur({ name: 'Nr. 7', phasen: [{ von: 0, bis: 900, art: 'feld' }, { von: 900, bis: 1020, art: 'strafe' }], aktionen: [], ende: 3600, halbzeitT: 1800 });
    expect(svg).toContain('class="spur-feld" x="0%" width="25%"');
    expect(svg).toContain('class="spur-strafe" x="25%" width="3.333%"');
    expect(svg).toContain('x1="50%" x2="50%"');
    expect(svg).not.toContain('viewBox');
  });

  it('stellt Gelungenes über die Linie und Misslungenes darunter', () => {
    const svg = spur({ name: 'x', phasen: [], aktionen: [tor(600), fehlwurf(600)], ende: 3600 });
    const [oben, unten] = lagen(svg);
    const linie = Number(svg.match(/class="spur-grund"[^>]* y="([\d.]+)"/)![1]);
    expect(oben).toBeLessThan(linie);
    expect(unten).toBeGreaterThan(linie);
    expect(svg).toContain('<title>10. Minute: Tor</title>');
  });

  it('lässt drei Aktionen in derselben halben Minute einzeln sichtbar', () => {
    const svg = spur({ name: 'x', phasen: [], aktionen: [tor(600), tor(610), tor(625)], ende: 3600 });
    expect(new Set(lagen(svg)).size).toBe(3);
  });

  it('wird nur so hoch, wie die Aktionen es brauchen, und schneidet keine ab', () => {
    const hoehe = (svg: string): number => Number(svg.match(/height="(\d+)"/)![1]);
    const flach = spur({ name: 'x', phasen: [], aktionen: [tor(600)], ende: 3600 });
    const hoch = spur({ name: 'x', phasen: [], aktionen: [tor(600), tor(610), tor(620), tor(625), fehlwurf(600), fehlwurf(601), fehlwurf(602)], ende: 3600 });
    expect(hoehe(flach)).toBeLessThan(hoehe(hoch));
    for (const y of lagen(hoch)) {
      expect(y).toBeGreaterThanOrEqual(7);
      expect(y).toBeLessThanOrEqual(hoehe(hoch) - 7);
    }
  });

  it('setzt Marken nach dem Ende an den Rand', () => {
    const svg = spur({ name: 'x', phasen: [{ von: 3000, bis: 3630, art: 'feld' }], aktionen: [tor(3630)], ende: 3600 });
    expect(svg).toContain('x="100%"');
    expect(svg).toContain('width="16.667%"');
  });
});

describe('Legende der Spur', () => {
  it('nennt nur Symbole, die vorkommen, getrennt nach oben und unten', () => {
    const html = spurlegende([tor(1), { t: 2, art: 'nebensache', gelungen: false, text: 'x' }]);
    expect(html).toContain('Tor</li>');
    expect(html).toContain('Eins-gegen-eins verloren</li>');
    expect(html).not.toContain('Fehlwurf');
    expect(html).not.toContain('Assist');
  });

  it('lässt eine Seite ohne Symbole weg', () => {
    expect(spurlegende([tor(1)])).not.toContain('Unter der Linie');
    expect(spurlegende([])).toBe('');
  });
});
