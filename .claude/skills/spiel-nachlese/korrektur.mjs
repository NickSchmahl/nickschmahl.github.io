// Korrigiert eine Spieldatei. Aufruf: node korrektur.mjs <quelle.jsonl> <ziel.jsonl>
// Nur den Block „Korrekturen" anpassen; Bezug ist immer die `seq` der Originaldatei.
import { readFileSync, writeFileSync } from 'node:fs';

const [, , quelle, ziel] = process.argv;
const zeilen = readFileSync(quelle, 'utf8').split('\n').filter((z) => z.trim() !== '');
const kopf = zeilen[0];
const alt = zeilen.slice(1).map((z) => JSON.parse(z));
const nach = new Map(alt.map((x) => [x.seq, x]));
const e = (seq) => {
  if (!nach.has(seq)) throw new Error(`seq ${seq} gibt es nicht`);
  return nach.get(seq);
};

const loeschen = new Set();
const davor = new Map();
const danach = new Map();
/** Neues Ereignis mit Zeit und Echtzeit des Bezugs. */
const neu = (bezug, felder) => ({ t: bezug.t, wall: bezug.wall, ...felder });
const vor = (seq, ...x) => davor.set(seq, [...(davor.get(seq) ?? []), ...x]);
const hinter = (seq, ...x) => danach.set(seq, [...(danach.get(seq) ?? []), ...x]);
/** Alle `t` von seq `von` bis `bis` (einschließlich) um `sekunden` verschieben. */
const verschieben = (von, bis, sekunden) => {
  for (let s = von; s <= bis; s++) if (nach.has(s)) e(s).t += sekunden;
};

// ---- Korrekturen ----------------------------------------------------------
// Beispiele (aus der Nachlese Uetersen):
// hinter(17, neu(e(17), { typ: 'W', spieler: 27, ein: 99 }));   // 99 kommt für den 7m
// e(106).typ = 'TG'; loeschen.add(108);                          // Gegenstoß, Notiz weg
// e(121).typ = 'GAZ'; loeschen.add(122);                         // Auszeit Gegner
// vor(138, { t: 1956, wall: e(138).wall, typ: 'U', zeit: 1956 }); verschieben(138, 170, 75);
// e(140).pos = 3;
// ---------------------------------------------------------------------------

const ergebnis = [];
for (const x of alt) {
  ergebnis.push(...(davor.get(x.seq) ?? []));
  if (!loeschen.has(x.seq)) ergebnis.push(x);
  ergebnis.push(...(danach.get(x.seq) ?? []));
}
const ausgabe = ergebnis.map((x, i) => {
  const { seq, t, wall, typ, ...rest } = x;
  return JSON.stringify({ seq: i + 1, t, wall, typ, ...rest });
});
writeFileSync(ziel, [kopf, ...ausgabe].join('\n'));
console.log(`${alt.length} → ${ergebnis.length} Ereignisse`);
