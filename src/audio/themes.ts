// Le musiche del gioco: tutte originali, scritte qui nota per nota e suonate dal motore audio (engine.ts).
// Sono fatte di battute da 16 passi (sedicesimi); ogni tema dura 8 battute e poi ricomincia.

import { noise, tone } from './engine';

/** Scala di Re "egizia" in semitoni: Re, Mi bemolle, Fa diesis, Sol, La, Si bemolle, Do. */
const SCALE = [0, 1, 4, 5, 7, 8, 10];
const D4 = 293.66;

/** Una nota della scala: 0 = il Re centrale, 7 = il Re sopra, -7 = il Re sotto. */
export function note(degree: number): number {
  const octave = Math.floor(degree / 7);
  return D4 * 2 ** (octave + SCALE[degree - octave * 7] / 12);
}

/** Una battuta di melodia: [passo di partenza, nota della scala, durata in passi]. */
type Bar = [number, number, number][];

/** Corda pizzicata: attacco secco, si spegne in fretta, con un'ottava sopra leggerissima. */
function pluck(freq: number, at: number, dur: number, vol = 0.22): void {
  tone(freq, dur, { type: 'triangle', vol, at, bus: 'music' });
  tone(freq * 2, dur * 0.5, { type: 'sine', vol: vol * 0.27, at, bus: 'music' });
}

/** Flauto d'ancia (come un mizmar): squillante, per il tema del finale. */
function reed(freq: number, at: number, dur: number): void {
  tone(freq, dur, { type: 'square', vol: 0.05, attack: 0.02, at, bus: 'music' });
  tone(freq * 1.004, dur, { type: 'triangle', vol: 0.15, attack: 0.02, at, bus: 'music' });
}

function bassNote(freq: number, at: number, dur: number, vol: number): void {
  tone(freq, dur, { type: 'triangle', vol, at, bus: 'music' });
}

/** Tamburo: D = colpo basso (centro), T = colpo secco (bordo), t = colpetto leggero, s = sonagli. */
function drum(kind: string, at: number): void {
  if (kind === 'D') {
    tone(130, 0.22, { vol: 0.5, to: 60, at, bus: 'music' });
  } else if (kind === 'T') {
    noise(0.06, { freq: 3200, q: 1.2, vol: 0.28, at, bus: 'music' });
    tone(420, 0.05, { vol: 0.12, at, bus: 'music' });
  } else if (kind === 't') {
    noise(0.04, { freq: 4200, q: 1.5, vol: 0.12, at, bus: 'music' });
  } else if (kind === 's') {
    noise(0.05, { filter: 'highpass', freq: 7000, vol: 0.07, at, bus: 'music' });
  }
}

function playBar(bar: Bar, s: number, play: (degree: number, steps: number) => void): void {
  for (const [from, degree, steps] of bar) if (from === s) play(degree, steps);
}

// ------------------------------------------------------------------ menu

/** Menu: un motivetto "da tempio", con corde pizzicate, basso e un tamburo a calice. */
const MENU_MELODY: Bar[] = [
  [[0, 4, 2], [2, 5, 2], [4, 4, 2], [6, 3, 2], [8, 2, 4], [12, 1, 2], [14, 2, 2]],
  [[0, 0, 6], [8, 2, 2], [10, 3, 2], [12, 4, 4]],
  [[0, 7, 2], [2, 6, 2], [4, 5, 2], [6, 4, 2], [8, 5, 2], [10, 4, 2], [12, 3, 4]],
  [[0, 2, 4], [4, 1, 2], [6, 2, 2], [8, 0, 8]],
  [[0, 4, 4], [4, 7, 4], [8, 6, 2], [10, 5, 2], [12, 4, 4]],
  [[0, 5, 2], [2, 4, 2], [4, 3, 2], [6, 2, 2], [8, 3, 4], [12, 2, 4]],
  [[0, 9, 2], [2, 8, 2], [4, 7, 4], [8, 6, 2], [10, 5, 2], [12, 4, 4]],
  [[0, 3, 2], [2, 2, 2], [4, 1, 2], [6, 2, 2], [8, 0, 8]],
];
/** Basso per battuta: la nota al primo passo e quella a metà. */
const MENU_BASS: [number, number][] = [[-14, -10], [-14, -10], [-15, -11], [-14, -10]];
const MENU_DRUM = 'D.t.T.t.D.t.T.tt';

