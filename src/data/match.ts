// Numeri della partita: bauli, gioielli e tempesta (vedi docs/GAME_DESIGN.md, sezioni 3 e 4).

/** Inizio partita: tutti fermi per qualche secondo, si vedono gli avversari e parte il conto alla rovescia. */
export const MATCH_INTRO = {
  /** secondi di attesa prima del "VIA!" (vale per tutte le modalità) */
  seconds: 5,
};

/** "Miglior dio della partita": chi ha più punti. Un punto per ogni danno agli avversari, più questi. */
export const BEST_GOD = {
  /** per ogni avversario sconfitto */
  perDefeat: 1500,
  /** per ogni gol (Calcio) */
  perGoal: 5000,
};

/** Bauli del tesoro: si rompono colpendoli e dentro ci sono i Gioielli. */
export const CHEST = {
  maxHealth: 3000,
  gems: 1,
};

/** Gioielli (Cubi Energia): valgono solo per la partita in corso. */
export const GEM = {
  /** vita e danno in più per ogni gioiello (frazione del valore base) */
  healthBonus: 0.1,
  damageBonus: 0.1,
  /** distanza (pixel) a cui un personaggio raccoglie un gioiello */
  pickupRadius: 46,
  /** secondi prima di poter raccogliere un gioiello appena uscito (mentre vola) */
  pickupDelay: 0.45,
};

/** Tempesta di sabbia: un cerchio sicuro che si restringe a tappe finché non resta più niente; fuori si perde vita. */
export const STORM = {
  /** ogni tappa: secondi di calma, secondi per stringersi, e il raggio del cerchio a cui arriva (pixel) */
  steps: [
    { waitSeconds: 35, shrinkSeconds: 40, radius: 2300 },
    { waitSeconds: 15, shrinkSeconds: 30, radius: 1400 },
    { waitSeconds: 12, shrinkSeconds: 25, radius: 750 },
    { waitSeconds: 10, shrinkSeconds: 20, radius: 350 },
    { waitSeconds: 8, shrinkSeconds: 20, radius: 0 },
  ],
  /** il punto dove si chiude cambia a ogni partita: al massimo così lontano dal centro della mappa (pixel) */
  endDrift: 900,
  /** e con almeno questo spazio attorno senza muri né acqua (pixel) */
  endClearance: 130,
  /** vita che toglie ogni secondo a chi è fuori dal cerchio */
  damagePerSecond: 500,
  /** quando ha coperto tutto, ogni secondo toglie anche tanta vita in più di quello prima: così la partita finisce */
  closedExtraDamage: 150,
};

/** Acqua (Nilo, laghetto dell'oasi): chi ci cammina va più piano. */
export const WATER = {
  /** velocità nell'acqua (frazione della velocità normale) */
  speedFactor: 0.6,
};

/** Cespugli (papiro, tende del bazar): chi è dentro non si vede da lontano. */
export const BUSH = {
  /** raggio di un ciuffo (pixel) */
  radius: 66,
  /** secondi in cui chi attacca da un cespuglio resta visibile */
  revealAfterAttack: 1.2,
};

/** Cammelli dell'oasi: camminano piano avanti e indietro. */
export const CAMEL = {
  speed: 55,
};
