// Porta d'ingresso della simulazione: la usa scripts/simula/operaio.mjs, dentro Node e senza schermo.
import Phaser from 'phaser';
import { BOT_LEVELS } from '../data/bots';
import { CHARACTERS } from '../data/characters';
import { SimulationScene, type SimMatch, type SimResult } from './SimulationScene';

export const GODS = Object.keys(CHARACTERS);
export const LEVEL_NAMES = BOT_LEVELS.map((l) => l.name);

/** Avvia Phaser senza grafica né suoni; chi chiama fa passare il tempo con `headlessStep`. */
export function createGame(onReady: () => void): Phaser.Game {
  return new Phaser.Game({
    type: Phaser.HEADLESS,
    width: 1280,
    height: 720,
    banner: false,
    audio: { noAudio: true },
    physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 0 } } },
    callbacks: { postBoot: onReady },
  });
}

/** Gioca una partita di soli bot fino alla fine. `step` fa passare un fotogramma. */
export function playMatch(game: Phaser.Game, match: SimMatch, step: () => void): SimResult {
  SimulationScene.request = match;
  // la scena si riusa da una partita all'altra, come nel gioco vero
  if (game.scene.getScene('Match')) game.scene.start('Match');
  else game.scene.add('Match', SimulationScene, true);
  step(); // l'aggiunta della prima scena avviene al primo fotogramma
  const scene = game.scene.getScene('Match') as SimulationScene;
  let result = scene.result();
  while (!result) {
    step();
    result = scene.result();
  }
  game.scene.stop('Match');
  return result;
}
