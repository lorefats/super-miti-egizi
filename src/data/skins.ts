// Skin dei dèi e prezzi dello Shop (GAME_DESIGN.md, sezione 15).
// Le skin cambiano SOLO l'aspetto: vita, danno e velocità restano quelli di characters.ts.
//
// Per aggiungere una skin:
//  1. una riga in SKINS qui sotto;
//  2. il suo disegno (colori, accessori, luce, colpi) in src/art/skins.ts, con lo stesso id.
// Lo Shop, il salvataggio e le partite la trovano da soli.

import type { ColorVariant } from '../art/palette';
import type { Rarity } from './characters';

export type SkinId = `skin-${string}`;
/** Come si vede un personaggio: con i suoi colori ("base"), con i colori dei bot, oppure con una skin. */
export type Look = ColorVariant | SkinId;
/** Le rarità delle skin (come quelle dei dèi, senza "sabbia"). */
export type SkinRarity = Exclude<Rarity, 'sabbia'>;

/**
 * Prezzi in scarabei d'oro. Un sarcofago (uno per vittoria) ne contiene in media circa 66:
 * Bronzo = 1-2 vittorie, Turchese = 4, Lapislazzuli = 8, Oro = 15, Sole = 38.
 */
export const SKIN_PRICES: Record<SkinRarity, number> = {
  bronzo: 100,
  turchese: 250,
  lapislazzuli: 500,
  oro: 1000,
  sole: 2500,
};

/** Cosa ha di speciale ogni rarità (scritto nella scheda dello Shop). */
export const SKIN_RARITY_TEXT: Record<SkinRarity, string> = {
  bronzo: 'Colori nuovi',
  turchese: 'Colori e accessori',
  lapislazzuli: 'Colori e tanti accessori',
  oro: 'Accessori ed effetti di luce',
  sole: 'Aspetto, luce e colpi speciali',
};

export interface SkinData {
  id: SkinId;
  characterId: string;
  name: string;
  rarity: SkinRarity;
  /** frase breve per la scheda dello Shop */
  text: string;
  /** skin esclusiva del Pass (src/data/pass.ts): nello Shop non si compra */
  pass?: true;
}

/** Tutte le skin, nell'ordine in cui si vedono nello Shop; in fondo quelle del Pass. */
export const SKINS: SkinData[] = [
  { id: 'skin-anubi-rame', characterId: 'anubi', name: 'Anubi di Rame', rarity: 'bronzo', text: 'Pelo color rame e copricapo turchese.' },
  { id: 'skin-sobek-corallo', characterId: 'sobek', name: 'Sobek Corallo', rarity: 'bronzo', text: 'Un coccodrillo rosso come i coralli del Mar Rosso.' },
  { id: 'skin-bastet-ninja', characterId: 'bastet', name: 'Bastet Ninja', rarity: 'turchese', text: 'Fascia e mascherina: silenziosa come una vera gatta.' },
  { id: 'skin-shu-aviatore', characterId: 'shu', name: 'Shu Aviatore', rarity: 'turchese', text: 'Casco di cuoio, occhialoni e sciarpa al vento.' },
  { id: 'skin-seth-pirata', characterId: 'seth', name: 'Seth Pirata', rarity: 'lapislazzuli', text: 'Cappello, benda e sciabola: il terrore del Nilo!' },
  { id: 'skin-sekhmet-rockstar', characterId: 'sekhmet', name: 'Sekhmet Rockstar', rarity: 'lapislazzuli', text: 'Criniera rosa, occhiali a stella e chitarra.' },
  { id: 'skin-ammit-regina', characterId: 'ammit', name: 'Ammit Regina', rarity: 'oro', text: 'Corona, mantello reale e una luce tutta d\'oro.' },
  { id: 'skin-nefti-luna', characterId: 'nefti', name: 'Nefti Luna d\'Argento', rarity: 'oro', text: 'Ali d\'argento e una falce di luna che brilla.' },
  { id: 'skin-horus-fenice', characterId: 'horus', name: 'Horus Fenice', rarity: 'sole', text: 'Ali di fuoco e frecce infuocate con la scia.' },
  { id: 'skin-khepri-galattico', characterId: 'khepri', name: 'Khepri Galattico', rarity: 'sole', text: 'Corazza di stelle: fa rotolare un pianeta intero!' },
  { id: 'skin-tefnut-tramonto', characterId: 'tefnut', name: 'Tefnut Tramonto', rarity: 'bronzo', text: 'I colori del cielo quando il sole scende sul Nilo.' },
  { id: 'skin-geb-giardiniere', characterId: 'geb', name: 'Geb Giardiniere', rarity: 'turchese', text: 'Grembiule, rastrello e un\'oca piena di fiori.' },
  // esclusive del Pass, dalla più semplice (Gratis) alla migliore (Egizio)
  { id: 'skin-thoth-inventore', characterId: 'thoth', name: 'Thoth Inventore', rarity: 'lapislazzuli', text: 'Occhialoni, ingranaggi e una lampadina piena di idee.', pass: true },
  { id: 'skin-thoth-maestro', characterId: 'thoth', name: 'Thoth Maestro Inventore', rarity: 'oro', text: 'Ali meccaniche d\'ottone e ingranaggi che brillano.', pass: true },
  { id: 'skin-thoth-stelle', characterId: 'thoth', name: 'Thoth Maestro delle Stelle', rarity: 'sole', text: 'Ali di cielo stellato e geroglifici che brillano come comete.', pass: true },
  { id: 'skin-anubi-alba', characterId: 'anubi', name: 'Anubi dell\'Alba', rarity: 'turchese', text: 'I colori del mattino e una sciarpa al vento.', pass: true },
  { id: 'skin-anubi-sole', characterId: 'anubi', name: 'Anubi Re del Sole', rarity: 'sole', text: 'Il sole alle spalle e fendenti di luce infuocata.', pass: true },
  { id: 'skin-anubi-imperatore', characterId: 'anubi', name: 'Anubi Imperatore del Sole', rarity: 'sole', text: 'Un sole doppio, ali di fiamma e armatura d\'oro rosso.', pass: true },
  { id: 'skin-iside-farfalla', characterId: 'iside', name: 'Iside Farfalla', rarity: 'turchese', text: 'Ali rosa e gialle come una farfalla di primavera.', pass: true },
  { id: 'skin-iside-regina', characterId: 'iside', name: 'Iside Regina Farfalla', rarity: 'oro', text: 'Grandi ali blu bordate d\'oro e una corona che brilla.', pass: true },
  { id: 'skin-anubi-ossidiana', characterId: 'anubi', name: 'Anubi d\'Ossidiana', rarity: 'sole', text: 'Pietra nera, vene che brillano e ali di fuoco turchese.', pass: true },
  { id: 'skin-anubi-ossidiana-reale', characterId: 'anubi', name: 'Anubi d\'Ossidiana Reale', rarity: 'sole', text: 'Ali d\'oro e turchese, doppia corona e cristalli magici.', pass: true },
];

/** Le skin che si comprano nello Shop. */
export const SHOP_SKINS = SKINS.filter((s) => !s.pass);

export function getSkin(id: string | undefined): SkinData | undefined {
  return SKINS.find((s) => s.id === id);
}

export function skinPrice(skin: SkinData): number {
  return SKIN_PRICES[skin.rarity];
}

/** La skin di un amico arrivata dalla rete, se esiste ed è di quel dio; altrimenti `fallback`. */
export function lookFromNet(skin: string | undefined, characterId: string, fallback: Look): Look {
  const s = getSkin(skin);
  return s && s.characterId === characterId ? s.id : fallback;
}
