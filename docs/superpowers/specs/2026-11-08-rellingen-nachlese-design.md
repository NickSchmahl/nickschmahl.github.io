# Nachlese Rellingen: Teamzeile, Bank, Halbzeitwechsel, neue Codes — Design

Stand: 2026-11-08 · Anlass: Spiel gegen Rellinger TV vom 08.11.2026 (Notizen im
Log und Abgleich mit dem offiziellen Spielbericht)

## Warum

Beim Spiel in Rellingen sind fünf Lücken aufgefallen:

1. In der Halbzeit wollte der Trainer die Zahlen der **Bankspielerinnen** sehen —
   die Bankkacheln blenden ihre Kennzahlen aus.
2. Für den Gegner zeigt der Kopf Würfe und Quote, für die **eigene Mannschaft**
   nicht.
3. **Halbzeitwechsel** sind erst zu erkennen, wenn die Spielerinnen auflaufen —
   also wenn die Uhr schon läuft. Sie landen dann mit falscher Zeit (30:06, 30:15,
   31:10 statt 30:00) im Log; einer kam sogar erst nach der ersten Aktion der
   zweiten Halbzeit.
4. Die **Verwarnung** wurde als Notiz erfasst, weil der Code `ZG` nicht gefunden
   wurde.
5. Ein **verworfener Siebenmeter des Gegners** ohne Parade lässt sich nicht
   erfassen; `GF` zählt ihn als Feldwurf. Ebenso fehlt die **Auszeit des Gegners**:
   bisher nur Uhr-Stopp plus Notiz, und `AZ` würde sie als eigene Auszeit zählen.

## Ziele

- Während des Spiels alle Kennzahlen aller Spielerinnen sehen, Feld und Bank.
- Eigene Wurfzahl und Wurfquote neben der des Gegners.
- Halbzeitwechsel nachträglich eingeben können, ohne dass sie die falsche Zeit
  bekommen.
- Drei neue Codes: `V`, `GSF`, `GAZ`.

## Nicht-Ziele

- Keine Aufteilung der Teamzeile nach Halbzeiten (steht in der Auswertung).
- Keine Verwarnungen o. Ä. für gegnerische Spielerinnen oder Offizielle.
- Kein Umbau der übrigen Kopfzeile.

## Anti-Ziele

- Die Bank darf nicht wie das Feld aussehen: Auf einen Blick muss klar sein, wer
  gerade spielt.
- Halbzeitwechsel dürfen nie stillschweigend echte Wechsel der zweiten Halbzeit
  umdatieren, nachdem der Trainer die Aufstellung abgeschlossen hat.
- Alte Spieldateien (mit `ZG`) müssen weiter korrekt eingelesen und ausgewertet
  werden.

## 1. Teamzeile im Kopf

Im Block `spielinfo` im Erfassungskopf steht heute untereinander: Abschnitt,
„Würfe Gegner N · Q %“, „Gegenstoß …“. Neu: Eine eigene Zeile **„Würfe N · Q %“
steht nebeneinander mit der Gegnerzeile** (Entscheidung des Trainers: „in der
Kopfzeile ist genug Platz, nebeneinander“).

- Würfe = alle eigenen Wurfversuche des ganzen Spiels: Feldwürfe (T, F, FB, TG, FG)
  und Siebenmeter (ST, SF) — dieselbe Zählung wie „Würfe“ in den Kennzahlen der
  Auswertung (`kennzahlenJeAbschnitt`, Spalte Gesamt). Quote = Tore / Würfe.
- Ohne Wurf: „Würfe 0“ ohne Prozent, wie heute bei `gegnerZeile`.
- Beispiel Halbzeit Rellingen: „Würfe 25 · 48 %“ neben „Würfe Gegner 32 · 66 %“.

## 2. Bank mit allen Werten (Variante B aus dem Entwurf)

Die Bankkacheln zeigen **dieselben vier Kennzahlen** wie die Feldkacheln
(Feldspielerin: Tore/Würfe, 7m, Zeit, +/−; Torhüterin: Paraden, Gegentore, Zeit, +/−).
Unterscheidung vom Feld (vom Trainer so gewählt):

- **gleiche Größe** wie die Feldkacheln, gleiche Spaltenaufteilung (höchstens vier
  nebeneinander);
- **grauer Grund**, Nummer in gedämpfter Farbe (Torhüterin-Nummer darf ihr Blau
  behalten — Builder-Entscheidung);
- **kein blauer Balken** oben (den haben nur Feldkacheln);
- kleines **Etikett „Bank“** in der Ecke.

Die Strafanzeige („2:00“, „darf rein“) bleibt wie bisher. Das Etikett darf mit ihr
nicht kollidieren; wo genau es sitzt, entscheidet der Builder. In beiden Themen
(hell/dunkel) muss der graue Grund sich sichtbar vom Feld abheben — Farben als
Tokens in `tokens.css`.

## 3. Aufstellung der 2. Halbzeit nachtragen

Ablauf:

1. Mit `HZ` öffnet sich ein Zustand **„Aufstellung offen“**, sichtbar als Meldung im
   Kopf (Bereich `meldungen`), z. B. „Aufstellung 2. Halbzeit offen — Wechsel
   zählen zum Anpfiff“.
2. Solange er offen ist, werden alle Wechsel (`W`, `I`, `O`) **zum Zeitpunkt des
   Abschnittswechsels** erfasst und im Log **direkt hinter dem `HZ`-Ereignis**
   einsortiert (vor `UL` und allen späteren Ereignissen; untereinander in
   Eingabereihenfolge). Das gilt auch, wenn die Uhr inzwischen läuft und schon
   Tore oder Würfe erfasst wurden. Beim Abspielen gilt die neue Besetzung damit ab
   dem Anpfiff, auch für die bereits erfassten Aktionen.
