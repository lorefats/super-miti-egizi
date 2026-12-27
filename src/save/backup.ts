import { sha256 } from './sha256';

/**
 * Codice di backup: tutti i progressi in un testo da copiare, per esempio in un messaggio.
 * Forma: SME1-controllo-progressi-FINE. Il "controllo" è un pezzetto di impronta: se manca o cambia anche una
 * sola lettera, il codice non vale.
 *
 * I progressi sono un JSON pieno di parole che si ripetono: si accorciano con LZW (le parole già viste diventano
 * un numero). Ogni numero (0-4095) si scrive con due segni di ALPHABET.
 */

const PREFIX = 'SME1';
const END = 'FINE';
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+=';
const MAX_CODES = ALPHABET.length ** 2;
const CHECK_LENGTH = 8;

/**
 * Parole che nei salvataggi ci sono sempre: il dizionario parte già conoscendole, così il codice è più corto.
 * NON cambiarle mai: i codici già fatti non si leggerebbero più (per cambiarle serve un nuovo PREFIX).
 */
const KNOWN_WORDS =
  '{"version":9,"characters":{"anubi":{"trophies":10,"bestTrophies":120,"level":1},"horus":{"trophies":0,"bestTrophies":0,"level":2},' +
  '"sobek":{"trophies":1000,"bestTrophies":1000,"level":3},"stats":{"matches":10,"victories":1},"scarabs":100,"stardust":10,' +
  '"pendingSarcophagi":0,"sarcophagiSinceGod":0,"selectedCharacter":"anubi","mode":"solo","unlocked":["anubi","horus","osiride","iside",' +
  '"ra","ammit","amon","seth","sobek","hathor","maat","geb","bastet","sekhmet","kek","khonsu","thoth","tefnut","khepri","nut","shu","khnum",' +
  '"ptah","nefti"],"roadClaimed":[10,25,50,80,120,160,220,300,400,500],"sarcophagusQueue":[],"playerName":"",' +
  '"christmas":{"season":2026,"snowballs":0,"claimed":[],"snowMap":true},"skins":{"owned":["skin-anubi"],"equipped":{}},"giftsUsed":["regalo-1"]}';

/** Il dizionario di partenza: tutti i byte singoli più i pezzi delle parole conosciute. */
function startDictionary(): Map<string, number> {
  const dict = new Map<string, number>();
  for (let i = 0; i < 256; i++) dict.set(String.fromCharCode(i), i);
  let phrase = '';
  for (const c of KNOWN_WORDS) {
    if (dict.has(phrase + c)) phrase += c;
    else {
      dict.set(phrase + c, dict.size);
      phrase = c;
    }
  }
  return dict;
}

function compress(bytes: string): number[] {
  const dict = startDictionary();
  const out: number[] = [];
  let phrase = '';
  for (const c of bytes) {
    if (dict.has(phrase + c)) {
      phrase += c;
      continue;
    }
    out.push(dict.get(phrase)!);
    if (dict.size < MAX_CODES) dict.set(phrase + c, dict.size);
    phrase = c;
  }
  if (phrase) out.push(dict.get(phrase)!);
  return out;
}

/** Il contrario di `compress`. Null se i numeri non hanno senso. */
function expand(codes: number[]): string | null {
  const words = [...startDictionary().keys()];
  let out = '';
  let last = '';
  for (const code of codes) {
    // il numero può essere quello della parola che si sta per aggiungere: allora comincia e finisce uguale
    const word = words[code] ?? (last && code === words.length ? last + last[0] : null);
    if (word === null) return null;
    out += word;
    if (last && words.length < MAX_CODES) words.push(last + word[0]);
    last = word;
  }
  return out;
}

const checkOf = (json: string) => sha256(json).slice(0, CHECK_LENGTH);

/** Trasforma i progressi nel codice da copiare. */
export function encodeBackup(progress: object): string {
  const json = JSON.stringify(progress);
  const bytes = String.fromCharCode(...new TextEncoder().encode(json));
  const body = compress(bytes)
    .map((n) => ALPHABET[Math.floor(n / ALPHABET.length)] + ALPHABET[n % ALPHABET.length])
    .join('');
  return `${PREFIX}-${checkOf(json)}-${body}-${END}`;
}

/**
 * Legge un codice (anche in mezzo ad altro testo, o andato a capo). Null se non è un codice intero e giusto.
 */
export function decodeBackup(text: string): unknown {
  const m = text.replace(/\s+/g, '').match(new RegExp(`${PREFIX}-([0-9a-f]{${CHECK_LENGTH}})-([A-Za-z0-9+=]+)-${END}`));
  if (!m || m[2].length % 2) return null;
  const codes: number[] = [];
  for (let i = 0; i < m[2].length; i += 2) codes.push(ALPHABET.indexOf(m[2][i]) * ALPHABET.length + ALPHABET.indexOf(m[2][i + 1]));
  const bytes = expand(codes);
  if (bytes === null) return null;
  try {
    const json = new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(bytes, (c) => c.charCodeAt(0)));
    return checkOf(json) === m[1] ? JSON.parse(json) : null;
  } catch {
    return null;
  }
}
