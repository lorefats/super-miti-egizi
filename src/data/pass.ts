// Pass del Faraone (GAME_DESIGN.md, sezione 23): prezzo, livelli e premi.
// Si compra una volta sola con gli scarabei d'oro, non scade mai e i livelli avanzano anche prima di comprarlo.
//
// Prezzo: chi gioca 5 partite al giorno e vince 1 volta su 4 guadagna circa 210 scarabei al giorno (missioni comprese):
// 6000 scarabei sono circa 4 settimane. Dentro il Pass ne tornano indietro circa 1300 (sarcofagi compresi).

import type { SarcophagusTier } from './progression';
import type { SkinId } from './skins';

export const PASS = {
  name: 'Pass del Faraone',
  /** scarabei d'oro */
  price: 6000,
  /** punti per salire di un livello (uguali per tutti i livelli) */
  pointsPerLevel: 120,
  points: {
    /** partita finita (chi esce prima non li prende) */
    match: 10,
    /** in più a chi vince */
    victory: 10,
    /** ogni missione del giorno compiuta */
    mission: 15,
  },
  /** chi giocava già prima del Pass riceve i punti delle partite fatte, ma al massimo fino a questo livello */
  pastMatchesMaxLevel: 10,
};

export type FrameId = `cornice-${string}`;
export type TitleId = `titolo-${string}`;
export type EffectId = `effetto-${string}`;
/** Le tre cose estetiche del Pass che si possono usare, una per tipo. */
export type CosmeticKind = 'cornice' | 'titolo' | 'effetto';
export type CosmeticId = FrameId | TitleId | EffectId;

export interface Cosmetic {
  /** non cambiarlo mai: è scritto nei salvataggi */
  id: CosmeticId;
  name: string;
}

/** Cornici del ritratto (disegni in src/art/pass.ts), titoli sotto il nome ed effetti dei colpi (src/art/shotFx.ts). */
export const COSMETICS: Record<CosmeticKind, Cosmetic[]> = {
  cornice: [
    { id: 'cornice-papiro', name: 'Papiro' },
    { id: 'cornice-scarabeo', name: 'Scarabeo' },
    { id: 'cornice-loto', name: 'Loto' },
    { id: 'cornice-piramide', name: 'Piramide' },
    { id: 'cornice-occhio', name: 'Occhio di Horus' },
    { id: 'cornice-faraone', name: 'del Faraone' },
  ],
  titolo: [
    { id: 'titolo-amico', name: 'Amico del Faraone' },
    { id: 'titolo-esploratore', name: 'Esploratore' },
    { id: 'titolo-dune', name: 'Re delle Dune' },
    { id: 'titolo-custode', name: 'Custode del Nilo' },
    { id: 'titolo-leone', name: 'Cuore di Leone' },
    { id: 'titolo-tempesta', name: 'Signore della Tempesta' },
    { id: 'titolo-leggenda', name: "Leggenda d'Egitto" },
  ],
  effetto: [
    { id: 'effetto-sabbia', name: "Sabbia d'oro" },
    { id: 'effetto-gocce', name: 'Gocce del Nilo' },
    { id: 'effetto-petali', name: 'Petali' },
    { id: 'effetto-geroglifici', name: 'Geroglifici' },
    { id: 'effetto-stelle', name: 'Stelle' },
  ],
};

export type PassReward =
  | { kind: 'scarabei'; amount: number }
  | { kind: 'sarcofago'; tier: SarcophagusTier }
  | { kind: 'skin'; skin: SkinId }
  | { kind: CosmeticKind; id: CosmeticId };

/** I premi in ordine: il primo è quello del livello 1. Rà non c'è: resta solo nel Cammino delle Coppe. */
export const PASS_REWARDS: PassReward[] = [
  { kind: 'titolo', id: 'titolo-amico' },
  { kind: 'cornice', id: 'cornice-papiro' },
  { kind: 'scarabei', amount: 100 },
  { kind: 'effetto', id: 'effetto-sabbia' },
  { kind: 'skin', skin: 'skin-tefnut-tramonto' },
  { kind: 'sarcofago', tier: 'bronzo' },
  { kind: 'titolo', id: 'titolo-esploratore' },
  { kind: 'cornice', id: 'cornice-scarabeo' },
  { kind: 'effetto', id: 'effetto-gocce' },
  { kind: 'sarcofago', tier: 'bronzo' },
  // 11
  { kind: 'titolo', id: 'titolo-dune' },
  { kind: 'cornice', id: 'cornice-loto' },
  { kind: 'effetto', id: 'effetto-petali' },
  { kind: 'sarcofago', tier: 'oro' },
  { kind: 'skin', skin: 'skin-geb-giardiniere' },
  { kind: 'titolo', id: 'titolo-custode' },
  { kind: 'scarabei', amount: 150 },
  { kind: 'cornice', id: 'cornice-piramide' },
  { kind: 'effetto', id: 'effetto-geroglifici' },
  { kind: 'titolo', id: 'titolo-leone' },
  // 21
  { kind: 'cornice', id: 'cornice-occhio' },
  { kind: 'titolo', id: 'titolo-tempesta' },
  { kind: 'sarcofago', tier: 'oro' },
  { kind: 'effetto', id: 'effetto-stelle' },
  { kind: 'skin', skin: 'skin-thoth-inventore' },
  { kind: 'titolo', id: 'titolo-leggenda' },
  { kind: 'scarabei', amount: 200 },
  { kind: 'cornice', id: 'cornice-faraone' },
  { kind: 'sarcofago', tier: 'faraone' },
  { kind: 'skin', skin: 'skin-anubi-sole' },
];

export const PASS_LEVELS = PASS_REWARDS.length;
/** I punti dell'ultimo livello: oltre non si va. */
export const PASS_MAX_POINTS = PASS_LEVELS * PASS.pointsPerLevel;

/** A che livello si è con questi punti (0 = non ancora al primo). */
export function passLevel(points: number): number {
  return Math.min(PASS_LEVELS, Math.floor(points / PASS.pointsPerLevel));
}

/** I punti di chi aveva già fatto `matches` partite prima che ci fosse il Pass. */
export function pointsForPastMatches(matches: number): number {
  return Math.min(matches * PASS.points.match, PASS.pastMatchesMaxLevel * PASS.pointsPerLevel);
}

export function getCosmetic(kind: CosmeticKind, id: string | undefined): Cosmetic | undefined {
  return COSMETICS[kind].find((c) => c.id === id);
}
