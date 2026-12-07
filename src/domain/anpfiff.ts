import type { Ereignis } from './ereignis';
import { abgelaufen, spielzeit, starten } from './uhr';
import type { Uhrzustand } from './uhr';

/**
 * Codes, mit denen ein Siebenmeter tatsächlich geworfen wird, von uns oder vom
 * Gegner. `SH` und `SV` gehören nicht dazu: Sie halten den Pfiff fest, nicht
 * den Wurf.
 */
export const SIEBENMETER_WURF: readonly string[] = ['ST', 'SF', 'PS', 'GS', 'GSF'];

/** Zwischen Anpfiff und Wurf vergeht etwa eine Sekunde; so lange läuft die Uhr schon. */
export const ANPFIFF_VORLAUF_MS = 1000;

export interface Nachgeholt {
  /** Das Log mit dem nachgeholten `UL` am Ende. */
  ereignisse: Ereignis[];
  /** Das Ereignis selbst, mit neuer `seq` und der Spielzeit bei laufender Uhr. */
  ereignis: Ereignis;
  uhr: Uhrzustand;
}

/**
 * Ein Siebenmeter wird angepfiffen, also läuft die Uhr. Steht sie noch, weil
 * das Starten nach der Unterbrechung vergessen wurde, wird es hier nachgeholt:
 * ein `UL` zur stehenden Zeit, eine Sekunde vor dem Wurf. Nach Ablauf der
 * Spielzeit bleibt die Uhr stehen — dann folgt der Abschnittswechsel.
 */
export function anpfiffNachholen(
  ereignisse: readonly Ereignis[],
  neu: Ereignis,
  uhr: Uhrzustand,
  wallJetzt: number,
): Nachgeholt | undefined {
  if (!SIEBENMETER_WURF.includes(neu.typ.toUpperCase())) return undefined;
  if (uhr.laeuft || abgelaufen(uhr, wallJetzt)) return undefined;

  const anpfiff = wallJetzt - ANPFIFF_VORLAUF_MS;
  const ul: Ereignis = {
    seq: (ereignisse.at(-1)?.seq ?? 0) + 1,
    t: spielzeit(uhr, anpfiff),
    wall: new Date(anpfiff).toISOString(),
    typ: 'UL',
  };
  const laeuft = starten(uhr, anpfiff);
  return {
    ereignisse: [...ereignisse, ul],
    ereignis: { ...neu, seq: ul.seq + 1, t: spielzeit(laeuft, wallJetzt) },
    uhr: laeuft,
  };
}
