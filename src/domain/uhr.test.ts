import { describe, it, expect } from 'vitest';
import {
  UHR_ANFANG,
  spielzeit,
  starten,
  anhalten,
  umschalten,
  korrigieren,
  abschnittWechseln,
  abschnittsende,
  abgelaufen,
  abschnittswechselZeit,
  ABSCHNITTSENDE_TOLERANZ,
} from './uhr';

const T0 = 1_000_000_000_000;

describe('Uhr', () => {
  it('steht am Anfang bei null', () => {
    expect(spielzeit(UHR_ANFANG, T0)).toBe(0);
  });

  it('läuft nach dem Start mit der Echtzeit mit', () => {
    const u = starten(UHR_ANFANG, T0);
    expect(spielzeit(u, T0 + 30_000)).toBe(30);
  });

  it('friert die Spielzeit beim Anhalten ein', () => {
    const u = anhalten(starten(UHR_ANFANG, T0), T0 + 30_000);
    expect(spielzeit(u, T0 + 90_000)).toBe(30);
  });

  it('läuft nach dem Fortsetzen dort weiter, wo sie angehalten wurde', () => {
    const angehalten = anhalten(starten(UHR_ANFANG, T0), T0 + 30_000);
    const weiter = starten(angehalten, T0 + 90_000);
    expect(spielzeit(weiter, T0 + 100_000)).toBe(40);
  });

  it('schaltet zwischen Laufen und Stehen um', () => {
    const a = umschalten(UHR_ANFANG, T0);
    expect(a.laeuft).toBe(true);
    expect(umschalten(a, T0).laeuft).toBe(false);
  });

  it('ignoriert einen Start, wenn die Uhr schon läuft', () => {
    const u = starten(UHR_ANFANG, T0);
    expect(starten(u, T0 + 30_000)).toEqual(u);
  });

  it('setzt die Spielzeit bei einer Korrektur neu und läuft weiter', () => {
    const u = korrigieren(starten(UHR_ANFANG, T0), 1203, T0 + 30_000);
    expect(spielzeit(u, T0 + 30_000)).toBe(1203);
    expect(spielzeit(u, T0 + 40_000)).toBe(1213);
  });

  it('hält beim Abschnittswechsel an und zählt den Abschnitt hoch', () => {
    const u = abschnittWechseln(starten(UHR_ANFANG, T0), T0 + 1_800_000);
    expect(u.abschnitt).toBe(2);
    expect(u.laeuft).toBe(false);
    expect(spielzeit(u, T0 + 3_000_000)).toBe(1800);
  });

  it('kennt das Ende jedes Abschnitts, auch in der Verlängerung', () => {
    expect([1, 2, 3, 4].map(abschnittsende)).toEqual([1800, 3600, 3900, 4200]);
  });

  it('bleibt am Ende der ersten Halbzeit bei 30:00 stehen', () => {
    const u = korrigieren(starten(UHR_ANFANG, T0), 1790, T0);
    expect(spielzeit(u, T0 + 9_000)).toBe(1799);
    expect(abgelaufen(u, T0 + 9_000)).toBe(false);
    expect(spielzeit(u, T0 + 60_000)).toBe(1800);
    expect(abgelaufen(u, T0 + 60_000)).toBe(true);
  });

  it('friert beim Anhalten nach Ablauf das Abschnittsende ein', () => {
    const u = anhalten(korrigieren(starten(UHR_ANFANG, T0), 1790, T0), T0 + 60_000);
    expect(u.basisT).toBe(1800);
    expect(abgelaufen(u, T0 + 90_000)).toBe(true);
  });

  it('läuft auch nach erneutem Start nicht über das Abschnittsende', () => {
    const u = starten({ ...UHR_ANFANG, basisT: 1800 }, T0);
    expect(spielzeit(u, T0 + 30_000)).toBe(1800);
  });

  it('läuft in der zweiten Halbzeit bis 60:00', () => {
    const u = starten({ ...UHR_ANFANG, basisT: 1800, abschnitt: 2 }, T0);
    expect(spielzeit(u, T0 + 600_000)).toBe(2400);
    expect(spielzeit(u, T0 + 4_000_000)).toBe(3600);
  });

  it('läuft weiter, wenn die Uhr ausdrücklich über das Abschnittsende korrigiert wurde', () => {
    const u = korrigieren(starten(UHR_ANFANG, T0), 1810, T0);
    expect(spielzeit(u, T0 + 5_000)).toBe(1815);
    expect(abgelaufen(u, T0 + 5_000)).toBe(false);
  });

  describe('Abschnittswechsel kurz vor Ablauf (#8)', () => {
    it('bucht die Halbzeit bei 30:00, wenn die Uhr eine Sekunde zu früh angehalten wurde', () => {
      const u = { ...UHR_ANFANG, basisT: 1799 };
      expect(abschnittswechselZeit(u, T0)).toBe(1800);
      const danach = abschnittWechseln(u, T0);
      expect(danach.basisT).toBe(1800);
      expect(danach.abschnitt).toBe(2);
      expect(danach.laeuft).toBe(false);
    });

    it('rastet auch bei laufender Uhr kurz vor Spielende auf 60:00 ein', () => {
      const u = starten({ ...UHR_ANFANG, basisT: 3590, abschnitt: 2 }, T0);
      expect(abschnittswechselZeit(u, T0 + 2_000)).toBe(3600);
      expect(abschnittWechseln(u, T0 + 2_000).basisT).toBe(3600);
    });

    it(`lässt die Zeit stehen, wenn mehr als ${ABSCHNITTSENDE_TOLERANZ} Sekunden fehlen`, () => {
      const u = { ...UHR_ANFANG, basisT: 1800 - ABSCHNITTSENDE_TOLERANZ - 1 };
      expect(abschnittswechselZeit(u, T0)).toBe(u.basisT);
      expect(abschnittWechseln(u, T0).basisT).toBe(u.basisT);
    });

    it('übernimmt eine Zeit über dem Abschnittsende unverändert', () => {
      const u = { ...UHR_ANFANG, basisT: 1805 };
      expect(abschnittswechselZeit(u, T0)).toBe(1805);
    });
  });
});
