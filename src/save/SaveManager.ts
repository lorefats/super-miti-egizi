/**
 * UNICO punto che legge e scrive i progressi sul telefono (localStorage).
 * I dati hanno un numero di versione: se in futuro cambiano forma, `migrate` porta
 * i salvataggi vecchi alla forma nuova senza perdere niente.
 */

import { ROSTER, isPlayable } from '../data/characters';
import { VOLUME } from '../data/audio';
import { MEDALS, type Medal, type MedalId, type MedalProgress } from '../data/medals';
import { dayNumber, missionsOf, type MatchDeeds, type Mission } from '../data/missions';
import { SOCCER } from '../data/soccer';
import {
  COSMETICS,
  PASS,
  PASS_LAST,
  PASS_MAX_XP,
  PASS_STEPS,
  PASS_ROWS,
  getCosmetic,
  passRewards,
  passStep,
  xpForPastMatches,
  type Cosmetic,
  type CosmeticId,
  type CosmeticKind,
  type EffectId,
  type PassReward,
  type PassRow,
  type PassTier,
} from '../data/pass';
import { getSkin, skinPrice, type Look, type SkinId } from '../data/skins';
import { GIFT_CODES } from '../data/gifts';
import { decodeBackup, encodeBackup } from './backup';
import { sha256 } from './sha256';
import { CHRISTMAS_REWARDS, CHRISTMAS_SCARABS_IF_NONE, christmasSeason } from '../data/natale';
import {
  MAX_LEVEL,
  NEW_GOD_WITHIN,
  PRESTIGE_TROPHIES,
  PROFILE,
  ROAD_CHARACTERS,
  SARCOPHAGI,
  TROPHY_ROAD,
  UPGRADE_COST,
  prizeForPlace,
  trophiesForPlace,
  type GameMode,
  type PlacePrize,
  type RoadReward,
  type SarcophagusLoot,
  type SarcophagusTier,
} from '../data/progression';

const STORAGE_KEY = 'super-miti-egizi:salvataggio';
const CURRENT_VERSION = 12;
/** Il personaggio che hanno tutti fin dall'inizio. */
const STARTER = 'anubi';
/**
 * "?prova" nell'indirizzo: tutti i personaggi giocabili si possono scegliere, per provarli
 * (non vengono sbloccati davvero e non si possono potenziare).
 */
const TRY_ALL = typeof location !== 'undefined' && new URLSearchParams(location.search).has('prova');

export interface CharacterProgress {
  /** coppe attuali di questo personaggio (mai sotto zero) */
  trophies: number;
  /** il massimo di coppe mai raggiunto */
  bestTrophies: number;
  /** livello di potenziamento (1-11) */
  level: number;
}

export interface SaveData {
  version: number;
  characters: Record<string, CharacterProgress>;
  stats: { matches: number; victories: number };
  /** valute (si trovano nei sarcofagi) */
  scarabs: number;
  stardust: number;
  /** sarcofagi vinti e non ancora aperti */
  pendingSarcophagi: number;
  /** sarcofagi aperti di fila senza trovare un dio nuovo (per il dio garantito) */
  sarcophagiSinceGod: number;
  /** personaggio scelto nella Lobby */
  selectedCharacter: string;
  /** modalità scelta nella Lobby (Solo, Duo, Calcio o Allenamento) */
  mode: GameMode;
  /** personaggi sbloccati (Anubi c'è sempre) */
  unlocked: string[];
  /** tappe del Cammino delle Coppe già ritirate (coppe della tappa) */
  roadClaimed: number[];
  /** sarcofagi di tipo deciso (dal Cammino o dal 2° posto), da aprire prima di quelli a sorpresa */
  sarcophagusQueue: SarcophagusTier[];
  /** Impostazioni di questo telefono (non fanno parte del codice di backup) */
  settings: Settings;
  /** nome scelto dal giocatore (vuoto = non l'ha ancora scelto) */
  playerName: string;
  /** Evento di Natale */
  christmas: ChristmasProgress;
  /** skin comprate nello Shop e quella equipaggiata da ogni dio (id del dio → id della skin) */
  skins: { owned: SkinId[]; equipped: Record<string, SkinId> };
  /** codici regalo già usati su questo telefono (id, non il codice) */
  giftsUsed: string[];
  /** ha già fatto (o saltato) il tutorial */
  tutorialDone: boolean;
  /** missioni del giorno `day`: a che punto è ognuna delle tre */
  missions: { day: number; progress: number[] };
  /** statistiche di ogni dio con cui si è giocato */
  godStats: Record<string, GodStats>;
  /** medaglie già vinte: restano anche se poi si perdono coppe */
  medals: MedalId[];
  /** Il Pass */
  pass: PassProgress;
}

export interface PassProgress {
  /** la versione comprata (null = nessuna: si ha quella gratis) */
  tier: PassTier | null;
  /** gli XP: si accumulano anche prima di comprarlo */
  points: number;
  /** soglie di cui si è già ritirato tutto il premio della propria versione */
  claimed: number[];
  /** soglie ritirate quando i premi erano più piccoli: aspettano la differenza (si prende una volta sola, aprendo il Pass) */
  due: number[];
  /** cornici, titoli ed effetti presi, e quelli in uso */
  items: CosmeticId[];
  using: Partial<Record<CosmeticKind, CosmeticId>>;
}

/** Cosa si è fatto con un dio (contano le partite giocate da quando ci sono le statistiche). */
export interface GodStats {
  matches: number;
  victories: number;
  damage: number;
  defeats: number;
  goals: number;
  /** record di danni in una sola partita (Solo o Duo: nel Calcio si riappare e i danni sono molti di più) */
  bestDamage: number;
}

