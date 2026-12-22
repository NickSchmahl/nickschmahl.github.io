# Spielzüge ansagen und auswerten

Stand: 2026-12-22 · Issues #2, #14, #15, #16 · Entwürfe: `docs/design/spielzuege-entwurf.html`

## Warum

Der Trainer will sehen, welche angesagten Spielzüge funktionieren und woran die
anderen scheitern. Heute steht keine Ansage im Log.

## Ziele

- Spielzüge einmal für die Mannschaft eintragen, dann in jedem Spiel haben.
- Eine Ansage in höchstens drei Tasten oder mit einem Klick buchen, ohne Nummern
  auswendig zu kennen.
- Im Bericht je Spielzug sehen, wie oft er angesagt wurde und was daraus wurde.

## Nicht-Ziele

- Angriffe erkennen, von Hand starten und stoppen, Angriffsquote (#12, #13).
- Beurteilen, ob der Spielzug sauber gelaufen ist.
- Auswertung über mehrere Spiele, Spielzüge des Gegners, Zeichnungen.

## Anti-Ziele

- Wer keine Spielzüge einträgt, darf von der Funktion nichts merken.
- Eine Ansage darf keine halb getippte Aktion verwerfen.
- Alte Spieldateien müssen unverändert lesbar bleiben und dieselben Zahlen ergeben.

## Varianten

| | Vorteil | Nachteil |
|---|---|---|
| A · nur Tastatur, Pille im Kopf | kein Platzbedarf | Nummern muss man kennen |
| **B · Spielzugleiste über der Eingabe** | alles sichtbar, Tippen und Klicken | eine Zeile weniger für die Bank |
| C · B plus laufender Angriff | zeigt auch Dauer und Ballbesitz | braucht die Angriffserkennung |

**Entscheidung des Trainers: B, mit späterem Ausbau zu C.** Dieses Dokument
beschreibt B. C kommt mit #12: Der laufende Angriff steht dann rechts in der
Eingabezeile, die Leiste bleibt, wie sie ist.

## 1. Spielzüge eintragen

Neue Karte „Spielzüge“ in der Maske „Stammkader“, unter den Spielerinnen: Nummer,
Name, Entfernen, „Spielzug hinzufügen“. Dazu sichern und laden als
`spielzuege.json`, getrennt von `kader.json`.

- „Speichern und weiter zum Spieltag“ speichert Kader und Spielzüge zusammen.
  Bei einem Fehler in einem der beiden wird nichts gespeichert.
- Prüfung wie beim Kader: nur Ziffern, führende Nullen weg, Name nicht leer, keine
  Nummer doppelt. Erlaubt sind 1 bis 99. Ganz leere Zeilen werden übergangen.
- Beim Spielstart wird die Liste als Kopie mit dem Spiel gespeichert
  (`Spiel.spielzuege`, optional) und steht im Kopf der JSONL-Datei. Spätere
  Änderungen an der Liste verändern alte Spiele nicht.

## 2. Ansage im Spiel

**Ereignis:** Code `X`, Feld `spielzug` mit der Nummer. Keine Spielerin, keine
Wirkung auf Stand, Statistik oder Uhr. Kein Hinweis bei stehender Uhr, denn
Ansagen in der Auszeit sind normal.

**Leiste:** eine Zeile über der Eingabe mit allen Spielzügen, sortiert nach
Nummer. Ohne Spielzüge im Spiel gibt es sie nicht. Passen sie nicht in eine Zeile,
bricht sie um.

**Tastatur:** `X2⏎`. Nach `X` hebt die Leiste die Nummern hervor, nach `X2` den
gewählten Spielzug. `X` allein ist unfertig. Eine nicht angelegte Nummer lässt sich
buchen und heißt überall „Spielzug 7 (nicht angelegt)“.

**Klick:** bucht sofort. Eine halb getippte Aktion bleibt stehen, eine angefangene
`X`-Eingabe wird geräumt (Entscheidung des Trainers). Der laufende
Spielzug lässt sich nicht noch einmal buchen, damit ein Doppelklick keine zweite
Ansage erzeugt. Im Notizfeld ist die Leiste gesperrt wie alle anderen Knöpfe.

**Laufender Spielzug:** orange mit der Zeit seit der Ansage (Spielzeit). Die
Markierung endet nach den Regeln in Abschnitt 4.

## 3. Korrigieren im Verlauf

- **Ansage gewählt:** „Spielzug ändern“ mit allen Nummern, Tippen geht auch.
  Löschen wie bei jedem Eintrag.
- **Eigener Abschluss gewählt** (Tor, Fehlwurf, Siebenmeter, Ballverlust,
  technischer Fehler): zusätzlich „Spielzug“ mit allen Nummern. Gehört schon eine
  Ansage zu diesem Abschluss, ist sie markiert und wird geändert. Sonst wird sie
  nachgetragen.
- Nachgetragen wird direkt vor dem Abschluss, bei einem Siebenmeter vor dem
  dazugehörigen `SH`, jeweils mit dessen Spielzeit. Die Reihenfolgenummern werden
  neu vergeben wie beim Löschen.
- Ziffern ändern bei einem Abschluss weiterhin die Spielerin. Der Spielzug geht dort
  nur per Klick.
- Alles lässt sich mit Strg/⌘+Z zurücknehmen.

## 4. Was aus einer Ansage wurde

Gerechnet aus dem Log, nichts wird gespeichert. Ab der Ansage zählt das erste, was
eintritt:

| Ereignis danach | Ergebnis |
|---|---|
| `SH` | **Siebenmeter geholt**, egal ob er danach sitzt |
| `T` `TG` | **Tor** |
| `F` `FB` `FG` | **Fehlwurf** |
| `BV` `BVP` `BVF` | **Ballverlust** |
| `TF` `TS` `TD` `TA` | **technischer Fehler** |
| neue Ansage `X` | **abgelöst**, das Ergebnis bekommt die neue |
| Aktion des Gegners, `BG`, `HZ` oder Ende des Logs | **ohne erfasstes Ende** |

`ST` und `SF` ohne `SH` davor zählen ebenfalls als „Siebenmeter geholt“. In neun
erfassten Spielen kam das nie vor, alle 35 Siebenmeter hatten ein `SH`.

Aktionen des Gegners sind `GT` `GTG` `GS` `GF` `GFG` `GSF` `GAZ` `SV` und die
Paraden `P` `PS` `PG`. Alles andere (Wechsel, Notiz, Uhr, eigene Auszeit, Strafen,
Assist) lässt die Ansage weiterlaufen.

Zwei Feinheiten:

- **Zweite Chance.** Kommt nach dem Fehlwurf innerhalb von 20 Sekunden Spielzeit
  wieder eine eigene Aktion aus der Tabelle, ohne Aktion des Gegners und ohne neue
  Ansage dazwischen, gilt deren Ergebnis. Die orange Markierung ist da schon aus.
  Ob 20 Sekunden der richtige Wert ist, zeigt sich im Betrieb; er steht als eine
  Konstante im Code.
- **Zu früh gebucht.** Eine Aktion des Gegners oder ein `BG` höchstens 10 Sekunden
  nach der Ansage beendet sie nicht. Oft wird die Ansage getippt, bevor der
  Ballgewinn oder das Gegentor davor im Log steht.

## 5. Bericht

Abschnitt „Spielzüge“ nach „Wurfbild“, nur wenn es Ansagen gibt.

- Je Spielzug ein Balken, der häufigste oben, bei Gleichstand die kleinere Nummer.
  Die Länge entspricht der Zahl der Ansagen, die Segmente tragen Anzahlen, keine
  Prozente.
- Segmente in fester Reihenfolge: Tor, Siebenmeter geholt, Fehlwurf, Ballverlust,
  technischer Fehler, ohne erfasstes Ende (grau). Die Farben sind auf
  Unterscheidbarkeit bei Farbfehlsichtigkeit geprüft und kommen als Tokens in
  `tokens.css`: hell `#178a5f #7a55b5 #a87400 #1f6f9f #c9303a`, dunkel
  `#1fa876 #9a78dc #c98f1e #3f97c9 #e65a5a`.
- Rechts „5 von 9“: Tore und geholte Siebenmeter von allen Ansagen ohne die
  abgelösten.
- Abgelöste Ansagen zählen nicht in den Balken. Gab es welche, steht das als Satz
  darunter.
- Keine zusätzliche Tabelle. Im Markdown ersetzt eine Tabelle die Balken, und der
  Verlauf nennt den Namen des Spielzugs.
- Der Vergleich „ohne Ansage“ braucht die Angriffserkennung und kommt mit #13.

## Umsetzung

- `src/domain/spielzug.ts`: Typ, Prüfung der Liste, laufender Spielzug, Ergebnisse
  je Ansage, Nachtragen. Rein und ohne DOM. Leiste und Bericht nutzen dieselben Regeln.
- Katalog: Eintrag `X` mit neuer Wirkung `spielzug` und neuer Argumentart `spielzug`.
- Speicher: Meta-Schlüssel `spielzuege`, keine neue Datenbankversion nötig.
- Hauptspec und Skill `spiel-nachlese` um `X` ergänzen.
- Reihenfolge: #14 eintragen, #15 ansagen und korrigieren, #16 Bericht.

## Tests

Jede Zeile der Ergebnistabelle, beide Feinheiten, mehrere Ansagen, Nachtragen mit
und ohne Siebenmeter, Export und Import mit und ohne Spielzüge, Bericht ohne
Ansagen. Danach Sichtprüfung im Browser, hell und dunkel, bei 1360 Pixel Breite.
