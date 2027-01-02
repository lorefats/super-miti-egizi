import type { FrameId } from '../data/pass';
import { LINE, S } from './characters/common';
import type { SvgArt } from './svg';

// Disegni del Pass: cornici del ritratto, pergamena dei titoli e petalo per i colpi.

/** Le cornici sono disegnate attorno a un cerchio di questo raggio, in un quadrato di lato FRAME_SIZE. */
export const FRAME_RADIUS = 64;
const FRAME_SIZE = 176;
/** Spazio in più attorno alle cornici migliori, che hanno le ali. */
const WIDE = 24;
const C = FRAME_SIZE / 2;

export const PASS_TEX = { pergamena: 'pass-pergamena', petalo: 'petalo' } as const;

const ring = (color: string, width = 11) =>
  `<circle cx="${C}" cy="${C}" r="${FRAME_RADIUS}" fill="none" stroke="${LINE}" stroke-width="${width + 5}"/>
   <circle cx="${C}" cy="${C}" r="${FRAME_RADIUS}" fill="none" stroke="${color}" stroke-width="${width}"/>`;
/** Ripete un pezzo (disegnato in alto, a mezzogiorno) agli angoli dati. */
const around = (angles: number[], piece: string) => angles.map((a) => `<g transform="rotate(${a} ${C} ${C})">${piece}</g>`).join('');
const every = (n: number) => Array.from({ length: n }, (_, i) => (i * 360) / n);
const TOP = C - FRAME_RADIUS;
const GOLD = '#F2B632';

const lotus = `<path d="M${C} ${TOP - 20} Q${C + 9} ${TOP - 8} ${C} ${TOP + 7} Q${C - 9} ${TOP - 8} ${C} ${TOP - 20} Z" fill="#FFD6EA" ${S}/>
  <path d="M${C - 4} ${TOP + 7} Q${C - 22} ${TOP + 2} ${C - 20} ${TOP - 13} Q${C - 8} ${TOP - 9} ${C - 4} ${TOP + 7} Z" fill="#FF8FC0" ${S}/>
  <path d="M${C + 4} ${TOP + 7} Q${C + 22} ${TOP + 2} ${C + 20} ${TOP - 13} Q${C + 8} ${TOP - 9} ${C + 4} ${TOP + 7} Z" fill="#FF8FC0" ${S}/>`;

const BASE_FRAMES: Record<FrameId, string> = {
  'cornice-papiro':
    ring('#7DB65A') +
    around([-150, -110, -70, -30, 30, 70, 110, 150], `<path d="M${C} ${TOP + 2} Q${C - 13} ${TOP - 8} ${C - 5} ${TOP - 20} Q${C + 8} ${TOP - 12} ${C} ${TOP + 2} Z" fill="#A9DB6E" ${S}/>`),
  'cornice-scarabeo':
    ring('#2EC4B6') +
    around(every(12), `<circle cx="${C}" cy="${TOP}" r="3" fill="#D8FFF8"/>`) +
    around([0], `<path d="M${C - 8} ${TOP - 2} Q${C - 36} ${TOP - 20} ${C - 40} ${TOP + 8} Q${C - 24} ${TOP + 12} ${C - 8} ${TOP + 8} Z M${C + 8} ${TOP - 2} Q${C + 36} ${TOP - 20} ${C + 40} ${TOP + 8} Q${C + 24} ${TOP + 12} ${C + 8} ${TOP + 8} Z" fill="${GOLD}" ${S}/>
      <ellipse cx="${C}" cy="${TOP + 2}" rx="13" ry="16" fill="#1F8FD0" ${S}/><path d="M${C - 12} ${TOP - 4} L${C + 12} ${TOP - 4} M${C} ${TOP - 4} L${C} ${TOP + 17}" stroke="${LINE}" stroke-width="2.4"/>
      <circle cx="${C}" cy="${TOP - 15}" r="6" fill="#FF8C2E" ${S}/>`),
  'cornice-loto': ring('#3FAE8C') + around([0, 72, 144, 216, 288], lotus),
  'cornice-piramide':
    ring('#E0A84A') +
    around([-60, 0, 60, 120, 180, 240], `<path d="M${C - 17} ${TOP + 7} L${C} ${TOP - 20} L${C + 17} ${TOP + 7} Z" fill="#F6D58A" ${S}/><path d="M${C} ${TOP - 20} L${C + 17} ${TOP + 7} L${C + 3} ${TOP + 7} Z" fill="#B9782E"/>`),
  'cornice-occhio':
    ring('#2F5FD0') +
    around(every(4).map((a) => a + 45), `<circle cx="${C}" cy="${TOP}" r="7" fill="#7FF5EA" ${S}/>`) +
    around([0], `<path d="M${C - 32} ${TOP} Q${C} ${TOP - 28} ${C + 32} ${TOP} Q${C} ${TOP + 20} ${C - 32} ${TOP} Z" fill="#FFF6DA" ${S}/>
      <circle cx="${C}" cy="${TOP - 3}" r="9" fill="#2EC4B6" ${S}/><circle cx="${C}" cy="${TOP - 3}" r="4" fill="${LINE}"/>`) +
    around([180], `<circle cx="${C}" cy="${TOP}" r="8" fill="${GOLD}" ${S}/>`),
  'cornice-faraone':
    ring(GOLD, 14) +
    around(every(16), `<rect x="${C - 3}" y="${TOP - 6}" width="6" height="12" fill="#2B4FC0"/>`) +
    around([-90, 90, 180], `<path d="M${C} ${TOP - 17} L${C + 13} ${TOP} L${C} ${TOP + 13} L${C - 13} ${TOP} Z" fill="#E63946" ${S}/>`) +
    around([0], `<path d="M${C - 34} ${TOP + 11} L${C - 39} ${TOP - 16} L${C - 18} ${TOP - 5} L${C} ${TOP - 23} L${C + 18} ${TOP - 5} L${C + 39} ${TOP - 16} L${C + 34} ${TOP + 11} Q${C} ${TOP} ${C - 34} ${TOP + 11} Z" fill="#FFD75A" ${S}/>
      <circle cx="${C}" cy="${TOP - 3}" r="6" fill="#2EC4B6" ${S}/>`),
};

