# Auswertung v2: Umsetzungsplan

**Ziel:** Ein zweiter Bericht nach Entwurf B neben dem heutigen, umschaltbar in der App.
**Spec:** `docs/superpowers/specs/2026-12-22-auswertung-v2-design.md`
**Ausführung:** direkt in der Sitzung, je Aufgabe Test zuerst, `npm test` und Commit.

## Randbedingungen

- `src/bericht/auswertung.ts`, `diagramme.ts`, `stil.ts` und ihre Tests werden nicht geändert.
- `endeT`, `verlauf` und `phasen` rechnen ohne neues Argument genau wie heute.
- `src/domain/` kennt weder DOM noch HTML. Der Bericht ist Text ohne Skript und ohne Netz.
- Farben nur aus `tokens.css`, jede in allen vier Blöcken.
- Keine echten Namen, Gegner oder Zahlen in Tests und Dokumenten.

## Aufgaben

1. **Umschalter, Balken, Farben.**
   - `src/ui/fassung.ts`: `type Fassung = 'v1' | 'v2'`, `fassungLaden(ablage)`, `fassungSpeichern(ablage, f)`,
     `fassungswahlHtml(aktuell)`. Speicher wie in `thema.ts`, auch gesperrt.
   - `src/bericht/v2/balken.ts`: `Segment { art, text, n }`, `stapelbalken(segmente, max, halb?)`,
     `legende(eintraege)`, `balkenzeile(kopf, balken, ende)`. Koordinaten in Prozent, keine `viewBox`.
   - `src/bericht/v2/bericht.ts`: `berichtHtml2(spiel, kader)`, `berichtDatei2(spiel, kader, erstelltAm?)`;
     `src/bericht/v2/stil.ts`: `BERICHT2_CSS`, Wurzelklasse `bericht2`.
   - `src/ui/auswertung.ts`: Wahl gilt für Anzeige, Datei und Druck; nur das CSS der gewählten Fassung hängt im Kopf.
   - `dateiname(spiel, endung, zusatz = '')`; Version 1 speichert HTML mit `-v1`.
2. **Seite 3.** `src/domain/aktionen.ts`: `spieleraktionen(ereignisse, nummer, torwart)`;
   `v2/spur.ts`: `spur(…)`, `spurlegende(…)`; `v2/besetzung.ts`: `vergleichbareBesetzungen(…)`, `besetzungstabelle(…)`.
3. **Seite 2.** `src/domain/ballausgang.ts`: `fehlerarten(ereignisse)`; `v2/wurfbild.ts`; `v2/angriff.ts`.
4. **Seite 1.** `ballausgang.ts`: `ballausgaenge(ereignisse)`; Überhang in `endeT` und `phasen`;
   `zahlspannen(ereignisse)`; `v2/kurve.ts` mit Spur; `v2/spielverlauf.ts` mit Kopf und Feldern.
5. **Druck und App.** `@page` mit Fußzeile, Seitenumbrüche, Seitentitel, `src/ui/pruefkasten.ts`.
   Danach ist Version 2 vorgewählt.

## Worauf die Prüfung achtet

- Gegnername mit Anführungszeichen, Backslash oder `</style>` in der Fußzeile.
- Ereignisse nach dem Schlusspfiff erzeugen keine leere dritte Halbzeit.
- Drei Aktionen in derselben halben Minute bleiben einzeln sichtbar.
- Person mit Einsatz, aber ohne Aktion, und Aktion ohne Einsatz (Wechsel nicht erfasst).
- Wechsel von Version 2 zu 1 und zurück lässt weder CSS noch Seitentitel der anderen stehen.
