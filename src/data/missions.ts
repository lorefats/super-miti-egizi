import type { GameMode } from './progression';

// Missioni del giorno (GAME_DESIGN.md, sezione 21): tre al giorno, una per gruppo, uguali per tutti.
// Il premio arriva da solo appena la missione è compiuta; quelle non finite spariscono il giorno dopo senza togliere niente.

/** Cosa ha fatto chi gioca in una partita. */
export interface MatchDeeds {
  mode: GameMode;
  place: number;
  /** è uscito prima della fine: conta quello che ha fatto, ma non "ha giocato una partita" */
  quit: boolean;
  damage: number;
  defeats: number;
  goals: number;
}

export interface Mission {
  text: string;
  /** a quanto bisogna arrivare (sommando le partite del giorno) */
  target: number;
  /** scarabei d'oro */
  scarabs: number;
  /** quanto vale una partita */
  count: (d: MatchDeeds) => number;
}

const played = (ok: boolean, d: MatchDeeds) => (ok && !d.quit ? 1 : 0);

/** Ogni giorno si prende una missione da ogni gruppo, andando in ordine: due giorni di fila non sono mai uguali. */
const GROUPS: Mission[][] = [
  // per tutti: si fanno giocando
  [
    { text: 'Gioca 3 partite', target: 3, scarabs: 20, count: (d) => played(true, d) },
    { text: 'Fai 10.000 danni agli avversari', target: 10000, scarabs: 25, count: (d) => d.damage },
    { text: 'Sconfiggi 4 avversari', target: 4, scarabs: 25, count: (d) => d.defeats },
  ],
  // per cambiare modalità
  [
    { text: 'Gioca 2 partite in Duo', target: 2, scarabs: 20, count: (d) => played(d.mode === 'duo', d) },
    { text: 'Gioca 2 partite di Calcio', target: 2, scarabs: 20, count: (d) => played(d.mode === 'calcio', d) },
    { text: 'Arriva 2 volte tra i primi 4 in Solo', target: 2, scarabs: 25, count: (d) => played(d.mode === 'solo' && d.place <= 4, d) },
    { text: 'Segna 2 gol nel Calcio', target: 2, scarabs: 25, count: (d) => d.goals },
  ],
  // le più difficili
  [
    { text: 'Vinci una partita', target: 1, scarabs: 35, count: (d) => played(d.place === 1, d) },
    { text: 'Sconfiggi 2 avversari nella stessa partita', target: 1, scarabs: 30, count: (d) => (d.defeats >= 2 ? 1 : 0) },
    { text: 'Fai 6000 danni in una partita sola', target: 1, scarabs: 30, count: (d) => (d.damage >= 6000 ? 1 : 0) },
  ],
];

/** Il numero del giorno, secondo l'orologio del telefono (cambia a mezzanotte). */
export function dayNumber(date = new Date()): number {
  return Math.floor((date.getTime() / 60000 - date.getTimezoneOffset()) / 1440);
}

/** Le tre missioni di un giorno. */
export function missionsOf(day: number): Mission[] {
  return GROUPS.map((group) => group[day % group.length]);
}
