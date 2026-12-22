import { logoHtml } from '../../design/logo';
import { UEBERHANG, endeT, halbzeitstand, phasen, schlaglichter, verlauf, zahlspannen } from '../../domain/auswertung';
import type { Phase, Serie } from '../../domain/auswertung';
import { ballausgaenge } from '../../domain/ballausgang';
import type { EigenerAusgang, GegnerAusgang } from '../../domain/ballausgang';
import type { Ereignis } from '../../domain/ereignis';
import { reduziere } from '../../domain/reduzierer';
import { notizen } from '../../eingabe/notiz';
import type { Spielbericht } from '../auswertung';
import { alsDatum, htmlEscapen, prozent } from '../html';
import { balkenzeile, legende, stapelbalken } from './balken';
import type { Segment } from './balken';
import { kurve, kurvenlegende } from './kurve';
import type { Kurvendaten } from './kurve';
import { abschnitt, spielminute } from './teile';

/** So knapp vor der doppelten Halbzeitlänge gilt ein Spiel als zu Ende, auch wenn der Abpfiff nicht erfasst ist. */
const SCHLUSSPHASE = 120;

function zuEnde(ereignisse: readonly Ereignis[]): boolean {
  const halbzeitT = ereignisse.find((e) => e.typ.toUpperCase() === 'HZ')?.t;
  return halbzeitT !== undefined && (ereignisse.at(-1)?.t ?? 0) >= 2 * halbzeitT - SCHLUSSPHASE;
}

/** Den Ausgang nennt der Kopf erst nach dem Spiel; die Auswertung lässt sich auch in der Pause öffnen. */
export function spielkopf(spiel: Spielbericht): string {
  const { toreEigen, toreGegner } = reduziere(spiel.ereignisse);
  const ausgang = !zuEnde(spiel.ereignisse) ? 'Spiel'
    : toreEigen > toreGegner ? 'Sieg' : toreEigen < toreGegner ? 'Niederlage' : 'Unentschieden';
  const hz = halbzeitstand(spiel.ereignisse);
  return `<header class="kopf"><div class="endstand">${toreEigen}:${toreGegner}</div>` +
    `<div class="wer"><h1>${ausgang} gegen ${htmlEscapen(spiel.gegner)}</h1><p>${alsDatum(spiel.datum)}${hz ? ` · Halbzeit ${hz.eigen}:${hz.gegner}` : ''}</p></div>${logoHtml()}</header>`;
}

function phasenfelder(liste: readonly Phase[], gespieltBis: number): string {
  const felder = liste.map((p) => {
    const minuten = `<small>${p.von / 60}–${p.bis / 60}<span class="einheit"> min</span></small>`;
    if (p.von >= gespieltBis) return `<div class="phase" style="flex-grow:${p.bis - p.von}">${minuten}<b>–</b></div>`;
    const d = p.tore - p.gegentore;
    const klasse = d >= 2 ? ' phase-wir' : d <= -2 ? ' phase-gegner' : '';
    return `<div class="phase${klasse}" style="flex-grow:${p.bis - p.von}">${minuten}<b>${p.tore}:${p.gegentore}</b><small>${p.fehler} Fehler</small></div>`;
  });
  return `<div class="phasen">${felder.join('')}</div>`;
}

