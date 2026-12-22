# Auswertung, zweite Version

Stand: 2026-12-22, umgesetzt · Entwurf: `docs/design/auswertung-v2-entwurf.html`, Richtung B ·
steht neben Version 1 aus `2026-09-13-auswertung-design.md`, die erhalten bleibt

## Warum

Der Bericht hat zwei Leser. Wer das Spiel mitschreibt, sieht ihn kurz durch und
schickt ihn dann dem Trainer. Der Trainer macht damit seine eigene Auswertung; für
ihn ist der Bericht da. Heute ist das PDF 8 Seiten lang, vieles steht doppelt, und bei
den Spieler:innen steht auf Papier nur „14 Ereignisse“.

Die Inhalte sind gut. Sie sollen klarer werden, nicht mehr.

## Ziele

- Der Trainer versteht jede Seite, ohne dass jemand etwas dazu erklärt.
- Jede Zahl steht an einer Stelle.
- Ein Spiel mit bis zu 16 eingesetzten Personen passt auf drei A4-Seiten.
- Im PDF sieht man, was jede Person wann gemacht hat.
- Handy, Bildschirm, dunkle Ansicht und PDF zeigen denselben Bericht.
- Der bisherige Bericht bleibt als Version 1 jederzeit abrufbar, auch für neue Spiele.

## Nicht-Ziele

