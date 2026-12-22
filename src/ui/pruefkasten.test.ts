import { describe, it, expect } from 'vitest';
import type { Ereignis } from '../domain/ereignis';
import { pruefkastenHtml } from './pruefkasten';

let n = 0;
const e = (typ: string, t: number, rest: Partial<Ereignis> = {}): Ereignis => ({ seq: ++n, t, wall: '', typ, ...rest });

describe('Prüfkasten über der Auswertung', () => {
  it('nennt Hinweise mit Zeit und dem Eintrag, um den es geht', () => {
    const html = pruefkastenHtml([e('T', 754, { spieler: 7 })]);
    expect(html).toContain('Vor dem Weitergeben prüfen');
    expect(html).toContain('<b>12:34</b> Die Uhr steht');
    expect(html).toContain('Nr. 7 steht nicht auf dem Feld');
    expect(html).toContain('Tor');
    expect(html).not.toContain('Notizen');
  });

  it('nennt Notizen mit entschärftem Text', () => {
    const html = pruefkastenHtml([e('#', 60, { text: 'War das <7>?' })]);
    expect(html).toContain('<b>01:00</b> War das &lt;7&gt;?');
    expect(html).not.toContain('Hinweise');
  });

  it('erscheint nicht, wenn es nichts zu prüfen gibt', () => {
    expect(pruefkastenHtml([e('UL', 0), e('GT', 10)])).toBe('');
  });
});