/**
 * Versione più bella di una cornice (Pass Normale): punte di luce dietro, un anello d'oro con le gemme attorno e il pezzo
 * in alto (`crest`) se la cornice normale non ne ha uno suo.
 */
const royal = (id: FrameId, light: string, gem: string, crest = '') =>
  around(every(24), `<path d="M${C - 5} ${TOP - 4} L${C} ${TOP - 23} L${C + 5} ${TOP - 4} Z" fill="${light}" stroke="${LINE}" stroke-width="1.6" stroke-linejoin="round"/>`) +
  `<circle cx="${C}" cy="${C}" r="${FRAME_RADIUS + 6}" fill="none" stroke="${LINE}" stroke-width="13"/><circle cx="${C}" cy="${C}" r="${FRAME_RADIUS + 6}" fill="none" stroke="${GOLD}" stroke-width="8.5"/>` +
  BASE_FRAMES[id] +
  around([45, 90, 135, 180, 225, 270, 315], `<path d="M${C} ${TOP - 13} L${C + 8} ${TOP - 3} L${C} ${TOP + 8} L${C - 8} ${TOP - 3} Z" fill="${gem}" ${S}/><path d="M${C} ${TOP - 13} L${C} ${TOP + 8} L${C - 8} ${TOP - 3} Z" fill="#FFFFFF" opacity="0.45"/>`) +
  crest;
const CROWN = `<path d="M${C - 30} ${TOP + 9} L${C - 33} ${TOP - 15} L${C - 15} ${TOP - 4} L${C} ${TOP - 22} L${C + 15} ${TOP - 4} L${C + 33} ${TOP - 15} L${C + 30} ${TOP + 9} Q${C} ${TOP - 1} ${C - 30} ${TOP + 9} Z" fill="#FFD75A" ${S}/><circle cx="${C}" cy="${TOP - 4}" r="5.5" fill="#7DDB5A" ${S}/>`;

/**
 * La versione migliore (Pass Egizio): due ali di piume, raggi lunghi, un doppio anello che brilla, tre gemme grandi in basso
 * e in alto il pezzo `crest`.
 */
const divine = (a: string, b: string, gem: string, crest: string) => {
  const r = FRAME_RADIUS;
  const feather = (angle: number, len: number, fill: string) => around([angle], `<path d="M${C - 8} ${TOP} Q${C - 11} ${TOP - len * 0.6} ${C} ${TOP - len} Q${C + 11} ${TOP - len * 0.6} ${C + 8} ${TOP} Z" fill="${fill}" ${S}/>`);
  const wings = [-118, -103, -88, -73, -58, 118, 103, 88, 73, 58].map((d, i) => feather(d, [23, 27, 30, 32, 30][i % 5], i % 2 ? a : b)).join('');
  const rays = around([-42, -28, 28, 42, 134, 165, 195, 226], `<path d="M${C - 5} ${TOP - 3} L${C} ${TOP - 30} L${C + 5} ${TOP - 3} Z" fill="#FFF0A8" stroke="${LINE}" stroke-width="1.6" stroke-linejoin="round"/>`);
  const halo = `<circle cx="${C}" cy="${C}" r="${r + 7}" fill="none" stroke="${LINE}" stroke-width="14"/><circle cx="${C}" cy="${C}" r="${r + 7}" fill="none" stroke="${GOLD}" stroke-width="9.5"/><circle cx="${C}" cy="${C}" r="${r + 8}" fill="none" stroke="#FFF6C2" stroke-width="2.4"/>`;
  const big = around([150, 180, 210], `<path d="M${C} ${TOP - 16} L${C + 11} ${TOP - 4} L${C} ${TOP + 11} L${C - 11} ${TOP - 4} Z" fill="${gem}" ${S}/><path d="M${C} ${TOP - 16} L${C} ${TOP + 11} L${C - 11} ${TOP - 4} Z" fill="#FFFFFF" opacity="0.5"/>`);
  const beads = around(every(24), `<circle cx="${C}" cy="${TOP + 2}" r="2.5" fill="#FFFFFF" opacity="0.9"/>`);
  return rays + wings + halo + ring(a, 9) + beads + big + `<g transform="translate(${C} ${TOP}) scale(1.3) translate(${-C} ${-TOP})">${crest}</g>`;
};
/** Il disco del sole tra due corna, con dentro il segno della cornice. */
const sunCrest = (color: string, sign: string) =>
  `<path d="M${C - 10} ${TOP + 11} Q${C - 38} ${TOP + 4} ${C - 31} ${TOP - 21} Q${C - 24} ${TOP - 4} ${C} ${TOP - 2} Q${C + 24} ${TOP - 4} ${C + 31} ${TOP - 21} Q${C + 38} ${TOP + 4} ${C + 10} ${TOP + 11} Z" fill="#FFD75A" ${S}/>
   <circle cx="${C}" cy="${TOP - 5}" r="16" fill="${color}" ${S}/>${sign}`;

