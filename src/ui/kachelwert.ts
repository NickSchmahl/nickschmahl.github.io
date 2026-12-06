/**
 * Der vierte Wert auf der Kachel einer Feldspielerin: der Leistungsindex oder
 * das Plus/Minus. Die Wahl gilt geräteweit und überlebt das Neuladen.
 */
export type Kachelwert = 'index' | 'plusminus';

type Ablage = Pick<Storage, 'getItem' | 'setItem'>;

const SCHLUESSEL = 'handball-tracker:kachelwert';

export function anderer(w: Kachelwert): Kachelwert {
  return w === 'index' ? 'plusminus' : 'index';
}

/** Ein gesperrter oder fehlender Speicher (privates Fenster) darf die Erfassung nie aufhalten. */
export function kachelwertLaden(ablage: Ablage | undefined): Kachelwert {
  try {
    return ablage?.getItem(SCHLUESSEL) === 'plusminus' ? 'plusminus' : 'index';
  } catch {
    return 'index';
  }
}

export function kachelwertSpeichern(ablage: Ablage | undefined, w: Kachelwert): void {
  try {
    ablage?.setItem(SCHLUESSEL, w);
  } catch {
    // Dann gilt die Wahl eben nur bis zum Neuladen.
  }
}

export function lokaleAblage(): Ablage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}
