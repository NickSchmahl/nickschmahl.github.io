# Spielzüge: Umsetzungsplan

**Ziel:** Spielzüge eintragen, im Spiel ansagen, im Verlauf korrigieren, im Bericht auswerten.
**Spec:** `docs/superpowers/specs/2026-12-22-spielzuege-design.md`
**Ausführung:** direkt in der Sitzung, je Aufgabe Test zuerst, `npm test` und Commit.

## Randbedingungen

- `src/domain/` kennt weder DOM noch Speicher.
- Ohne angelegte Spielzüge ändert sich an Erfassung, Bericht und Export nichts.
- Alle Diagramme sind SVG-Text, Farben kommen aus `tokens.css`.

## Aufgaben

1. **Liste und Speicher (#14).** `src/domain/spielzug.ts` (`Spielzug`, `pruefeSpielzuege`, `spielzugName`),
   `speicher.ts` (`spielzuegeSpeichern`, `spielzuegeLaden`, `Spiel.spielzuege`, Parameter in `spielAnlegen`),
   `export.ts` (Kopfzeile), Karte in `src/ui/spielzuege.ts`, eingehängt in `src/ui/kader.ts`.
2. **Regeln (#15).** Katalogeintrag `X`, `Ereignis.spielzug`, Grammatik, `ansagen()`, `laufenderSpielzug()`,
   `ansageZuAbschluss()`, `spielzugSetzen()`.
3. **Leiste und Verlauf (#15).** `spielzugleisteHtml()` in `src/ui/spielzuege.ts`, `erfassung.ts`, `verlauf.ts`,
   `klick.ts` (`pufferNachSpielzug`), Verdrahtung in `tastatur.ts`, `stil.css`.
4. **Bericht (#16).** `spielzugbilanz()`, `spielzugbalken()` in `diagramme.ts`, Abschnitt in `bericht/auswertung.ts`,
   Tabelle und Verlauf im Markdown, Tokens.
5. **Abschluss.** Hauptspec, Skill `spiel-nachlese`, Build, Sichtprüfung hell und dunkel.

## Worauf die Prüfung achtet

- Löschen einer Ansage oder eines Abschlusses: Die Ergebnisse stimmen danach wieder.
- Nachtragen bei einem Siebenmeter landet vor dem `SH`, die Auswahl bleibt auf derselben Zeile.
- Uhrkorrektur rückwärts zwischen Ansage und Abschluss.
- Sehr langer Name und mehr Spielzüge, als in eine Zeile passen.
- Laufender Spielzug, der nicht in der Liste steht.
