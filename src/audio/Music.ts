// La musica: decide quale tema suona (menu o partita), a che livello e quando si ferma.
// Le note sono in themes.ts.

import { AUDIO, MATCH_MUSIC } from '../data/audio';
import { SaveManager } from '../save/SaveManager';
import { audioContext, audioRunning, drone } from './engine';
import { matchTheme, menuTheme, note } from './themes';

type Theme = 'menu' | 'partita';
/** Quanto è forte la musica della partita: 0 = calma, 1 = si scalda, 2 = finale. */
export type MusicLevel = 0 | 1 | 2;

/** Il tema da suonare adesso (null = silenzio). Resta scritto anche se il volume è a zero. */
let theme: Theme | null = null;
let level: MusicLevel = 0;
/** il livello a cui passare alla prossima battuta */
let nextLevel: MusicLevel = 0;
let timer: number | null = null;
let stopDrone: (() => void) | null = null;
let nextTime = 0;
let step = 0;

/** Mette in calendario le note dei prossimi istanti (così la musica non "inciampa"). */
function schedule(): void {
  const c = audioContext();
  if (!c) return;
  if (!audioRunning()) {
    nextTime = c.currentTime + 0.1;
    return;
  }
  if (!stopDrone) stopDrone = drone(note(-7), 0.06);
  if (nextTime < c.currentTime) nextTime = c.currentTime + 0.05;
  while (nextTime < c.currentTime + 0.25) {
    // si cambia livello solo a inizio battuta
    if (step % 16 === 0) level = nextLevel;
    const len = 60 / (theme === 'menu' ? AUDIO.menuBpm : MATCH_MUSIC.bpm[level]) / 4;
    if (theme === 'menu') menuTheme(step, nextTime, len);
    else matchTheme(step, nextTime, len, level, nextLevel > level);
    nextTime += len;
    step++;
  }
}

function play(which: Theme, from: MusicLevel): void {
  nextLevel = from;
  if (theme === which) return;
  stopMusic();
  theme = which;
  step = 0;
  refreshMusic();
}

/** Musica dei menu (se sta già suonando non fa niente). */
export function startMenuMusic(): void {
  play('menu', 0);
}

/** Musica della partita (se sta già suonando cambia solo il livello). */
export function startMatchMusic(from: MusicLevel = 0): void {
  play('partita', from);
}

/** La partita si scalda (o si calma): la musica cambia dalla prossima battuta. */
export function setMusicLevel(n: MusicLevel): void {
  if (theme === 'partita') nextLevel = n;
}

/** Silenzio: si entra in partita, oppure è finita e si deve sentire la musichetta della vittoria. */
export function stopMusic(): void {
  theme = null;
  halt();
}

/** Da chiamare quando cambia il volume: con la musica a zero non si suona niente (e il telefono fa meno fatica). */
export function refreshMusic(): void {
  const on = theme !== null && SaveManager.getSettings().musicVolume > 0 && audioContext() !== null;
  if (on === (timer !== null)) return;
  if (!on) {
    halt();
    return;
  }
  nextTime = 0;
  timer = window.setInterval(schedule, 60);
  schedule();
}

function halt(): void {
  if (timer !== null) window.clearInterval(timer);
  timer = null;
  stopDrone?.();
  stopDrone = null;
}
