import { lastPlace, trophiesForPlace, type GameMode } from '../data/progression';
import { SaveManager } from '../save/SaveManager';

/** Quante coppe si perdono uscendo adesso, scritto semplice: "Conta come ultimo posto: perdi 4 coppe." */
export function quitCostText(characterId: string, mode: GameMode): string {
  const cost = -trophiesForPlace(lastPlace(mode), mode);
  // le coppe di un dio non vanno mai sotto zero
  const lost = Math.min(cost, SaveManager.getTrophies(characterId));
  const what = mode === 'calcio' ? 'Conta come partita persa' : 'Conta come ultimo posto';
  if (lost <= 0) return `${what}, ma questo dio\nnon ha coppe da perdere.`;
  return `${what}:\nperdi ${lost} ${lost === 1 ? 'coppa' : 'coppe'}.`;
}
