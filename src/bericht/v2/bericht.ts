import TOKENS_CSS from '../../design/tokens.css?raw';
import { logoHtml } from '../../design/logo';
import { SCHRIFTEN_CSS } from '../../design/schriften';
import type { Ereignis, Spieler } from '../../domain/ereignis';
import { reduziere } from '../../domain/reduzierer';
import { ERGEBNISSE, spielzugName, spielzugbilanz } from '../../domain/spielzug';
import type { Spielzug } from '../../domain/spielzug';
import type { Spielbericht } from '../auswertung';
import { alsDatum, htmlEscapen } from '../html';
import { balkenzeile, legende, stapelbalken } from './balken';
import { seitePersonen } from './personen';
import { BERICHT2_CSS } from './stil';
import { abschnitt } from './teile';

function kopf(spiel: Spielbericht): string {
  const { toreEigen, toreGegner } = reduziere(spiel.ereignisse);
  return `<header class="kopf"><div class="endstand">${toreEigen}:${toreGegner}</div>
    <div class="wer"><h1>Spiel gegen ${htmlEscapen(spiel.gegner)}</h1><p>${alsDatum(spiel.datum)}</p></div>${logoHtml()}</header>`;
}

/** Nur mit Ansagen — wer keine Spielzüge nutzt, sieht im Bericht nichts davon. */
function spielzugabschnitt(ereignisse: readonly Ereignis[], spielzuege: readonly Spielzug[]): string {
  const { zeilen, abgeloest } = spielzugbilanz(ereignisse);
  if (zeilen.length === 0) return '';
  const max = Math.max(...zeilen.map((z) => z.anzahl));
  const vorhanden = ERGEBNISSE.filter((e) => zeilen.some((z) => z.ausgaenge[e.art] > 0));
  const balken = zeilen.map((z) => {
    const name = spielzugName(spielzuege, z.spielzug).slice(String(z.spielzug).length + 1);
    return balkenzeile(
      `<b class="nr">${z.spielzug}</b> ${htmlEscapen(name)}`,
      stapelbalken(ERGEBNISSE.map((e) => ({ ...e, n: z.ausgaenge[e.art] })), max),
      `${z.erfolge} von ${z.anzahl}`,
    );
  });
  const abgeloestText = abgeloest.length === 0 ? ''
    : ` Durch eine weitere Ansage abgelöst und nicht mitgezählt: ${abgeloest.map((a) => `${htmlEscapen(spielzugName(spielzuege, a.spielzug))} ${a.anzahl}×`).join(', ')}.`;
  return abschnitt('Was aus den Spielzügen wurde',
    `${legende(vorhanden)}${balken.join('')}<p class="fein">Rechts: Tore und herausgeholte Siebenmeter von allen Ansagen.${abgeloestText}</p>`);
}

/** Der Bericht als HTML-Stück; die App zeigt ihn direkt, `berichtDatei2` macht eine Datei daraus. */
export function berichtHtml2(spiel: Spielbericht, kader: readonly Spieler[]): string {
  return `<article class="bericht2">
    ${kopf(spiel)}
    <p class="fein aufbau">Version 2 ist noch im Aufbau. Den vollständigen Bericht zeigt Version 1.</p>
    ${spielzugabschnitt(spiel.ereignisse, spiel.spielzuege ?? [])}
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
