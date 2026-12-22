import { describe, it, expect } from 'vitest';
import { spielzugkarteHtml, spielzugleisteHtml, spielzugwahlHtml } from './spielzuege';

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

describe('Spielzugleiste', () => {
  const LISTE = [{ nummer: 1, name: 'Kreuz <Mitte>' }, { nummer: 2, name: 'Jugo' }];

  it('zeigt jeden Spielzug als Knopf mit entschärftem Namen', () => {
    const html = spielzugleisteHtml(LISTE, { jetztT: 0, gefragt: false });
    expect(html).toContain('data-aktion="spielzug" data-nr="1"');
    expect(html).toContain('Kreuz &lt;Mitte&gt;');
    expect(html.match(/data-aktion="spielzug"/g)).toHaveLength(2);
    expect(html).not.toContain('laeuft');
  });

  it('fehlt ganz, wenn es keine Spielzüge gibt', () => {
    expect(spielzugleisteHtml([], { jetztT: 0, gefragt: true, laufend: { spielzug: 3, t: 0 } })).toBe('');
  });

  it('hebt den laufenden hervor, mit der Zeit seit der Ansage', () => {
    const html = spielzugleisteHtml(LISTE, { jetztT: 118, gefragt: false, laufend: { spielzug: 2, t: 100 } });
    expect(html).toMatch(/class="spielzug laeuft"[^>]*data-nr="2"[^>]*><b>2<\/b>Jugo<time>0:18<\/time>/);
  });

  it('zeigt nach einer Uhrkorrektur rückwärts keine negative Zeit', () => {
    expect(spielzugleisteHtml(LISTE, { jetztT: 90, gefragt: false, laufend: { spielzug: 2, t: 100 } })).toContain('<time>0:00</time>');
  });

  it('nimmt einen laufenden, nicht angelegten Spielzug mit auf', () => {
    const html = spielzugleisteHtml(LISTE, { jetztT: 100, gefragt: false, laufend: { spielzug: 7, t: 100 } });
    expect(html).toMatch(/class="spielzug laeuft"[^>]*data-nr="7"[^>]*><b>7<\/b>nicht angelegt/);
  });

  it('fragt nach X nach der Nummer und zeigt die getippte', () => {
    const html = spielzugleisteHtml(LISTE, { jetztT: 0, gefragt: true, gewaehlt: 1 });
    expect(html).toContain('class="spielzugleiste fragt"');
    expect(html).toMatch(/class="spielzug wahl"[^>]*data-nr="1"/);
  });
});

describe('Spielzug im Verlauf wählen', () => {
  const LISTE = [{ nummer: 1, name: 'Kreuz Mitte' }, { nummer: 2, name: 'Jugo' }];
  const e = (seq: number, typ: string, rest = {}) => ({ seq, t: seq * 10, wall: '', typ, ...rest });

  it('bietet bei einer Ansage das Ändern an und markiert den aktuellen', () => {
    const html = spielzugwahlHtml([e(1, 'X', { spielzug: 2 })], 1, LISTE);
    expect(html).toContain('Spielzug ändern');
    expect(html).toMatch(/class="nummer aktuell"[^>]*data-nr="2" title="Jugo"/);
  });

  it('bietet bei einem Abschluss ohne Ansage das Nachtragen an', () => {
    const html = spielzugwahlHtml([e(1, 'T', { spieler: 7 })], 1, LISTE);
    expect(html).toContain('Spielzug nachtragen');
    expect(html).not.toContain('aktuell');
  });

  it('zeigt bei einem Abschluss mit Ansage deren Spielzug', () => {
    const html = spielzugwahlHtml([e(1, 'X', { spielzug: 1 }), e(2, 'T', { spieler: 7 })], 2, LISTE);
    expect(html).toContain('Spielzug ändern');
    expect(html).toMatch(/class="nummer aktuell"[^>]*data-nr="1"/);
  });

  it('bleibt sonst leer: bei anderen Einträgen und ohne Spielzüge', () => {
    expect(spielzugwahlHtml([e(1, 'GT')], 1, LISTE)).toBe('');
    expect(spielzugwahlHtml([e(1, 'T', { spieler: 7 })], 1, [])).toBe('');
  });
});
