import { BEST_GOD } from '../data/match';
import type { Look } from '../data/skins';
import type { Player, Tally } from '../entities/Player';

/** Com'è andata la partita, per la schermata Risultati. */
export interface MatchSummary {
  /** cosa ho fatto io */
  mine: Tally;
  /** il miglior dio (null = nessuno ha ancora fatto niente) */
  best: { characterId: string; look: Look; name: string; isMe: boolean; tally: Tally } | null;
  /** la partita era finita davvero (se no il migliore è "finora") */
  finished: boolean;
}

const points = (t: Tally) => t.damage + t.defeats * BEST_GOD.perDefeat + t.goals * BEST_GOD.perGoal;

export function summarizeMatch(fighters: readonly Player[], me: Player, finished: boolean): MatchSummary {
  const best = [...fighters].sort((a, b) => points(b.tally) - points(a.tally))[0];
  return {
    mine: { ...me.tally },
    best:
      points(best.tally) > 0
        ? { characterId: best.stats.id, look: best.variant, name: best.displayName.replace(' (amico)', ''), isMe: best === me, tally: { ...best.tally } }
        : null,
    finished,
  };
}
