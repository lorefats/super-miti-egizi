// Evento di Natale (GAME_DESIGN.md, sezione 14): date, palle di neve, premi e decorazioni dei dèi.

/** Quando c'è l'evento: dal 1° dicembre al 6 gennaio (compresi), secondo la data del telefono. */
export const CHRISTMAS_DATES = {
  start: { month: 12, day: 1 },
  end: { month: 1, day: 6 },
};

/** "?natale=1" nell'indirizzo accende l'evento in qualsiasi giorno (per provarlo). */
const FORCED = typeof location !== 'undefined' && new URLSearchParams(location.search).get('natale') === '1';

/** C'è l'evento di Natale in questo giorno? */
export function isChristmasTime(date = new Date()): boolean {
  if (FORCED) return true;
  const m = date.getMonth() + 1;
  const d = date.getDate();
  return (m === CHRISTMAS_DATES.start.month && d >= CHRISTMAS_DATES.start.day) || (m === CHRISTMAS_DATES.end.month && d <= CHRISTMAS_DATES.end.day);
}

/**
 * Quale Natale è: l'anno in cui comincia (dicembre 2026 e gennaio 2027 sono tutti e due il "Natale 2026").
 * Serve a ripartire da zero con le palle di neve l'anno dopo.
 */
export function christmasSeason(date = new Date()): number {
  return date.getMonth() + 1 <= CHRISTMAS_DATES.end.month ? date.getFullYear() - 1 : date.getFullYear();
}

/** Palle di neve nella Valle Innevata. */
export const SNOWBALLS = {
  /** quante ce ne sono sparse per terra a inizio partita */
  onMap: 50,
  /** quante ne escono da ogni regalo rotto */
  perGift: 1,
  /** in più a chi vince la partita */
  victoryBonus: 5,
  /** distanza a cui si raccoglie passandoci sopra */
  pickupRadius: 46,
};

/**
 * Premi dell'evento: raggiunte `snowballs` palle di neve si sblocca un dio ancora bloccato, a sorpresa
 * (tra quelli dei sarcofagi). Se si hanno già tutti, arrivano `scarabsIfNone` scarabei d'oro.
 */
export const CHRISTMAS_REWARDS: { snowballs: number }[] = [
  { snowballs: 20 },
  { snowballs: 50 },
  { snowballs: 90 },
  { snowballs: 140 },
  { snowballs: 200 },
];
export const CHRISTMAS_SCARABS_IF_NONE = 300;

/** Decorazioni di Natale sui dèi nella Lobby. */
export type ChristmasDecoration = 'cappello' | 'sciarpa' | 'corna';

/**
 * Per ogni dio: che decorazione mette e dove (in unità del disegno del personaggio, 112×160, piedi in basso,
 * girato a destra). `x, y` = punto della testa (cappello e corna) o del collo (sciarpa); `scale` = grandezza.
 * Chi ha già una corona o un copricapo alto mette la sciarpa.
 */
export const CHRISTMAS_LOOK: Record<string, { kind: ChristmasDecoration; x: number; y: number; scale?: number; angle?: number }> = {
  anubi: { kind: 'cappello', x: 57, y: 30, scale: 1.05, angle: -8 },
  ammit: { kind: 'cappello', x: 50, y: 24, angle: -10 },
  ptah: { kind: 'cappello', x: 58, y: 24, scale: 0.85, angle: -8 },
  bastet: { kind: 'corna', x: 59, y: 22, scale: 0.9 },
  sobek: { kind: 'corna', x: 54, y: 28, scale: 0.85 },
  kek: { kind: 'corna', x: 62, y: 30, scale: 0.8 },
};
/** Chi non è nella lista sopra mette la sciarpa, qui. */
export const CHRISTMAS_SCARF_DEFAULT = { kind: 'sciarpa' as const, x: 57, y: 74 };
