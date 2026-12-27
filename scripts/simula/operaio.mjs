// Un "operaio" della simulazione: gioca le partite che gli manda simula.mjs e risponde con i risultati.
import { parentPort, workerData } from 'node:worker_threads';
import { installFakeScreen, useSeed } from './schermo-finto.mjs';

/** Un fotogramma, in millesimi di secondo: un numero intero, così i conti tornano sempre uguali. */
const FRAME = 16;

const clock = installFakeScreen();
const { GODS, LEVEL_NAMES, createGame, playMatch } = await import(workerData.bundle);
const game = await new Promise((ready) => {
  const g = createGame(() => queueMicrotask(() => ready(g)));
});

let time = 0;
const step = () => {
  time += FRAME;
  clock.now += FRAME;
  game.headlessStep(time, FRAME);
};
step();

parentPort.on('message', ({ seed, match }) => {
  useSeed(seed);
  try {
    parentPort.postMessage(playMatch(game, match, step));
  } catch (e) {
    parentPort.postMessage({ error: `${e.stack ?? e}` });
  }
});
parentPort.postMessage({ gods: GODS, levels: LEVEL_NAMES });
