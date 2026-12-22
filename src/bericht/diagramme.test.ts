import { describe, it, expect } from 'vitest';
import { einsatzleiste, phasenbalken, spielzugbalken, verlaufskurve, wurfbildFeld } from './diagramme';

describe('Verlaufskurve', () => {
  const v = {
    punkte: [{ t: 0, eigen: 0, gegner: 0 }, { t: 60, eigen: 1, gegner: 0 }, { t: 120, eigen: 1, gegner: 1 }],
    marken: [
      { t: 100, art: 'auszeit' as const, text: 'Auszeit bei 1:0' },
      { t: 110, art: 'strafe' as const, text: 'Zeitstrafe Nr. 7' },
      { t: 1800, art: 'halbzeit' as const, text: 'Halbzeit 1:1' },
    ],
    endeT: 3600,
  };
  const svg = verlaufskurve(v);

  it('ist ein SVG mit Titel und Treppenlinie', () => {
    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg).toContain('<title>Verlauf der Tordifferenz</title>');
    expect(svg).toContain('class="vk-linie"');
  });

  it('zeichnet jede Marke mit ihrer Klasse und Beschreibung', () => {
    expect(svg).toContain('class="vk-auszeit"');
    expect(svg).toContain('class="vk-strafe"');
    expect(svg).toContain('class="vk-halbzeit"');
    expect(svg).toContain('<title>Auszeit bei 1:0</title>');
  });

  it('beschriftet die Zeitachse alle zehn Minuten', () => {
    // 0, 10, …, 60 auf der X-Achse plus drei Werte an der Y-Achse
    expect(svg.match(/class="vk-achse-text"/g)).toHaveLength(7 + 3);
  });
});

describe('Phasenbalken', () => {
  it('zeichnet je Block zwei Balken und eine Beschriftung', () => {
    const svg = phasenbalken([
      { von: 0, bis: 600, tore: 3, gegentore: 2, wuerfe: 6, fehler: 1 },
      { von: 600, bis: 1200, tore: 0, gegentore: 4, wuerfe: 3, fehler: 3 },
    ]);
    expect(svg.match(/class="pb-tore"/g)).toHaveLength(2);
    expect(svg.match(/class="pb-gegentore"/g)).toHaveLength(2);
    expect(svg).toContain('>0–10<');
    expect(svg).toContain('>10–20<');
  });
});

describe('Einsatzleiste', () => {
  it('zeichnet Feld- und Strafphasen, Tore und die Halbzeit', () => {
    const svg = einsatzleiste(
      { phasen: [{ von: 0, bis: 480, art: 'feld' }, { von: 480, bis: 600, art: 'strafe' }], tore: [60, 300] },
      1800, 900,
    );
    expect(svg.match(/class="el-feld"/g)).toHaveLength(1);
    expect(svg.match(/class="el-strafe"/g)).toHaveLength(1);
    expect(svg.match(/class="el-tor"/g)).toHaveLength(2);
    expect(svg).toContain('class="el-halbzeit"');
  });

  it('kommt ohne Halbzeit aus', () => {
    expect(einsatzleiste({ phasen: [], tore: [] }, 600)).not.toContain('el-halbzeit');
  });
});

describe('Wurfbild', () => {
  const b = (tore: number, wuerfe: number): { tore: number; wuerfe: number } => ({ tore, wuerfe });
  const svg = wurfbildFeld({
    positionen: { 1: b(1, 2), 2: b(0, 0), 3: b(3, 5), 4: b(0, 0), 5: b(0, 1), 6: b(2, 2), 7: b(1, 1) },
    siebenmeter: b(0, 0),
    ohnePosition: b(0, 0),
  });

  it('setzt je Feldposition einen Kreis, ohne Wurf einen leeren', () => {
    expect(svg).toContain('class="diagramm wurfbild"');
    expect(svg.match(/class="wb-wurf"/g)).toHaveLength(4);
    expect(svg.match(/class="wb-leer"/g)).toHaveLength(2);
  });

  it('beschriftet mit Tore/Würfe und dem Kurznamen der Position', () => {
    expect(svg).toContain('>3/5<');
    expect(svg).toContain('>RM<');
    expect(svg).toContain('>Kreis<');
    expect(svg).toContain('<title>Rückraum Mitte: 3 Tore aus 5 Würfen (60 %)</title>');
    expect(svg).toContain('<title>Rechtsaußen: 0 Tore aus 1 Wurf (0 %)</title>');
  });

  it('zeichnet den Kreis mit den meisten Würfen am größten', () => {
    const radien = [...svg.matchAll(/class="wb-wurf" cx="[\d.]+" cy="[\d.]+" r="([\d.]+)"/g)].map((m) => Number(m[1]));
    expect(Math.max(...radien)).toBe(radien[1]);
  });
});

describe('Spielzugbalken', () => {
  const KEINE = { tor: 0, siebenmeter: 0, fehlwurf: 0, ballverlust: 0, technischerFehler: 0, offen: 0 };
  const LISTE = [{ nummer: 2, name: 'Kreuz <Mitte>' }, { nummer: 5, name: 'Ein sehr langer Name für einen Spielzug' }];
  const svg = spielzugbalken([
    { spielzug: 2, anzahl: 4, erfolge: 3, ausgaenge: { ...KEINE, tor: 3, fehlwurf: 1 } },
    { spielzug: 5, anzahl: 2, erfolge: 0, ausgaenge: { ...KEINE, offen: 2 } },
  ], LISTE);

  it('zeichnet ein Segment je vorkommendem Ausgang, seine Länge folgt der Anzahl', () => {
    const breite = (klasse: string): number => Number(svg.match(new RegExp(`<rect class="${klasse}"[^>]*width="([\\d.]+)"[^>]*><title>`))![1]);
    expect(svg.match(/<title>[^<]*: \d+× /g)).toHaveLength(3);
    expect(breite('sz-tor')).toBeCloseTo(3 * breite('sz-fehlwurf') + 4, 0);
  });

  it('nennt rechts die Erfolge von allen Ansagen', () => {
    expect(svg).toContain('>3 von 4<');
    expect(svg).toContain('>0 von 2<');
  });

  it('erklärt nur die Farben, die vorkommen', () => {
    expect(svg).toContain('>Tor</text>');
    expect(svg).toContain('>ohne erfasstes Ende</text>');
    expect(svg).not.toContain('Ballverlust');
  });

  it('entschärft Namen und kürzt lange, nennt sie aber beim Zeigen ganz', () => {
    expect(svg).toContain('Kreuz &lt;Mitte&gt;');
    expect(svg).toContain('Ein sehr langer Name…');
    expect(svg).toContain('<title>5 Ein sehr langer Name für einen Spielzug</title>');
  });
});
