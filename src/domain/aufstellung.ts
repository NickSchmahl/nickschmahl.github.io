import type { Ereignis } from './ereignis';
import { findeEintrag } from './katalog';
import { reduziere } from './reduzierer';
import { wechselrichtung } from './wechsel';

/**
 * Nach dem Abschnittswechsel bleibt die Aufstellung eine Weile offen: Wer in
 * der Pause gewechselt wurde, sieht der Trainer erst, wenn die Spielerinnen
 * auflaufen — dann läuft die Uhr oft schon. So lange zählen Wechsel zum Anpfiff.
 */
export const AUFSTELLUNG_OFFEN_SEKUNDEN = 120;

/** Schließt die Aufstellung von Hand; steht als eigener Eintrag im Log. */
export const AUFSTELLUNG_FERTIG_CODE = 'AF';

export interface OffeneAufstellung {
  /** Spielzeit des Abschnittswechsels; zu ihr zählen die Wechsel. */
  t: number;
  /** Index des `HZ`-Ereignisses im Log. */
  index: number;
}

/**
 * Ob nach dem letzten `HZ` die Aufstellung noch offen ist. Sie schließt mit
 * `AF` oder von selbst, sobald die Spielzeit zwei Minuten über den
 * Abschnittswechsel hinaus ist — ein vergessener Tastendruck darf nicht alle
 * späteren Wechsel auf den Anpfiff verlegen.
 */
export function offeneAufstellung(ereignisse: readonly Ereignis[], jetztT: number): OffeneAufstellung | undefined {
  const index = ereignisse.map((e) => e.typ.toUpperCase()).lastIndexOf('HZ');
  if (index < 0) return undefined;
  const hz = ereignisse[index]!;
  if (jetztT >= hz.t + AUFSTELLUNG_OFFEN_SEKUNDEN) return undefined;
  const geschlossen = ereignisse.slice(index + 1).some((e) => e.typ.toUpperCase() === AUFSTELLUNG_FERTIG_CODE);
  return geschlossen ? undefined : { t: hz.t, index };
}

const istWechsel = (e: Ereignis): boolean => findeEintrag(e.typ)?.wirkung === 'wechsel';

/** Die Nummer, die mit dem Wechsel aufs Feld kommt, bei gegebener Feldbesetzung. */
function kommtRein(e: Ereignis, aufDemFeld: readonly number[]): number | undefined {
  const code = e.typ.toUpperCase();
  if (code === 'I') return e.spieler;
  if (code === 'W' && e.spieler !== undefined && e.ein !== undefined) {
    return wechselrichtung(aufDemFeld, e.spieler, e.ein).rein;
  }
  if (code === 'W') return e.ein;
  return undefined;
}

export interface Einfuegung {
  ereignisse: Ereignis[];
  /** Der Eintrag wurde auf den Anpfiff verlegt. */
  zumAnpfiff: boolean;
}

/**
 * Hängt ein neues Ereignis an das Log. Ein Wechsel bei offener Aufstellung
 * kommt stattdessen direkt hinter das `HZ` und die schon dort stehenden
 * Halbzeitwechsel, mit der Zeit des Abschnittswechsels. Ausgenommen ist, wer
 * zum Abschnittswechsel noch eine Zeitstrafe absitzt: Die Rückkehr bleibt bei
 * ihrer echten Zeit, sonst bekäme die Spielerin Einsatzzeit, die sie nicht hatte.
 */
export function ereignisEinfuegen(ereignisse: readonly Ereignis[], neu: Ereignis): Einfuegung {
  const offen = istWechsel(neu) ? offeneAufstellung(ereignisse, neu.t) : undefined;
  if (!offen) return { ereignisse: [...ereignisse, neu], zumAnpfiff: false };

  let stelle = offen.index + 1;
  while (stelle < ereignisse.length && istWechsel(ereignisse[stelle]!) && ereignisse[stelle]!.t === offen.t) stelle += 1;

  const davor = ereignisse.slice(0, stelle);
  const zustand = reduziere(davor);
  const rein = kommtRein(neu, zustand.aufDemFeld);
  const sitztNoch = zustand.strafen.some((s) => s.spieler === rein && s.endeT > offen.t);
  if (sitztNoch) return { ereignisse: [...ereignisse, neu], zumAnpfiff: false };

  const verlegt = [...davor, { ...neu, t: offen.t }, ...ereignisse.slice(stelle)];
  return { ereignisse: verlegt.map((e, i) => ({ ...e, seq: i + 1 })), zumAnpfiff: true };
}
