// Tutorial (GAME_DESIGN.md, sezione 18): una passeggiata di un paio di minuti in cui si impara facendo.
import type { MapData } from './maps';

export const TUTORIAL = {
  /** con chi si gioca e chi fa il manichino (sta fermo e non attacca): gli stessi per tutti, così le distanze tornano sempre */
  characterId: 'anubi',
  dummyId: 'horus',
  /** raggio del cerchio d'oro da raggiungere (pixel) */
  goalRadius: 80,
  /** a che distanza dal giocatore compaiono la statua, il manichino e il baule (pixel) */
  targetDistance: 210,
  dummyDistance: 340,
  chestDistance: 230,
  /** pausa tra una prova e la successiva ("Bravo!"), in secondi */
  pauseSeconds: 1.1,
  /** super andata a vuoto: dopo questi secondi si ricarica per riprovare */
  retrySeconds: 1.2,
  /** dopo quanti secondi senza toccare lo schermo la manina torna a mostrare cosa fare */
  hintSeconds: 1.5,
  storm: {
    /** quanto parte lontana la tempesta alle spalle del giocatore (pixel) */
    behind: 480,
    endRadius: 300,
    shrinkSeconds: 9,
    /** vita tolta ogni secondo a chi resta fuori (frazione della vita massima): qui non si può essere sconfitti */
    damageFraction: 0.08,
    minHealthFraction: 0.3,
  },
};

const W = 3000;
const H = 1000;

/** "Viale degli Dèi": una strada dritta, con statue e colonne solo ai lati. */
export const MAPPA_TUTORIAL: MapData = {
  name: 'Viale degli Dèi',
  width: W,
  height: H,
  spawn: { x: 330, y: 560 },
  /** il cerchio sicuro dell'ultima prova */
  stormCenter: { x: 2500, y: 560 },
  zones: [
    { name: 'Viale degli Dèi', x: 0, y: 0, w: W, h: H, ground: 'sabbia', color: 0xe9c98f },
    { name: 'Viale degli Dèi', x: 0, y: 330, w: W, h: 460, ground: 'lastre', color: 0xd8c08a },
  ],
  obstacles: [
    ...[300, 700, 1100, 1500, 1900, 2300, 2700].flatMap((x) => [
      { kind: 'colonna' as const, x, y: 250 },
      { kind: 'colonna' as const, x, y: 930 },
    ]),
    ...[500, 1300, 2100].map((x) => ({ kind: 'statua' as const, x, y: 250 })),
    ...[900, 1700, 2500].map((x) => ({ kind: 'palma' as const, x, y: 230 })),
    ...[900, 1700, 2500].map((x) => ({ kind: 'torciaPalo' as const, x, y: 900 })),
  ],
  targets: [],
};
