/**
 * Die Spielzeit wird nicht getickt, sondern gerechnet: aus einem Stützpunkt
 * (Spielzeit plus zugehörige Echtzeit) und der seither vergangenen Echtzeit.
 * Dadurch kann die Anzeige beliebig oft neu zeichnen, ohne dass sich Fehler
 * aufsummieren.
 */
export interface Uhrzustand {
  laeuft: boolean;
  /** Spielzeit am Stützpunkt, in Sekunden. */
  basisT: number;
  /** Echtzeit am Stützpunkt, in Millisekunden. */
  basisWall: number;
  /** 1 = erste Halbzeit, 2 = zweite Halbzeit, danach Verlängerungen. */
  abschnitt: number;
}

export const UHR_ANFANG: Uhrzustand = { laeuft: false, basisT: 0, basisWall: 0, abschnitt: 1 };

/** Länge einer Halbzeit in Sekunden. */
export const HALBZEIT = 1800;
/** Länge eines Abschnitts der Verlängerung in Sekunden. */
export const VERLAENGERUNG = 300;

/** Spielzeit, zu der ein Abschnitt abläuft: 30:00, 60:00, danach je fünf Minuten Verlängerung. */
export function abschnittsende(abschnitt: number): number {
  if (abschnitt <= 2) return abschnitt * HALBZEIT;
  return 2 * HALBZEIT + (abschnitt - 2) * VERLAENGERUNG;
}

/**
 * Die Uhr bleibt am Ende des Abschnitts stehen: was danach noch passiert, etwa
 * ein Siebenmeter nach Ablauf der Spielzeit, bekommt das Abschnittsende als
 * Zeit. Nur wer die Uhr ausdrücklich über das Ende hinaus korrigiert hat,
 * lässt sie weiterlaufen.
 */
export function spielzeit(u: Uhrzustand, wallJetzt: number): number {
  if (!u.laeuft) return u.basisT;
  const gerechnet = u.basisT + Math.floor((wallJetzt - u.basisWall) / 1000);
  const ende = abschnittsende(u.abschnitt);
  return u.basisT <= ende ? Math.min(gerechnet, ende) : gerechnet;
}

/** Die Spielzeit des Abschnitts ist um; jetzt fehlt nur noch der Abschnittswechsel. */
export function abgelaufen(u: Uhrzustand, wallJetzt: number): boolean {
  return spielzeit(u, wallJetzt) === abschnittsende(u.abschnitt);
}

export function starten(u: Uhrzustand, wallJetzt: number): Uhrzustand {
  if (u.laeuft) return u;
  return { ...u, laeuft: true, basisT: u.basisT, basisWall: wallJetzt };
}

export function anhalten(u: Uhrzustand, wallJetzt: number): Uhrzustand {
  if (!u.laeuft) return u;
  return { ...u, laeuft: false, basisT: spielzeit(u, wallJetzt), basisWall: wallJetzt };
}

export function umschalten(u: Uhrzustand, wallJetzt: number): Uhrzustand {
  return u.laeuft ? anhalten(u, wallJetzt) : starten(u, wallJetzt);
}

/** Setzt die Spielzeit auf den an der Hallenuhr abgelesenen Wert. */
export function korrigieren(u: Uhrzustand, zielT: number, wallJetzt: number): Uhrzustand {
  return { ...u, basisT: zielT, basisWall: wallJetzt };
}

/**
 * So viele Sekunden vor dem Abschnittsende zählt ein Abschnittswechsel noch
 * als pünktlich: Wer die Uhr zum Schlusspfiff eine Spur zu früh anhält oder
 * nach einer Unterbrechung etwas zu spät wieder startet, bucht `HZ` trotzdem
 * bei 30:00 bzw. 60:00.
 */
export const ABSCHNITTSENDE_TOLERANZ = 30;

/** Die Spielzeit, die ein jetzt gebuchter Abschnittswechsel bekommt. */
export function abschnittswechselZeit(u: Uhrzustand, wallJetzt: number): number {
  const t = spielzeit(u, wallJetzt);
  const ende = abschnittsende(u.abschnitt);
  return t < ende && t >= ende - ABSCHNITTSENDE_TOLERANZ ? ende : t;
}

/** Halbzeit oder Spielende: hält an, rastet aufs Abschnittsende ein und zählt den Abschnitt hoch. */
export function abschnittWechseln(u: Uhrzustand, wallJetzt: number): Uhrzustand {
  const gestoppt = anhalten(u, wallJetzt);
  return { ...gestoppt, basisT: abschnittswechselZeit(u, wallJetzt), abschnitt: gestoppt.abschnitt + 1 };
}
