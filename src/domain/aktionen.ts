import type { Ereignis } from './ereignis';
import { PARADEN, findeEintrag } from './katalog';
import { ZUSTAND_ANFANG, schritt } from './reduzierer';
import { BALLVERLUSTE, TECHNISCHE_FEHLER } from './statistik';

/** Was eine Person getan hat, grob genug für ein Symbol. Wechsel und Zeitstrafen stehen in ihren Einsatzphasen. */
export type Aktionsart =
  | 'tor' | 'parade' | 'ballgewinn' | 'siebenmeterGeholt'
  | 'fehlwurf' | 'ballverlust' | 'technischerFehler' | 'siebenmeterVerursacht'
  | 'verwarnung' | 'disqualifikation' | 'gegentor'
  /** Assist, Block, Zweikampf und Ähnliches: gehört ins Bild, soll aber nicht hervorstechen. */
  | 'nebensache';

export interface Aktion {
  t: number;
  art: Aktionsart;
  gelungen: boolean;
  /** Bezeichnung aus dem Katalog. */
  text: string;
}

const GELUNGEN: Readonly<Record<string, Aktionsart>> = {
  BG: 'ballgewinn', SH: 'siebenmeterGeholt',
  A: 'nebensache', B: 'nebensache', E: 'nebensache', N: 'nebensache', ZH: 'nebensache',
};
const MISSLUNGEN: Readonly<Record<string, Aktionsart>> = {
  SV: 'siebenmeterVerursacht', EV: 'nebensache', V: 'verwarnung', ZR: 'disqualifikation',
};

function einordnen(typ: string): Aktion | undefined {
  const eintrag = findeEintrag(typ);
  if (!eintrag) return undefined;
  const { code, wirkung, bezeichnung: text } = eintrag;
  const als = (art: Aktionsart, gelungen: boolean): Aktion => ({ t: 0, art, gelungen, text });
  if (wirkung === 'treffer' || wirkung === 'siebenmeter_treffer') return als('tor', true);
  if (wirkung === 'wurf' || wirkung === 'siebenmeter_fehl') return als('fehlwurf', false);
  if (PARADEN.includes(code)) return als('parade', true);
  if (BALLVERLUSTE.includes(code)) return als('ballverlust', false);
  if (TECHNISCHE_FEHLER.includes(code)) return als('technischerFehler', false);
  if (GELUNGEN[code]) return als(GELUNGEN[code], true);
  if (MISSLUNGEN[code]) return als(MISSLUNGEN[code], false);
  return undefined;
}

/** Bei Torhüter:innen zählen die Gegentore dazu, die fielen, während sie auf dem Feld standen. */
export function spieleraktionen(ereignisse: readonly Ereignis[], nummer: number, torwart: boolean): Aktion[] {
  const liste: Aktion[] = [];
  let z = ZUSTAND_ANFANG;
  for (const e of ereignisse) {
    if (e.spieler === nummer) {
      const aktion = einordnen(e.typ);
      if (aktion) liste.push({ ...aktion, t: e.t });
    } else if (torwart && findeEintrag(e.typ)?.wirkung === 'gegentor' && z.aufDemFeld.includes(nummer)) {
      liste.push({ t: e.t, art: 'gegentor', gelungen: false, text: findeEintrag(e.typ)!.bezeichnung });
    }
    z = schritt(z, e);
  }
  return liste;
}
