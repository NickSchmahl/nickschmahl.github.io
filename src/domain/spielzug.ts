import type { Ereignis } from './ereignis';
import { normalisiereNummer } from './kader';
import { PARADEN, findeEintrag } from './katalog';
import { neuNummerieren } from './korrektur';
import { BALLVERLUSTE, TECHNISCHE_FEHLER } from './statistik';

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

export const SPIELZUG_CODE = 'X';

/**
 * Kommt nach einem Fehlwurf so schnell wieder eine eigene Aktion, war der Ball
 * nicht beim Gegner (Abpraller, Ecke), und ihr Ergebnis zählt. In neun Spielen
 * lagen zwischen einem eigenen Tor und dem nächsten eigenen Wurf nie unter 22 Sekunden.
 */
export const ZWEITE_CHANCE_SEKUNDEN = 20;

/** Oft steht die Ansage im Log, bevor der Ballgewinn oder das Gegentor davor getippt ist. */
export const ZU_FRUEH_SEKUNDEN = 10;

export type Ausgang =
  | 'tor'
  | 'siebenmeter'
  | 'fehlwurf'
  | 'ballverlust'
  | 'technischerFehler'
  /** Ohne erfasstes Ende. */
  | 'offen'
  /** Vor dem Abschluss kam eine weitere Ansage; das Ergebnis gehört ihr. */
  | 'abgeloest';

export interface Ansage {
  /** Das `X`-Ereignis. */
  seq: number;
  t: number;
  spielzug: number;
  ausgang: Ausgang;
}

/** Der Ausgang, den ein eigener Abschluss ergibt; `undefined` bei allem anderen. */
function abschluss(e: Ereignis): Ausgang | undefined {
  const eintrag = findeEintrag(e.typ);
  if (!eintrag) return undefined;
  if (eintrag.wirkung === 'treffer') return 'tor';
  if (eintrag.wirkung === 'wurf') return 'fehlwurf';
  // Der Spielzug hat funktioniert, sobald der Siebenmeter gepfiffen ist.
  if (eintrag.code === 'SH' || istSiebenmeterwurf(e)) return 'siebenmeter';
  if (BALLVERLUSTE.includes(eintrag.code)) return 'ballverlust';
  if (TECHNISCHE_FEHLER.includes(eintrag.code)) return 'technischerFehler';
  return undefined;
}

function istSiebenmeterwurf(e: Ereignis): boolean {
  const wirkung = findeEintrag(e.typ)?.wirkung;
  return wirkung === 'siebenmeter_treffer' || wirkung === 'siebenmeter_fehl';
}

export const istAnsage = (e: Ereignis): boolean => findeEintrag(e.typ)?.wirkung === 'spielzug';
export const istAbschluss = (e: Ereignis): boolean => abschluss(e) !== undefined;

/** Zeigt, dass der Gegner den Ball hat oder bis eben hatte. */
function istGegneraktion(e: Ereignis): boolean {
  const eintrag = findeEintrag(e.typ);
  if (!eintrag) return false;
  return eintrag.wirkung === 'gegentor' || eintrag.wirkung === 'gegnerwurf'
    || PARADEN.includes(eintrag.code) || ['SV', 'BG', 'GAZ'].includes(eintrag.code);
}

const istAbschnittswechsel = (e: Ereignis): boolean => findeEintrag(e.typ)?.code === 'HZ';

interface Zuordnung {
  ansagen: Ansage[];
  /** Die Ansage, zu der noch nichts passiert ist. */
  laufend: Ansage | undefined;
  /** Zu welcher Ansage ein Abschluss gehört, nach `seq` des Abschlusses. */
  zuAbschluss: Map<number, Ansage>;
}

function zuordnen(ereignisse: readonly Ereignis[]): Zuordnung {
  const ansagen: Ansage[] = [];
  const zuAbschluss = new Map<number, Ansage>();
  let laufend: Ansage | undefined;
  /** Die Ansage, deren Angriff nach einem Abschluss noch weitergehen kann. */
  let nachspiel: { ansage: Ansage; t: number; art: 'fehlwurf' | 'siebenmeter' } | undefined;

  for (const e of ereignisse) {
    if (istAnsage(e) && e.spielzug !== undefined) {
      if (laufend) laufend.ausgang = 'abgeloest';
      laufend = { seq: e.seq, t: e.t, spielzug: e.spielzug, ausgang: 'offen' };
      ansagen.push(laufend);
      nachspiel = undefined;
      continue;
    }

    const ausgang = abschluss(e);
    if (ausgang) {
      let ansage = laufend;
      if (!ansage && nachspiel?.art === 'siebenmeter' && istSiebenmeterwurf(e)) ansage = nachspiel.ansage;
      if (!ansage && nachspiel?.art === 'fehlwurf' && e.t - nachspiel.t <= ZWEITE_CHANCE_SEKUNDEN) ansage = nachspiel.ansage;
      laufend = undefined;
      nachspiel = undefined;
      if (!ansage) continue;
      ansage.ausgang = ausgang;
      zuAbschluss.set(e.seq, ansage);
      if (ausgang === 'fehlwurf') nachspiel = { ansage, t: e.t, art: 'fehlwurf' };
      else if (findeEintrag(e.typ)?.code === 'SH') nachspiel = { ansage, t: e.t, art: 'siebenmeter' };
    } else if (istAbschnittswechsel(e)) {
      laufend = undefined;
      nachspiel = undefined;
    } else if (istGegneraktion(e)) {
      if (laufend && e.t - laufend.t > ZU_FRUEH_SEKUNDEN) laufend = undefined;
      nachspiel = undefined;
    }
  }
  return { ansagen, laufend, zuAbschluss };
}

