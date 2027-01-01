import type { FrameId } from '../data/pass';
import { LINE, S } from './characters/common';
import type { SvgArt } from './svg';

// Disegni del Pass: cornici del ritratto, pergamena dei titoli e petalo per i colpi.

/** Le cornici sono disegnate attorno a un cerchio di questo raggio, in un quadrato di lato FRAME_SIZE. */
export const FRAME_RADIUS = 64;
const FRAME_SIZE = 176;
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
 * Versione più bella di una cornice (Pass Egizio): punte di luce dietro, un anello d'oro con le gemme attorno e il pezzo
 * in alto (`crest`) se la cornice normale non ne ha uno suo.
 */
const royal = (id: FrameId, light: string, gem: string, crest = '') =>
  around(every(24), `<path d="M${C - 5} ${TOP - 4} L${C} ${TOP - 23} L${C + 5} ${TOP - 4} Z" fill="${light}" stroke="${LINE}" stroke-width="1.6" stroke-linejoin="round"/>`) +
  `<circle cx="${C}" cy="${C}" r="${FRAME_RADIUS + 6}" fill="none" stroke="${LINE}" stroke-width="13"/><circle cx="${C}" cy="${C}" r="${FRAME_RADIUS + 6}" fill="none" stroke="${GOLD}" stroke-width="8.5"/>` +
  BASE_FRAMES[id] +
  around([45, 90, 135, 180, 225, 270, 315], `<path d="M${C} ${TOP - 13} L${C + 8} ${TOP - 3} L${C} ${TOP + 8} L${C - 8} ${TOP - 3} Z" fill="${gem}" ${S}/><path d="M${C} ${TOP - 13} L${C} ${TOP + 8} L${C - 8} ${TOP - 3} Z" fill="#FFFFFF" opacity="0.45"/>`) +
  crest;
const CROWN = `<path d="M${C - 30} ${TOP + 9} L${C - 33} ${TOP - 15} L${C - 15} ${TOP - 4} L${C} ${TOP - 22} L${C + 15} ${TOP - 4} L${C + 33} ${TOP - 15} L${C + 30} ${TOP + 9} Q${C} ${TOP - 1} ${C - 30} ${TOP + 9} Z" fill="#FFD75A" ${S}/><circle cx="${C}" cy="${TOP - 4}" r="5.5" fill="#7DDB5A" ${S}/>`;

const FRAMES: Record<FrameId, string> = {
  ...BASE_FRAMES,
  'cornice-papiro-reale': royal('cornice-papiro', '#D6F59A', '#3FAE5A', CROWN),
  'cornice-scarabeo-reale': royal('cornice-scarabeo', '#7FF5EA', '#1F8FD0'),
  'cornice-occhio-reale': royal('cornice-occhio', '#8FB4FF', '#8A5BE0'),
  'cornice-faraone-reale': royal('cornice-faraone', '#FFE98A', '#E63946'),
};

export function passArts(): SvgArt[] {
  const scroll = `<rect x="18" y="14" width="92" height="44" fill="#FFF0C2" ${S}/>
    <path d="M34 28 L94 28 M34 38 L82 38 M34 47 L90 47" stroke="#C79A4A" stroke-width="4" stroke-linecap="round"/>
    <rect x="8" y="7" width="16" height="58" rx="8" fill="#E3B765" ${S}/><rect x="104" y="7" width="16" height="58" rx="8" fill="#E3B765" ${S}/>`;
  const petal = `<path d="M12 1 Q23 9 12 23 Q1 9 12 1 Z" fill="#FF9CC8" stroke="#C2437F" stroke-width="1.6"/><path d="M12 6 L12 17" stroke="#FFE1EF" stroke-width="2" stroke-linecap="round"/>`;
  return [
    ...Object.entries(FRAMES).map(([key, body]) => ({ key, width: FRAME_SIZE, height: FRAME_SIZE, body })),
    { key: PASS_TEX.pergamena, width: 128, height: 72, body: scroll },
    { key: PASS_TEX.petalo, width: 24, height: 24, body: petal },
  ];
}
