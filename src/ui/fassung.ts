/** Welche Fassung der Auswertung gezeigt, gespeichert und gedruckt wird. */
export type Fassung = 'v1' | 'v2';

type Ablage = Pick<Storage, 'getItem' | 'setItem'>;

const SCHLUESSEL = 'handball-tracker:auswertung';
/** Bis Version 2 vollständig ist, bleibt Version 1 vorgewählt. */
const VORGABE: Fassung = 'v1';
const FASSUNGEN: readonly { fassung: Fassung; name: string }[] = [
  { fassung: 'v2', name: 'Version 2 (im Aufbau)' },
  { fassung: 'v1', name: 'Version 1' },
];

/** Ein gesperrter oder fehlender Speicher (privates Fenster) darf die Auswertung nie verhindern. */
export function fassungLaden(ablage: Ablage | undefined): Fassung {
  try {
    const wert = ablage?.getItem(SCHLUESSEL);
    return FASSUNGEN.find((f) => f.fassung === wert)?.fassung ?? VORGABE;
  } catch {
    return VORGABE;
  }
}

export function fassungSpeichern(ablage: Ablage | undefined, fassung: Fassung): void {
  try {
    ablage?.setItem(SCHLUESSEL, fassung);
  } catch {
    // Dann gilt die Wahl eben nur, bis die Auswertung geschlossen wird.
  }
}

export function fassungswahlHtml(aktuell: Fassung): string {
  const knoepfe = FASSUNGEN.map(({ fassung, name }) =>
    `<button type="button" class="knopf" data-fassung="${fassung}" aria-pressed="${fassung === aktuell}">${name}</button>`);
  return `<div class="fassungswahl" role="group" aria-label="Fassung der Auswertung">${knoepfe.join('')}</div>`;
}