export interface ChristmasProgress {
  /** di quale Natale sono questi dati (anno in cui comincia): l'anno dopo si riparte da zero */
  season: number;
  /** palle di neve raccolte in questo Natale */
  snowballs: number;
  /** premi già presi (palle di neve del traguardo) */
  claimed: number[];
  /** interruttore "Valle Innevata" nella Lobby */
  snowMap: boolean;
}

/** Un premio dell'evento di Natale appena preso: un dio sbloccato oppure scarabei (se si avevano già tutti). */
export type ChristmasPrize = { snowballs: number; characterId?: string; scarabs?: number };

export interface Settings {
  /** volume di musica ed effetti: da 0 (spento) a VOLUME.steps */
  musicVolume: number;
  sfxVolume: number;
  vibration: boolean;
  /** "Meno lampi": niente lampi né scosse a tutto schermo */
  lessFlashes: boolean;
  /** "Gira schermo": col telefono in verticale il gioco si ruota da solo in orizzontale */
  rotateScreen: boolean;
  /** "Non dirlo più" nell'avviso sui colori cambiati dal browser */
  colorWarningOff: boolean;
}

/** Risultato di una partita, per la schermata Risultati. */
export interface MatchReward {
  characterId: string;
  place: number;
  /** coppe guadagnate (o perse) davvero, dopo il limite dello zero */
  trophiesDelta: number;
  trophiesBefore: number;
  trophiesAfter: number;
  totalTrophies: number;
  /** premio per il posto: sarcofago (da aprire nella Lobby) e/o scarabei */
  prize: PlacePrize;
  /** il personaggio ha appena raggiunto il Prestigio 1 */
  prestigeReached: boolean;
  /** missioni del giorno compiute con questa partita (gli scarabei sono già stati dati) */
  missions: Mission[];
  /** medaglie vinte con questa partita */
  medals: Medal[];
  /** soglia del Pass raggiunta con questa partita (manca se non si è saliti) */
  passStepReached?: number;
}

/** Risultato di un tentativo di potenziamento. */
export type UpgradeResult = 'ok' | 'max' | 'scarabei' | 'polvere' | 'bloccato';

/** I numeri più importanti dei progressi, per confrontare quelli di adesso con quelli di un codice di backup. */
export interface ProgressSummary {
  trophies: number;
  gods: number;
  skins: number;
  scarabs: number;
  passStep: number;
  passRow: PassRow;
}

/** Cosa c'è in un codice di backup: "sbagliato" = non è un codice intero, "nuovo" = viene da un gioco più nuovo di questo. */
export type BackupCheck = 'sbagliato' | 'nuovo' | { progress: SaveData; summary: ProgressSummary };

/** Risultato di un acquisto nello Shop. */
export type BuyResult = 'ok' | 'scarabei' | 'gia';

function emptySave(): SaveData {
  return {
    version: CURRENT_VERSION,
    characters: {},
    stats: { matches: 0, victories: 0 },
    scarabs: 0,
    stardust: 0,
    pendingSarcophagi: 0,
    sarcophagiSinceGod: 0,
    selectedCharacter: STARTER,
    mode: 'solo',
    unlocked: [STARTER],
    roadClaimed: [],
    sarcophagusQueue: [],
    settings: {
      musicVolume: VOLUME.normal,
      sfxVolume: VOLUME.normal,
      vibration: true,
      // chi sul telefono ha già scelto "Riduci movimento" parte con meno lampi
      lessFlashes: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
      rotateScreen: false,
      colorWarningOff: false,
    },
    playerName: '',
    christmas: { season: christmasSeason(), snowballs: 0, claimed: [], snowMap: true },
    skins: { owned: [], equipped: {} },
    giftsUsed: [],
    tutorialDone: false,
    missions: { day: 0, progress: [0, 0, 0] },
    godStats: {},
    medals: [],
    pass: { tier: null, points: 0, claimed: [], due: [], items: [], using: {} },
  };
}

