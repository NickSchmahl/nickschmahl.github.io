import { describe, it, expect } from 'vitest';
import { spielzugkarteHtml } from './spielzuege';

describe('Karte „Spielzüge“', () => {
  it('zeigt je Spielzug Nummer und entschärften Namen zum Ändern', () => {
    const html = spielzugkarteHtml([{ nummer: '2', name: 'Kreuz "Mitte"' }]);
    expect(html).toContain('data-spielzug="nummer" data-i="0" size="4" value="2"');
    expect(html).toContain('value="Kreuz &quot;Mitte&quot;"');
    expect(html).toContain('data-spielzug-loeschen="0"');
  });

  it('kommt ohne Spielzüge ohne Tabelle aus, nur mit dem Knopf zum Hinzufügen', () => {
    const html = spielzugkarteHtml([]);
    expect(html).not.toContain('<table');
    expect(html).toContain('id="spielzug-dazu"');
  });
});
