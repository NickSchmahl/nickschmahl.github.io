import type { Ereignis } from './ereignis';
import { PARADEN, findeEintrag } from './katalog';
import { ZUSTAND_ANFANG, schritt } from './reduzierer';
import { BALLVERLUSTE, TECHNISCHE_FEHLER } from './statistik';

/** Womit unsere Bälle enden. */
export type EigenerAusgang = 'tor' | 'fehlwurf' | 'ballverlust' | 'technischerFehler';
/** Womit die Bälle des Gegners enden; `daneben` schließt geblockte Würfe ein. */
export type GegnerAusgang = 'gegentor' | 'gehalten' | 'ballgewinn' | 'daneben';

export interface Ballausgaenge {
  eigen: Record<EigenerAusgang, number>;
  gegner: Record<GegnerAusgang, number>;
}

/** Jedes Ereignis mit dem Abschnitt, in dem es fiel; das `HZ` selbst gehört noch zum ablaufenden. */
function mitAbschnitt(ereignisse: readonly Ereignis[]): { e: Ereignis; abschnitt: number }[] {
  let z = ZUSTAND_ANFANG;
  return ereignisse.map((e) => {
    const { abschnitt } = z;
    z = schritt(z, e);
    return { e, abschnitt };
  });
}

function eigenerAusgang(typ: string): EigenerAusgang | undefined {
  const eintrag = findeEintrag(typ);
  if (!eintrag) return undefined;
  switch (eintrag.wirkung) {
    case 'treffer': case 'siebenmeter_treffer': return 'tor';
    case 'wurf': case 'siebenmeter_fehl': return 'fehlwurf';
    default:
      if (BALLVERLUSTE.includes(eintrag.code)) return 'ballverlust';
      return TECHNISCHE_FEHLER.includes(eintrag.code) ? 'technischerFehler' : undefined;
  }
}

function gegnerAusgang(typ: string): GegnerAusgang | undefined {
  const eintrag = findeEintrag(typ);
  if (!eintrag) return undefined;
  if (eintrag.wirkung === 'gegentor') return 'gegentor';
  if (eintrag.wirkung === 'gegnerwurf') return 'daneben';
  if (PARADEN.includes(eintrag.code)) return 'gehalten';
  return eintrag.code === 'BG' ? 'ballgewinn' : undefined;
}

/**
 * Index 0 ist die erste Halbzeit. Die Liste endet mit dem letzten Abschnitt, in
 * dem ein Ball gezählt wurde: Eine Notiz nach dem Schlusspfiff ist keine Verlängerung.
 */
export function ballausgaenge(ereignisse: readonly Ereignis[]): Ballausgaenge[] {
  const liste: Ballausgaenge[] = [];
  for (const { e, abschnitt } of mitAbschnitt(ereignisse)) {
    const eigen = eigenerAusgang(e.typ);
    const gegner = gegnerAusgang(e.typ);
    if (!eigen && !gegner) continue;
    while (liste.length < abschnitt) {
      liste.push({
        eigen: { tor: 0, fehlwurf: 0, ballverlust: 0, technischerFehler: 0 },
        gegner: { gegentor: 0, gehalten: 0, ballgewinn: 0, daneben: 0 },
      });
    }
    const ziel = liste[abschnitt - 1]!;
    if (eigen) ziel.eigen[eigen] += 1;
    if (gegner) ziel.gegner[gegner] += 1;
  }
  return liste;
}

const FEHLER: readonly { code: string; text: string }[] = [
  { code: 'BVP', text: 'Fehlpass' },
  { code: 'BVF', text: 'nicht gefangen' },
  { code: 'BV', text: 'sonst verloren' },
  { code: 'TA', text: 'Angriffsfoul' },
  { code: 'TS', text: 'Schritte' },
  { code: 'TD', text: 'Doppelfehler' },
  { code: 'TF', text: 'sonst. technisch' },
];

export interface Fehlerart { text: string; ersteHalbzeit: number; danach: number }

/** `verlaengert`: `danach` enthält mehr als die zweite Halbzeit. */
export function fehlerarten(ereignisse: readonly Ereignis[]): { arten: Fehlerart[]; verlaengert: boolean } {
  const gezaehlt = mitAbschnitt(ereignisse).map(({ e, abschnitt }) => ({ code: findeEintrag(e.typ)?.code, abschnitt }));
  const arten = FEHLER.map(({ code, text }) => {
    const treffer = gezaehlt.filter((x) => x.code === code);
    const ersteHalbzeit = treffer.filter((x) => x.abschnitt === 1).length;
    return { text, ersteHalbzeit, danach: treffer.length - ersteHalbzeit };
  }).filter((a) => a.ersteHalbzeit + a.danach > 0);
  return { arten, verlaengert: gezaehlt.some((x) => x.abschnitt > 2 && FEHLER.some((f) => f.code === x.code)) };
}
