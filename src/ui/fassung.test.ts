import { describe, it, expect } from 'vitest';
import { fassungLaden, fassungSpeichern, fassungswahlHtml } from './fassung';

const ablage = (werte: Record<string, string> = {}) => ({
  getItem: (k: string) => werte[k] ?? null,
  setItem: (k: string, v: string) => { werte[k] = v; },
});

describe('Fassung der Auswertung', () => {
  it('beginnt mit Version 2', () => {
    expect(fassungLaden(ablage())).toBe('v2');
    expect(fassungLaden(undefined)).toBe('v2');
    expect(fassungLaden(ablage({ 'handball-tracker:auswertung': 'v9' }))).toBe('v2');
  });

  it('merkt sich die Wahl', () => {
    const a = ablage();
    fassungSpeichern(a, 'v2');
    expect(fassungLaden(a)).toBe('v2');
    fassungSpeichern(a, 'v1');
    expect(fassungLaden(a)).toBe('v1');
  });

  it('übersteht einen gesperrten Speicher', () => {
    const gesperrt = {
      getItem: () => { throw new Error('gesperrt'); },
      setItem: () => { throw new Error('gesperrt'); },
    };
    expect(fassungLaden(gesperrt)).toBe('v2');
    expect(() => fassungSpeichern(gesperrt, 'v1')).not.toThrow();
  });

  it('zeigt beide Fassungen und markiert die gewählte', () => {
    const html = fassungswahlHtml('v2');
    expect(html).toMatch(/data-fassung="v2" aria-pressed="true">Version 2</);
    expect(html).toMatch(/data-fassung="v1" aria-pressed="false">Version 1</);
  });
});
