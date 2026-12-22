import type { Ereignis, Spieler } from '../domain/ereignis';
import type { LetztesAufgebot } from '../domain/spieltag';
import type { Spielzug } from '../domain/spielzug';

export interface Spiel {
  id: string;
  gegner: string;
  /** ISO-Datum, JJJJ-MM-TT. */
  datum: string;
  ereignisse: Ereignis[];
  /**
   * Der Spieltagskader beim Spielstart. Ein fortgesetztes Spiel nimmt ihn, nicht den
   * gerade gespeicherten Kader, der inzwischen ein anderer sein kann. Fehlt bei
   * Spielständen von vor dieser Änderung.
   */
  kader?: Spieler[];
  /** Kopie der Spielzugliste vom Spielstart; fehlt, wenn es keine gab. */
  spielzuege?: Spielzug[];
}

const DB_NAME = 'handball-tracker';
const DB_VERSION = 1;
const SPEICHER_KADER = 'kader';
const SPEICHER_SPIELE = 'spiele';
const SPEICHER_META = 'meta';

let offen: Promise<IDBDatabase> | undefined;

function alsPromise<T>(anfrage: IDBRequest<T>): Promise<T> {
  return new Promise((erfuellen, ablehnen) => {
    anfrage.onsuccess = () => erfuellen(anfrage.result);
    anfrage.onerror = () => ablehnen(anfrage.error);
  });
}

/**
 * Löst erst auf, wenn die Transaktion tatsächlich committet ist — nicht schon,
 * wenn eine einzelne Anfrage erfolgreich war. `onsuccess` einer Anfrage feuert
 * laut IndexedDB-Spezifikation, bevor die Transaktion abgeschlossen ist; erst
 * `oncomplete` garantiert, dass die Daten durabel geschrieben sind.
 */
function transaktionAbschliessen(tx: IDBTransaction): Promise<void> {
  return new Promise((erfuellen, ablehnen) => {
    tx.oncomplete = () => erfuellen();
    tx.onerror = () => ablehnen(tx.error);
    tx.onabort = () => ablehnen(tx.error);
  });
}

function datenbank(): Promise<IDBDatabase> {
  if (offen) return offen;
  offen = new Promise((erfuellen, ablehnen) => {
    const anfrage = indexedDB.open(DB_NAME, DB_VERSION);
    anfrage.onupgradeneeded = () => {
      const db = anfrage.result;
      if (!db.objectStoreNames.contains(SPEICHER_KADER)) db.createObjectStore(SPEICHER_KADER);
      if (!db.objectStoreNames.contains(SPEICHER_SPIELE)) db.createObjectStore(SPEICHER_SPIELE, { keyPath: 'id' });
      if (!db.objectStoreNames.contains(SPEICHER_META)) db.createObjectStore(SPEICHER_META);
    };
    anfrage.onsuccess = () => erfuellen(anfrage.result);
    anfrage.onerror = () => ablehnen(anfrage.error);
  });
  return offen;
}

async function lesen<T>(speicher: string, schluessel: IDBValidKey): Promise<T | undefined> {
  const db = await datenbank();
  const tx = db.transaction(speicher, 'readonly');
  return alsPromise<T | undefined>(tx.objectStore(speicher).get(schluessel));
}

async function schreiben(speicher: string, wert: unknown, schluessel?: IDBValidKey): Promise<void> {
  const db = await datenbank();
  const tx = db.transaction(speicher, 'readwrite');
  const abschluss = transaktionAbschliessen(tx);
  if (schluessel === undefined) tx.objectStore(speicher).put(wert);
  else tx.objectStore(speicher).put(wert, schluessel);
  await abschluss;
}

export async function kaderSpeichern(kader: readonly Spieler[]): Promise<void> {
  await schreiben(SPEICHER_KADER, [...kader], 'aktuell');
}

export async function kaderLaden(): Promise<Spieler[]> {
  return (await lesen<Spieler[]>(SPEICHER_KADER, 'aktuell')) ?? [];
}

