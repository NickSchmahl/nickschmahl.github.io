import { siebenmeterBilanz, ueberUnterzahl, wurfbild } from '../../domain/auswertung';
import type { UeberUnterzahl } from '../../domain/auswertung';
import { fehlerarten } from '../../domain/ballausgang';
import type { Ereignis, Spieler } from '../../domain/ereignis';
import { POSITION_GEGENSTOSS } from '../../domain/katalog';
import { ERGEBNISSE, spielzugName, spielzugbilanz } from '../../domain/spielzug';
import type { Spielzug } from '../../domain/spielzug';
import { teamstatistik } from '../../domain/statistik';
import { alsUhrzeit } from '../../eingabe/grammatik';
import { htmlEscapen } from '../html';
import { balkenzeile, legende, stapelbalken } from './balken';
import { abschnitt, seite } from './teile';
import { wurfringe } from './wurfbild';

function wurfbildabschnitt(ereignisse: readonly Ereignis[]): string {
  const w = wurfbild(ereignisse);
  const feld = Object.entries(w.positionen).filter(([pos]) => Number(pos) !== POSITION_GEGENSTOSS);
  const ohne = w.ohnePosition.wuerfe;
  const titel = 'Von wo wir werfen';
  if (feld.every(([, b]) => b.wuerfe === 0)) {
    return ohne === 0 ? '' : abschnitt(titel, '<p class="fein">Keine Wurfpositionen erfasst.</p>');
  }
  return abschnitt(titel, `${wurfringe(w)}<p class="fein">Größe: Zahl der Würfe. Grün: getroffen.` +
    `${ohne === 0 ? '' : ` ${ohne} ${ohne === 1 ? 'Wurf' : 'Würfe'} ohne Position.`}</p>`);
}

function fehlerabschnitt(ereignisse: readonly Ereignis[]): string {
  const { arten, verlaengert } = fehlerarten(ereignisse);
  if (arten.length === 0) return '';
  const erste = { art: 'halbzeit1', text: '1. Halbzeit' };
  const zweite = { art: 'halbzeit2', text: verlaengert ? 'ab 2. Halbzeit' : '2. Halbzeit' };
  const max = Math.max(...arten.map((a) => a.ersteHalbzeit + a.danach));
  return abschnitt('Wie wir Bälle verlieren', legende([erste, zweite]) + arten.map((a) => balkenzeile(
    a.text,
    stapelbalken([{ ...erste, n: a.ersteHalbzeit }, { ...zweite, n: a.danach }], max, true),
    String(a.ersteHalbzeit + a.danach),
  )).join(''), 'schmal');
}

/** Nur mit Ansagen — wer keine Spielzüge nutzt, sieht im Bericht nichts davon. */
function spielzugabschnitt(ereignisse: readonly Ereignis[], spielzuege: readonly Spielzug[]): string {
  const { zeilen, abgeloest } = spielzugbilanz(ereignisse);
  if (zeilen.length === 0) return '';
  const max = Math.max(...zeilen.map((z) => z.anzahl));
  const vorhanden = ERGEBNISSE.filter((e) => zeilen.some((z) => z.ausgaenge[e.art] > 0));
  const balken = zeilen.map((z) => {
    const name = spielzugName(spielzuege, z.spielzug).slice(String(z.spielzug).length + 1);
    return balkenzeile(
      `<b class="nr">${z.spielzug}</b> ${htmlEscapen(name)}`,
      stapelbalken(ERGEBNISSE.map((e) => ({ ...e, n: z.ausgaenge[e.art] })), max),
      `${z.erfolge} von ${z.anzahl}`,
    );
  });
  const abgeloestText = abgeloest.length === 0 ? ''
    : ` Durch eine weitere Ansage abgelöst und nicht mitgezählt: ${abgeloest.map((a) => `${htmlEscapen(spielzugName(spielzuege, a.spielzug))} ${a.anzahl}×`).join(', ')}.`;
  return abschnitt('Was aus den Spielzügen wurde',
    `${legende(vorhanden)}${balken.join('')}<p class="fein">Rechts: Tore und herausgeholte Siebenmeter von allen Ansagen.${abgeloestText}</p>`, 'breit');
}

