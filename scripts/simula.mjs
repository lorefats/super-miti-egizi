// Simula tante partite Solo tra soli bot, senza grafica, e salva quante volte vince ogni dio.
//
//   npm run simula                                   1000 partite
//   npm run simula -- --partite 3000 --nome prima    salva in simulazioni/prima.json e prima.md
//   npm run simula -- --nome dopo --confronta prima  mostra anche i numeri di simulazioni/prima.json
//
// Altre opzioni: --livello campione (o "tutti": un livello diverso a ogni partita), --mappe valle,nilo,
//                --seme 1 (lo stesso seme dà sempre le stesse partite), --operai 8 (quante insieme).
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { availableParallelism, tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { Worker } from 'node:worker_threads';
import { build } from 'vite';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUT = `${ROOT}simulazioni/`;
/** Giocatori in una partita Solo. */
const PLAYERS = 10;
/** Una partita non dura mai così tanto (secondi): se succede, qualcosa si è bloccato. */
const MAX_SECONDS = 400;
/** Memoria massima per ogni "operaio" (MB): senza un limite ne occupano molta più del necessario. */
const MEMORY_MB = 256;

const { values: opt } = parseArgs({
  options: {
    partite: { type: 'string', default: '1000' },
    livello: { type: 'string', default: 'tutti' },
    mappe: { type: 'string', default: 'valle,nilo' },
    seme: { type: 'string', default: '1' },
    nome: { type: 'string', default: 'ultima' },
    confronta: { type: 'string' },
    operai: { type: 'string', default: String(Math.max(1, Math.min(8, availableParallelism() - 2))) },
  },
});

// ---------------------------------------------------------------- il gioco in un file solo, da far girare in Node
const temp = await mkdtemp(join(tmpdir(), 'simula-'));
await build({
  root: ROOT,
  configFile: false,
  logLevel: 'warn',
  resolve: { alias: { phaser: `${ROOT}node_modules/phaser/dist/phaser.js` } },
  build: { ssr: 'src/sim/index.ts', outDir: temp, emptyOutDir: true, minify: false, rollupOptions: { output: { entryFileNames: 'partite.mjs' } } },
  ssr: { noExternal: true },
});
const bundle = pathToFileURL(join(temp, 'partite.mjs')).href;

// ---------------------------------------------------------------- operai
const workers = await Promise.all(Array.from({ length: Number(opt.operai) }, startWorker));
await rm(temp, { recursive: true }); // gli operai l'hanno già letto
const { gods, levels } = workers[0].info;
const chosen = opt.livello === 'tutti' ? levels.map((_, i) => i) : [levels.indexOf(opt.livello)];
if (chosen.includes(-1)) {
  console.error(`Livello sconosciuto: "${opt.livello}". Scegli tra: tutti, ${levels.join(', ')}.`);
  process.exit(1);
}

const matches = planMatches(Number(opt.partite), Number(opt.seme));
const results = new Array(matches.length);
const started = Date.now();
let next = 0;
let done = 0;
await Promise.all(
  workers.map(async (w) => {
    while (next < matches.length) {
      const i = next++;
      results[i] = await w.play({ seed: matches[i].seed, match: matches[i] });
      done++;
      if (process.stdout.isTTY) process.stdout.write(`\r${done} partite su ${matches.length}...`);
    }
  }),
);
workers.forEach((w) => w.stop());

// ---------------------------------------------------------------- risultati
const stats = summarize();
const before = opt.confronta ? JSON.parse(await readFile(`${OUT}${opt.confronta}.json`, 'utf8')).gods : null;
const text = report(stats, before);
await mkdir(OUT, { recursive: true });
await writeFile(`${OUT}${opt.nome}.json`, JSON.stringify({ options: opt, ...stats, matches: results }));
await writeFile(`${OUT}${opt.nome}.md`, text);
console.log(`\n${text}\nFatto in ${Math.round((Date.now() - started) / 1000)} secondi. Salvato in simulazioni/${opt.nome}.json e ${opt.nome}.md`);

// ================================================================

async function startWorker() {
  const worker = new Worker(new URL('./simula/operaio.mjs', import.meta.url), { workerData: { bundle }, resourceLimits: { maxOldGenerationSizeMb: MEMORY_MB } });
  worker.on('error', stopAll);
  const answer = () =>
    new Promise((resolve) => {
      worker.once('message', (m) => (m.error ? stopAll(m.error) : resolve(m)));
    });
  const info = await answer();
  return {
    info,
    play: (job) => {
      worker.postMessage(job);
      return answer();
    },
    stop: () => worker.terminate(),
  };
}

function stopAll(error) {
  console.error('\nLa simulazione si è fermata per un errore:\n', error);
  process.exit(1);
}

/** Le partite da giocare: tutti gli dèi compaiono lo stesso numero di volte, mai due uguali nella stessa partita. */
function planMatches(count, seed) {
  const random = seededRandom(seed);
  const maps = opt.mappe.split(',');
  const list = [];
  let deck = [];
  for (let i = 0; i < count; i++) {
    const inMatch = [];
    while (inMatch.length < PLAYERS) {
      if (!deck.length) deck = shuffle(gods, random);
      // il primo del mazzo che non c'è già
      const k = deck.findIndex((g) => !inMatch.includes(g));
      if (k >= 0) inMatch.push(...deck.splice(k, 1));
      else deck.push(...shuffle(gods, random));
    }
    list.push({ seed: seed * 1_000_003 + i, map: maps[i % maps.length], level: chosen[Math.floor(i / maps.length) % chosen.length], gods: inMatch, maxSeconds: MAX_SECONDS });
  }
  return list;
}

/** Per ogni dio: partite, vittorie, volte nei primi quattro e posto medio (1 = primo). */
function summarize() {
  const table = Object.fromEntries(gods.map((g) => [g, { matches: 0, wins: 0, top4: 0, places: 0 }]));
  for (const { order, stuck } of results) {
    order.forEach(([god], i) => {
      const place = order.length - i;
      const t = table[god];
      t.matches++;
      t.places += place;
      if (place === 1 && !stuck) t.wins++;
      if (place <= 4) t.top4++;
    });
  }
  const seconds = results.map((r) => r.seconds).sort((a, b) => a - b);
  return {
    gods: table,
    seconds: { median: seconds[seconds.length >> 1], min: seconds[0], max: seconds.at(-1) },
    stuck: results.filter((r) => r.stuck).length,
  };
}

function report({ gods: table, seconds, stuck }, old) {
  const percent = (t) => (100 * t.wins) / t.matches;
  const rows = Object.entries(table).sort((a, b) => percent(b[1]) - percent(a[1]));
  const lines = [
    `Partite: ${results.length} (livello: ${opt.livello}; mappe: ${opt.mappe}; seme: ${opt.seme}). Media: ${100 / PLAYERS}% di vittorie.`,
    `Durata: di solito ${Math.round(seconds.median)} secondi (da ${Math.round(seconds.min)} a ${Math.round(seconds.max)}). Bloccate: ${stuck}.`,
    '',
    `| Dio |${old ? ' Prima |' : ''} Vittorie | Errore possibile | Nei primi 4 | Posto medio | Partite |`,
    `|---|${old ? '---|' : ''}---|---|---|---|---|`,
  ];
  for (const [god, t] of rows) {
    const p = percent(t);
    // con così poche partite la vera percentuale può essere un po' diversa (95 volte su 100 entro questo margine)
    const likely = (t.wins + 2) / (t.matches + 4);
    const margin = 196 * Math.sqrt((likely * (1 - likely)) / (t.matches + 4));
    const was = old ? ` ${percent(old[god]).toFixed(1)}% |` : '';
    lines.push(`| ${god} |${was} ${p.toFixed(1)}% | ±${margin.toFixed(1)} | ${((100 * t.top4) / t.matches).toFixed(0)}% | ${(t.places / t.matches).toFixed(1)} | ${t.matches} |`);
  }
  return `${lines.join('\n')}\n`;
}

function shuffle(list, random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Numeri a caso che dipendono solo dal seme. */
function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
