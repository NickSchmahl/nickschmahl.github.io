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
   Siebenmeter geworfen hat. Der Bericht kann hier falsch sein oder etwas
   weglassen (Beispiel: eine eigene Auszeit kurz vor Schluss fehlte im Bericht,
   ein verworfener Siebenmeter war dort der falschen Spielerin zugeordnet).
3. **Der Spielbericht** gilt für Spielstand, Torschützinnen, Zeitstrafen beider
   Mannschaften und Auszeiten des Gegners.

Ein eigenes Ereignis wird nie nur deshalb gelöscht oder umgedeutet, weil es im
Bericht fehlt. Dann gilt: nachfragen, und bis zur Antwort bleibt es stehen.

## Ablauf

1. **Dateien finden.** Die Spieldatei liegt meist in `~/Downloads`. Den Katalog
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
8. **Notizen.** Die verbliebenen Notizen auf Rechtschreibung korrigieren, ohne
   den Inhalt zu ändern, und sie dem Trainer als Tabelle auflisten: Zeit, Text
   und ein sachlicherer Vorschlag. Ob umformuliert oder gestrichen wird,
   entscheidet der Trainer.

## Muster: Notiz oder Abweichung → Korrektur

| Befund | Korrektur |
|---|---|
| „X war für Y drauf" beim Siebenmeter, X nicht auf dem Feld | `W Y→X` direkt vor dem Siebenmeter, `W X→Y` direkt danach, beide mit derselben `t` |
| „für den Siebenmeter war <andere Torhüterin> drin" | Torwartwechsel vor dem `GS`/`PS` und zurück danach |
| „eigentlich A statt B" bei einem Wechsel | im ersten `W` die Nummer tauschen, den nachgeschobenen Reparaturwechsel löschen |
| „das war ein Gegenstoß" | `T`→`TG` bzw. `F`→`FG` (oder Position 7) |
| „Wurf von Mitte/links/…" | `pos` ergänzen (1 LA, 2 RL, 3 RM, 4 RR, 5 RA, 6 Kreis, 7 Gegenstoß) |
| „die Verwarnung war eine Zeitstrafe" | `V`→`Z` |
| Verwarnung **und** Zeitstrafe für dieselbe Spielerin kurz hintereinander, im Bericht nur 2 Min | `V`→`Z` zur früheren Zeit, das spätere `Z` löschen |
| Rückkehr nach einer Zeitstrafe fehlt (Spielerin taucht später wieder auf) | `I` zur Zeit Strafbeginn + 120 s, als Annahme nennen |
| Aktion einer Spielerin direkt **vor** ihrem Einwechsel | Wechsel vor die Aktion ziehen, mit der `t` der Aktion |
| „Auszeit Gegner" als Notiz + `US` | `US` → `GAZ`, Notiz löschen |
| Zeitstrafe des Gegners im Bericht, im Log keine | `GZ` zur passenden Zeit ergänzen |
| „Uhr vergessen anzumachen" | `U` mit der richtigen Zeit vor dem `UL` einfügen, `t` aller folgenden Ereignisse bis zur nächsten `U` um den Versatz erhöhen; ein versehentliches `US`/`UL`-Paar löschen |
| Verwarnung gegen einen Offiziellen | bleibt Notiz, dafür gibt es keinen Code |
| Gegnerische Verwarnungen | werden nicht erfasst |

## Regeln für die Datei

- Zeile 1 ist der Kopf (`kopf`, `gegner`, `datum`, `kader`) und bleibt, wie sie ist.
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
- keine Hinweise zur Feldbesetzung oder zu Zeitstrafen mehr kommen („steht nicht
  auf dem Feld", „sitzt eine Zeitstrafe ab", „mehr als sieben"). Übrig bleiben
  darf nur „Die Uhr steht" bei Siebenmetern oder nachgetragenen Würfen,
- die Siebenmeterbilanz jeder Spielerin stimmt, nach Bericht oder nach der
  Ansage des Trainers,
- sich die Einsatzzeiten nur dort ändern, wo es eine Korrektur erklärt.

## Format der Änderungsliste

1. Ein Satz zum Ergebnis: Endstand nach dem Abspielen, Datei, Hinweise.
2. **Nach deinen Notizen**: eine Zeile je Änderung, mit Logzeit.
3. **Nach dem Spielbericht**: eine Zeile je Änderung, mit Berichtszeit.
4. **Nicht geändert**: wo der Bericht vom Log abweicht und das Log bleibt, und
   welche Notizen stehen geblieben sind.
5. **Annahmen**: alles, was weder Notiz noch Bericht belegen. Gibt es eine
   offene Entscheidung, stellst du dazu genau eine Frage.
