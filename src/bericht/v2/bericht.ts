import TOKENS_CSS from '../../design/tokens.css?raw';
import { SCHRIFTEN_CSS } from '../../design/schriften';
import type { Spieler } from '../../domain/ereignis';
import type { Spielbericht } from '../auswertung';
import { alsDatum, htmlEscapen } from '../html';
import { seiteAngriff } from './angriff';
import { seitePersonen } from './personen';
import { ballabschnitte, spielkopf, spielverlauf } from './spielverlauf';
import { bericht2Stil } from './stil';

/** Der Bericht als HTML-Stück; die App zeigt ihn direkt, `berichtDatei2` macht eine Datei daraus. */
export function berichtHtml2(spiel: Spielbericht, kader: readonly Spieler[]): string {
  return `<article class="bericht2">
    ${spielkopf(spiel)}
    ${spielverlauf(spiel.ereignisse)}
    ${ballabschnitte(spiel.ereignisse)}
    ${seiteAngriff(spiel.ereignisse, spiel.spielzuege ?? [], kader)}
    ${seitePersonen(spiel.ereignisse, kader)}
  </article>`;
}

export function berichtDatei2(spiel: Spielbericht, kader: readonly Spieler[], erstelltAm: Date = new Date()): string {
  return `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Spiel gegen ${htmlEscapen(spiel.gegner)} · ${alsDatum(spiel.datum)}</title>
<style>
${TOKENS_CSS}
${SCHRIFTEN_CSS}
body { margin: 0; background: var(--grund); }
${bericht2Stil(spiel)}
</style>
</head>
<body>
${berichtHtml2(spiel, kader)}
<footer class="bericht2 nur-schirm"><p class="fein">Erstellt mit Handball-Tracker am ${alsDatum(erstelltAm.toISOString().slice(0, 10))}</p></footer>
</body>
</html>
`;
}
