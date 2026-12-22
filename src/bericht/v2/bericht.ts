import TOKENS_CSS from '../../design/tokens.css?raw';
import { logoHtml } from '../../design/logo';
import { SCHRIFTEN_CSS } from '../../design/schriften';
import type { Spieler } from '../../domain/ereignis';
import { reduziere } from '../../domain/reduzierer';
import type { Spielbericht } from '../auswertung';
import { alsDatum, htmlEscapen } from '../html';
import { seiteAngriff } from './angriff';
import { seitePersonen } from './personen';
import { BERICHT2_CSS } from './stil';

function kopf(spiel: Spielbericht): string {
  const { toreEigen, toreGegner } = reduziere(spiel.ereignisse);
  return `<header class="kopf"><div class="endstand">${toreEigen}:${toreGegner}</div>
    <div class="wer"><h1>Spiel gegen ${htmlEscapen(spiel.gegner)}</h1><p>${alsDatum(spiel.datum)}</p></div>${logoHtml()}</header>`;
}

/** Der Bericht als HTML-Stück; die App zeigt ihn direkt, `berichtDatei2` macht eine Datei daraus. */
export function berichtHtml2(spiel: Spielbericht, kader: readonly Spieler[]): string {
  return `<article class="bericht2">
    ${kopf(spiel)}
    <p class="fein aufbau">Version 2 ist noch im Aufbau. Den vollständigen Bericht zeigt Version 1.</p>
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
${BERICHT2_CSS}
</style>
</head>
<body>
${berichtHtml2(spiel, kader)}
<footer class="bericht2 nur-schirm"><p class="fein">Erstellt mit Handball-Tracker am ${alsDatum(erstelltAm.toISOString().slice(0, 10))}</p></footer>
</body>
</html>
`;
}
