import { MAX_LEVEL, PRESTIGE_TROPHIES } from './progression';

// Medaglie (GAME_DESIGN.md, sezione 22): traguardi da raggiungere con calma. Una volta vinte restano per sempre.

/** I numeri di chi gioca, sommando tutti i suoi dèi. */
export interface MedalProgress {
  matches: number;
  victories: number;
  defeats: number;
  goals: number;
  /** record di danni in una sola partita (Solo o Duo) */
  bestDamage: number;
  /** con quanti dèi diversi ha vinto almeno una partita */
  winningGods: number;
  /** dèi sbloccati */
  gods: number;
  /** il livello del dio più potenziato */
  bestLevel: number;
  /** le coppe del dio che ne ha avute di più */
  bestTrophies: number;
}

export type MedalId = 'passo' | 'colpi' | 'bomber' | 'compagnia' | 'instancabile' | 'tuttofare' | 'khopesh' | 'potenza' | 'prestigio' | 'faraone';

export interface Medal {
  id: MedalId;
  name: string;
  /** come si vince */
  text: string;
  target: number;
  value: (p: MedalProgress) => number;
}

/** Dalla più facile alla più difficile. */
export const MEDALS: Medal[] = [
  { id: 'passo', name: 'Primo passo', text: 'Vinci la tua prima partita', target: 1, value: (p) => p.victories },
  { id: 'colpi', name: 'Pioggia di colpi', text: 'Fai 15.000 danni in una partita Solo o Duo', target: 15000, value: (p) => p.bestDamage },
  { id: 'bomber', name: 'Bomber del Nilo', text: 'Segna 20 gol nel Calcio', target: 20, value: (p) => p.goals },
  { id: 'compagnia', name: 'Compagnia divina', text: 'Trova 10 dèi', target: 10, value: (p) => p.gods },
  { id: 'instancabile', name: 'Instancabile', text: 'Gioca 100 partite', target: 100, value: (p) => p.matches },
  { id: 'tuttofare', name: 'Tuttofare', text: 'Vinci con 5 dèi diversi', target: 5, value: (p) => p.winningGods },
  { id: 'khopesh', name: "Khopesh d'oro", text: 'Sconfiggi 100 avversari', target: 100, value: (p) => p.defeats },
  { id: 'potenza', name: 'Massima potenza', text: `Porta un dio al livello ${MAX_LEVEL}`, target: MAX_LEVEL, value: (p) => p.bestLevel },
  { id: 'prestigio', name: 'Che prestigio!', text: `Porta un dio a ${PRESTIGE_TROPHIES} coppe`, target: PRESTIGE_TROPHIES, value: (p) => p.bestTrophies },
  { id: 'faraone', name: 'Gran Faraone', text: 'Vinci 50 partite', target: 50, value: (p) => p.victories },
];