const SCHLUESSEL_LETZTES_AUFGEBOT = 'letztes-aufgebot';
const SCHLUESSEL_SPIELZUEGE = 'spielzuege';

export async function spielzuegeSpeichern(spielzuege: readonly Spielzug[]): Promise<void> {
  await schreiben(SPEICHER_META, [...spielzuege], SCHLUESSEL_SPIELZUEGE);
}

export async function spielzuegeLaden(): Promise<Spielzug[]> {
  return (await lesen<Spielzug[]>(SPEICHER_META, SCHLUESSEL_SPIELZUEGE)) ?? [];
}

/**
 * Legt das Spiel an und markiert es als laufend. Mit `aufgebot` wird außerdem
 * gemerkt, wer dabei war und anfing, damit das nächste Spiel damit vorbelegt ist.
 */
export async function spielAnlegen(
  gegner: string,
  datum: string,
  kader?: readonly Spieler[],
  aufgebot?: LetztesAufgebot,
  spielzuege: readonly Spielzug[] = [],
): Promise<Spiel> {
  const spiel: Spiel = { id: `${datum}-${Date.now()}`, gegner, datum, ereignisse: [] };
  if (kader) spiel.kader = [...kader];
  if (spielzuege.length > 0) spiel.spielzuege = [...spielzuege];
  const db = await datenbank();
  // Spiel-Datensatz und Laufend-Marker in einer Transaktion: entweder landen
  // beide, oder keiner — sonst wäre ein frisch angelegtes Spiel nach einem
  // Abbruch zwischen den beiden Schreibvorgängen nicht mehr auffindbar.
  const tx = db.transaction([SPEICHER_SPIELE, SPEICHER_META], 'readwrite');
  const abschluss = transaktionAbschliessen(tx);
  tx.objectStore(SPEICHER_SPIELE).put(spiel);
  tx.objectStore(SPEICHER_META).put(spiel.id, 'laufend');
  if (aufgebot) tx.objectStore(SPEICHER_META).put(aufgebot, SCHLUESSEL_LETZTES_AUFGEBOT);
  await abschluss;
  return spiel;
}

export async function letztesAufgebotLaden(): Promise<LetztesAufgebot | undefined> {
  return lesen<LetztesAufgebot>(SPEICHER_META, SCHLUESSEL_LETZTES_AUFGEBOT);
}

export async function spielLaden(spielId: string): Promise<Spiel | undefined> {
  return lesen<Spiel>(SPEICHER_SPIELE, spielId);
}

export async function ereignisAnhaengen(spielId: string, e: Ereignis): Promise<void> {
  const spiel = await spielLaden(spielId);
  if (!spiel) throw new Error(`Spiel ${spielId} ist nicht gespeichert`);
  spiel.ereignisse.push(e);
  await schreiben(SPEICHER_SPIELE, spiel);
}

export async function ereignisseErsetzen(spielId: string, ereignisse: readonly Ereignis[]): Promise<void> {
  const spiel = await spielLaden(spielId);
  if (!spiel) throw new Error(`Spiel ${spielId} ist nicht gespeichert`);
  spiel.ereignisse = [...ereignisse];
  await schreiben(SPEICHER_SPIELE, spiel);
}

export async function laufendesSpiel(): Promise<Spiel | undefined> {
  const id = await lesen<string>(SPEICHER_META, 'laufend');
  if (!id) return undefined;
  return spielLaden(id);
}

export async function spielBeenden(): Promise<void> {
  await schreiben(SPEICHER_META, undefined, 'laufend');
}

/** Nur für Tests: setzt die Datenbank zurück. */
export async function datenbankLoeschen(): Promise<void> {
  if (offen) (await offen).close();
  offen = undefined;
  await new Promise<void>((erfuellen) => {
    const anfrage = indexedDB.deleteDatabase(DB_NAME);
    anfrage.onsuccess = () => erfuellen();
    anfrage.onerror = () => erfuellen();
    anfrage.onblocked = () => erfuellen();
  });
}
