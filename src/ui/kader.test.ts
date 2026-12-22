import { describe, it, expect } from 'vitest';
import { htmlEscapen, kaderHtml, kaderZaehlen } from './kader';

describe('HTML escapen', () => {
  it('entschärft eingeschleustes Markup', () => {
    expect(htmlEscapen('<script>alert(1)</script>')).toBe('&lt;script&gt;alert(1)&lt;/script&gt;');
  });

  it('entschärft Anführungszeichen mitten im Namen', () => {
    expect(htmlEscapen('Ann"a')).toBe('Ann&quot;a');
  });

  it('entschärft kaufmännisches Und', () => {
    expect(htmlEscapen('Tom & Jerry')).toBe('Tom &amp; Jerry');
  });

  it('entschärft einfache Anführungszeichen', () => {
    expect(htmlEscapen("O'Brien")).toBe('O&#39;Brien');
  });

  it('lässt unauffällige Namen unverändert', () => {
    expect(htmlEscapen('Anna')).toBe('Anna');
  });
});

describe('Stammkader-Seite', () => {
  const zeilen = [
    { nummer: '7', name: 'Anna', torwart: false },
    { nummer: '12', name: 'Bea <b>', torwart: true },
    { nummer: '', name: '', torwart: false },
  ];

  it('zählt nur ausgefüllte Zeilen', () => {
    expect(kaderZaehlen(zeilen)).toEqual({ spielerinnen: 2, torhueterinnen: 1 });
  });

  it('stellt Speichern und Dateien in die Seitenleiste', () => {
    const html = kaderHtml({ zeilen, auswerten: true });
    const leiste = html.slice(html.indexOf('<aside class="leiste">'));
    expect(leiste).toContain('id="speichern"');
    expect(leiste).toContain('id="ausgeben"');
    expect(leiste).toContain('id="einlesen"');
    expect(leiste).toContain('id="spiel-einlesen"');
    expect(leiste).toContain('<b>2</b> Spieler:innen · <b>1</b> Torhüter:in');
  });

  it('zeigt die Spielzüge unter der Kaderliste, ihre Dateien in der Leiste', () => {
    const html = kaderHtml({ zeilen, spielzuege: [{ nummer: '2', name: 'Jugo' }] });
    const leiste = html.indexOf('<aside');
    expect(html.indexOf('value="Jugo"')).toBeGreaterThan(html.indexOf('data-feld="name" data-i="2"'));
    expect(html.indexOf('value="Jugo"')).toBeLessThan(leiste);
    expect(html.indexOf('id="spielzuege-ausgeben"')).toBeGreaterThan(leiste);
    expect(html.indexOf('id="spielzuege-einlesen"')).toBeGreaterThan(leiste);
  });

  it('bietet das Auswerten nur an, wenn es möglich ist', () => {
    expect(kaderHtml({ zeilen })).not.toContain('spiel-einlesen');
  });

  it('entschärft Namen und markiert Torhüterinnen', () => {
    const html = kaderHtml({ zeilen });
    expect(html).toContain('value="Bea &lt;b&gt;"');
    expect(html).toContain('<tr class="torwart">');
    expect(html.match(/data-loeschen=/g)).toHaveLength(3);
  });

  it('zeigt Fehler in der Leiste', () => {
    const html = kaderHtml({ zeilen, fehler: ['Nr. 7 ist doppelt'] });
    expect(html.slice(html.indexOf('<aside'))).toContain('<li>Nr. 7 ist doppelt</li>');
  });

  it('markiert offene Zeilen und die frisch einsortierte; der Haken hat in jeder Zeile seinen Platz', () => {
    const html = kaderHtml({
      zeilen: [zeilen[0]!, { ...zeilen[1]!, offen: 'geaendert' }, { ...zeilen[2]!, offen: 'neu' }],
      frisch: 0,
      meldung: 'Nr. 7 Anna einsortiert',
    });
    expect(html.match(/data-uebernehmen=/g)).toHaveLength(3);
    expect(html).toContain('<tr class="frisch">');
    expect(html).toContain('<tr class="torwart offen">');
    expect(html).toContain('<tr class="offen">');
    expect(html).toContain('✓ Nr. 7 Anna einsortiert');
  });
});
