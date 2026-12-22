import { describe, it, expect } from 'vitest';
import type { Spieler } from '../domain/ereignis';
import { spielstartHtml } from './spielstart';
import type { SpielstartAnsicht } from './spielstart';

const ALLE: Spieler[] = [
  { nummer: 4, name: 'Rheanne', torwart: false },
  { nummer: 6, name: 'Lotte', torwart: false },
  { nummer: 12, name: 'Annika', torwart: true },
  { nummer: 23, name: 'Paula', torwart: false, gast: true },
];

function ansicht(teil: Partial<SpielstartAnsicht> = {}): SpielstartAnsicht {
  return {
    gegner: '',
    datum: '2026-12-13',
    alle: ALLE,
    aufgebot: { dabei: new Set([4, 12, 23]), start: new Set([12]) },
    ...teil,
  };
}

const chips = (html: string): string[] => [...html.matchAll(/data-dabei="(\d+)"/g)].map((m) => m[1]!);
const startkacheln = (html: string): string[] => [...html.matchAll(/data-nummer="(\d+)"/g)].map((m) => m[1]!);

describe('Spielstart', () => {
  it('zeigt alle Spielerinnen als Chips, angetippt ist, wer dabei ist', () => {
    const html = spielstartHtml(ansicht());
    expect(chips(html)).toEqual(['4', '6', '12', '23']);
    expect(html).toContain('class="chip an" data-dabei="4"');
    expect(html).toContain('class="chip" data-dabei="6"');
    expect(html).toContain('Heute dabei <b>3 von 16</b>');
  });

  it('bietet für die Startaufstellung nur an, wer dabei ist', () => {
    const html = spielstartHtml(ansicht());
    expect(startkacheln(html)).toEqual(['4', '12', '23']);
    expect(html).toContain('Startaufstellung <b>1 von 7</b>');
  });

  it('kennzeichnet Gäste', () => {
    expect(spielstartHtml(ansicht())).toContain('<span class="name">Paula</span><em class="gast">Gast</em>');
  });

  it('zeigt ohne Spieltagskader einen Platzhalter statt der Startkacheln', () => {
    const html = spielstartHtml(ansicht({ aufgebot: { dabei: new Set(), start: new Set() } }));
    expect(startkacheln(html)).toEqual([]);
    expect(html).toContain('Oben antippen, wer heute dabei ist.');
  });

  it('zeigt den Knopf für die Vorbelegung nur, wenn es ein letztes Spiel gibt', () => {
    expect(spielstartHtml(ansicht())).not.toContain('id="vorbelegen"');
    const html = spielstartHtml(ansicht({ letztes: { gegner: 'Eilbek', datum: '2026-12-06', dabei: [4], start: [] } }));
    expect(html).toContain('↺ wie gegen Eilbek (6.12.)');
  });

  it('zeigt Hinweise, ohne den Start zu sperren', () => {
    const html = spielstartHtml(ansicht({ aufgebot: { dabei: new Set([4, 6]), start: new Set() } }));
    expect(html).toContain('<span class="pille warnung">Keine Torhüter:in dabei</span>');
    expect(html).not.toContain('disabled');
  });

  it('öffnet das Gastformular mit dem bisher Getippten und zeigt einen Fehler', () => {
    const html = spielstartHtml(ansicht({ gast: { nummer: '6', name: 'Mia', torwart: true }, gastFehler: 'Nr. 6 trägt schon Lotte' }));
    expect(html).toContain('id="gast-nummer" class="feld" size="4" inputmode="numeric" value="6"');
    expect(html).toContain('id="gast-torwart" type="checkbox" checked');
    expect(html).toContain('Nr. 6 trägt schon Lotte');
    expect(html).not.toContain('id="gast-oeffnen"');
  });
});
