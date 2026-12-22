import type { Katalogeintrag } from './ereignis';

/**
 * Der vollständige Ereigniskatalog. Neue Kategorien werden hier ergänzt, nicht
 * im Reduzierer: der kennt nur die Wirkungen.
 */
export const KATALOG: readonly Katalogeintrag[] = [
  // Wurf und Tor
  { code: 'T', bezeichnung: 'Tor', wirkung: 'treffer', brauchtSpieler: true, argument: 'position' },
  { code: 'F', bezeichnung: 'Fehlwurf', wirkung: 'wurf', brauchtSpieler: true, argument: 'position' },
  { code: 'FB', bezeichnung: 'Fehlwurf, geblockt', wirkung: 'wurf', brauchtSpieler: true, argument: 'position' },
  // Gegenstoß als Code am Ausgang; die Position steckt im Code, Position 7 hinter T/F bleibt gleichwertig.
  { code: 'TG', bezeichnung: 'Tor aus Gegenstoß', wirkung: 'treffer', brauchtSpieler: true },
  { code: 'FG', bezeichnung: 'Fehlwurf aus Gegenstoß', wirkung: 'wurf', brauchtSpieler: true },
  { code: 'A', bezeichnung: 'Assist', wirkung: 'zaehler', brauchtSpieler: true },

  // Technische Fehler
  { code: 'TF', bezeichnung: 'Technischer Fehler', wirkung: 'zaehler', brauchtSpieler: true },
  { code: 'TS', bezeichnung: 'Schrittfehler', wirkung: 'zaehler', brauchtSpieler: true },
  { code: 'TD', bezeichnung: 'Doppelfehler', wirkung: 'zaehler', brauchtSpieler: true },
  { code: 'TA', bezeichnung: 'Angriffsfoul', wirkung: 'zaehler', brauchtSpieler: true },

  // Siebenmeter
  { code: 'ST', bezeichnung: 'Siebenmeter-Tor', wirkung: 'siebenmeter_treffer', brauchtSpieler: true },
  { code: 'SF', bezeichnung: 'Siebenmeter verworfen', wirkung: 'siebenmeter_fehl', brauchtSpieler: true },
  { code: 'SH', bezeichnung: 'Siebenmeter herausgeholt', wirkung: 'zaehler', brauchtSpieler: true },
  { code: 'SV', bezeichnung: 'Siebenmeter verursacht', wirkung: 'zaehler', brauchtSpieler: true },

  // Abwehr und Ballaktionen
  { code: 'B', bezeichnung: 'Block', wirkung: 'zaehler', brauchtSpieler: true },
  { code: 'BG', bezeichnung: 'Ballgewinn', wirkung: 'zaehler', brauchtSpieler: true },
  { code: 'BV', bezeichnung: 'Ballverlust', wirkung: 'zaehler', brauchtSpieler: true },
  // Ballverluste beim Zuspiel: wer den Fehler macht, die Passgeberin oder die Fängerin.
  { code: 'BVP', bezeichnung: 'Fehlpass', wirkung: 'zaehler', brauchtSpieler: true },
  { code: 'BVF', bezeichnung: 'Ball nicht gefangen', wirkung: 'zaehler', brauchtSpieler: true },
  { code: 'N', bezeichnung: 'Neutralisierung', wirkung: 'zaehler', brauchtSpieler: true },
  { code: 'E', bezeichnung: 'Eins-gegen-eins gewonnen', wirkung: 'zaehler', brauchtSpieler: true },
  { code: 'EV', bezeichnung: 'Eins-gegen-eins verloren', wirkung: 'zaehler', brauchtSpieler: true },

  // Torwart
  { code: 'P', bezeichnung: 'Parade', wirkung: 'zaehler', brauchtSpieler: true },
  { code: 'PS', bezeichnung: 'Parade bei Siebenmeter', wirkung: 'zaehler', brauchtSpieler: true },
  { code: 'PG', bezeichnung: 'Parade beim Gegenstoß', wirkung: 'zaehler', brauchtSpieler: true },

  // Strafen
  { code: 'Z', bezeichnung: 'Zeitstrafe', wirkung: 'strafe', brauchtSpieler: true },
  { code: 'V', bezeichnung: 'Verwarnung', wirkung: 'karte', brauchtSpieler: true, kartenart: 'gelb' },
  { code: 'ZR', bezeichnung: 'Disqualifikation', wirkung: 'karte', brauchtSpieler: true, kartenart: 'rot' },
  { code: 'ZH', bezeichnung: 'Zeitstrafe herausgeholt', wirkung: 'zaehler', brauchtSpieler: true },

  // Feldbesetzung
  { code: 'W', bezeichnung: 'Wechsel', wirkung: 'wechsel', brauchtSpieler: true, argument: 'spieler' },
  { code: 'I', bezeichnung: 'Kommt aufs Feld', wirkung: 'wechsel', brauchtSpieler: true },
  { code: 'O', bezeichnung: 'Geht vom Feld', wirkung: 'wechsel', brauchtSpieler: true },

  // Gegner
  { code: 'GT', bezeichnung: 'Gegentor', wirkung: 'gegentor', brauchtSpieler: false },
  { code: 'GS', bezeichnung: 'Gegentor durch Siebenmeter', wirkung: 'gegentor', brauchtSpieler: false },
  { code: 'GSF', bezeichnung: 'Siebenmeter des Gegners verworfen', wirkung: 'gegnerwurf', brauchtSpieler: false },
  { code: 'GF', bezeichnung: 'Fehlwurf des Gegners', wirkung: 'gegnerwurf', brauchtSpieler: false },
  { code: 'GTG', bezeichnung: 'Gegentor aus Gegenstoß', wirkung: 'gegentor', brauchtSpieler: false },
  { code: 'GFG', bezeichnung: 'Fehlwurf des Gegners aus Gegenstoß', wirkung: 'gegnerwurf', brauchtSpieler: false },
  { code: 'GZ', bezeichnung: 'Zeitstrafe für den Gegner', wirkung: 'zaehler', brauchtSpieler: false },
  { code: 'GAZ', bezeichnung: 'Auszeit des Gegners', wirkung: 'uhr', brauchtSpieler: false },

  // Spielzug: die Nummer kommt aus der Liste der Mannschaft
  { code: 'X', bezeichnung: 'Spielzug', wirkung: 'spielzug', brauchtSpieler: false, argument: 'spielzug' },

  // Spielsteuerung
  { code: 'HZ', bezeichnung: 'Abschnittswechsel', wirkung: 'uhr', brauchtSpieler: false },
  { code: 'AZ', bezeichnung: 'Auszeit', wirkung: 'uhr', brauchtSpieler: false },
  { code: 'U', bezeichnung: 'Uhrkorrektur', wirkung: 'uhr', brauchtSpieler: false, argument: 'zeit' },
  { code: 'UL', bezeichnung: 'Uhr läuft', wirkung: 'uhr', brauchtSpieler: false },
  { code: 'US', bezeichnung: 'Uhr steht', wirkung: 'uhr', brauchtSpieler: false },
  { code: 'AF', bezeichnung: 'Aufstellung nach der Pause fertig', wirkung: 'steuerung', brauchtSpieler: false },

  // Notiz: kommt über die Taste #, nie über die Grammatik, die nur Buchstaben als Code kennt.
  { code: '#', bezeichnung: 'Notiz', wirkung: 'notiz', brauchtSpieler: false },
];

