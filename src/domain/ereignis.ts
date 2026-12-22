/** Was ein Ereignis im Zustand bewirkt. Der Reduzierer kennt nur diese Fälle. */
export type Wirkung =
  | 'wurf'
  | 'treffer'
  | 'siebenmeter_treffer'
  | 'siebenmeter_fehl'
  | 'gegentor'
  /** Wurfversuch des Gegners ohne Tor und ohne Parade: daneben, Pfosten, geblockt. */
  | 'gegnerwurf'
  | 'strafe'
  | 'karte'
  | 'wechsel'
  | 'zaehler'
  | 'uhr'
  /** Ansage eines Spielzugs; wirkt auf keine Zählung, ausgewertet wird sie in `spielzug.ts`. */
  | 'spielzug'
  /** Freitext zum Zeitpunkt; wirkt auf nichts. */
  | 'notiz'
  /** Steuert die Erfassung, etwa das Schließen der Aufstellung nach der Pause; wirkt auf keine Zählung. */
  | 'steuerung';

/** Bedeutung des Ziffernarguments hinter dem Code. */
export type Argumentart = 'position' | 'spieler' | 'zeit' | 'spielzug';

export interface Katalogeintrag {
  code: string;
  bezeichnung: string;
  wirkung: Wirkung;
  brauchtSpieler: boolean;
  argument?: Argumentart;
  /** Nur bei Wirkung 'karte' gesetzt. */
  kartenart?: 'gelb' | 'rot';
}

export interface Ereignis {
  /** Fortlaufend, bestimmt die Reihenfolge. */
  seq: number;
  /** Spielzeit in Sekunden seit Anwurf der ersten Halbzeit. */
  t: number;
  /** Echtzeit als ISO-Zeichenkette, für Nachvollziehbarkeit nach Uhrkorrekturen. */
  wall: string;
  /** Code aus dem Katalog. */
  typ: string;
  spieler?: number;
  /** Wurfposition 1..7. */
  pos?: number;
  /** Einwechselnde Trikotnummer bei 'W'. */
  ein?: number;
  /** Zielspielzeit in Sekunden bei 'U'. */
  zeit?: number;
  /** Nummer des angesagten Spielzugs bei 'X'. */
  spielzug?: number;
  /** Freitext bei einer Notiz. */
  text?: string;
}

export interface Spieler {
  nummer: number;
  name: string;
  torwart: boolean;
  /** Nur im Spieltagskader: spielt dieses eine Spiel mit, steht aber nicht im Stammkader. */
  gast?: boolean;
}

export interface Hinweis {
  /** Das Ereignis, auf das sich der Hinweis bezieht. */
  seq: number;
  text: string;
}
