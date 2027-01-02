// Il Pass (GAME_DESIGN.md, sezione 23): versioni, prezzi, soglie e premi.
// Il Gratis ce l'hanno tutti. Il Normale e l'Egizio si comprano una volta sola con gli scarabei d'oro (mai con soldi veri).
// Non scade mai e gli XP contano anche prima di comprare qualcosa.
//
// Prezzi: chi gioca 5 partite al giorno e vince 1 volta su 4 guadagna circa 210 scarabei al giorno (missioni comprese).
// Gli scarabei in più di un Pass (sarcofagi compresi) devono restare SEMPRE meno del suo prezzo, anche con la massima fortuna:
//   Normale: in media 1940, al massimo 3550 · Egizio dal Gratis: 5930, 7850 · dal Normale all'Egizio: 3990, 4300.

import type { SarcophagusTier } from './progression';
import type { SkinId } from './skins';

/** Le due versioni che si comprano. */
export type PassTier = 'normale' | 'egizio';
/** Tutte le versioni: il Gratis è di tutti. */
export type PassRow = 'gratis' | PassTier;
/** Dalla più semplice alla più ricca. */
export const PASS_ROWS: PassRow[] = ['gratis', 'normale', 'egizio'];

export const PASS = {
  name: 'Pass',
  tiers: {
    gratis: { name: 'Pass Gratis', price: 0 },
    normale: { name: 'Pass Normale', price: 6000 },
    egizio: { name: 'Pass Egizio', price: 12000 },
  } satisfies Record<PassRow, { name: string; price: number }>,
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
    // le versioni più belle (Normale) e le migliori (Egizio)
    { id: 'cornice-papiro-reale', name: 'Papiro Reale' },
    { id: 'cornice-scarabeo-reale', name: 'Scarabeo Reale' },
    { id: 'cornice-occhio-reale', name: 'Occhio Reale' },
    { id: 'cornice-faraone-reale', name: 'Gran Faraone' },
    { id: 'cornice-papiro-divina', name: 'Papiro Divino' },
    { id: 'cornice-scarabeo-divina', name: 'Scarabeo Divino' },
    { id: 'cornice-occhio-divina', name: 'Occhio Divino' },
    { id: 'cornice-faraone-divina', name: 'Faraone Eterno' },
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

/**
 * I premi di una soglia, a strati: quello del Gratis, quello che il Normale aggiunge e quello che l'Egizio aggiunge ancora.
 * Così chi passa a un Pass superiore riceve proprio gli strati che gli mancano, e alla fine ha le stesse cose di chi lo compra subito.
 */
export type PassStep = Record<PassRow, PassReward[]>;

/** Quantità: il Normale dà il doppio del Gratis, l'Egizio quattro volte tanto. */
const amount = (kind: 'scarabei' | 'polvere', n: number): PassStep => ({
  gratis: [{ kind, amount: n }],
  normale: [{ kind, amount: n }],
  egizio: [{ kind, amount: 2 * n }],
});
const scarabs = (n: number) => amount('scarabei', n);
const stardust = (n: number) => amount('polvere', n);
const sarcophagi = (tier: SarcophagusTier | 'sorpresa', count: number): PassReward[] => [{ kind: 'sarcofago', tier, count }];
/** 1 a sorpresa, 2 a sorpresa, e per l'Egizio 2 a sorpresa più 1 d'Oro (invece di 4: meno, ma più raro). */
const surprise = (): PassStep => ({ gratis: sarcophagi('sorpresa', 1), normale: sarcophagi('sorpresa', 1), egizio: sarcophagi('oro', 1) });
const pharaoh = (): PassStep => ({ gratis: sarcophagi('faraone', 1), normale: sarcophagi('faraone', 1), egizio: sarcophagi('faraone', 2) });
/** Cornice semplice, più bella e migliore. */
const frame = (id: FrameId): PassStep => ({
  gratis: [{ kind: 'cornice', id }],
  normale: [{ kind: 'cornice', id: `${id}-reale` }],
  egizio: [{ kind: 'cornice', id: `${id}-divina` }],
});
/** Skin semplice, più bella e migliore (se l'Egizio ne dà due, la più bella è l'ultima). */
const skin = (simple: SkinId, better: SkinId, ...best: SkinId[]): PassStep => ({
  gratis: [{ kind: 'skin', skin: simple }],
  normale: [{ kind: 'skin', skin: better }],
  egizio: best.map((id) => ({ kind: 'skin', skin: id })),
});

/** I premi in ordine: il primo è quello della soglia 1. Rà non c'è: resta solo nel Cammino delle Coppe. */
export const PASS_STEPS: PassStep[] = [
  scarabs(40),
  stardust(30),
  frame('cornice-papiro'),
  scarabs(50),
  stardust(40),
  surprise(),
  scarabs(60),
  stardust(50),
  scarabs(70),
  skin('skin-thoth-inventore', 'skin-thoth-maestro', 'skin-thoth-stelle'), // 10
  stardust(60),
  scarabs(80),
  frame('cornice-scarabeo'),
  surprise(),
  stardust(80),
  scarabs(100),
  stardust(90),
  scarabs(110),
  frame('cornice-occhio'),
  surprise(), // 20
  stardust(110),
  skin('skin-anubi-alba', 'skin-anubi-sole', 'skin-anubi-imperatore'),
  scarabs(120),
  stardust(120),
  scarabs(130),
  stardust(140),
  surprise(),
  scarabs(150),
  frame('cornice-faraone'),
  stardust(160), // 30
  scarabs(180),
  stardust(180),
  scarabs(210),
  skin('skin-iside-farfalla', 'skin-iside-regina', 'skin-anubi-ossidiana', 'skin-anubi-ossidiana-reale'),
  pharaoh(), // 35
];

/** La skin in vetrina nello Shop: la più bella di tutte. */
export const PASS_STAR: SkinId = 'skin-anubi-ossidiana-reale';

export const PASS_LAST = PASS_STEPS.length;
/** Gli XP dell'ultima soglia: oltre non si va. */
export const PASS_MAX_XP = PASS_LAST * PASS.xpPerStep;

/** Cosa danno in tutto le versioni dopo `from` (null = da niente) fino a `to` compresa, a una soglia. Le quantità uguali si sommano. */
export function passRewards(step: PassStep, from: PassRow | null, to: PassRow): PassReward[] {
  const total: PassReward[] = [];
  for (const row of PASS_ROWS.slice(from ? PASS_ROWS.indexOf(from) + 1 : 0, PASS_ROWS.indexOf(to) + 1)) {
    for (const r of step[row]) {
      const same = total.find((t) => t.kind === r.kind && (t.kind !== 'sarcofago' || t.tier === (r as typeof t).tier));
      if (same && (same.kind === 'scarabei' || same.kind === 'polvere')) same.amount += (r as typeof same).amount;
      else if (same?.kind === 'sarcofago') same.count += (r as typeof same).count;
      else total.push({ ...r });
    }
  }
  return total;
}

/** Il premio di una versione come si mostra: la quantità totale, oppure la sua skin o cornice (senza quelle più semplici). */
export function shownRewards(step: PassStep, row: PassRow): PassReward[] {
  const own = step[row];
  return own[0].kind === 'skin' || own[0].kind === 'cornice' ? own : passRewards(step, null, row);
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