export function spielverlauf(ereignisse: readonly Ereignis[]): string {
  const ende = endeT(ereignisse, UEBERHANG);
  const gespieltBis = ereignisse.at(-1)?.t ?? 0;
  const s = schlaglichter(ereignisse);
  const { punkte, marken } = verlauf(ereignisse);
  const liste = notizen(ereignisse);
  const hatTor = punkte.length > 1;

  const daten: Kurvendaten = {
    punkte, marken, ende, gespieltBis, notizen: liste, spannen: zahlspannen(ereignisse),
    ...(s.groessterVorsprung ? { vorsprung: s.groessterVorsprung } : {}),
    ...(s.groessterRueckstand ? { rueckstand: s.groessterRueckstand } : {}),
  };
  const bild = hatTor
    ? `<p class="unterzeile">Tordifferenz, darunter Tore und eigene Fehler je zehn Minuten</p>${kurvenlegende(daten)}${kurve(daten)}${phasenfelder(phasen(ereignisse, 600, UEBERHANG), gespieltBis)}`
    : '<p class="fein">Kein Tor erfasst.</p>';

  const saetze = s.auszeiten.map((a) =>
    `<b>Auszeit ${spielminute(a.t)}. Minute</b> beim ${a.stand}: danach ${a.toreDanach}:${a.gegentoreDanach} ${a.t + 300 <= gespieltBis ? 'in fünf Minuten' : zuEnde(ereignisse) ? 'bis zum Schluss' : 'bis jetzt'}`);
  const serie = (name: string, x: Serie | undefined): void => {
    if (x && x.tore >= 3) saetze.push(`<b>${name}</b> ${x.tore} Tore in Folge, ${spielminute(x.von)}.–${spielminute(x.bis)}. Minute`);
  };
  serie('Beste Serie', s.serieEigen);
  serie('Serie des Gegners', s.serieGegner);

  const spalten = [
    liste.length === 0 ? '' : `<ol class="notizen">${liste.map((n) => `<li><b>${spielminute(n.t)}. Minute</b> ${htmlEscapen(n.text)}</li>`).join('')}</ol>`,
    saetze.length === 0 ? '' : `<ul class="saetze">${saetze.map((x) => `<li>${x}</li>`).join('')}</ul>`,
  ].filter((x) => x !== '');
  return abschnitt('Wie das Spiel lief', bild + (spalten.length === 0 ? '' : `<div class="spalten">${spalten.join('')}</div>`));
}

const EIGEN: readonly { art: EigenerAusgang; text: string }[] = [
  { art: 'tor', text: 'Tor' },
  { art: 'fehlwurf', text: 'Fehlwurf' },
  { art: 'ballverlust', text: 'Ballverlust' },
  { art: 'technischerFehler', text: 'Techn. Fehler' },
];
const GEGNER: readonly { art: GegnerAusgang; text: string }[] = [
  { art: 'gegentor', text: 'Gegentor' },
  { art: 'gehalten', text: 'gehalten' },
  { art: 'ballgewinn', text: 'Ball gewonnen' },
  { art: 'daneben', text: 'daneben oder geblockt' },
];

const summe = (segmente: readonly Segment[]): number => segmente.reduce((n, s) => n + s.n, 0);

/** Beide Seiten im selben Maßstab, damit sich die Balken auch untereinander vergleichen lassen. */
export function ballabschnitte(ereignisse: readonly Ereignis[]): string {
  const ausgaenge = ballausgaenge(ereignisse);
  const eigen = ausgaenge.map((a) => EIGEN.map((x): Segment => ({ ...x, n: a.eigen[x.art] })));
  const gegner = ausgaenge.map((a) => GEGNER.map((x): Segment => ({ ...x, n: a.gegner[x.art] })));
  const max = Math.max(1, ...[...eigen, ...gegner].map(summe));

  const teil = (titel: string, zeilen: readonly Segment[][], wurfarten: readonly string[]): string => {
    if (zeilen.every((z) => summe(z) === 0)) return '';
    const vorhanden = zeilen[0]!.filter((s) => zeilen.some((z) => z.some((x) => x.art === s.art && x.n > 0)));
    const balken = zeilen.map((z, i) => {
      const wuerfe = summe(z.filter((s) => wurfarten.includes(s.art)));
      const tore = z[0]!.n;
      return balkenzeile(i < 2 ? `${i + 1}. Halbzeit` : `${i + 1}. Abschnitt`, stapelbalken(z, max),
        wuerfe === 0 ? '–' : `${tore} von ${wuerfe}<small>${wuerfe === 1 ? 'Wurf' : 'Würfen'}, ${prozent(tore / wuerfe)}</small>`);
    });
    return abschnitt(titel, legende(vorhanden) + balken.join(''));
  };
  return teil('Was aus unseren Bällen wurde', eigen, ['tor', 'fehlwurf']) +
    teil('Was aus den Bällen des Gegners wurde', gegner, ['gegentor', 'gehalten', 'daneben']);
}
