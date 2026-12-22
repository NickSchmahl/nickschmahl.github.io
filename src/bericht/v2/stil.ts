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
.bericht2 .aufbau { margin: 0 0 14px; }

.bericht2 .legende { display: flex; flex-wrap: wrap; gap: 2px 14px; margin: 0 0 8px; padding: 0; list-style: none; font-size: 12.5px; color: var(--gedaempft); }
.bericht2 .legende li { display: flex; align-items: center; gap: 5px; }
.bericht2 .bzeile { display: grid; grid-template-columns: 11rem minmax(0, 1fr) 6rem; gap: 10px; align-items: center; padding: 4px 0; font-size: 14px; break-inside: avoid; }
.bericht2 .bz-kopf { overflow-wrap: anywhere; line-height: 1.25; }
.bericht2 .bz-kopf .nr { display: inline-block; min-width: 16px; font-size: 17px; }
.bericht2 .bz-ende { text-align: right; font-variant-numeric: tabular-nums; }
.bericht2 .balken { display: block; }
.bericht2 .segment { width: calc(100% - 2px); }
.bericht2 .wert { fill: var(--spielzug-schrift); font: 700 15px var(--familie-zahl); }
.bericht2 .wert.t-offen { fill: var(--schrift); }
.bericht2 .f-tor { fill: var(--spielzug-tor); }
.bericht2 .f-siebenmeter { fill: var(--spielzug-siebenmeter); }
.bericht2 .f-fehlwurf { fill: var(--spielzug-fehlwurf); }
.bericht2 .f-ballverlust { fill: var(--spielzug-ballverlust); }
.bericht2 .f-technischerFehler { fill: var(--spielzug-fehler); }
.bericht2 .f-offen { fill: var(--rand); }

@container bericht2 (max-width: 640px) {
  .bericht2 .endstand { font-size: 64px; }
  /* Das Logo bringt sein display als Inline-Stil mit. */
  .bericht2 .kopf .logo { display: none !important; }
  .bericht2 .abschnitt { padding: 12px; }
  .bericht2 .bzeile { grid-template-columns: minmax(0, 1fr) auto; gap: 0 10px; }
  .bericht2 .bz-mitte { grid-column: 1 / -1; grid-row: 2; }
}

@page { size: A4; margin: 12mm; }
@media print {
  body { background: #ffffff; }
  .kopfleiste { display: none; }
  .bericht-rahmen { padding: 0; }
  .bericht2 { max-width: none; padding: 0; }
  .bericht2 .abschnitt { padding: 0; background: none; }
  .bericht2 h2 { break-after: avoid; }
}
`;
