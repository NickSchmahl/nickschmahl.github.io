import type { Spieler } from './ereignis';
import { normalisiereNummer } from './kader';

/** Mehr Spielerinnen passen nicht auf den Spielbericht. Überschreiten gibt einen Hinweis, keine Sperre. */
export const SPIELTAGSKADER_MAX = 16;

/** Wer beim letzten Spielstart dabei war und wer anfing; Grundlage der Vorbelegung. */
export interface LetztesAufgebot {
  gegner: string;
  /** ISO-Datum, JJJJ-MM-TT. */
  datum: string;
  /** Nur Spielerinnen aus dem Stammkader; Gäste gelten nur für ihr eines Spiel. */
  dabei: number[];
  start: number[];
}

export interface Aufgebot {
  dabei: Set<number>;
  start: Set<number>;
}

/**
 * Wer zu Beginn angetippt ist: das Aufgebot vom letzten Spiel, soweit die
 * Spielerinnen noch im Stammkader stehen. Ohne letztes Spiel sind alle dabei
 * und niemand in der Startaufstellung — das entspricht dem Verhalten von vorher.
 */
export function vorbelegung(stamm: readonly Spieler[], letztes?: LetztesAufgebot): Aufgebot {
  const vorhanden = new Set(stamm.map((s) => s.nummer));
  if (!letztes) return { dabei: vorhanden, start: new Set() };
  const dabei = new Set(letztes.dabei.filter((n) => vorhanden.has(n)));
  return { dabei, start: new Set(letztes.start.filter((n) => dabei.has(n))) };
}

/** Stammkader und Gäste zusammen, nach Nummer sortiert. */
export function alleSpielerinnen(stamm: readonly Spieler[], gaeste: readonly Spieler[]): Spieler[] {
  return [...stamm, ...gaeste].sort((a, b) => a.nummer - b.nummer);
}

/** Der Spieltagskader: alle, die angetippt sind. */
export function spieltagskader(alle: readonly Spieler[], dabei: ReadonlySet<number>): Spieler[] {
  return alle.filter((s) => dabei.has(s.nummer));
}

/** Wer nicht mehr dabei ist, kann auch nicht anfangen. */
export function dabeiUmschalten(aufgebot: Aufgebot, nummer: number): void {
  if (aufgebot.dabei.delete(nummer)) aufgebot.start.delete(nummer);
  else aufgebot.dabei.add(nummer);
}

/** Hinweise zum Spieltagskader. Sie halten den Spielstart nicht auf. */
export function spieltagsHinweise(kader: readonly Spieler[]): string[] {
  const hinweise: string[] = [];
  if (kader.length > SPIELTAGSKADER_MAX) {
    hinweise.push(`${kader.length} dabei – auf den Spielbericht passen ${SPIELTAGSKADER_MAX}`);
  }
  if (kader.length > 0 && !kader.some((s) => s.torwart)) hinweise.push('Keine Torhüter*in dabei');
  return hinweise;
}

export type Gastpruefung = { ok: true; gast: Spieler } | { ok: false; fehler: string };

/** Ein Gast braucht wie jede Spielerin eine freie Nummer und einen Namen. */
export function pruefeGast(
  nummerText: string,
  name: string,
  torwart: boolean,
  vergeben: readonly Spieler[],
): Gastpruefung {
  const nummer = normalisiereNummer(nummerText);
  if (nummer === undefined) return { ok: false, fehler: `„${nummerText}“ ist keine Trikotnummer` };
  if (name.trim() === '') return { ok: false, fehler: `Nr. ${nummer} hat keinen Namen` };
  const belegt = vergeben.find((s) => s.nummer === nummer);
  if (belegt) return { ok: false, fehler: `Nr. ${nummer} trägt schon ${belegt.name}` };
  return { ok: true, gast: { nummer, name: name.trim(), torwart, gast: true } };
}

/** Für die Vorbelegung des nächsten Spiels; Gäste bleiben außen vor. */
export function aufgebotMerken(gegner: string, datum: string, kader: readonly Spieler[], start: readonly number[]): LetztesAufgebot {
  return {
    gegner,
    datum,
    dabei: kader.filter((s) => !s.gast).map((s) => s.nummer),
    start: [...start],
  };
}

/** „2026-12-06“ wird „6.12.“, für den Knopf der Vorbelegung. */
export function kurzdatum(iso: string): string {
  const t = iso.match(/^\d{4}-(\d{2})-(\d{2})$/);
  return t ? `${Number(t[2])}.${Number(t[1])}.` : iso;
}
