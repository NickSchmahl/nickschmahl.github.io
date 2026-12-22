---
name: spiel-nachlese
description: Verwenden, wenn eine exportierte Spieldatei (spiel-JJJJ-MM-TT-gegner.jsonl) nach dem Spiel korrigiert werden soll – nach den Notizen (#) im Log, nach dem offiziellen Spielbericht (PDF, z. B. ActaCompleta.pdf von handball360) oder nach Angaben des Trainers – und danach im Ordner spiele/ landen soll.
---

# Spiel-Nachlese

Eine live erfasste Spieldatei bereinigen: Notizen in Codes übersetzen, mit dem
offiziellen Spielbericht abgleichen, die Änderungen erzählen, die Datei in
`spiele/` ablegen und mit dem Reduzierer der App prüfen.

## Wer hat recht?

1. **Was der Trainer im Chat sagt**, gilt immer.
2. **Das eigene Log** gilt für alles, was unsere Mannschaft betrifft und der
   Bericht nicht sicher weiß: eigene Auszeiten, wer gewechselt hat, wer einen
   Siebenmeter geworfen hat, **und wer unsere Tore geworfen hat**. Der Trainer
   vertraut dem Kampfgericht bei den Torschützinnen nicht. Der Bericht kann hier
   falsch sein oder etwas weglassen (Beispiele: eine eigene Auszeit kurz vor
   Schluss fehlte, ein verworfener Siebenmeter war der falschen Spielerin
   zugeordnet, ein verworfener Siebenmeter des Gegners stand als unser
   Fehlwurf bei einer Spielerin, die gar nicht auf dem Feld war).
3. **Der Spielbericht** gilt für den Spielstand (Anzahl der Tore beider Seiten),
   Zeitstrafen beider Mannschaften, Auszeiten des Gegners und die vollständigen
   Namen im Kader.

Weicht eine Torschützin im Bericht vom Log ab, bleibt das Log stehen. Direkt
hinter das Tor kommt eine Notiz im festen Wortlaut:
`Laut Spielbericht war das Tor von <Name> (<Nr.>). Ich habe es anders gesehen: <Name>.`

Der Bericht trägt manchmal mehrere Ereignisse mit derselben Zeit ein (gesammelt
nachgetragen). Dann taugen weder seine Zeiten noch seine Reihenfolge für eine
Korrektur.

Ein eigenes Ereignis wird nie nur deshalb gelöscht oder umgedeutet, weil es im
Bericht fehlt. Dann gilt: nachfragen, und bis zur Antwort bleibt es stehen.

## Ablauf

1. **Dateien finden.** Die Spieldatei liegt lokal meist in `~/Downloads`, in der
   Cloud kommt sie als Upload in den Chat. Den Bericht liest du mit
   `pdftotext -layout`. Den Katalog
   der Codes liest du jedes Mal frisch in `src/domain/katalog.ts`, weil er wächst.
   Wie die Wirkungen gezählt werden, steht in `src/domain/reduzierer.ts`.
2. **Original abspielen** (siehe „Prüfen"). Jeder Hinweis des Reduzierers ist ein
   Kandidat für eine Korrektur.
3. **Notizen übersetzen.** Für jede `#`-Notiz das passende Ereignis ändern,
   ergänzen oder löschen (Muster siehe unten).
4. **Mit dem Bericht abgleichen.** Für jede Halbzeit Tor für Tor: Zeit, Stand und
   Schützin, Siebenmeter (Tor und Fehlwurf), Zeitstrafen, Verwarnungen und
   Auszeiten. Die Logzeit liegt meist ein paar Sekunden neben der Berichtszeit.
   Ein Versatz, der plötzlich springt und dann konstant bleibt, bedeutet, dass
   die Uhr stand oder vergessen wurde.
5. **Änderungen anwenden.** Dafür `korrektur.mjs` aus diesem Ordner in das
   Scratchpad kopieren, den Block mit den Korrekturen ausfüllen und ausführen.
   Die Eingabedatei in `~/Downloads` bleibt unangetastet.
6. **Prüfen.** Mit `pruefung.vorlage`, siehe unten.
7. **Erzählen, dann ablegen.** Die Änderungsliste schreibst du im Format unten.
   Die Datei kommt nach `spiele/<gleicher Dateiname>.jsonl`. Steht dort schon
   eine Datei, schaust du sie dir vorher an. `spiele/` ist per git ignoriert,
   also wird nichts committet.
8. **Notizen.** In der Datei bleiben nur Notizen, die das Spielgeschehen
   beschreiben (z. B. wie ein Ballverlust zustande kam) und die
   Abweichungsnotizen zu Torschützinnen. Alles andere kommt raus:
   - **Ideen für die App** und **Fehler der App** (Neuladen, Uhr, Anzeige)
     werden GitHub-Issues im Repo. Vorher die offenen Issues auf Dubletten
     prüfen. Jedes Issue nennt Spiel, Logzeit und die Beobachtung, bei Fehlern
     mit Ursache aus dem Code und einer kurzen Einschätzung des Aufwands. Die
     Notiz wird danach gelöscht.
   - **Notizen zur Uhr oder Bedienung**, deren Inhalt in der Korrektur steckt,
     werden gelöscht.
   - **Vage Vermutungen** („war vielleicht auch 5") schlägst du zum Streichen
     vor; eine Vermutung ändert kein Ereignis.

   Die verbliebenen Notizen korrigierst du auf Rechtschreibung, ohne den Inhalt
   zu ändern, und listest sie dem Trainer als Tabelle auf: Zeit, Text und ein
   sachlicherer Vorschlag. Ob umformuliert oder gestrichen wird, entscheidet der
   Trainer.

## Muster: Notiz oder Abweichung → Korrektur

| Befund | Korrektur |
|---|---|
| „X war für Y drauf" beim Siebenmeter, X nicht auf dem Feld | `W Y→X` direkt vor dem Siebenmeter, `W X→Y` direkt danach, beide mit derselben `t` |
| „für den Siebenmeter war <andere Torhüterin> drin" | Torwartwechsel vor dem `GS`/`PS` und zurück danach |
| „eigentlich A statt B" bei einem Wechsel | im ersten `W` die Nummer tauschen, den nachgeschobenen Reparaturwechsel löschen |
| „das war ein Gegenstoß" | `T`→`TG` bzw. `F`→`FG` (oder Position 7) |
| „Wurf von Mitte/links/…" | `pos` ergänzen (1 LA, 2 RL, 3 RM, 4 RR, 5 RA, 6 Kreis, 7 Gegenstoß) |
| „die Verwarnung war eine Zeitstrafe" | `V`→`Z` |
| Notiz zu einem misslungenen Zuspiel („Pass auf die Knie von Y", „X hat ihn nicht gefangen") | Fehlpass: `BVP` für die Passgeberin, nicht gefangen: `BVF` für die Fängerin; ein vorhandenes `BV` derselben Situation umschreiben statt doppelt zählen. Ist unklar, wer den Fehler gemacht hat, bleibt es beim `BV` und die Notiz bleibt stehen |
| Verwarnung **und** Zeitstrafe für dieselbe Spielerin kurz hintereinander, im Bericht nur 2 Min | `V`→`Z` zur früheren Zeit, das spätere `Z` löschen |
| Rückkehr nach einer Zeitstrafe fehlt (Spielerin taucht später wieder auf) | `I` zur Zeit Strafbeginn + 120 s, als Annahme nennen |
| Aktion einer Spielerin direkt **vor** ihrem Einwechsel | Wechsel vor die Aktion ziehen, mit der `t` der Aktion |
| „Auszeit Gegner" als Notiz + `US` | `US` → `GAZ`, Notiz löschen |
| Zeitstrafe des Gegners im Bericht, im Log keine | `GZ` zur passenden Zeit ergänzen |
| „Uhr vergessen anzumachen" | `U` mit der richtigen Zeit vor dem `UL` einfügen, `t` aller folgenden Ereignisse bis zur nächsten `U` um den Versatz erhöhen; ein versehentliches `US`/`UL`-Paar löschen |
| „das war Spielzug N", Ansage fehlt | `X` mit `"spielzug": N` direkt vor dem Abschluss einfügen, mit dessen `t`; bei `ST`/`SF` vor dem `SH` |
| „nicht Spielzug N, sondern M" | `spielzug` im `X` ändern |
| Verwarnung gegen einen Offiziellen | bleibt Notiz, dafür gibt es keinen Code |
| Gegnerische Verwarnungen | werden nicht erfasst |
| `UL` genau eine Sekunde (`wall`) vor `ST`/`SF`/`PS`/`GS`/`GSF` | hat die App beim Siebenmeter selbst nachgeholt, weil die Uhr noch stand (seit Dezember 2026); stimmt meist. Wurde der Siebenmeter erst lange nach dem Wurf eingetragen, ist die Uhr um diese Verzögerung zurück – nur korrigieren, wenn der Spielbericht es zeigt |
| `HZ` fehlt zur Halbzeit (nur eins am Spielende) | `HZ` bei genau 30:00 hinter dem Uhrstopp bzw. der `U` zur Halbzeit einfügen |
| Ereignis der ersten Halbzeit nach 30:00 (z. B. Siebenmeter nach Ablauf) | `t` auf 30:00 setzen |
| Spielende nach 60:00 (`US`/`HZ` bei 60:01) | `t` auf 60:00 setzen |
| „Die Uhr steht" bei einem Wurf | an `wall` ablesen, was passiert ist: Wurf kurz **nach** dem `US` eingetragen → nachgetragen, vor das `US` ziehen; Wurf und `UL` fast gleichzeitig (unter einer Sekunde) → der Anpfiff kam zuerst, `UL` vor den Wurf; Siebenmeter nach Ablauf der Halbzeit → vor den Uhrstopp |
| Zeitstrafe vor der Aktion eingetragen, die sie ausgelöst hat (z. B. `Z` dann `SV` derselben Spielerin) | Aktion vor die Zeitstrafe ziehen |
| Rückkehrerin nach Zeitstrafe mit falscher Nummer erfasst (`I` für jemanden, der schon drauf ist), danach Aktionen einer Spielerin „nicht auf dem Feld" | Nummer im `I` korrigieren; ein später nachgeschobenes `I` derselben Spielerin und Notizen zur Feldbesetzung löschen |
| Torwartwechsel für einen Siebenmeter ohne Rückwechsel, später Parade der „falschen" Torhüterin | Rückwechsel direkt hinter dem `GS`/`PS` ergänzen; ein späteres `W` ist dann ein echter Wechsel |

## Regeln für die Datei

- Zeile 1 ist der Kopf (`kopf`, `gegner`, `datum`, `kader`, ggf. `spielzuege`).
  `gegner`, `datum` und `spielzuege` bleiben. Der `kader` muss genau die Spielerinnen enthalten, die an diesem Tag
  dabei waren: Nummern aus dem Log, die fehlen, ergänzt du mit dem Vornamen aus
  dem Bericht (Torhüterin: wer im Log im Tor wechselt oder pariert), und
  Einträge ohne ein einziges Ereignis, die im Bericht nicht stehen, nimmst du
  raus. Gibt es einen Vornamen doppelt, bekommt die zweite den Anfangsbuchstaben
  des Nachnamens („Vanessa B."). Ein falscher Kader im Kopf deutet auf einen
  Fehler der App hin (früher: alter Kader nach dem Neuladen); dann ein Issue
  prüfen. Seit es den Spieltagskader gibt, steht im Kopf nur, wer beim
  Spielstart als dabei angetippt war. Gäste tragen `"gast": true`; das bleibt
  stehen.
- `seq` am Ende lückenlos neu vergeben. `wall` bleibt die echte Eingabezeit, eingefügte Ereignisse
  übernehmen `wall` vom Nachbarn.
- `t` eingefügter Ereignisse richtet sich nach dem Nachbarn oder nach dem Bericht.
- Notizen, deren Inhalt jetzt in Codes steckt, werden gelöscht. Beschreibende
  Notizen bleiben stehen.

## Prüfen

```bash
cp .claude/skills/spiel-nachlese/pruefung.vorlage src/zz-pruefung.test.ts
```

```bash
ALT=~/Downloads/spiel-….jsonl NEU=<scratchpad>/spiel-….jsonl npx vitest run src/zz-pruefung.test.ts
```

```bash
rm src/zz-pruefung.test.ts
```

Die Prüfung ist bestanden, wenn:
- der Endstand und der Halbzeitstand dem Bericht entsprechen,
- **gar keine Hinweise** mehr kommen, auch nicht „Die Uhr steht" (siehe Muster:
  die echten Zeitstempel in `wall` zeigen fast immer, wohin ein Ereignis gehört),
- das `HZ` der Halbzeit bei genau 30:00 steht, kein Ereignis der ersten
  Halbzeit danach und keins der zweiten davor liegt und nichts nach 60:00 kommt,
- im Kopf genau die Spielerinnen des Tages stehen und keine als „Nr. X" erscheint,
- die Siebenmeterbilanz jeder Spielerin stimmt, nach Bericht oder nach der
  Ansage des Trainers; bei den Torschützinnen gilt das Log, Abweichungen zum
  Bericht stehen als Notiz in der Datei,
- sich die Einsatzzeiten nur dort ändern, wo es eine Korrektur erklärt.

## Format der Änderungsliste

1. Ein Satz zum Ergebnis: Endstand nach dem Abspielen, Datei, Hinweise.
2. **Nach deinen Notizen**: eine Zeile je Änderung, mit Logzeit.
3. **Nach dem Spielbericht**: eine Zeile je Änderung, mit Berichtszeit.
4. **Nicht geändert**: wo der Bericht vom Log abweicht und das Log bleibt, und
   welche Notizen stehen geblieben sind.
5. **Issues**: Links zu den angelegten GitHub-Issues.
6. **Annahmen**: alles, was weder Notiz noch Bericht belegen. Gibt es eine
   offene Entscheidung, stellst du dazu genau eine Frage.
