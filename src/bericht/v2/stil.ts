import { alsDatum } from '../html';

/**
 * CSS der zweiten Berichtsfassung, als Text wie bei Version 1. Alles hängt an
 * `.bericht2`, Farben kommen nur aus `src/design/tokens.css`. In der App liegt
 * immer nur das CSS der gewählten Fassung im Kopf, denn beide setzen `@page`.
 */
export const BERICHT2_CSS = `
.bericht2 { container: bericht2 / inline-size; max-width: 60rem; margin: 0 auto; padding: 1rem 1.25rem 2rem; color: var(--schrift); font: 15px/1.45 var(--familie-text); }
.bericht2 *, .bericht2 { box-sizing: border-box; }
.bericht2 h1, .bericht2 h2, .bericht2 .nr, .bericht2 .endstand { font-family: var(--familie-zahl); }
.bericht2 .kopf { display: flex; flex-wrap: wrap; align-items: center; gap: .5rem 1.4rem; margin-bottom: 14px; }
.bericht2 .endstand { font-size: 76px; line-height: .85; font-weight: 700; font-variant-numeric: tabular-nums; }
.bericht2 .wer { flex: 1; min-width: 14rem; }
.bericht2 h1 { margin: 0; font-size: 28px; line-height: 1.05; }
.bericht2 .wer p { margin: 3px 0 0; color: var(--gedaempft); }
.bericht2 .kopf .logo { font-size: 11px; }
.bericht2 .abschnitt { margin: 0 0 14px; padding: 14px 16px; background: var(--flaeche); border-radius: 10px; }
.bericht2 h2 { margin: 0 0 8px; font-size: 21px; line-height: 1.1; font-weight: 700; }
.bericht2 .fein { margin: 8px 0 0; font-size: 12.5px; color: var(--gedaempft); }
.bericht2 .unterzeile { margin: -5px 0 10px; font-size: 13.5px; color: var(--gedaempft); }

.bericht2 .legende { display: flex; flex-wrap: wrap; gap: 2px 14px; margin: 0 0 8px; padding: 0; list-style: none; font-size: 12.5px; color: var(--gedaempft); }
.bericht2 .legende li { display: flex; align-items: center; gap: 5px; }
.bericht2 .bzeile { display: grid; grid-template-columns: 11rem minmax(0, 1fr) 6rem; gap: 10px; align-items: center; padding: 4px 0; font-size: 14px; break-inside: avoid; }
.bericht2 .bz-kopf { overflow-wrap: anywhere; line-height: 1.25; }
.bericht2 .bz-kopf .nr { display: inline-block; min-width: 16px; font-size: 17px; }
.bericht2 .bz-ende { text-align: right; font-variant-numeric: tabular-nums; }
.bericht2 .bz-ende small { display: block; line-height: 1.2; }
.bericht2 .balken { display: block; }
.bericht2 .segment { width: calc(100% - 2px); }
.bericht2 .wert { fill: var(--spielzug-schrift); font: 700 15px var(--familie-zahl); }
.bericht2 .wert.t-offen { fill: var(--schrift); }

.bericht2 .kurve { display: block; }
.bericht2 .vk-raster { stroke: var(--rand); }
.bericht2 .vk-null { stroke: var(--gedaempft); }
.bericht2 .vk-linie { fill: none; stroke: var(--schrift); stroke-width: 2; stroke-linejoin: round; }
.bericht2 .vk-plus { fill: var(--gut-flaeche); }
.bericht2 .vk-minus { fill: var(--gegner); fill-opacity: .25; }
.bericht2 .vk-achse { fill: var(--gedaempft); font-size: 12px; }
.bericht2 .vk-marke { fill: var(--schrift); font-size: 13px; font-weight: 600; }
.bericht2 .vk-achse, .bericht2 .vk-marke { stroke: var(--flaeche); stroke-width: 3px; paint-order: stroke; }
.bericht2 .vk-punkt { fill: var(--schrift); stroke: var(--flaeche); stroke-width: 2; }
.bericht2 .vk-halbzeit { stroke: var(--gedaempft); stroke-dasharray: 4 3; }
.bericht2 .vk-auszeit { fill: var(--akzent); }
.bericht2 .vk-gegnerauszeit { fill: var(--flaeche); stroke: var(--gedaempft); stroke-width: 1.5; }
.bericht2 .vk-unterzahl { fill: var(--schlecht); }
.bericht2 .vk-ueberzahl { fill: var(--gut); }
.bericht2 .vk-notiz circle { fill: var(--schrift); }
.bericht2 .vk-notiz text { fill: var(--flaeche); font: 700 12px var(--familie-zahl); }
.bericht2 .phasen { display: flex; gap: 2px; margin-top: 4px; }
.bericht2 .phase { flex: 1 1 0; min-width: 0; padding: 4px 0; text-align: center; line-height: 1.2; background: var(--flaeche-2); border-radius: 3px; }
.bericht2 .phase b { display: block; font-family: var(--familie-zahl); font-size: 19px; }
.bericht2 .phase small { font-size: 11.5px; }
.bericht2 .phase-wir { box-shadow: inset 0 -3px var(--gut); }
.bericht2 .phase-gegner { box-shadow: inset 0 -3px var(--gegner); }
.bericht2 .spalten { display: grid; grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr)); gap: 4px 24px; margin-top: 10px; font-size: 13.5px; }
.bericht2 .notizen, .bericht2 .saetze { margin: 0; padding: 0; list-style: none; counter-reset: notiz; }
.bericht2 .notizen li, .bericht2 .saetze li { margin: 2px 0; }
.bericht2 .notizen li { position: relative; padding-left: 24px; counter-increment: notiz; overflow-wrap: anywhere; }
.bericht2 .notizen li::before { content: counter(notiz); position: absolute; left: 0; top: 2px; width: 16px; height: 16px; border: 1.5px solid var(--schrift); border-radius: 50%; font: 700 11px/13px var(--familie-zahl); text-align: center; }

.bericht2 .f-tor, .bericht2 .f-gehalten { fill: var(--spielzug-tor); }
.bericht2 .f-siebenmeter { fill: var(--spielzug-siebenmeter); }
.bericht2 .f-fehlwurf, .bericht2 .f-daneben { fill: var(--spielzug-fehlwurf); }
.bericht2 .f-ballverlust, .bericht2 .f-ballgewinn { fill: var(--spielzug-ballverlust); }
.bericht2 .f-technischerFehler { fill: var(--spielzug-fehler); }
.bericht2 .f-offen { fill: var(--rand); }

.bericht2 .seitentitel { margin: 26px 0 12px; font-size: 30px; line-height: 1; font-weight: 700; }
.bericht2 .legende-titel { color: var(--schrift); font-weight: 600; }
.bericht2 .legende + .legende { margin-top: -4px; }
.bericht2 .f-gegentor { fill: var(--gegner); }
.bericht2 .f-halbzeit1 { fill: var(--halbzeit-1); }
.bericht2 .f-halbzeit2 { fill: var(--halbzeit-2); }
.bericht2 .wert.t-halbzeit1 { fill: var(--schrift); }
.bericht2 .wert.t-gegentor { fill: var(--gegner-schrift); }
.bericht2 small { font-family: var(--familie-text); font-size: 12px; font-weight: 400; color: var(--gedaempft); }

.bericht2 .raster { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 14px; margin-bottom: 14px; }
.bericht2 .raster > .abschnitt { margin: 0; }
.bericht2 .breit { grid-column: 1 / -1; }
.bericht2 .schmal .bzeile { grid-template-columns: 6.8rem minmax(0, 1fr) 1.5rem; gap: 8px; }
.bericht2 .wurfbild { display: block; max-width: 30rem; margin: 0 auto; }
.bericht2 .wb-feld { fill: var(--flaeche-2); }
.bericht2 .wb-torraum { fill: var(--feld-hell); }
.bericht2 .wb-freiwurf { fill: none; stroke: var(--gedaempft); stroke-width: 2; stroke-dasharray: 8 6; }
.bericht2 .wb-gehaeuse { fill: none; stroke: var(--gedaempft); stroke-width: 3; }
.bericht2 .wb-grund { fill: var(--flaeche); }
.bericht2 .wb-ring { fill: none; stroke-width: 8; }
.bericht2 .wb-tor { stroke: var(--spielzug-tor); }
.bericht2 .wb-fehlwurf { stroke: var(--spielzug-fehlwurf); }
.bericht2 .wb-wert { fill: var(--schrift); font: 700 22px var(--familie-zahl); }
.bericht2 .wb-name { fill: var(--gedaempft); font-size: 18px; }

.bericht2 .person { display: grid; grid-template-columns: 8.4rem minmax(0, 1fr) 3.4rem 3.1rem 3.8rem; gap: 0 10px; align-items: center; border-top: 1px solid var(--rand); break-inside: avoid; }
.bericht2 .person-name { display: flex; gap: 8px; align-items: center; min-width: 0; line-height: 1.15; }
.bericht2 .person-name > span { min-width: 0; overflow-wrap: anywhere; }
.bericht2 .person-name .nr { min-width: 24px; font-size: 22px; }
.bericht2 .person-name small, .bericht2 .person-wert small { display: block; }
.bericht2 .person-name small { white-space: nowrap; }
.bericht2 .person-wert { text-align: right; font-size: 14px; line-height: 1.15; font-variant-numeric: tabular-nums; }
.bericht2 .person-wert b { font-family: var(--familie-zahl); font-size: 18px; }
.bericht2 .person-kopf { border: 0; align-items: end; font-size: 12px; color: var(--gedaempft); break-after: avoid; }
.bericht2 .person-kopf > div { text-align: right; }
.bericht2 .person-kopf > div:first-child { text-align: left; }
.bericht2 .person + .person-kopf { margin-top: 8px; }
.bericht2 .minuten { position: relative; height: 17px; }
.bericht2 .minuten span { position: absolute; transform: translateX(-50%); }
.bericht2 .spur { display: block; overflow: visible; }
.bericht2 .spur-grund { fill: var(--flaeche-2); }
.bericht2 .spur-feld { fill: var(--einsatz); }
.bericht2 .spur-strafe { fill: var(--schlecht); }
.bericht2 .spur-halbzeit { stroke: var(--gedaempft); stroke-dasharray: 4 3; }
.bericht2 .marke { stroke: var(--flaeche); stroke-width: 1.2; }
.bericht2 .m-tor, .bericht2 .m-parade { fill: var(--spielzug-tor); }
.bericht2 .m-ballgewinn, .bericht2 .m-ballverlust { fill: var(--spielzug-ballverlust); }
.bericht2 .m-siebenmeterGeholt, .bericht2 .m-siebenmeterVerursacht { fill: var(--spielzug-siebenmeter); }
.bericht2 .m-fehlwurf { stroke: var(--spielzug-fehlwurf); stroke-width: 2.6; stroke-linecap: round; }
.bericht2 .m-technischerFehler { fill: var(--spielzug-fehler); }
.bericht2 .m-verwarnung { fill: var(--karte); }
.bericht2 .m-disqualifikation { fill: var(--schlecht); }
.bericht2 .m-gegentor { fill: var(--gegner); }
.bericht2 .m-nebensache { fill: var(--nebensache); }
.bericht2 details { grid-column: 2 / -1; margin: 0 0 6px; font-size: 13px; color: var(--gedaempft); }
.bericht2 summary { cursor: pointer; }
.bericht2 details ul { columns: 2; margin: 4px 0; padding: 0; list-style: none; }
.bericht2 details span { display: inline-block; width: 3em; font-variant-numeric: tabular-nums; }
.bericht2 details em { font-style: normal; }

.bericht2 table { width: 100%; border-collapse: collapse; font-size: 14px; }
.bericht2 .situationen th { text-align: left; font-size: 12.5px; font-weight: 400; color: var(--gedaempft); }
.bericht2 .situationen td { width: 33%; padding: 6px 6px 6px 0; border-top: 1px solid var(--rand); }
.bericht2 .situationen small { display: block; }
.bericht2 .situationen b { font-variant-numeric: tabular-nums; }
.bericht2 .wurfpunkte { display: inline-flex; flex-wrap: wrap; gap: 1px; max-width: 150px; margin-right: 6px; vertical-align: -2px; }
.bericht2 .hohl { fill: none; stroke: var(--gedaempft); stroke-width: 1.3; }
.bericht2 .besetzungen th { padding: 0 1px 4px; vertical-align: bottom; font-size: 12px; font-weight: 400; color: var(--gedaempft); }
.bericht2 .besetzungen th span { display: inline-block; max-height: 9em; overflow: hidden; writing-mode: vertical-rl; transform: rotate(180deg); }
.bericht2 .besetzungen th b { display: block; font: 700 16px var(--familie-zahl); color: var(--schrift); }
.bericht2 .besetzungen td { padding: 4px 1px; border-top: 1px solid var(--rand); text-align: center; }
.bericht2 .besetzungen svg { vertical-align: middle; }
.bericht2 .besetzungen .rechts { padding-left: 8px; text-align: right; font-variant-numeric: tabular-nums; }
.bericht2 .bs-da { fill: var(--gegner); }
.bericht2 .bs-neu { fill: var(--akzent); }
.bericht2 .bs-weg { fill: var(--rand); }
.bericht2 .bs-null { stroke: var(--gedaempft); }
.bericht2 .bs-wert { fill: var(--schrift); font-size: 12px; }

@container bericht2 (max-width: 640px) {
  .bericht2 .endstand { font-size: 64px; }
  /* Das Logo bringt sein display als Inline-Stil mit. */
  .bericht2 .kopf .logo { display: none !important; }
  .bericht2 .wer { flex-basis: 100%; }
  .bericht2 .bz-ende small { display: inline; margin-left: 4px; }
  .bericht2 .phase small { font-size: 10.5px; }
  .bericht2 .einheit { display: none; }
  .bericht2 .abschnitt { padding: 12px; }
  .bericht2 .raster { grid-template-columns: minmax(0, 1fr); }
  .bericht2 .bzeile, .bericht2 .schmal .bzeile { grid-template-columns: minmax(0, 1fr) auto; gap: 0 10px; }
  .bericht2 .bz-mitte { grid-column: 1 / -1; grid-row: 2; }
  .bericht2 .person { grid-template-columns: minmax(0, 1fr) 3.2rem 2.9rem 3.8rem; padding: 6px 0 0; }
  .bericht2 .person .spur { grid-column: 1 / -1; grid-row: 2; }
  .bericht2 .person details { grid-column: 1 / -1; grid-row: 3; }
  .bericht2 .person-kopf > :nth-child(2) { display: none; }
  .bericht2 .person-name small { display: inline-block; margin-left: 6px; }
  .bericht2 details ul { columns: 1; }
  .bericht2 .besetzungen { font-size: 12px; }
  .bericht2 .bs-punkt { width: 11px; }
  .bericht2 .besetzungen .bs-differenz { display: none; }
}

@page { size: A4; margin: 10mm 12mm 13mm; }
@media print {
  body { background: #ffffff; }
  .kopfleiste { display: none; }
  .bericht-rahmen { padding: 0; }
  /* Etwas kleiner als am Bildschirm, damit jedes Thema auf ein Blatt passt. */
  .bericht2 { max-width: none; padding: 0; zoom: .86; }
  .bericht2 .abschnitt { break-inside: avoid; }
  .bericht2 .abschnitt { padding: 0; background: none; }
  .bericht2 h2 { break-after: avoid; }
  .bericht2 .nur-schirm, .bericht2.nur-schirm { display: none; }
  .bericht2 .thema { break-before: page; }
  .bericht2 .seitentitel { margin-top: 0; }
  .bericht2 .eng .spur { margin: -4px 0; }
  .bericht2 .besetzungen td { padding: 1px; }
}
`;

/** Ein CSS-String, der auch in einem `<style>`-Element sicher steht. */
const cssText = (text: string): string =>
  `"${text.replace(/\s+/g, ' ').replace(/["\\]/g, '\\$&').replace(/</g, '\\3c ')}"`;

/**
 * Das ganze CSS für ein Spiel. Die Fußzeile steht in den Randfeldern der Seite;
 * sind auch die oberen gesetzt, lässt Chrome seine eigene Kopf- und Fußzeile
 * mit Datum und Adresse weg. Tokens gelten in Randfeldern nicht, deshalb feste Werte.
 */
export function bericht2Stil(spiel: { gegner: string; datum: string }): string {
  const schrift = 'font: 8pt Saira, sans-serif; color: #5a707c;';
  return `${BERICHT2_CSS}
@page {
  @top-left { content: ""; }
  @top-center { content: ""; }
  @top-right { content: ""; }
  @bottom-left { content: ${cssText(`Spiel gegen ${spiel.gegner} · ${alsDatum(spiel.datum)}`)}; ${schrift} }
  @bottom-right { content: "Seite " counter(page) " von " counter(pages); ${schrift} }
}
`;
}