/** Porta un salvataggio di qualsiasi versione alla versione attuale. */
function migrate(raw: unknown): SaveData {
  const data = emptySave();
  if (!raw || typeof raw !== 'object') return data;
  const r = raw as Partial<SaveData>;
  // copia solo i campi validi, così un dato rovinato non blocca il gioco.
  // Versione 1 → 2: arrivano livelli, personaggi sbloccati, Cammino delle Coppe e coda dei sarcofagi;
  // i campi che mancano prendono il valore di partenza (livello 1, solo Anubi, niente ritirato).
  const validIds = new Set(ROSTER.map((c) => c.id));
  if (r.characters && typeof r.characters === 'object') {
    for (const [id, c] of Object.entries(r.characters)) {
      const trophies = Math.max(0, Math.floor(Number(c?.trophies) || 0));
      const best = Math.max(trophies, Math.floor(Number(c?.bestTrophies) || 0));
      const level = Math.min(MAX_LEVEL, Math.max(1, Math.floor(Number(c?.level) || 1)));
      data.characters[id] = { trophies, bestTrophies: best, level };
    }
  }
  if (r.stats) {
    data.stats.matches = Math.max(0, Math.floor(Number(r.stats.matches) || 0));
    data.stats.victories = Math.max(0, Math.floor(Number(r.stats.victories) || 0));
  }
  const count = (v: unknown) => Math.max(0, Math.floor(Number(v) || 0));
  data.scarabs = count(r.scarabs);
  data.stardust = count(r.stardust);
  data.pendingSarcophagi = count(r.pendingSarcophagi);
  // Versione 8 → 9: arriva il dio garantito (se manca: si comincia a contare adesso)
  data.sarcophagiSinceGod = count(r.sarcophagiSinceGod);
  if (Array.isArray(r.unlocked)) {
    for (const id of r.unlocked) if (typeof id === 'string' && validIds.has(id) && !data.unlocked.includes(id)) data.unlocked.push(id);
  }
  if (Array.isArray(r.roadClaimed)) {
    const steps = new Set(TROPHY_ROAD.map((s) => s.trophies));
    data.roadClaimed = [...new Set(r.roadClaimed.map(Number).filter((t) => steps.has(t)))];
  }
  if (Array.isArray(r.sarcophagusQueue)) {
    const tiers = new Set<string>(SARCOPHAGI.map((s) => s.tier));
    data.sarcophagusQueue = r.sarcophagusQueue.filter((t): t is SarcophagusTier => tiers.has(t));
  }
  // Versione 2 → 3: arrivano le impostazioni (se mancano: tutto acceso)
  // Versione 4 → 5: arriva "Gira schermo" (se manca: spento)
  // Versione 8 → 9: "Suoni" e "Musica" non sono più sì/no ma volumi (chi li aveva spenti li ritrova a zero), e arriva "Meno lampi"
  if (r.settings && typeof r.settings === 'object') {
    const s: Partial<Settings> & { sound?: unknown; music?: unknown } = r.settings;
    const volume = (v: unknown, old: unknown) =>
      typeof v === 'number' && v >= 0 ? Math.min(VOLUME.steps, Math.round(v)) : old === false ? 0 : VOLUME.normal;
    data.settings.musicVolume = volume(s.musicVolume, s.music);
    data.settings.sfxVolume = volume(s.sfxVolume, s.sound);
    for (const k of ['vibration', 'lessFlashes', 'rotateScreen', 'colorWarningOff'] as const) {
      if (typeof s[k] === 'boolean') data.settings[k] = s[k];
    }
  }
  // Versione 3 → 4: arriva il nome del giocatore (se manca: nessun nome, si mostra "Giocatore")
  if (typeof r.playerName === 'string') data.playerName = cleanName(r.playerName);
  // Versione 5 → 6: arriva l'evento di Natale (se manca: zero palle di neve, Valle Innevata accesa)
  const xm = r.christmas;
  if (xm && typeof xm === 'object' && Number(xm.season) === data.christmas.season) {
    const steps = new Set(CHRISTMAS_REWARDS.map((p) => p.snowballs));
    data.christmas.snowballs = count(xm.snowballs);
    if (Array.isArray(xm.claimed)) data.christmas.claimed = [...new Set(xm.claimed.map(Number).filter((n) => steps.has(n)))];
  }
  if (xm && typeof xm === 'object' && typeof xm.snowMap === 'boolean') data.christmas.snowMap = xm.snowMap;
  // Versione 6 → 7: arrivano le skin (se mancano: nessuna comprata, tutti con l'aspetto normale).
  // Una skin che questa versione del gioco non conosce si tiene lo stesso: è stata pagata.
  const sk = r.skins;
  if (sk && typeof sk === 'object') {
    if (Array.isArray(sk.owned)) data.skins.owned = [...new Set(sk.owned.filter((s): s is SkinId => typeof s === 'string' && s.startsWith('skin-')))];
    if (sk.equipped && typeof sk.equipped === 'object') {
      for (const [id, s] of Object.entries(sk.equipped)) if (validIds.has(id) && data.skins.owned.includes(s)) data.skins.equipped[id] = s;
    }
  }
  // Versione 7 → 8: arrivano i codici regalo (se mancano: nessuno usato)
  if (Array.isArray(r.giftsUsed)) data.giftsUsed = [...new Set(r.giftsUsed.filter((g) => typeof g === 'string'))];
  // tutorial (dalla versione 9): chi ha già fatto delle partite sa giocare, non gli parte da solo
  data.tutorialDone = r.tutorialDone === true || data.stats.matches > 0;
  // Versione 8 → 9: arrivano le missioni del giorno (se mancano: si comincia oggi da zero)
  if (r.missions && Array.isArray(r.missions.progress)) {
    data.missions = { day: count(r.missions.day), progress: data.missions.progress.map((_, i) => count(r.missions!.progress[i])) };
  }
  // Versione 8 → 9: arrivano le statistiche per dio (si comincia da zero) e le medaglie (quelle già meritate si danno nella Lobby)
  if (r.godStats && typeof r.godStats === 'object') {
    for (const [id, s] of Object.entries(r.godStats)) {
      if (!validIds.has(id)) continue;
      data.godStats[id] = {
        matches: count(s?.matches),
        victories: count(s?.victories),
        damage: count(s?.damage),
        defeats: count(s?.defeats),
        goals: count(s?.goals),
        bestDamage: count(s?.bestDamage),
      };
    }
  }
  if (Array.isArray(r.medals)) data.medals = MEDALS.map((m) => m.id).filter((id) => r.medals!.includes(id));
  // Versione 9 → 10: arriva il Pass (se manca: non comprato, con gli XP delle partite già fatte)
  const ps = r.pass;
  if (ps && typeof ps === 'object') {
    // Versione 10 → 11: il Pass ha due versioni e premi nuovi. Chi aveva comprato il primo ha il Normale, tiene tutto quello
    // che aveva ritirato e può prendere anche i premi nuovi: per questo le soglie ritirate ripartono da zero.
    const firstPass = (ps as { bought?: unknown }).bought === true;
    data.pass.tier = ps.tier === 'egizio' || ps.tier === 'normale' ? ps.tier : firstPass ? 'normale' : null;
    data.pass.points = Math.min(PASS_MAX_XP, count(ps.points));
    // (il primo Pass non aveva `tier`; il campo c'è anche quando vale null, cioè con il Pass Gratis)
    const steps = (list: unknown) => (Array.isArray(list) ? [...new Set(list.map(Number).filter((l) => Number.isInteger(l) && l >= 1 && l <= PASS_LAST))] : []);
    if ('tier' in ps) data.pass.claimed = steps(ps.claimed);
    // Versione 11 → 12: arriva il Gratis, e il Normale e l'Egizio danno il doppio di prima. Chi ne aveva comprato uno aspetta
    // la differenza delle soglie già ritirate.
    if (Number(r.version) >= 12) data.pass.due = steps(ps.due).filter((n) => data.pass.claimed.includes(n));
    else if (data.pass.tier) data.pass.due = [...data.pass.claimed];
    if (Array.isArray(ps.items)) data.pass.items = [...new Set(ps.items.filter((i) => typeof i === 'string'))];
    for (const kind of Object.keys(COSMETICS) as CosmeticKind[]) {
      const id = ps.using?.[kind];
      if (id && data.pass.items.includes(id)) data.pass.using[kind] = id;
    }
  } else data.pass.points = xpForPastMatches(data.stats.matches);
  if (r.mode === 'duo' || r.mode === 'calcio' || r.mode === 'allenamento') data.mode = r.mode;
  const sel = r.selectedCharacter;
  if (typeof sel === 'string' && data.unlocked.includes(sel) && isPlayable(sel)) data.selectedCharacter = sel;
  return data;
}

