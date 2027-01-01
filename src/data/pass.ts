// Il Pass (GAME_DESIGN.md, sezione 23): versioni, prezzi, soglie e premi.
// Si compra una volta sola con gli scarabei d'oro (mai con soldi veri), non scade mai e gli XP contano anche prima di comprarlo.
//
// Prezzo: chi gioca 5 partite al giorno e vince 1 volta su 4 guadagna circa 210 scarabei al giorno (missioni comprese):
// 6000 sono circa 4 settimane, 10000 circa 7. Dentro ne tornano indietro, sarcofagi compresi, circa 1900 (Normale) o 3900 (Egizio).

import type { SarcophagusTier } from './progression';
import type { SkinId } from './skins';

/** Le due versioni: l'Egizio ha le stesse soglie, con le quantità raddoppiate e cornici e skin anche in versione più bella. */
export type PassTier = 'normale' | 'egizio';

export const PASS = {
  name: 'Pass',
  tiers: {
    normale: { name: 'Pass Normale', price: 6000 },
    egizio: { name: 'Pass Egizio', price: 10000 },
  } satisfies Record<PassTier, { name: string; price: number }>,
  /** XP da una soglia all'altra (uguali per tutte) */
  xpPerStep: 100,
  xp: {
    /** partita finita (chi esce prima non li prende) */
    match: 10,
    /** in più a chi vince */
    victory: 10,
    /** ogni missione del giorno compiuta */
    mission: 15,
  },
  /** chi giocava già prima del Pass riceve gli XP delle partite fatte, ma al massimo questi */
  pastMatchesMaxXp: 1200,
};

/** Quanto costa passare dal Normale all'Egizio: la differenza. */
export const PASS_UPGRADE_PRICE = PASS.tiers.egizio.price - PASS.tiers.normale.price;

export type FrameId = `cornice-${string}`;
export type TitleId = `titolo-${string}`;
export type EffectId = `effetto-${string}`;
/** Le cose estetiche che si possono usare, una per tipo. */
export type CosmeticKind = 'cornice' | 'titolo' | 'effetto';
export type CosmeticId = FrameId | TitleId | EffectId;

export interface Cosmetic {
  /** non cambiarlo mai: è scritto nei salvataggi */
  id: CosmeticId;
  name: string;
}

/**
 * Titoli ed effetti (e le cornici Loto e Piramide) erano premi del primo Pass: chi li ha presi li tiene e li usa ancora.
 * Cornici del ritratto (disegni in src/art/pass.ts), titoli sotto il nome ed effetti dei colpi (src/art/shotFx.ts).
 */
export const COSMETICS: Record<CosmeticKind, Cosmetic[]> = {
  cornice: [
    { id: 'cornice-papiro', name: 'Papiro' },
    { id: 'cornice-scarabeo', name: 'Scarabeo' },
    { id: 'cornice-loto', name: 'Loto' },
    { id: 'cornice-piramide', name: 'Piramide' },
    { id: 'cornice-occhio', name: 'Occhio di Horus' },
    { id: 'cornice-faraone', name: 'del Faraone' },
    // le versioni più belle, per il Pass Egizio
    { id: 'cornice-papiro-reale', name: 'Papiro Reale' },
    { id: 'cornice-scarabeo-reale', name: 'Scarabeo Reale' },
    { id: 'cornice-occhio-reale', name: 'Occhio Reale' },
    { id: 'cornice-faraone-reale', name: 'Gran Faraone' },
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
  | { kind: 'polvere'; amount: number }
  /** "sorpresa" = di tipo a caso, come quello di chi vince */
  | { kind: 'sarcofago'; tier: SarcophagusTier | 'sorpresa'; count: number }
  | { kind: 'skin'; skin: SkinId }
  | { kind: CosmeticKind; id: CosmeticId };

export interface PassStep {
  reward: PassReward;
  /** quello che l'Egizio dà in più, quando il premio non si può raddoppiare: la versione più bella */
  better?: PassReward;
}

const scarabs = (amount: number): PassStep => ({ reward: { kind: 'scarabei', amount } });
const stardust = (amount: number): PassStep => ({ reward: { kind: 'polvere', amount } });
const sarcophagus = (tier: SarcophagusTier | 'sorpresa'): PassStep => ({ reward: { kind: 'sarcofago', tier, count: 1 } });
const frame = (id: FrameId, better: FrameId): PassStep => ({ reward: { kind: 'cornice', id }, better: { kind: 'cornice', id: better } });
const skin = (id: SkinId, better: SkinId): PassStep => ({ reward: { kind: 'skin', skin: id }, better: { kind: 'skin', skin: better } });

/** I premi in ordine: il primo è quello della soglia 1. Rà non c'è: resta solo nel Cammino delle Coppe. */
export const PASS_STEPS: PassStep[] = [
  scarabs(40),
  stardust(30),
  frame('cornice-papiro', 'cornice-papiro-reale'),
  scarabs(50),
  stardust(40),
  sarcophagus('sorpresa'),
  scarabs(60),
  stardust(50),
  scarabs(70),
  skin('skin-thoth-inventore', 'skin-thoth-maestro'), // 10
  stardust(60),
  scarabs(80),
  frame('cornice-scarabeo', 'cornice-scarabeo-reale'),
  sarcophagus('sorpresa'),
  stardust(80),
  scarabs(100),
  stardust(90),
  scarabs(110),
  frame('cornice-occhio', 'cornice-occhio-reale'),
  sarcophagus('sorpresa'), // 20
  stardust(110),
  skin('skin-anubi-sole', 'skin-anubi-imperatore'),
  scarabs(120),
  stardust(120),
  scarabs(130),
  stardust(140),
  sarcophagus('sorpresa'),
  scarabs(150),
  frame('cornice-faraone', 'cornice-faraone-reale'),
  stardust(160), // 30
  scarabs(180),
  stardust(180),
  scarabs(210),
  skin('skin-anubi-ossidiana', 'skin-anubi-ossidiana-reale'),
  sarcophagus('faraone'), // 35
];

/** La skin in vetrina nello Shop: la più bella di tutte. */
export const PASS_STAR: SkinId = 'skin-anubi-ossidiana-reale';

export const PASS_LAST = PASS_STEPS.length;
/** Gli XP dell'ultima soglia: oltre non si va. */
export const PASS_MAX_XP = PASS_LAST * PASS.xpPerStep;

/** Quello che l'Egizio dà in più del Normale a una soglia: lo stesso premio un'altra volta, o la versione più bella. */
export function egyptianExtra(step: PassStep): PassReward {
  return step.better ?? step.reward;
}

/** Il premio di una soglia come si mostra: per l'Egizio la quantità totale, o la versione più bella. */
export function shownReward(step: PassStep, tier: PassTier): PassReward {
  if (tier === 'normale') return step.reward;
  const r = egyptianExtra(step);
  if (r.kind === 'scarabei' || r.kind === 'polvere') return { ...r, amount: r.amount * 2 };
  return r.kind === 'sarcofago' ? { ...r, count: r.count * 2 } : r;
}

/** A che soglia si è con questi XP (0 = non ancora alla prima). */
export function passStep(xp: number): number {
  return Math.min(PASS_LAST, Math.floor(xp / PASS.xpPerStep));
}

/** Gli XP di chi aveva già fatto `matches` partite prima che ci fosse il Pass. */
export function xpForPastMatches(matches: number): number {
  return Math.min(matches * PASS.xp.match, PASS.pastMatchesMaxXp);
}

export function getCosmetic(kind: CosmeticKind, id: string | undefined): Cosmetic | undefined {
  return COSMETICS[kind].find((c) => c.id === id);
}