/** Alle Ansagen in der Reihenfolge des Logs, jede mit dem, was daraus wurde. */
export function ansagen(ereignisse: readonly Ereignis[]): Ansage[] {
  return zuordnen(ereignisse).ansagen;
}

/** Der angesagte Spielzug, solange weder Abschluss noch Ballwechsel erfasst ist. */
export function laufenderSpielzug(ereignisse: readonly Ereignis[]): { spielzug: number; t: number } | undefined {
  const { laufend } = zuordnen(ereignisse);
  return laufend && { spielzug: laufend.spielzug, t: laufend.t };
}

export function ansageZuAbschluss(ereignisse: readonly Ereignis[], seq: number): Ansage | undefined {
  return zuordnen(ereignisse).zuAbschluss.get(seq);
}

/** Wo eine vergessene Ansage hingehört: vor den Abschluss, beim Siebenmeter vor das Herausholen. */
function nachtragStelle(ereignisse: readonly Ereignis[], index: number): number {
  if (!istSiebenmeterwurf(ereignisse[index]!)) return index;
  for (let i = index - 1; i >= 0; i -= 1) {
    const e = ereignisse[i]!;
    if (findeEintrag(e.typ)?.code === 'SH') return i;
    if (istAbschluss(e) || istGegneraktion(e) || istAbschnittswechsel(e)) break;
  }
  return index;
}

/**
 * Setzt den Spielzug für einen Eintrag im Verlauf. Bei einer Ansage ändert sich
 * ihre Nummer, bei einem Abschluss die der zugehörigen Ansage; fehlt sie, wird
 * sie mit der Spielzeit des Angriffsendes nachgetragen.
 */
export function spielzugSetzen(
  ereignisse: readonly Ereignis[],
  seq: number,
  spielzug: number,
  wall: string,
): Ereignis[] {
  const index = ereignisse.findIndex((e) => e.seq === seq);
  const gewaehlt = ereignisse[index];
  if (!gewaehlt) return [...ereignisse];

  const ansageSeq = istAnsage(gewaehlt) ? seq : ansageZuAbschluss(ereignisse, seq)?.seq;
  if (ansageSeq !== undefined) return ereignisse.map((e) => (e.seq === ansageSeq ? { ...e, spielzug } : e));
  if (!istAbschluss(gewaehlt)) return [...ereignisse];

  const stelle = nachtragStelle(ereignisse, index);
  const ansage: Ereignis = { seq: 0, t: ereignisse[stelle]!.t, wall, typ: SPIELZUG_CODE, spielzug };
  return neuNummerieren([...ereignisse.slice(0, stelle), ansage, ...ereignisse.slice(stelle)]);
}

/** Was in der Auswertung eine eigene Farbe und Spalte hat, in fester Reihenfolge. */
export type Ergebnis = Exclude<Ausgang, 'abgeloest'>;

export const ERGEBNISSE: readonly { art: Ergebnis; text: string }[] = [
  { art: 'tor', text: 'Tor' },
  { art: 'siebenmeter', text: 'Siebenmeter geholt' },
  { art: 'fehlwurf', text: 'Fehlwurf' },
  { art: 'ballverlust', text: 'Ballverlust' },
  { art: 'technischerFehler', text: 'Techn. Fehler' },
  { art: 'offen', text: 'ohne erfasstes Ende' },
];

export interface Bilanzzeile {
  spielzug: number;
  /** Ansagen ohne die abgelösten. */
  anzahl: number;
  /** Tore und herausgeholte Siebenmeter. */
  erfolge: number;
  ausgaenge: Record<Ergebnis, number>;
}

export interface Spielzugbilanz {
  zeilen: Bilanzzeile[];
  abgeloest: { spielzug: number; anzahl: number }[];
}

export function spielzugbilanz(ereignisse: readonly Ereignis[]): Spielzugbilanz {
  const zeilen = new Map<number, Bilanzzeile>();
  const abgeloest = new Map<number, number>();
  for (const { spielzug, ausgang } of ansagen(ereignisse)) {
    if (ausgang === 'abgeloest') {
      abgeloest.set(spielzug, (abgeloest.get(spielzug) ?? 0) + 1);
      continue;
    }
    const z = zeilen.get(spielzug) ?? {
      spielzug, anzahl: 0, erfolge: 0,
      ausgaenge: { tor: 0, siebenmeter: 0, fehlwurf: 0, ballverlust: 0, technischerFehler: 0, offen: 0 },
    };
    z.anzahl += 1;
    z.ausgaenge[ausgang] += 1;
    if (ausgang === 'tor' || ausgang === 'siebenmeter') z.erfolge += 1;
    zeilen.set(spielzug, z);
  }
  return {
    zeilen: [...zeilen.values()].sort((a, b) => b.anzahl - a.anzahl || a.spielzug - b.spielzug),
    abgeloest: [...abgeloest].map(([spielzug, anzahl]) => ({ spielzug, anzahl })).sort((a, b) => a.spielzug - b.spielzug),
  };
}
