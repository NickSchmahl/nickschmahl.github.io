import { normalisiereNummer } from './kader';

export interface Spielzug {
  /** Wird im Spiel getippt: `X2` ist Spielzug 2. */
  nummer: number;
  name: string;
}

export type Spielzugzeile = { nummer: string; name: string };
export type Spielzugpruefung = { ok: true; spielzuege: Spielzug[] } | { ok: false; fehler: string[] };

export const SPIELZUG_MAX = 99;

/** Die Liste ist freiwillig: Ganz leere Zeilen werden übergangen, eine leere Liste ist gültig. */
export function pruefeSpielzuege(zeilen: readonly Spielzugzeile[]): Spielzugpruefung {
  const fehler: string[] = [];
  const spielzuege: Spielzug[] = [];
  const gesehen = new Set<number>();

  for (const zeile of zeilen) {
    const name = zeile.name.trim();
    if (zeile.nummer.trim() === '' && name === '') continue;
    const nummer = normalisiereNummer(zeile.nummer);
    if (nummer === undefined || nummer < 1 || nummer > SPIELZUG_MAX) {
      fehler.push(`Spielzug „${name || zeile.nummer}“: Die Nummer muss zwischen 1 und ${SPIELZUG_MAX} liegen`);
    } else if (name === '') {
      fehler.push(`Spielzug ${nummer} hat keinen Namen`);
    } else if (gesehen.has(nummer)) {
      fehler.push(`Spielzug ${nummer} ist doppelt vergeben`);
    } else {
      gesehen.add(nummer);
      spielzuege.push({ nummer, name });
    }
  }

  if (fehler.length > 0) return { ok: false, fehler };
  spielzuege.sort((a, b) => a.nummer - b.nummer);
  return { ok: true, spielzuege };
}

/** Eine nicht angelegte Nummer lässt sich trotzdem ansagen; sie heißt dann überall so. */
export function spielzugName(spielzuege: readonly Spielzug[], nummer: number): string {
  const s = spielzuege.find((x) => x.nummer === nummer);
  return `${nummer} ${s ? s.name : '(nicht angelegt)'}`;
}

/** Vorbelegung für eine neue Zeile: die kleinste Nummer, die noch niemand hat. */
export function naechsteFreie(zeilen: readonly Spielzugzeile[]): string {
  const belegt = new Set(zeilen.map((z) => normalisiereNummer(z.nummer)));
  let n = 1;
  while (belegt.has(n)) n += 1;
  return String(n);
}
