// Costanti globali del gioco. I numeri di bilanciamento dei personaggi stanno in src/data/.

/** Dimensioni "di progetto" dello schermo (orizzontale). Phaser allarga l'area per riempire il telefono. */
export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;

/** Nome del font del gioco (incluso nel progetto, funziona offline). */
export const FONT_FAMILY = '"Lilita One", sans-serif';

/** Numero scritto all'italiana, con il punto anche nelle migliaia (6.000). */
export function formatNumber(n: number): string {
  return n.toLocaleString('it-IT', { useGrouping: 'always' } as unknown as Intl.NumberFormatOptions);
}

/** Joystick di movimento. */
export const JOYSTICK = {
  radius: 80, // quanto si può spostare il pomello
  margin: 40, // distanza dal bordo quando è a riposo
  zoneWidth: 0.45, // parte sinistra dello schermo (in frazione) dove si può toccare
  deadZone: 0.2, // sotto questa frazione del raggio il personaggio sta fermo
  idleAlpha: 0.45,
};

/** Quanto morbidamente la telecamera segue il giocatore (0 = ferma, 1 = rigida). */
export const CAMERA_LERP = 0.12;

/** Stick di mira/attacco (a destra). */
export const AIM_STICK = {
  radius: 80,
  margin: 40,
  zoneWidth: 0.45, // parte destra dello schermo (in frazione) dove si può toccare
  deadZone: 0.25, // sotto questa frazione del raggio è un "tocco veloce" (colpo automatico)
  idleAlpha: 0.45,
};

/** Il colpo automatico cerca il nemico più vicino entro (portata dell'arma × questo numero). */
export const AUTO_AIM_RANGE_FACTOR = 2.2;

/** Profondità di disegno per gli elementi sopra o sotto tutto. */
export const DEPTH = {
  ground: -100000,
  groundMarks: -1000, // indicatore di mira sulla sabbia
  overhead: 50000, // barre vita, numeri di danno
  ui: 100000, // joystick e pulsanti
};

/** Pulsante della super (a sinistra dello stick di mira). */
export const SUPER_BUTTON = {
  radius: 58,
  /** distanza dal bordo destro e dal basso del centro del pulsante */
  right: 300,
  bottom: 96,
  /** quanto si può trascinare per mirare la super */
  dragRadius: 80,
  deadZone: 0.25,
};

/** Lampi a tutto schermo (gol, super): quanto coprono all'inizio (0-1). */
export const SCREEN_FLASH_ALPHA = 0.5;

/** Pulsante di pausa (in alto a destra durante la partita). */
export const PAUSE_BUTTON = {
  radius: 34,
  /** il dito viene preso anche un po' fuori dal disegno */
  touchRadius: 56,
  /** distanza del centro dal bordo destro e dall'alto */
  right: 52,
  top: 48,
};

/** Numeri del danno e delle cure che saltano fuori sopra i personaggi. */
export const DAMAGE_NUMBER = {
  /** quanto restano, quanto ci mettono a svanire e il "salto" iniziale (secondi) */
  seconds: 0.85,
  fadeSeconds: 0.35,
  popSeconds: 0.12,
  /** salgono piano (pixel al secondo) */
  riseSpeed: 60,
  /** altezza di una riga e larghezza di un numero: servono per non coprirsi (pixel) */
  lineHeight: 32,
  width: 82,
  /** partono da qui sopra la barra della vita, o sopra il nome per chi ce l'ha, così non li coprono (pixel) */
  aboveBar: 30,
  aboveName: 48,
  /** quanto in fretta si fanno da parte per un numero nuovo */
  liftRate: 45,
  /** i colpi sulla stessa persona entro questi secondi si sommano, ma mai per più di `sumMaxSeconds` */
  sumSeconds: 0.3,
  sumMaxSeconds: 1.2,
  /** scontri tra altri: numeri più piccoli e più tenui */
  faintScale: 0.7,
  faintAlpha: 0.75,
};

/** Freccia che dice da che parte arriva un colpo (attorno al giocatore). */
export const HIT_ARROW = {
  /** quanto è lontana dal petto del personaggio, e quanto è alto il petto (pixel) */
  distance: 125,
  chest: 55,
  /** quanto resta, quanto ci mette a svanire e il "salto" iniziale (secondi) */
  seconds: 1.1,
  fadeSeconds: 0.45,
  popSeconds: 0.15,
  /** due colpi da direzioni più vicine di così (radianti) usano la stessa freccia */
  mergeAngle: 0.45,
};

/** Freccia d'oro attorno al giocatore: dice da che parte andare (tutorial, tempesta). */
export const GUIDE_ARROW = {
  /** quanto è lontana dal petto del personaggio, e di quanto va avanti e indietro (pixel) */
  distance: 118,
  swing: 9,
};

/** Avvisi "X ha sconfitto Y" in alto a destra. */
export const DEFEAT_FEED = {
  /** distanza dal bordo destro e dall'alto (pixel) */
  right: 14,
  top: 122,
  rowHeight: 38,
  maxRows: 4,
  /** quanto resta una riga (secondi) */
  seconds: 4,
};
