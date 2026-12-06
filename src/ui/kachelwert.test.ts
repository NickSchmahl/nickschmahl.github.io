import { describe, it, expect } from 'vitest';
import { anderer, kachelwertLaden, kachelwertSpeichern } from './kachelwert';

const ablage = (werte: Record<string, string> = {}) => ({
  getItem: (k: string) => werte[k] ?? null,
  setItem: (k: string, v: string) => { werte[k] = v; },
});

describe('Wert auf der Kachel', () => {
  it('zeigt ohne gespeicherte Wahl den Leistungsindex', () => {
    expect(kachelwertLaden(ablage())).toBe('index');
    expect(kachelwertLaden(undefined)).toBe('index');
  });

  it('schaltet zwischen Index und Plus/Minus um', () => {
    expect(anderer('index')).toBe('plusminus');
    expect(anderer('plusminus')).toBe('index');
  });

  it('merkt sich die Wahl', () => {
    const a = ablage();
    kachelwertSpeichern(a, 'plusminus');
    expect(kachelwertLaden(a)).toBe('plusminus');
  });

  it('übersteht einen gesperrten Speicher', () => {
    const gesperrt = { getItem: () => { throw new Error('gesperrt'); }, setItem: () => { throw new Error('gesperrt'); } };
    expect(() => kachelwertSpeichern(gesperrt, 'plusminus')).not.toThrow();
    expect(kachelwertLaden(gesperrt)).toBe('index');
  });
});