function summaryOf(d: SaveData): ProgressSummary {
  return {
    trophies: Object.values(d.characters).reduce((sum, c) => sum + c.trophies, 0),
    gods: d.unlocked.length,
    skins: d.skins.owned.length,
    scarabs: d.scarabs,
    passStep: passStep(d.pass.points),
    passRow: d.pass.tier ?? 'gratis',
  };
}

/** Pulisce un nome: niente spazi doppi o ai lati, solo lettere, numeri e pochi segni, al massimo PROFILE.nameMaxLength. */
export function cleanName(raw: string): string {
  return raw
    .replace(/[^\p{L}\p{N} _.!-]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, PROFILE.nameMaxLength)
    .trim();
}

class SaveManagerImpl {
  private data: SaveData = emptySave();

  constructor() {
    this.load();
  }

  private load(): void {
    try {
      const text = localStorage.getItem(STORAGE_KEY);
      this.data = migrate(text ? JSON.parse(text) : null);
    } catch {
      // niente salvataggio leggibile (navigazione privata, dati rovinati): si riparte da zero
      this.data = emptySave();
    }
  }

  private save(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // memoria piena o bloccata: il gioco continua, solo non ricorda
    }
  }

  private character(id: string): CharacterProgress {
    return (this.data.characters[id] ??= { trophies: 0, bestTrophies: 0, level: 1 });
  }

  getTrophies(characterId: string): number {
    return this.data.characters[characterId]?.trophies ?? 0;
  }

  /** Coppe totali del giocatore = somma di tutti i personaggi. */
  getTotalTrophies(): number {
    return Object.values(this.data.characters).reduce((sum, c) => sum + c.trophies, 0);
  }

  getCurrencies(): { scarabs: number; stardust: number } {
    return { scarabs: this.data.scarabs, stardust: this.data.stardust };
  }

  /** Sarcofagi da aprire: quelli a sorpresa più quelli di tipo già deciso. */
  getPendingSarcophagi(): number {
    return this.data.pendingSarcophagi + this.data.sarcophagusQueue.length;
  }

  /** Tipo del prossimo sarcofago da aprire, se è già deciso (viene dal Cammino o dal 2° posto). */
  nextSarcophagusTier(): SarcophagusTier | undefined {
    return this.data.sarcophagusQueue[0];
  }

  /** Modalità scelta nella Lobby. */
  getMode(): GameMode {
    // il Calcio si gioca solo con abbastanza coppe
    if (this.data.mode === 'calcio' && !this.isSoccerUnlocked()) return 'solo';
    return this.data.mode;
  }

  /** Il Calcio del Nilo è sbloccato (abbastanza coppe totali)? */
  isSoccerUnlocked(): boolean {
    return this.getTotalTrophies() >= SOCCER.unlockTrophies;
  }

  setMode(mode: GameMode): void {
    this.data.mode = mode;
    this.save();
  }

  getSelectedCharacter(): string {
    const id = this.data.selectedCharacter;
    return this.isUnlocked(id) && isPlayable(id) ? id : STARTER;
  }

  getSettings(): Readonly<Settings> {
    return this.data.settings;
  }

  setSetting<K extends keyof Settings>(key: K, value: Settings[K]): void {
    this.data.settings[key] = value;
    this.save();
  }

  /** Il nome del giocatore (se non l'ha scelto: "Giocatore"). */
  getPlayerName(): string {
    return this.data.playerName || PROFILE.defaultName;
  }

  /** Il giocatore ha già scelto un nome? */
  hasPlayerName(): boolean {
    return this.data.playerName.length > 0;
  }

  setPlayerName(name: string): void {
    this.data.playerName = cleanName(name);
    this.save();
  }

  /**
   * Prestigi per il profilo: i dèi che hanno il Prestigio 1 e quelli sbloccati più vicini (più coppe massime prima).
   */
  getPrestigeSummary(): { prestiges: string[]; closest: { id: string; best: number }[] } {
    const mine = ROSTER.map((c) => c.id).filter((id) => isPlayable(id) && this.isUnlocked(id));
    const prestiges = mine.filter((id) => this.hasPrestige(id));
    const closest = mine
      .filter((id) => !this.hasPrestige(id))
      .map((id) => ({ id, best: this.getBestTrophies(id) }))
      .sort((a, b) => b.best - a.best);
    return { prestiges, closest };
  }

  getStats(): Readonly<SaveData['stats']> {
    return this.data.stats;
  }

  // ------------------------------------------------------------ personaggi

  isUnlocked(id: string): boolean {
    return this.data.unlocked.includes(id) || (TRY_ALL && isPlayable(id));
  }

  /** Sceglie il personaggio per la Lobby e le partite (solo se sbloccato e giocabile). */
  selectCharacter(id: string): boolean {
    if (!this.isUnlocked(id) || !isPlayable(id)) return false;
    this.data.selectedCharacter = id;
    this.save();
    return true;
  }

  getLevel(id: string): number {
    return this.data.characters[id]?.level ?? 1;
  }

  getBestTrophies(id: string): number {
    return this.data.characters[id]?.bestTrophies ?? 0;
  }

  /** Prestigio 1: il personaggio è arrivato almeno una volta a 1000 coppe (e lo tiene per sempre). */
  hasPrestige(id: string): boolean {
    return this.getBestTrophies(id) >= PRESTIGE_TROPHIES;
  }

  /** Personaggi che si possono ancora trovare nei sarcofagi: giocabili, non sbloccati, non del Cammino. */
  getFindableCharacters(): string[] {
    return ROSTER.map((c) => c.id).filter((id) => isPlayable(id) && !this.isUnlocked(id) && !ROAD_CHARACTERS.includes(id));
  }

  /** Sale di un livello pagando scarabei e polvere di stelle. */
  upgrade(id: string): UpgradeResult {
    // con "?prova" si possono usare tutti, ma si potenziano solo quelli trovati davvero
    if (!this.data.unlocked.includes(id)) return 'bloccato';
    const level = this.getLevel(id);
    if (level >= MAX_LEVEL) return 'max';
    const cost = UPGRADE_COST[level + 1];
    if (this.data.scarabs < cost.scarabs) return 'scarabei';
    if (this.data.stardust < cost.stardust) return 'polvere';
    this.data.scarabs -= cost.scarabs;
    this.data.stardust -= cost.stardust;
    this.character(id).level = level + 1;
    this.save();
    return 'ok';
  }

  private unlock(id: string): void {
    if (!this.isUnlocked(id)) this.data.unlocked.push(id);
  }

  // ------------------------------------------------------------ skin

  isSkinOwned(id: SkinId): boolean {
    return this.data.skins.owned.includes(id);
  }

  /** Con che aspetto si vede un dio: la skin equipaggiata, oppure "base". */
  getLook(characterId: string): Look {
    const skin = getSkin(this.data.skins.equipped[characterId]);
    return skin && skin.characterId === characterId && this.isSkinOwned(skin.id) ? skin.id : 'base';
  }

  /** Compra una skin con gli scarabei d'oro (si può anche se il dio è ancora bloccato). */
  buySkin(id: SkinId): BuyResult {
    const skin = getSkin(id);
    if (!skin || skin.pass || this.isSkinOwned(id)) return 'gia';
    const price = skinPrice(skin);
    if (this.data.scarabs < price) return 'scarabei';
    this.data.scarabs -= price;
    this.data.skins.owned.push(id);
    this.save();
    return 'ok';
  }

  /** Mette una skin comprata al suo dio, o la toglie (`on` = false) tornando all'aspetto normale. */
  equipSkin(id: SkinId, on = true): void {
    const skin = getSkin(id);
    if (!skin || !this.isSkinOwned(id)) return;
    if (on) this.data.skins.equipped[skin.characterId] = id;
    else if (this.data.skins.equipped[skin.characterId] === id) delete this.data.skins.equipped[skin.characterId];
    this.save();
  }

  // ------------------------------------------------------------ Pass

  /** La versione del Pass che si ha: chi non ha comprato niente ha quella gratis. */
  getPassRow(): PassRow {
    return this.data.pass.tier ?? 'gratis';
  }

  /** Soglia raggiunta e XP fatti verso quella dopo. */
  getPassProgress(): { step: number; xp: number } {
    const { points } = this.data.pass;
    const step = passStep(points);
    return { step, xp: points - step * PASS.xpPerStep };
  }

  isPassClaimed(step: number): boolean {
    return this.data.pass.claimed.includes(step);
  }

  /** Le soglie raggiunte con il premio ancora da ritirare. */
  getClaimablePassSteps(): number[] {
    return PASS_STEPS.map((_, i) => i + 1).filter((n) => n <= passStep(this.data.pass.points) && !this.isPassClaimed(n));
  }

  /** Quanti premi aspettano nel Pass, contando anche le differenze da ricevere. */
  getPassWaiting(): number {
    return this.getClaimablePassSteps().length + this.data.pass.due.length;
  }

  /** Quanto costa adesso una versione: si paga solo la differenza con quella che si ha. Null se è già compresa. */
  getPassPrice(row: PassRow): number | null {
    const mine = this.getPassRow();
    return PASS_ROWS.indexOf(row) > PASS_ROWS.indexOf(mine) ? PASS.tiers[row].price - PASS.tiers[mine].price : null;
  }

  /**
   * Compra una versione del Pass, o passa a quella superiore. Dà subito la parte che manca dei premi già ritirati, e la
   * restituisce in `extras`.
   */
  buyPass(tier: PassTier): { result: BuyResult; extras: PassReward[] } {
    const price = this.getPassPrice(tier);
    if (price === null) return { result: 'gia', extras: [] };
    if (this.data.scarabs < price) return { result: 'scarabei', extras: [] };
    const due = this.takePassDue(); // prima quello che aspettava già con la versione di adesso
    const mine = this.getPassRow();
    this.data.scarabs -= price;
    this.data.pass.tier = tier;
    const extras = this.data.pass.claimed.flatMap((n) => this.givePassRewards(passRewards(PASS_STEPS[n - 1], mine, tier)));
    this.save();
    return { result: 'ok', extras: [...due, ...extras] };
  }

  /** Ritira il premio di una soglia e dice cosa si è ricevuto. Null se non è ancora da ritirare. */
  claimPassReward(n: number): PassReward[] | null {
    if (!this.getClaimablePassSteps().includes(n)) return null;
    const rewards = this.givePassRewards(passRewards(PASS_STEPS[n - 1], null, this.getPassRow()));
    this.data.pass.claimed.push(n);
    this.save();
    return rewards;
  }

  /**
   * Chi aveva già il Normale o l'Egizio quando i premi sono raddoppiati riceve la differenza delle soglie che aveva ritirato:
   * l'ultimo strato della sua versione, più le skin e le cornici nuove degli strati prima. Una volta sola.
   */
  takePassDue(): PassReward[] {
    const { due } = this.data.pass;
    if (!due.length) return [];
    const mine = this.getPassRow();
    const given = due.flatMap((n) => {
      const step = PASS_STEPS[n - 1];
      const before = PASS_ROWS.slice(0, PASS_ROWS.indexOf(mine)).flatMap((row) => step[row].filter((r) => r.kind === 'skin' || r.kind === 'cornice'));
      return this.givePassRewards([...before, ...step[mine]]);
    });
    this.data.pass.due = [];
    this.save();
    return given;
  }

  /** Dà i premi e restituisce quelli arrivati davvero (una skin o una cornice che si ha già non conta). */
  private givePassRewards(rewards: PassReward[]): PassReward[] {
    return rewards.filter((r) => {
      if (r.kind === 'scarabei') this.data.scarabs += r.amount;
      else if (r.kind === 'polvere') this.data.stardust += r.amount;
      else if (r.kind === 'sarcofago') {
        if (r.tier === 'sorpresa') this.data.pendingSarcophagi += r.count;
        else for (let i = 0; i < r.count; i++) this.data.sarcophagusQueue.push(r.tier);
      } else if (r.kind === 'skin') {
        if (this.isSkinOwned(r.skin)) return false;
        this.data.skins.owned.push(r.skin);
      } else {
        if (this.data.pass.items.includes(r.id)) return false;
        this.data.pass.items.push(r.id);
      }
      return true;
    });
  }

  /** Cornici, titoli ed effetti che si possiedono. */
  getCosmetics(): readonly CosmeticId[] {
    return this.data.pass.items;
  }

  /** La cornice, il titolo o l'effetto in uso (se ce n'è uno). */
  getCosmeticInUse(kind: CosmeticKind): Cosmetic | undefined {
    return getCosmetic(kind, this.data.pass.using[kind]);
  }

  /** L'effetto dei colpi in uso, da dare al personaggio di chi gioca. */
  getShotEffect(): EffectId | undefined {
    return this.getCosmeticInUse('effetto')?.id as EffectId | undefined;
  }

  /** Usa una cornice, un titolo o un effetto già ritirato, o lo toglie (`on` = false). */
  useCosmetic(kind: CosmeticKind, id: CosmeticId, on = true): void {
    if (!this.data.pass.items.includes(id)) return;
    if (on) this.data.pass.using[kind] = id;
    else if (this.data.pass.using[kind] === id) delete this.data.pass.using[kind];
    this.save();
  }

  /** XP di una partita per il Pass. Restituisce la soglia nuova, se si è saliti. */
  private advancePass(d: MatchDeeds, missionsDone: number): number | undefined {
    const pass = this.data.pass;
    const before = passStep(pass.points);
    const played = d.quit ? 0 : PASS.xp.match + (d.place === 1 ? PASS.xp.victory : 0);
    pass.points = Math.min(PASS_MAX_XP, pass.points + played + missionsDone * PASS.xp.mission);
    const after = passStep(pass.points);
    return after > before ? after : undefined;
  }

  // ------------------------------------------------------------ codici regalo

  /** Usa un codice regalo: dà gli scarabei una sola volta per telefono. Maiuscole, spazi e trattini non contano. */
  redeemGift(code: string): { result: 'ok' | 'sbagliato' | 'usato'; scarabs: number } {
    const print = sha256(code.toUpperCase().replace(/[^A-Z0-9]/g, ''));
    const gift = GIFT_CODES.find((g) => g.sha256 === print);
    if (!gift) return { result: 'sbagliato', scarabs: 0 };
    if (this.data.giftsUsed.includes(gift.id)) return { result: 'usato', scarabs: 0 };
    this.data.giftsUsed.push(gift.id);
    this.data.scarabs += gift.scarabs;
    this.save();
    return { result: 'ok', scarabs: gift.scarabs };
  }

  // ------------------------------------------------------------ tutorial

  isTutorialDone(): boolean {
    return this.data.tutorialDone;
  }

  /** Il tutorial è finito, oppure è stato saltato: da adesso non parte più da solo. */
  finishTutorial(): void {
    if (this.data.tutorialDone) return;
    this.data.tutorialDone = true;
    this.save();
  }

  // ------------------------------------------------------------ codice di backup

  /** Il codice con tutti i progressi da copiare. Le impostazioni no: sono di questo telefono. */
  exportBackup(): string {
    const progress: Partial<SaveData> = { ...this.data };
    delete progress.settings;
    return encodeBackup(progress);
  }

  /** I progressi di adesso, in breve. */
  getSummary(): ProgressSummary {
    return summaryOf(this.data);
  }

  /** Controlla un codice di backup senza cambiare niente. */
  readBackup(code: string): BackupCheck {
    const raw = decodeBackup(code) as Partial<SaveData> | null;
    if (!raw || typeof raw !== 'object' || typeof raw.version !== 'number') return 'sbagliato';
    if (raw.version > CURRENT_VERSION) return 'nuovo';
    const progress = migrate(raw);
    return { progress, summary: summaryOf(progress) };
  }

  /**
   * Sostituisce i progressi con quelli di un codice (già controllato con `readBackup`). Restano le impostazioni di
   * questo telefono, e i codici regalo già usati qui: un regalo non si può prendere due volte.
   */
  restoreBackup(progress: SaveData): void {
    const giftsUsed = [...new Set([...progress.giftsUsed, ...this.data.giftsUsed])];
    this.data = { ...progress, settings: this.data.settings, giftsUsed };
    this.save();
  }

  // ------------------------------------------------------------ evento di Natale

  /** I dati di questo Natale (se sono di un Natale vecchio si riparte da zero, i dèi sbloccati restano). */
  private christmasNow(): ChristmasProgress {
    const season = christmasSeason();
    const xm = this.data.christmas;
    if (xm.season !== season) this.data.christmas = { season, snowballs: 0, claimed: [], snowMap: xm.snowMap };
    return this.data.christmas;
  }

  getSnowballs(): number {
    return this.christmasNow().snowballs;
  }

  isChristmasPrizeClaimed(snowballs: number): boolean {
    return this.christmasNow().claimed.includes(snowballs);
  }

  /** Interruttore "Valle Innevata": le partite Solo e Duo contro i bot si giocano sulla mappa di Natale. */
  isSnowMapOn(): boolean {
    return this.christmasNow().snowMap;
  }

  setSnowMap(on: boolean): void {
    this.christmasNow().snowMap = on;
    this.save();
  }

  /**
   * Aggiunge le palle di neve di una partita e dà subito i premi dei traguardi raggiunti
   * (un dio bloccato a sorpresa, o scarabei se si hanno già tutti). Restituisce i premi appena presi.
   */
  addSnowballs(n: number): ChristmasPrize[] {
    const xm = this.christmasNow();
    xm.snowballs += Math.max(0, Math.floor(n));
    const prizes: ChristmasPrize[] = [];
    for (const step of CHRISTMAS_REWARDS) {
      if (step.snowballs > xm.snowballs || xm.claimed.includes(step.snowballs)) continue;
      xm.claimed.push(step.snowballs);
      const findable = this.getFindableCharacters().filter((id) => !this.data.unlocked.includes(id));
      if (findable.length > 0) {
        const id = findable[Math.floor(Math.random() * findable.length)];
        this.unlock(id);
        prizes.push({ snowballs: step.snowballs, characterId: id });
      } else {
        this.data.scarabs += CHRISTMAS_SCARABS_IF_NONE;
        prizes.push({ snowballs: step.snowballs, scarabs: CHRISTMAS_SCARABS_IF_NONE });
      }
    }
    this.save();
    return prizes;
  }

  // ------------------------------------------------------------ cammino delle coppe

  isRoadClaimed(trophies: number): boolean {
    return this.data.roadClaimed.includes(trophies);
  }

  /** Quante tappe raggiunte aspettano di essere ritirate. */
  getClaimableRoadCount(): number {
    const total = this.getTotalTrophies();
    return TROPHY_ROAD.filter((s) => s.trophies <= total && !this.isRoadClaimed(s.trophies)).length;
  }

  /** Ritira il premio di una tappa (se raggiunta e non ancora presa). Restituisce il premio o null. */
  claimRoadReward(trophies: number): RoadReward | null {
    const step = TROPHY_ROAD.find((s) => s.trophies === trophies);
    if (!step || step.trophies > this.getTotalTrophies() || this.isRoadClaimed(trophies)) return null;
    const r = step.reward;
    if (r.kind === 'scarabei') this.data.scarabs += r.amount;
    else if (r.kind === 'polvere') this.data.stardust += r.amount;
    else if (r.kind === 'sarcofago') this.data.sarcophagusQueue.push(r.tier);
    else this.unlock(r.characterId);
    this.data.roadClaimed.push(trophies);
    this.save();
    return r;
  }

  /** Le tre missioni di oggi e a che punto sono. */
  getMissions(): { mission: Mission; progress: number }[] {
    const day = dayNumber();
    if (this.data.missions.day !== day) this.data.missions = { day, progress: [0, 0, 0] };
    return missionsOf(day).map((mission, i) => ({ mission, progress: Math.min(mission.target, this.data.missions.progress[i]) }));
  }

  /** Aggiunge una partita alle missioni di oggi, dà gli scarabei di quelle appena compiute e dice quali sono. */
  private advanceMissions(d: MatchDeeds): Mission[] {
    const completed: Mission[] = [];
    this.getMissions().forEach(({ mission, progress }, i) => {
      if (progress >= mission.target) return;
      const now = Math.min(mission.target, progress + Math.round(mission.count(d)));
      this.data.missions.progress[i] = now;
      if (now < mission.target) return;
      this.data.scarabs += mission.scarabs;
      completed.push(mission);
    });
    return completed;
  }

  // ------------------------------------------------------------ statistiche e medaglie

  getGodStats(id: string): Readonly<GodStats> {
    return this.data.godStats[id] ?? { matches: 0, victories: 0, damage: 0, defeats: 0, goals: 0, bestDamage: 0 };
  }

  private addToGodStats(id: string, d: MatchDeeds): void {
    const s: GodStats = { ...this.getGodStats(id) };
    const damage = Math.round(d.damage);
    s.matches++;
    if (d.place === 1) s.victories++;
    s.damage += damage;
    s.defeats += d.defeats;
    s.goals += d.goals;
    if (d.mode !== 'calcio') s.bestDamage = Math.max(s.bestDamage, damage);
    this.data.godStats[id] = s;
  }

  private medalProgress(): MedalProgress {
    const { stats, unlocked } = this.data;
    const played = Object.values(this.data.godStats);
    const gods = Object.values(this.data.characters);
    const sum = (key: 'defeats' | 'goals') => played.reduce((n, s) => n + s[key], 0);
    return {
      ...stats,
      defeats: sum('defeats'),
      goals: sum('goals'),
      bestDamage: Math.max(0, ...played.map((s) => s.bestDamage)),
      winningGods: played.filter((s) => s.victories > 0).length,
      gods: unlocked.length,
      bestLevel: Math.max(1, ...gods.map((g) => g.level)),
      bestTrophies: Math.max(0, ...gods.map((g) => g.bestTrophies)),
    };
  }

  /** Tutte le medaglie: a che punto sono e quali sono già vinte. */
  getMedals(): { medal: Medal; value: number; earned: boolean }[] {
    const p = this.medalProgress();
    return MEDALS.map((medal) => ({ medal, value: Math.min(medal.target, medal.value(p)), earned: this.data.medals.includes(medal.id) }));
  }

  /** Segna come vinte le medaglie appena raggiunte e dice quali sono (così si annunciano una volta sola). */
  collectNewMedals(): Medal[] {
    const fresh = this.getMedals()
      .filter((m) => !m.earned && m.value >= m.medal.target)
      .map((m) => m.medal);
    if (fresh.length) {
      this.data.medals.push(...fresh.map((m) => m.id));
      this.save();
    }
    return fresh;
  }

  /** Registra la fine di una partita: dà coppe, premio per il posto, missioni, XP del Pass e medaglie, e salva subito. */
  recordMatch(characterId: string, deeds: MatchDeeds): MatchReward {
    const { place, mode } = deeds;
    const c = this.character(characterId);
    const before = c.trophies;
    const hadPrestige = this.hasPrestige(characterId);
    c.trophies = Math.max(0, before + trophiesForPlace(place, mode));
    c.bestTrophies = Math.max(c.bestTrophies, c.trophies);
    this.data.stats.matches++;
    if (place === 1) this.data.stats.victories++;
    const prize = prizeForPlace(place, mode);
    if (prize.sarcophagus === 'sorpresa') this.data.pendingSarcophagi++;
    else if (prize.sarcophagus) this.data.sarcophagusQueue.push(prize.sarcophagus);
    this.data.scarabs += prize.scarabs ?? 0;
    const missions = this.advanceMissions(deeds);
    const passStepReached = this.advancePass(deeds, missions.length);
    this.addToGodStats(characterId, deeds);
    const medals = this.collectNewMedals();
    this.save();
    return {
      characterId,
      place,
      trophiesDelta: c.trophies - before,
      trophiesBefore: before,
      trophiesAfter: c.trophies,
      totalTrophies: this.getTotalTrophies(),
      prize,
      prestigeReached: !hadPrestige && this.hasPrestige(characterId),
      missions,
      medals,
      passStepReached,
    };
  }

  /** Tra quanti sarcofagi (al massimo) si trova di sicuro un dio nuovo: 1 = nel prossimo. Null = trovati tutti. */
  getSarcophagiToNewGod(): number | null {
    if (this.getFindableCharacters().length === 0) return null;
    return Math.max(1, NEW_GOD_WITHIN - this.data.sarcophagiSinceGod);
  }

  /**
   * Apre un sarcofago: ne toglie uno dalla pila (prima quelli di tipo già deciso) e aggiunge subito i premi (e salva),
   * così se il gioco si chiude durante l'animazione i premi non vanno persi.
   * Restituisce false se non c'erano sarcofagi da aprire.
   */
  openSarcophagus(loot: SarcophagusLoot): boolean {
    if (this.data.sarcophagusQueue.length > 0) this.data.sarcophagusQueue.shift();
    else if (this.data.pendingSarcophagi > 0) this.data.pendingSarcophagi--;
    else return false;
    this.data.scarabs += loot.scarabs;
    this.data.stardust += loot.stardust;
    if (loot.characterId) {
      this.unlock(loot.characterId);
      this.data.sarcophagiSinceGod = 0;
    } else this.data.sarcophagiSinceGod++;
    this.save();
    return true;
  }
}

export const SaveManager = new SaveManagerImpl();