export function menuTheme(step: number, at: number, len: number): void {
  const bar = Math.floor(step / 16) % MENU_MELODY.length;
  const s = step % 16;
  playBar(MENU_MELODY[bar], s, (degree, steps) => pluck(note(degree), at, steps * len + 0.15));
  const [first, half] = MENU_BASS[bar % MENU_BASS.length];
  if (s === 0) bassNote(note(first), at, len * 7, 0.22);
  if (s === 8) bassNote(note(half), at, len * 7, 0.16);
  drum(MENU_DRUM[s], at);
}

// ------------------------------------------------------------------ partita

/**
 * Partita: la stessa musica a tre livelli, che si aggiungono uno sull'altro.
 *  0 = calma: un battito di tamburo, il basso e qualche nota ogni tanto
 *  1 = si scalda: tamburo pieno, sonagli e un giro di corde che corre
 *  2 = finale: tamburi fitti, basso che spinge e il tema suonato dal flauto
 */
const MATCH_DRUM = ['D..t....D...t.t.', 'D.T...T.D...T.tt', 'D.TtD.T.D.TtDtTT'];
const MATCH_BELLS = ['................', '..s...s...s...s.', 's.sss.sss.sss.ss'];
/** su quale nota della scala poggia ogni battuta */
const MATCH_ROOT = [0, 0, 1, 0, -1, 0, 1, 0];
const MATCH_CALLS: Bar[] = [
  [],
  [[0, 4, 2], [2, 3, 2], [4, 2, 6]],
  [],
  [[0, 2, 2], [2, 1, 2], [4, 0, 8]],
  [],
  [[0, 5, 2], [2, 4, 2], [4, 3, 2], [6, 4, 6]],
  [],
  [[0, 3, 2], [2, 2, 2], [4, 1, 2], [6, 0, 8]],
];
/** Il giro di corde: [passo, quante note sopra la nota della battuta]. */
const MATCH_RIFF: [number, number][] = [[0, 0], [3, 0], [4, 1], [6, 0], [8, 4], [10, 3], [12, 2], [14, 1]];
const MATCH_LEAD: Bar[] = [
  [[0, 7, 3], [3, 8, 1], [4, 7, 2], [6, 6, 2], [8, 5, 2], [10, 6, 2], [12, 7, 4]],
  [[0, 9, 4], [4, 8, 2], [6, 7, 2], [8, 8, 4], [12, 7, 4]],
  [[0, 8, 3], [3, 9, 1], [4, 8, 2], [6, 7, 2], [8, 6, 2], [10, 7, 2], [12, 8, 4]],
  [[0, 7, 2], [2, 6, 2], [4, 5, 2], [6, 4, 2], [8, 7, 8]],
  [[0, 6, 3], [3, 7, 1], [4, 6, 2], [6, 5, 2], [8, 4, 2], [10, 5, 2], [12, 6, 4]],
  [[0, 7, 4], [4, 6, 2], [6, 5, 2], [8, 4, 4], [12, 2, 4]],
  [[0, 3, 2], [2, 4, 2], [4, 5, 2], [6, 6, 2], [8, 5, 2], [10, 4, 2], [12, 3, 4]],
  [[0, 2, 2], [2, 3, 2], [4, 4, 2], [6, 5, 2], [8, 4, 2], [10, 2, 2], [12, 0, 4]],
];

/** `rising` = dalla prossima battuta la musica sale di livello: si annuncia con una rullata. */
export function matchTheme(step: number, at: number, len: number, level: number, rising: boolean): void {
  const bar = Math.floor(step / 16) % MATCH_ROOT.length;
  const s = step % 16;
  const root = MATCH_ROOT[bar];
  drum(rising && s >= 8 ? 'T' : MATCH_DRUM[level][s], at);
  drum(MATCH_BELLS[level][s], at);
  if (level === 2) {
    if (s % 4 === 0) bassNote(note(root - (s % 8 ? 7 : 14)), at, len * 3, 0.24);
  } else {
    if (s === 0) bassNote(note(root - 14), at, len * 6, 0.26);
    if (s === 8) bassNote(note(root - 14), at, len * 4, 0.2);
    if (s === 14) bassNote(note(root - 10), at, len * 2, 0.16);
  }
  if (level === 0) playBar(MATCH_CALLS[bar], s, (degree, steps) => pluck(note(degree), at, steps * len + 0.2, 0.16));
  else for (const [from, up] of MATCH_RIFF) if (from === s) pluck(note(root - 7 + up), at, len * 2, 0.17);
  if (level === 2) playBar(MATCH_LEAD[bar], s, (degree, steps) => reed(note(degree), at, steps * len));
}