3. Der Trainer schließt die Aufstellung mit **einem Tastendruck oder einem Klick
   auf die Meldung**. Ab dann sind Wechsel wieder gewöhnliche Wechsel zur
   laufenden Zeit.
4. **Automatisch geschlossen** wird sie, sobald die Uhr im neuen Abschnitt
   **2 Minuten Spielzeit** gelaufen ist (Entscheidung des Trainers: „nach 2
   Minuten, das sollte reichen“). Gemessen an der Spielzeit, nicht an der
   Echtzeit: Ein Wechsel mit `t` ≥ HZ-Zeit + 120 s ist ein gewöhnlicher Wechsel,
   auch wenn niemand geschlossen hat. Grund: Ein vergessener Tastendruck darf
   nicht alle Wechsel der zweiten Halbzeit auf den Anpfiff umdatieren.
5. **Ausnahme Zeitstrafe** (Builder-Rückfrage, meine Entscheidung): Kommt eine
   Spielerin herein, deren Zeitstrafe zur HZ-Zeit noch läuft (z. B. Strafe ab
   29:30, Rückkehr 31:35), wird dieser Wechsel nicht umdatiert, sondern zur
   laufenden Zeit erfasst. Sonst bekäme sie Einsatzzeit und +/− gutgeschrieben,
   die sie nicht hatte, und der Reduzierer meldete fälschlich „sitzt eine
   Zeitstrafe ab“.
6. Der Zustand gehört ins Log, damit er Neuladen und Rückgängig übersteht und der
   Bericht ihn nachvollziehen kann — wie die Uhr („Das Starten und Anhalten der Uhr
   ist ein gewöhnliches Ereignis“). Wie genau (eigenes Ereignis zum Schließen o. Ä.),
   entscheidet der Builder.

Gilt nach jedem `HZ`, also auch vor einer Verlängerung. Nach dem letzten `HZ`
(Spielende) stört die offene Meldung nicht; sie darf einfach stehen bleiben.

**Anzeige** (meine Entscheidung): Es genügt, dass das Abspielen des Logs die
richtige Besetzung und Einsatzzeit ergibt. Die Bestätigung nach der Eingabe sagt
„zählt zum Anpfiff“; im Verlauf steht der Wechsel an seiner einsortierten Stelle
bei der HZ-Zeit. Kein zusätzlicher Vermerk „spät eingegeben“ in Bericht oder Export.

**Bestehende Spiele** werden nicht umgeschrieben; das Rellingen-Spiel ist bereits
von Hand bereinigt.

Die Wechsel tragen als `t` die Zeit des `HZ`-Ereignisses. `seq` wird beim Einsortieren
lückenlos neu vergeben (wie `korrektur.ts` es beim Löschen tut); `wall` bleibt die
echte Eingabezeit.

## 4. Neue Codes

| Code | Bezeichnung | Spieler | Wirkung |
|---|---|---|---|
| `V` | Verwarnung | ja | wie heute `ZG`: Karte gelb |
| `GSF` | Siebenmeter des Gegners verworfen | nein | Wurfversuch des Gegners ohne Tor |
| `GAZ` | Auszeit des Gegners | nein | hält die Uhr an |

**`V` ersetzt `ZG`.** Eingaben, Bezeichnungen, Tastenhilfe, CSV-Spalte und Bericht
benutzen `V`. Alte Spieldateien mit `ZG` werden weiter verstanden und gleich
ausgewertet; ob über einen Alias im Katalog oder eine Umschreibung beim Import,
entscheidet der Builder. `ZR` (Disqualifikation) bleibt unverändert.

**`GSF`** zählt
- als Wurf des Gegners (`wuerfeGegner`), also in „Würfe Gegner“ und der Gegnerquote;
- in der **Siebenmeterbilanz** als Versuch des Gegners (Tore/Versuche);
- nicht als Feldwurf.

Der Erklärtext in Auswertung/Bericht („Ein verworfener Siebenmeter ohne Parade
zählt mit GF als Feldwurf“ bzw. „verworfene ohne Parade werden nicht erfasst“) wird
entsprechend angepasst. Wie `GS` gehört `GSF` zu den Aktionen, die nur bei laufender
Uhr stattfinden (Hinweis bei stehender Uhr).

**`GAZ`** hält die Uhr an wie `AZ` (Reduzierer und `tastatur.ts`), zählt aber
**nicht** als eigene Auszeit: nicht in den Schlaglichtern („Auszeit in der …
Minute — danach …“). In der Verlaufskurve bekommt sie eine eigene, von der eigenen
Auszeit unterscheidbare Marke; die Legende darunter wird ergänzt. Im Verlauf der
Erfassung und in der Markdown-Zusammenfassung erscheint sie mit ihrer Bezeichnung.

`GAZ` kommt zu den Schnellknöpfen ohne Nummer (`HAEUFIG_OHNE_NUMMER`), sofern die
Leiste dafür Platz hat — Builder-Entscheidung.

## Was beim Builder bleibt

- Taste zum Schließen der Aufstellung und Text der Meldung.
- Wie der Zustand „Aufstellung offen“ im Log abgebildet wird.
- Alias oder Umschreibung für `ZG`.
- Genaue Farben/Tokens für Bankkacheln und Marke der gegnerischen Auszeit.
- Tests in der gewohnten Art (Vitest, neben den Dateien).