const FRAMES: Record<FrameId, string> = {
  ...BASE_FRAMES,
  'cornice-papiro-reale': royal('cornice-papiro', '#D6F59A', '#3FAE5A', CROWN),
  'cornice-scarabeo-reale': royal('cornice-scarabeo', '#7FF5EA', '#1F8FD0'),
  'cornice-occhio-reale': royal('cornice-occhio', '#8FB4FF', '#8A5BE0'),
  'cornice-faraone-reale': royal('cornice-faraone', '#FFE98A', '#E63946'),
  'cornice-papiro-divina': divine('#7FD65A', '#D6F59A', '#3FE08A', sunCrest('#2F8F4A', `<path d="M${C} ${TOP + 6} L${C} ${TOP - 7} M${C - 8} ${TOP - 12} Q${C} ${TOP - 2} ${C + 8} ${TOP - 12}" fill="none" stroke="#E9FFC2" stroke-width="4" stroke-linecap="round"/>`)),
  'cornice-scarabeo-divina': divine('#1FB8C9', '#9CFCF0', '#FF8C2E', sunCrest('#FF8C2E', `<ellipse cx="${C}" cy="${TOP - 4}" rx="8" ry="10" fill="#1F6FD0" ${S}/><path d="M${C - 7} ${TOP - 7} L${C + 7} ${TOP - 7} M${C} ${TOP - 7} L${C} ${TOP + 5}" stroke="${LINE}" stroke-width="1.8"/>`)),
  'cornice-occhio-divina': divine('#4B5FE8', '#B9A6FF', '#C25BF0', sunCrest('#FFF6DA', `<path d="M${C - 12} ${TOP - 5} Q${C} ${TOP - 17} ${C + 12} ${TOP - 5} Q${C} ${TOP + 5} ${C - 12} ${TOP - 5} Z" fill="#FFFFFF" stroke="${LINE}" stroke-width="2"/><circle cx="${C}" cy="${TOP - 6}" r="4.6" fill="#8A5BE0" stroke="${LINE}" stroke-width="1.6"/>`)),
  'cornice-faraone-divina': divine('#E63946', '#FFD75A', '#2EC4B6', `${CROWN.replace('#7DDB5A', '#E63946')}<circle cx="${C - 17}" cy="${TOP + 1}" r="3.4" fill="#2EC4B6" stroke="${LINE}" stroke-width="1.4"/><circle cx="${C + 17}" cy="${TOP + 1}" r="3.4" fill="#2EC4B6" stroke="${LINE}" stroke-width="1.4"/>`),
};

export function passArts(): SvgArt[] {
  const scroll = `<rect x="18" y="14" width="92" height="44" fill="#FFF0C2" ${S}/>
    <path d="M34 28 L94 28 M34 38 L82 38 M34 47 L90 47" stroke="#C79A4A" stroke-width="4" stroke-linecap="round"/>
    <rect x="8" y="7" width="16" height="58" rx="8" fill="#E3B765" ${S}/><rect x="104" y="7" width="16" height="58" rx="8" fill="#E3B765" ${S}/>`;
  const petal = `<path d="M12 1 Q23 9 12 23 Q1 9 12 1 Z" fill="#FF9CC8" stroke="#C2437F" stroke-width="1.6"/><path d="M12 6 L12 17" stroke="#FFE1EF" stroke-width="2" stroke-linecap="round"/>`;
  return [
    ...Object.entries(FRAMES).map(([key, body]) => {
      const pad = key.endsWith('-divina') ? WIDE : 0;
      return { key, width: FRAME_SIZE + 2 * pad, height: FRAME_SIZE + 2 * pad, body: `<g transform="translate(${pad} ${pad})">${body}</g>` };
    }),
    { key: PASS_TEX.pergamena, width: 128, height: 72, body: scroll },
    { key: PASS_TEX.petalo, width: 24, height: 24, body: petal },
  ];
}
