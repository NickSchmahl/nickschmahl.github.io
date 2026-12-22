import { describe, it, expect } from 'vitest';
import { ballausgaenge, fehlerarten } from './ballausgang';
import { BEISPIEL_EREIGNISSE } from './beispielspiel';
import type { Ereignis } from './ereignis';
import { reduziere } from './reduzierer';

let n = 0;
const e = (typ: string, t = 0): Ereignis => ({ seq: ++n, t, wall: '', typ, spieler: 7 });
const log = (...typen: string[]): Ereignis[] => typen.map((typ, i) => e(typ, i * 10));

describe('Was aus den Bällen wurde', () => {
  const EIGEN = { T: 'tor', TG: 'tor', ST: 'tor', F: 'fehlwurf', FB: 'fehlwurf', FG: 'fehlwurf', SF: 'fehlwurf', BV: 'ballverlust', BVP: 'ballverlust', BVF: 'ballverlust', TF: 'technischerFehler', TS: 'technischerFehler', TD: 'technischerFehler', TA: 'technischerFehler' };
  const GEGNER = { GT: 'gegentor', GTG: 'gegentor', GS: 'gegentor', P: 'gehalten', PS: 'gehalten', PG: 'gehalten', BG: 'ballgewinn', GF: 'daneben', GFG: 'daneben', GSF: 'daneben' };

  it.each(Object.entries(EIGEN))('zählt %s bei uns', (typ, art) => {
    const [a] = ballausgaenge(log(typ));
    expect(a!.eigen[art as 'tor']).toBe(1);
    expect(Object.values(a!.eigen).reduce((x, y) => x + y)).toBe(1);
    expect(Object.values(a!.gegner).reduce((x, y) => x + y)).toBe(0);
  });

  it.each(Object.entries(GEGNER))('zählt %s beim Gegner', (typ, art) => {
    const [a] = ballausgaenge(log(typ));
    expect(a!.gegner[art as 'gegentor']).toBe(1);
    expect(Object.values(a!.gegner).reduce((x, y) => x + y)).toBe(1);
    expect(Object.values(a!.eigen).reduce((x, y) => x + y)).toBe(0);
  });

  it('ergibt in der Summe den Endstand', () => {
    const z = reduziere(BEISPIEL_EREIGNISSE);
    const a = ballausgaenge(BEISPIEL_EREIGNISSE);
    expect(a.reduce((s, x) => s + x.eigen.tor, 0)).toBe(z.toreEigen);
    expect(a.reduce((s, x) => s + x.gegner.gegentor, 0)).toBe(z.toreGegner);
  });

  it('trennt nach Abschnitten, auch in der Verlängerung', () => {
    expect(ballausgaenge(log('T', 'HZ', 'F', 'HZ', 'T', 'T')).map((a) => a.eigen.tor)).toEqual([1, 0, 2]);
  });

  it('lässt nach dem Schlusspfiff keinen leeren Abschnitt entstehen, wohl aber einen leeren dazwischen', () => {
    expect(ballausgaenge(log('T', 'HZ', 'F', 'HZ', '#'))).toHaveLength(2);
    expect(ballausgaenge(log('HZ', 'T'))).toHaveLength(2);
    expect(ballausgaenge([])).toEqual([]);
  });
});

describe('Wie Bälle verloren gehen', () => {
  it('zählt je Art und Halbzeit, in fester Reihenfolge und ohne leere Arten', () => {
    expect(fehlerarten(log('TA', 'BVP', 'HZ', 'BVP', 'BVP', 'BV')).arten).toEqual([
      { text: 'Fehlpass', ersteHalbzeit: 1, danach: 2 },
      { text: 'sonst verloren', ersteHalbzeit: 0, danach: 1 },
      { text: 'Angriffsfoul', ersteHalbzeit: 1, danach: 0 },
    ]);
  });

  it('rechnet die Verlängerung zur zweiten Halbzeit und sagt es', () => {
    expect(fehlerarten(log('HZ', 'BV', 'HZ', 'BV'))).toEqual({ arten: [{ text: 'sonst verloren', ersteHalbzeit: 0, danach: 2 }], verlaengert: true });
    expect(fehlerarten(log('HZ', 'BV', 'HZ', '#')).verlaengert).toBe(false);
  });

  it('erfasst jeden Code, den auch die Ballbilanz als Verlust zählt', () => {
    const alle = log('BV', 'BVP', 'BVF', 'TF', 'TS', 'TD', 'TA');
    expect(fehlerarten(alle).arten).toHaveLength(7);
  });
});