/** Codes, die als Parade der Torhüterin zählen. */
export const PARADEN: readonly string[] = ['P', 'PS', 'PG'];

/**
 * Frühere Codes, die alte Spieldateien noch enthalten. Sie werden verstanden
 * und gezählt wie ihr Nachfolger, tauchen aber in keiner Vorschlagsliste auf.
 */
const ALTE_CODES: Readonly<Record<string, string>> = { ZG: 'V' };

const NACH_CODE = new Map<string, Katalogeintrag>(KATALOG.map((e) => [e.code, e]));
for (const [alt, neu] of Object.entries(ALTE_CODES)) NACH_CODE.set(alt, NACH_CODE.get(neu)!);

export function findeEintrag(code: string): Katalogeintrag | undefined {
  return NACH_CODE.get(code.toUpperCase());
}

/**
 * Alle Einträge, deren Code mit dem Präfix beginnt — alphabetisch, damit die
 * Trefferliste in der Oberfläche stabil bleibt. Ein exakter Treffer ist
 * enthalten, denn `T` ist sowohl fertiger Code als auch Präfix von `TF`.
 */
export function eintraegeMitPraefix(praefix: string): Katalogeintrag[] {
  const p = praefix.toUpperCase();
  return KATALOG.filter((e) => e.code.startsWith(p)).sort((a, b) => a.code.localeCompare(b.code));
}

/** Position 7 hinter `T`, `F` oder `FB` ist der Gegenstoß — gleichwertig zu `TG`/`FG`. */
export const POSITION_GEGENSTOSS = 7;
export const GEGENSTOSS_CODES: readonly string[] = ['TG', 'FG'];

export function istGegenstoss(code: string, pos: number | undefined): boolean {
  return GEGENSTOSS_CODES.includes(code.toUpperCase()) || pos === POSITION_GEGENSTOSS;
}
