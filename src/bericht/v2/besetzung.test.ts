import { describe, it, expect } from 'vitest';
import type { Aufstellung } from '../../domain/auswertung';
import { besetzungstabelle, vergleichbareBesetzungen } from './besetzung';

const a = (nummern: number[], dauer: number, tore = 0, gegentore = 0): Aufstellung => ({ nummern, dauer, tore, gegentore });
const SIEBEN = [1, 2, 3, 4, 5, 6, 7];
const ANDERE = [1, 2, 3, 4, 5, 6, 8];
const PERSONEN = [2, 3, 4, 5, 6, 7, 8, 1].map((nummer) => ({ nummer, name: `N${nummer}` }));

describe('Besetzungen im Vergleich', () => {
  it('nimmt volle Siebener ab zwei Minuten, höchstens fünf', () => {
    const viele = Array.from({ length: 7 }, (_, i) => a([1, 2, 3, 4, 5, 6, 10 + i], 600 - i));
    expect(vergleichbareBesetzungen([a(SIEBEN, 900), a([1, 2, 3, 4, 5, 6], 800), a(ANDERE, 119)])).toEqual([a(SIEBEN, 900)]);
    expect(vergleichbareBesetzungen(viele)).toHaveLength(5);
  });

  it('hebt nur hervor, wer gegenüber der obersten Besetzung neu ist', () => {
    const html = besetzungstabelle([a(SIEBEN, 900, 5, 3), a(ANDERE, 300, 1, 4)], PERSONEN);
    expect(html.match(/class="bs-neu"/g)).toHaveLength(2); // Nr. 8 und die Erklärung darunter
    expect(html.match(/class="bs-da"/g)).toHaveLength(13);
    expect(html).toContain('15:00');
    expect(html).toContain('1:4');
    expect(html).toContain('>+2<');
    expect(html).toContain('>−3<');
  });

  it('entfällt bei nur einer Besetzung', () => {
    expect(besetzungstabelle([a(SIEBEN, 900)], PERSONEN)).toBe('');
    expect(besetzungstabelle([], PERSONEN)).toBe('');
  });

  it('teilt bei lauter ausgeglichenen Besetzungen nicht durch null', () => {
    expect(besetzungstabelle([a(SIEBEN, 900), a(ANDERE, 300)], PERSONEN)).not.toMatch(/NaN|Infinity/);
  });
});