- Vergleich mit früheren Spielen. Er ist geplant, aber später und mit Backend.
- Angriffe erkennen und auswerten (#12, #13). Der Platz dafür ist vorgesehen.
- CSV- und Markdown-Export ändern.
- Version 1 weiterentwickeln. Neue Abschnitte wie #13 kommen nur in Version 2.
- Fehler in der Erfassung finden. Dabei hilft die App, nicht der Bericht.

## Anti-Ziele

- Keine Grafik, die nur gut aussieht und die man erst entschlüsseln muss.
- Keine erzeugten Bewertungen („schwache Abwehr“). Der Bericht zeigt, der Trainer urteilt.
- Alte Spieldateien ergeben weiter einen vollständigen Bericht, in beiden Versionen.
- Version 1 darf sich durch Version 2 nicht verändern.

## Varianten

| | Vorteil | Nachteil |
|---|---|---|
| A · Zeitachse, 2 Seiten | Spielverlauf und alle Personen direkt untereinander | Seite 1 sehr dicht |
| **B · Ein Thema je Seite, 3 Seiten** | jede Frage hat ihre Seite, Platz für #13 | eine Seite mehr |
| C · Kompakt, 2 Seiten | Kennzahlen zuerst, Personen als gestapelte Balken | zeigt nicht, wann etwas war; am wenigsten Platz für #13 |

**Entschieden: B.** B wurde lokal auch mit drei echten Spielen geprüft, darunter zwei
deutliche Niederlagen und eins mit sehr vielen Wechseln. Alle ergaben drei Seiten.

## Zwei Versionen nebeneinander

Entscheidung des Nutzers: Der neue Bericht kommt als Version 2 dazu, der alte bleibt.

- Auf der Seite „Auswertung“ schaltet man zwischen „Version 2“ und „Version 1“ um. Die
  Wahl gilt für Anzeige, „Als HTML speichern“ und „Drucken“ und bleibt für das nächste
  Mal gemerkt, wie der Farbmodus.
- Version 2 ist vorgewählt.
- Beide rechnen aus demselben Ereignis-Log. Ein Wechsel ändert nie Daten, und jedes alte
  Spiel lässt sich in beiden Versionen öffnen.
- Dateien und PDFs aus Version 2 heißen wie bisher. Bei Version 1 hängt ein `-v1` am
  Namen, damit sich beide nicht überschreiben.
- Version 1 behält alles, was sie heute zeigt, auch „Punkte zum Prüfen“ im Kopf.

## Regeln für den ganzen Bericht

**Farbe heißt überall dasselbe.** Grün: gelungen, also Tor oder Parade. Ocker:
Fehlwurf. Blau: Ball gewonnen oder verloren. Rot: technischer Fehler. Lila:
Siebenmeter. Schiefergrau: der Gegner. Orange nur zum Hervorheben. Die
Zeitstrafe ist ebenfalls rot, unterscheidet sich aber durch ihre Form als Strich.

**Nie nur Farbe.** Balken tragen Zahlen, Symbole haben je Bedeutung eine eigene Form.
So bleibt ein Schwarz-Weiß-Ausdruck lesbar.

**Schrift schrumpft nicht mit.** Balken, Kurve und Spuren sind SVG ohne `viewBox` mit
Koordinaten in Prozent. Die Breite passt sich an, Schrift und Strichstärke bleiben
gleich. Nur das Wurfbild behält seine `viewBox`.

**Zahl im Segment nur, wenn sie hineinpasst.** Sonst steht sie im Tooltip und ergibt
sich aus der Zeile.

**Leeres fällt weg.** Ein Abschnitt oder eine Zeile ohne Daten erscheint nicht. Zwei
Ausnahmen bekommen einen Satz: „Kein Tor erfasst“ und „Keine Wurfpositionen erfasst“.

Alles bleibt reiner SVG- und HTML-Text ohne Skript, wie bisher.

## Seite 1: Das Spiel

**Kopf.** Endstand groß, „Sieg / Niederlage / Unentschieden gegen X“, Datum, Halbzeitstand.
Wer die Auswertung in der Pause öffnet, liest „Spiel gegen X“; die Kurve endet dann beim
letzten Ereignis, und noch nicht gespielte Felder zeigen einen Strich.

**Wie das Spiel lief.** Treppenkurve der Tordifferenz. Der Wertebereich richtet sich
nach dem Spiel, er ist nicht mehr symmetrisch.

- Größter Vorsprung und größter Rückstand stehen als Beschriftung an der Kurve
  („+6 beim 23:17“), jeweils ab zwei Toren und beim ersten Erreichen.
- Unter der Kurve liegt eine eigene Spur für Auszeiten, nummerierte Notizen sowie
  Über- und Unterzahl. Sie überdeckt nie die Kurve.
- Darunter je zehn Minuten ein Feld: Tore und Gegentore, eigene Fehler (technische
  Fehler und Ballverluste). Ab zwei Toren Unterschied ist es unten grün oder
  schiefergrau unterstrichen.
- Danach zwei Spalten: links die Notizen mit ihrer Nummer, rechts Auszeiten mit dem
  Verlauf der nächsten fünf Minuten und die längste Serie beider Seiten ab drei Toren.

**Was aus unseren Bällen wurde.** Je Halbzeit ein gestapelter Balken: Tor, Fehlwurf,
Ballverlust, technischer Fehler. Rechts „13 von 18 Würfen, 72 %“.

**Was aus den Bällen des Gegners wurde.** Gegentor, gehalten, Ball gewonnen, daneben
oder geblockt. Alle Balken beider Abschnitte haben denselben Maßstab.

| Segment | Codes |
|---|---|
| Tor | `T` `TG` `ST` |
| Fehlwurf | `F` `FB` `FG` `SF` |
| Ballverlust | `BV` `BVP` `BVF` |
| Techn. Fehler | `TF` `TS` `TD` `TA` |
| Gegentor | `GT` `GTG` `GS` |
| gehalten | `P` `PS` `PG` |
| Ball gewonnen | `BG` |
| daneben oder geblockt | `GF` `GFG` `GSF` |

Die Quoten enthalten Siebenmeter, bei uns und beim Gegner. Die bisherige „Wurfquote“
zählte bei uns nur Feldwürfe und war mit der des Gegners nicht vergleichbar.
Eine Verlängerung ergibt weitere Zeilen, benannt wie heute („3. Abschnitt“).

## Seite 2: Angriff und besondere Situationen

**Von wo wir werfen.** Spielfeld wie heute. Statt gefüllter Kreise Ringe: grün der
Anteil der Tore, ocker der Fehlwürfe, in der Mitte „4/9“. Die Fläche wächst mit der
Zahl der Würfe. Darunter die Zahl der Würfe ohne Position.

**Wie wir Bälle verlieren.** Je Art ein Balken, geteilt nach Halbzeiten: Fehlpass
(`BVP`), nicht gefangen (`BVF`), sonst verloren (`BV`), Angriffsfoul (`TA`), Schritte
(`TS`), Doppelfehler (`TD`), sonstiger technischer Fehler (`TF`). Bei einer
Verlängerung zählen weitere Abschnitte zur zweiten Halbzeit, die dann „ab 2. Halbzeit“ heißt.

**Was aus den Spielzügen wurde.** Inhalt und Regeln wie in
`2026-12-22-spielzuege-design.md`, gezeichnet mit dem neuen Balken.

**Besondere Situationen.** Eine Tabelle, wir und der Gegner nebeneinander:

- Siebenmeter und Gegenstoß: ein Punkt je Wurf, gefüllt für ein Tor, dazu „3/4“. Beim
  Siebenmeter darunter die Werfer:innen.
- Über- und Unterzahl: Tore beider Seiten, dazu Anzahl und Dauer.

**Platz für Angriffe (#13).** Kommt als letzter Abschnitt dieser Seite. Bis dahin steht
dort nichts, auch kein Hinweis. Damit nichts doppelt wird, übernimmt #13 später die
Balken auf Seite 1 („Womit unsere Angriffe enden“, dann mit „ohne erfasstes Ende“),
und auf Seite 2 stehen nur Quote, Dauer, zweite Chancen und „mit und ohne Spielzug“.

## Seite 3: Spieler:innen

**Wer wann was gemacht hat.** Eine Zeile je eingesetzter Person nach Nummer, die
Torhüter:innen darunter. Links Nummer, Name, Einsatzzeit. In der Mitte die Spielzeit
als Linie: kräftig auf dem Feld, rot während einer Zeitstrafe. Gelungenes steht über
der Linie, Misslungenes darunter.

| | Symbol | Codes |
|---|---|---|
| darüber | grüner Kreis | `T` `TG` `ST`, `P` `PS` `PG` |
| | blaues Dreieck nach oben | `BG` |
| | lila Raute | `SH` |
| | kleiner grauer Punkt | `A` `B` `E` `N` `ZH` |
| darunter | ockerfarbenes Kreuz | `F` `FB` `FG` `SF` |
| | blaues Dreieck nach unten | `BV` `BVP` `BVF` |
| | rotes Quadrat | `TF` `TS` `TD` `TA` |
| | lila Raute | `SV` |
| | kleiner grauer Punkt | `EV` |
| | gelbe oder rote Karte | `V`, `ZR` |
| | schiefergrauer Punkt, nur im Tor | Gegentor, während die Person auf dem Feld stand |

Symbole, die sich überdecken würden, rücken nach außen, bis zu drei Ebenen. Die
Legende nennt nur Symbole, die vorkommen.

Rechts drei Werte:

- Feld: Tore/Würfe mit Siebenmetern darunter, +/− mit „21:17“ darunter, Leistungsindex.
- Tor: Paraden/Würfe aufs Tor mit Fangquote, +/−, gehaltene Gegenstöße. Hat eine
  Torhüter:in selbst geworfen, stehen die Tore klein beim Namen.

Unter der Tabelle: wer nicht eingesetzt war, als ein Satz, und die Erklärung von +/−
und Index.

Am Bildschirm lässt sich unter jeder Zeile die Liste aller Einträge aufklappen, wie
heute. Im Druck fehlt sie samt Überschrift, auch wenn sie aufgeklappt ist.

**Besetzungen im Vergleich.** Eine Punktetabelle: Spalten sind die eingesetzten
Personen, Zeilen die bis zu fünf vollständigen Siebener mit der meisten Spielzeit, ab
zwei Minuten. Die oberste ist der Maßstab. Wer in einer anderen neu dazukommt, ist
orange. Rechts Spielzeit, Tore und Tordifferenz als kleiner Balken. Bei nur einer
Besetzung entfällt der Abschnitt.

## Wo die Inhalte aus Version 1 stehen

| Version 1 | Version 2 |
|---|---|
| Verlauf, Phasen, Schlaglichter, Notizen | Wie das Spiel lief |
| Kennzahlen, Gegner | die beiden Ballbalken; Fehlerarten auf Seite 2 |
| Siebenmeter, Über- und Unterzahl | Besondere Situationen |
| Siebenmeter herausgeholt und verursacht | Rauten bei den Spieler:innen |
| Aufstellungen | Besetzungen im Vergleich |
| Bilanz auf dem Feld, Karten | Wer wann was gemacht hat |
| „Punkte zum Prüfen“ | nur noch in der App, siehe unten |

**Nur noch in Version 1:** +/− je 60 Minuten, Führungswechsel und Ausgleiche, längste Phase ohne
eigenes Tor, die reine Feldwurfquote. Die torlose Phase sieht man an der Kurve.

## App und Druck

**Vor dem Weitergeben prüfen.** In der App steht über Version 2 ein Kasten mit den
Hinweisen aus der Erfassung und allen Notizen, jeweils mit Spielzeit. So fällt eine
Notiz auf, die noch erledigt werden muss. Der Kasten gehört nicht zum Bericht: Er fehlt
im Druck und in der HTML-Datei. Ohne Hinweise und Notizen erscheint er nicht.

**Druck.**

- Jede der drei Seiten beginnt auf einem neuen Blatt. Zeilen, Grafiken und Tabellen
  werden nicht zerteilt. Passt etwas nicht, rutscht der ganze Abschnitt weiter.
- Ab 14 eingesetzten Personen rücken die Zeilen enger zusammen. Mehr als 16
  dürfen eine vierte Seite ergeben.
- Eigene Fußzeile über `@page`-Randfelder: links „Spiel gegen X · Datum“, rechts
  „Seite 1 von 3“. Sind oben leere Randfelder gesetzt, lässt Chrome Datum, Titel und
  Webadresse weg (geprüft mit Chromium 153). Browser ohne Randfelder drucken ihre eigene
  Kopfzeile, sonst ändert sich nichts.
- Anführungszeichen und Backslash im Gegnernamen müssen in der Fußzeile richtig ankommen.
- Karten haben im Druck keinen Hintergrund und keinen Rahmen.
- Solange Version 2 offen ist, heißt der Seitentitel wie die Datei, etwa
  `spiel-2026-10-18-tsv-musterdorf`. Chrome schlägt ihn als PDF-Namen vor.

**Handy.** Unter 640 Pixeln alles in einer Spalte, Beschriftung über dem Balken statt
daneben, Werte neben dem Namen und die Spur in voller Breite darunter.

**Ende der Zeitachse.** Heute verlängert schon ein Schlusspfiff wenige Sekunden nach
60:00 die Achse auf 65 Minuten und erzeugt ein leeres Feld „60–65“. In Version 2 zählen
bis zu 60 Sekunden Überhang zum letzten Block; Marken dahinter sitzen am Rand.

## Umsetzung

- `src/domain/auswertung.ts`: neue reine Funktionen für Ballausgänge je Abschnitt,
  Fehlerarten je Abschnitt und Aktionen einer Person (Zeit, Art, gelungen oder nicht,
  Bezeichnung). Der Überhang am Ende kommt als zusätzliche Möglichkeit dazu; ohne sie
  rechnen `endeT`, `verlauf` und `phasen` wie heute. Vorhandene Rechnungen bleiben für
  beide Versionen die Quelle.
- `src/bericht/v2/`: Bericht, Diagramme und CSS der Version 2, mit denselben zwei
  Funktionen wie heute (Fragment für die App, vollständige HTML-Datei).
- `src/bericht/auswertung.ts`, `diagramme.ts` und `stil.ts` bleiben Version 1 und werden
  nicht angefasst. Lieber stehen zwei Zeichenfunktionen nebeneinander, als dass eine
  Änderung an Version 2 die alte Fassung verschiebt.
- Version 2 hat eine eigene Wurzelklasse. In der App hängt immer nur das CSS der
  gewählten Version, denn beide bringen eigene `@page`-Regeln mit.
- `src/design/tokens.css`: neue Farben (Gegner, Halbzeiten, Einsatz, Karte) in allen vier
  Blöcken. Die Werte stehen im Entwurf. Vorhandene Farben bleiben, wie sie sind.
- `src/ui/auswertung.ts`: Umschalter, Prüfkasten und Seitentitel.

Der Code des Entwurfs ist Wegwerfcode und wird nicht übernommen, seine Maße und
Farben gelten als Vorlage.

## Schritte

Jeder Schritt ist einzeln lieferbar. Version 1 ist die ganze Zeit vollständig nutzbar.
Voraussetzung ist, dass PR 17 (Spielzüge) in `main` ist.

1. **Umschalter, Balken und Farben.** Version 2 als Gerüst mit dem Umschalter, neue
   Tokens, gemeinsamer Balken in Prozent-Koordinaten, die Spielzüge als erster Abschnitt.
   Fertig, wenn sie bei 390 Pixeln gut lesbar sind und Version 1 unverändert ist.
2. **Seite 3.** Spuren und Besetzungen. Der größte Gewinn, deshalb früh.
3. **Seite 2.** Wurfbild mit Ringen, Fehlerarten, besondere Situationen.
4. **Seite 1.** Kopf, Kurve mit Spur und Zehn-Minuten-Feldern, Ballbalken, Ende der
   Zeitachse.
5. **Druck und App.** Seitenumbrüche, Fußzeile, PDF-Name, Prüfkasten. Danach ist Version
   2 vorgewählt.

## Tests

- Rechnung: jede Zeile der beiden Codetabellen; die Tore in den Balken ergeben den
  Endstand; Verlängerung; Überhang von 5 und von 90 Sekunden.
- Version 1: Die vorhandenen Tests laufen unverändert weiter. Zusätzlich ist der Bericht
  zum Beispielspiel vor und nach jedem Schritt Zeichen für Zeichen gleich, bis auf die
  Token-Farben, die in der HTML-Datei dazukommen.
- Umschalter: Anzeige, HTML-Datei und Druck folgen der Wahl, sie bleibt nach dem
  Neuladen erhalten, und ein gesperrter Speicher stört nicht.
- Bericht: Spiel ohne Tor, ohne Wechsel, ohne Positionen, ohne Spielzüge, ohne
  Halbzeit, mit Nummern außerhalb des Kaders, mit alter Datei ohne Kopfzeile.
- Druck: A4 aus Chromium mit 11, 14 und 16 eingesetzten Personen, jeweils drei
  Seiten, auch aus der dunklen Ansicht.
- Sichtprüfung bei 1360 und 390 Pixeln, hell und dunkel, ein Sieg und eine
  deutliche Niederlage.

## Festlegungen ohne Rückfrage

Das hat bisher niemand ausdrücklich entschieden und darf beim Lesen geändert werden:

- Quoten enthalten Siebenmeter.
- +/− je 60 Minuten, Führungswechsel, Ausgleiche und torlose Phase stehen nur in Version 1.
- Version 2 ist vorgewählt, sobald sie fertig ist; Dateien aus Version 1 enden auf `-v1`.
- Notizen bleiben im Bericht, weil nach der Nachlese nur noch solche zum Spiel darin stehen.
- Der Prüfkasten zeigt auch Notizen, nicht nur Hinweise.
- Besetzungen: höchstens fünf, ab zwei Minuten.