/** Ein Punkt je Wurf, gefüllt für ein Tor. */
function wurfpunkte(farbe: 'tor' | 'gegentor', tore: number, wuerfe: number): string {
  if (wuerfe === 0) return '–';
  const punkte = Array.from({ length: wuerfe }, (_, i) =>
    `<svg width="13" height="13" aria-hidden="true"><circle class="${i < tore ? `f-${farbe}` : 'hohl'}" cx="6.5" cy="6.5" r="5"/></svg>`);
  return `<span class="wurfpunkte">${punkte.join('')}</span><b>${tore}/${wuerfe}</b>`;
}

function situationsabschnitt(ereignisse: readonly Ereignis[], kader: readonly Spieler[]): string {
  const zeile = (name: string, klein: string, wir: string, gegner: string): string =>
    `<tr><td>${name}${klein && `<small>${klein}</small>`}</td><td>${wir}</td><td>${gegner}</td></tr>`;
  const zeilen: string[] = [];

  const s = siebenmeterBilanz(ereignisse);
  const gegnerSiebenmeter = s.gegner.tore + s.gegner.gehalten + s.gegner.verworfen;
  if (s.eigen.versuche + gegnerSiebenmeter > 0) {
    const nameVon = (n: number): string => htmlEscapen(kader.find((k) => k.nummer === n)?.name ?? `Nr. ${n}`);
    zeilen.push(zeile('Siebenmeter', s.eigen.werferinnen.map((w) => `${nameVon(w.nummer)} ${w.tore}/${w.versuche}`).join(', '),
      wurfpunkte('tor', s.eigen.tore, s.eigen.versuche), wurfpunkte('gegentor', s.gegner.tore, gegnerSiebenmeter)));
  }

  const t = teamstatistik(ereignisse);
  if (t.gegenstossWuerfe + t.gegnerGegenstossWuerfe > 0) {
    zeilen.push(zeile('Gegenstoß', '', wurfpunkte('tor', t.gegenstossTore, t.gegenstossWuerfe),
      wurfpunkte('gegentor', t.gegnerGegenstossTore, t.gegnerGegenstossWuerfe)));
  }

  const u = ueberUnterzahl(ereignisse);
  const tore = (n: number): string => `<b>${n}</b> ${n === 1 ? 'Tor' : 'Tore'}`;
  const lage = (name: string, l: UeberUnterzahl['ueberzahl']): void => {
    if (l.situationen > 0) zeilen.push(zeile(name, `${l.situationen}-mal, ${alsUhrzeit(l.dauer)} min`, tore(l.tore), tore(l.gegentore)));
  };
  lage('Überzahl', u.ueberzahl);
  lage('Unterzahl', u.unterzahl);

  if (zeilen.length === 0) return '';
  const annahme = u.ueberzahl.situationen + u.unterzahl.situationen === 0 ? ''
    : '<p class="fein">Zeitstrafen des Gegners sind mit zwei Minuten angenommen.</p>';
  return abschnitt('Besondere Situationen', `<table class="situationen"><thead><tr><th></th><th>Wir</th><th>Gegner</th></tr></thead><tbody>${zeilen.join('')}</tbody></table>${annahme}`, 'breit');
}

export function seiteAngriff(ereignisse: readonly Ereignis[], spielzuege: readonly Spielzug[], kader: readonly Spieler[]): string {
  const inhalt = wurfbildabschnitt(ereignisse) + fehlerabschnitt(ereignisse) +
    spielzugabschnitt(ereignisse, spielzuege) + situationsabschnitt(ereignisse, kader);
  return seite('Angriff und besondere Situationen', inhalt && `<div class="raster">${inhalt}</div>`);
}
