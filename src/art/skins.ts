import type { SkinId } from '../data/skins';
import { LINE, S } from './characters/common';
import { glyphSvg } from './godFxOro';
import { colorCrescentSvg } from './props';
import type { SvgArt } from './svg';

// Disegni delle skin (GAME_DESIGN.md, sezione 15). Una skin parte dal disegno normale del dio (112×160, girato a
// destra) e: cambia i colori (`colors`), aggiunge pezzi dietro (`back`) o davanti (`front`), e le più rare hanno
// una luce attorno (`glow`) e colpi diversi (`shot`).

type Drawing = { width: number; height: number; body: string };

/** Luce attorno al personaggio (rarità Oro e Sole). */
export interface SkinGlowArt {
  /** colore dell'alone */
  color: number;
  /** colore delle stelline che gli girano attorno */
  sparks: number;
}

/** Colpi diversi (rarità Sole): solo il disegno, il danno e la portata restano uguali. */
export interface SkinShotArt {
  /** texture normale del colpo → texture della skin */
  textures: Record<string, string>;
  /** colori della scia e dello scoppio */
  trail: number[];
}

export interface SkinArt {
  /** colore del disegno normale (#RRGGBB maiuscolo) → colore nuovo */
  colors: Record<string, string>;
  back?: string;
  front?: string;
  glow?: SkinGlowArt;
  shot?: SkinShotArt;
}

/** Colpi speciali delle skin Sole (chiavi delle texture). */
export const SKIN_TEX = {
  frecciaFenice: 'freccia-fenice',
  pianeta: 'palla-pianeta',
  alone: 'alone-skin',
  mezzalunaSole: 'mezzaluna-sole',
  rotoloSole: 'rotolo-sole',
  mezzalunaImperatore: 'mezzaluna-imperatore',
  rotoloImperatore: 'rotolo-imperatore',
  mezzalunaOssidiana: 'mezzaluna-ossidiana',
  rotoloOssidiana: 'rotolo-ossidiana',
  mezzalunaReale: 'mezzaluna-reale',
  rotoloReale: 'rotolo-reale',
  geroglificoStelle0: 'geroglifico-stelle-0',
  geroglificoStelle1: 'geroglifico-stelle-1',
  geroglificoStelle2: 'geroglifico-stelle-2',
} as const;

const star = (x: number, y: number, r: number, fill: string) => {
  const k = r * 0.28;
  return `<path d="M${x} ${y - r} L${x + k} ${y - k} L${x + r} ${y} L${x + k} ${y + k} L${x} ${y + r} L${x - k} ${y + k} L${x - r} ${y} L${x - k} ${y - k} Z" fill="${fill}"/>`;
};
/** Stella a cinque punte (occhiali della Rockstar). */
const star5 = (x: number, y: number, r: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const q = i % 2 ? r * 0.5 : r;
    return `${(x + Math.cos(a) * q).toFixed(1)},${(y + Math.sin(a) * q).toFixed(1)}`;
  }).join(' ');

/** Fiorellino a cinque petali e ingranaggio (skin del Pass). */
const flower = (x: number, y: number, fill: string) =>
  Array.from({ length: 5 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
    return `<circle cx="${(x + Math.cos(a) * 3.4).toFixed(1)}" cy="${(y + Math.sin(a) * 3.4).toFixed(1)}" r="2.7" fill="${fill}" stroke="${LINE}" stroke-width="1"/>`;
  }).join('') + `<circle cx="${x}" cy="${y}" r="2.2" fill="#F2A21C"/>`;
const gear = (x: number, y: number, r: number, fill: string) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${LINE}" stroke-width="5.6" stroke-dasharray="${(r * 0.52).toFixed(2)} ${(r * 0.527).toFixed(2)}"/>
   <circle cx="${x}" cy="${y}" r="${r * 0.86}" fill="${fill}" stroke="${LINE}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${r * 0.34}" fill="${LINE}"/>`;

export const SKIN_ART: Record<SkinId, SkinArt> = {
  // ------------------------------------------------------------ Bronzo: solo colori
  'skin-anubi-rame': {
    colors: {
      '#454A66': '#F2AE78', '#23263A': '#B8622B', '#121424': '#5E2A10', '#5E6488': '#FFD0A3', '#191B2C': '#7A3A17',
      '#1F3A93': '#147A74',
    },
  },
  'skin-sobek-corallo': {
    colors: {
      '#7CC47F': '#FFB199', '#3F8A4B': '#E8674F', '#1D4A26': '#8A2A22',
      '#5EDBCB': '#6F8DEB', '#2A9D8F': '#2B479E', '#14564E': '#142257',
      '#F0F2B8': '#FFF4DE', '#CCD787': '#F6D7AE', '#8E9A4E': '#C08A5A',
    },
  },

  // ------------------------------------------------------------ Turchese: accessori
  'skin-bastet-ninja': {
    colors: {
      '#5878DA': '#4B5270', '#1F3A93': '#262B42', '#0F1F55': '#10131F',
      '#F8CD95': '#C9CEDC', '#E39A55': '#8089A3', '#A8642A': '#454C63', '#FFE3BD': '#F0F3FA', '#B7F25E': '#5EF2E0',
    },
    // nodo e nastri della fascia che svolazzano dietro la testa
    back: `<path d="M46 36 Q28 30 12 38 Q24 40 30 44 Q18 48 10 58 Q30 54 48 42 Z" fill="#2EC4B6" ${S}/>`,
    front: `
      <path d="M44 38 Q60 28 77 34" fill="none" stroke="${LINE}" stroke-width="9.5" stroke-linecap="round"/>
      <path d="M44 38 Q60 28 77 34" fill="none" stroke="#2EC4B6" stroke-width="6.5" stroke-linecap="round"/>
      <circle cx="69" cy="32" r="4" fill="#F2B632" stroke="${LINE}" stroke-width="1.6"/>
      <path d="M48 46 Q66 44 76 43 Q88 44 90 50 Q86 60 74 61 Q58 64 49 57 Q46 52 48 46 Z" fill="#262B42" ${S}/>
      <path d="M54 52 Q68 50 82 50" fill="none" stroke="#4B5270" stroke-width="2" stroke-linecap="round"/>`,
  },
  'skin-shu-aviatore': {
    colors: {
      '#1E2236': '#8A5226', '#3A4060': '#B97A40',
      '#DDF7F8': '#FF9A8F', '#8FD3D8': '#E63946', '#3F8A90': '#8E1A24',
    },
    back: `<path d="M50 66 Q30 58 10 66 Q20 70 24 74 Q12 78 6 88 Q30 88 52 76 Z" fill="#E63946" ${S}/>
      <path d="M46 69 Q28 65 16 69" fill="none" stroke="#FF9A8F" stroke-width="2.2"/>`,
    front: `
      <path d="M44 62 Q58 74 76 63 L78 71 Q58 82 42 71 Z" fill="#E63946" ${S}/>
      <path d="M40 33 Q54 25 62 26" fill="none" stroke="${LINE}" stroke-width="6"/>
      <path d="M40 33 Q54 25 62 26" fill="none" stroke="#4A2A12" stroke-width="3.4"/>
      <ellipse cx="60" cy="27" rx="7" ry="6.5" fill="#F2B632" ${S}/>
      <ellipse cx="60" cy="27" rx="4.4" ry="4" fill="#9BE7F5"/>
      <ellipse cx="73" cy="28" rx="6" ry="6.5" fill="#F2B632" ${S}/>
      <ellipse cx="73.5" cy="28" rx="3.6" ry="4" fill="#9BE7F5"/>
      <path d="M57 28 L61 24 M71 29 L74 25" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round"/>`,
  },

  // ------------------------------------------------------------ Lapislazzuli: tanti accessori
  'skin-seth-pirata': {
    colors: {
      '#F27D72': '#8FA6E8', '#E63946': '#4660B8', '#7A1520': '#1C2A66',
      '#FFFFFF': '#FF7A6E', '#D8CCB4': '#B3202C',
    },
    back: `<path d="M42 96 Q26 108 14 132" fill="none" stroke="${LINE}" stroke-width="8" stroke-linecap="round"/>
      <path d="M42 96 Q26 108 14 132" fill="none" stroke="#DCE6F2" stroke-width="4.6" stroke-linecap="round"/>
      <path d="M36 94 Q38 108 48 108" fill="none" stroke="${LINE}" stroke-width="6" stroke-linecap="round"/>
      <path d="M36 94 Q38 108 48 108" fill="none" stroke="#F2B632" stroke-width="3.4" stroke-linecap="round"/>`,
    front: `
      <path d="M40 72 L48 69 L76 98 L70 103 Z" fill="#5A3416" ${S}/>
      <rect x="55" y="82" width="9" height="8" rx="1.5" transform="rotate(46 59 86)" fill="none" stroke="#F2B632" stroke-width="2.4"/>
      <path d="M48 42 L78 35" stroke="${LINE}" stroke-width="2.6"/>
      <path d="M63 36 Q70 33 76 37 Q76 45 69 45 Q63 44 63 36 Z" fill="${LINE}"/>
      <path d="M36 32 Q40 12 58 12 Q76 11 84 29 Q60 21 36 32 Z" fill="#1E2236" ${S}/>
      <path d="M34 33 Q60 20 87 30 Q84 35 78 34 Q58 28 40 37 Q35 37 34 33 Z" fill="#2B3152" ${S}/>
      <path d="M37 33 Q60 22 84 30" fill="none" stroke="#F2B632" stroke-width="2"/>
      <circle cx="61" cy="15.5" r="2.7" fill="none" stroke="#F2B632" stroke-width="1.8"/>
      <path d="M61 18 L61 24 M57.5 20.2 L64.5 20.2" stroke="#F2B632" stroke-width="1.9"/>`,
  },
  'skin-sekhmet-rockstar': {
    colors: {
      '#8C5A1E': '#D6338A', '#F2706A': '#6B5BD6', '#D62828': '#2B2350', '#6E1010': '#120D28',
      '#8C2A1A': '#1E2236', '#FF7B1C': '#FF4FA3', '#B8400A': '#8A1A5C', '#FFE08A': '#FFE9A8',
    },
    // chitarra elettrica sulla schiena
    back: `<path d="M38 104 L12 56" stroke="${LINE}" stroke-width="8" stroke-linecap="round"/>
      <path d="M38 104 L12 56" stroke="#C98A4B" stroke-width="4.6" stroke-linecap="round"/>
      <path d="M6 58 L10 46 L18 49 L17 58 Z" fill="#2EC4B6" ${S}/>
      <path d="M26 92 Q14 98 16 110 Q8 118 16 128 Q28 136 40 126 Q50 124 48 112 Q50 98 38 98 Q32 100 26 92 Z" fill="#2EC4B6" ${S}/>
      <circle cx="31" cy="112" r="5" fill="${LINE}"/>`,
    front: `
      <path d="M50 38 L62 37" stroke="${LINE}" stroke-width="3"/>
      <polygon points="${star5(69, 38, 9.5)}" fill="#FFD23F" stroke="${LINE}" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="${star5(69, 38, 5.6)}" fill="#5B2A86"/>
      <polygon points="${star5(82, 40, 6.5)}" fill="#FFD23F" stroke="${LINE}" stroke-width="1.8" stroke-linejoin="round"/>
      <polygon points="${star5(82, 40, 3.4)}" fill="#5B2A86"/>
      <path d="M62 82 L54 92 L60 92 L56 101 L68 89 L61 89 L66 82 Z" fill="#FFD23F" stroke="${LINE}" stroke-width="1.6" stroke-linejoin="round"/>`,
  },

  // ------------------------------------------------------------ Oro: effetti di luce
  'skin-ammit-regina': {
    colors: {
      '#C7A27A': '#FFE9A0', '#8D6E3F': '#EDB02E', '#4E3A1C': '#9A5F0C',
      '#8FD18A': '#86B4FF', '#3E9B4F': '#2F5FD0', '#1D5428': '#152F7A',
      '#F7C77E': '#FFFFFF', '#D9963F': '#EADFF5', '#8C5A1E': '#A58BC0',
    },
    back: `<path d="M36 70 Q10 96 8 142 Q30 134 44 140 Q62 132 82 138 L86 80 Z" fill="#A3152B" ${S}/>
      <path d="M8 142 Q30 134 44 140 Q62 132 82 138" fill="none" stroke="#FFFFFF" stroke-width="6"/>
      <path d="M14 139 l1 3 M26 136 l1 3 M40 137 l1 3 M56 134 l1 3 M70 134 l1 3" stroke="${LINE}" stroke-width="2"/>`,
    front: `
      <path d="M41 26 L37 5 L48 14 L57 1 L66 13 L78 5 L74 26 Q57 19 41 26 Z" fill="#F2B632" ${S}/>
      <path d="M42 23 Q57 16 73 23" fill="none" stroke="#FFE9A0" stroke-width="2.4"/>
      <circle cx="57" cy="13" r="3.4" fill="#E63946" stroke="${LINE}" stroke-width="1.4"/>
      <circle cx="46" cy="18" r="2.2" fill="#2EC4B6" stroke="${LINE}" stroke-width="1.2"/>
      <circle cx="68" cy="18" r="2.2" fill="#2EC4B6" stroke="${LINE}" stroke-width="1.2"/>`,
    glow: { color: 0xffc938, sparks: 0xfff0a8 },
  },
  'skin-nefti-luna': {
    colors: {
      '#9D6BD6': '#F4FAFF', '#5A189A': '#9FC3EC', '#240747': '#4A6FA8', '#14102A': '#DCE8FA',
      '#D9A27A': '#C9B6E8', '#A9714A': '#8E7BC0', '#653E22': '#4B3B80',
    },
    back: `<path d="M34 4 Q4 26 20 62 Q36 86 70 74 Q42 68 36 44 Q32 22 34 4 Z" fill="#FFF6CF" ${S}/>
      <path d="M26 24 Q18 44 30 60" fill="none" stroke="#E3CF86" stroke-width="2.4" stroke-linecap="round"/>`,
    front: `
      <path d="M42 36 Q58 27 75 33" fill="none" stroke="${LINE}" stroke-width="5"/>
      <path d="M42 36 Q58 27 75 33" fill="none" stroke="#DDE9F8" stroke-width="2.8"/>
      ${star(67, 31, 5.5, '#FFFFFF')}
      ${star(48, 118, 4.5, '#FFFFFF')}${star(66, 110, 3.6, '#FFFFFF')}${star(60, 124, 3, '#FFFFFF')}${star(76, 122, 3.4, '#FFFFFF')}`,
    glow: { color: 0x8fd0ff, sparks: 0xffffff },
  },

  // ------------------------------------------------------------ Sole: aspetto, luce e colpi
  'skin-horus-fenice': {
    colors: {
      '#7FB0FF': '#FFC24A', '#2F67D8': '#F0561D', '#173A85': '#8E1B0E',
      '#C9D6F0': '#FFC95C', '#D8CCB4': '#F29A2E', '#CBBE9F': '#B3541E', '#D9473F': '#FFB703',
      '#1F3A93': '#B3202C', '#F4F1E8': '#FFE08A',
    },
    // grandi ali di fuoco e coda
    back: `<defs><linearGradient id="fuoco" x1="1" y1="1" x2="0" y2="0">
        <stop offset="0" stop-color="#D7261E"/><stop offset="0.5" stop-color="#FF7B1C"/><stop offset="1" stop-color="#FFE066"/>
      </linearGradient></defs>
      <path d="M50 78 Q34 56 26 20 Q20 34 22 44 Q12 32 6 34 Q6 48 14 58 Q4 54 1 60 Q6 72 16 78 Q8 78 5 84 Q24 100 48 96 Z" fill="url(#fuoco)" ${S}/>
      <path d="M44 80 Q30 62 25 42 M40 86 Q24 74 14 58 M40 92 Q24 88 16 78" fill="none" stroke="#FFF0A8" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M74 74 Q92 58 98 26 Q104 40 101 50 Q108 44 111 48 Q110 66 98 78 Q90 84 76 88 Z" fill="url(#fuoco)" ${S}/>
      <path d="M44 112 Q26 122 20 148 Q30 140 34 144 Q36 132 50 126 Z" fill="url(#fuoco)" ${S}/>`,
    // cresta di fiamme sulla corona
    front: `<path d="M44 27 Q36 16 43 5 Q46 12 50 9 Q50 2 57 0 Q56 7 61 9 Q66 5 66 1 Q74 9 70 17 Q74 16 76 12 Q79 22 73 28 Q58 21 44 27 Z" fill="#FF7B1C" ${S}/>
      <path d="M50 22 Q47 16 51 13 Q54 16 57 9 Q60 15 65 13 Q68 18 66 22 Q58 19 50 22 Z" fill="#FFE066"/>
      <path d="M53 87 Q51 80 58 74 Q58 80 63 80 Q66 87 59 91 Q54 91 53 87 Z" fill="#FFE066" stroke="${LINE}" stroke-width="1.6"/>`,
    glow: { color: 0xff7b1c, sparks: 0xffe066 },
    shot: { textures: { 'freccia-horus': SKIN_TEX.frecciaFenice }, trail: [0xffe066, 0xff9f1c, 0xf0561d] },
  },
  'skin-khepri-galattico': {
    colors: {
      '#9FF0E6': '#C79BFF', '#2EC4B6': '#5B2FC4', '#0E5E57': '#1D0F5C',
      '#E0A673': '#8FB4FF', '#B97B48': '#4A6FD6', '#74461F': '#1F2F80',
      '#FFFFFF': '#E9DCFF', '#D8CCB4': '#8F7BD8', '#8A5A2B': '#2A1A66',
      '#FFF3B0': '#FFE1F5', '#FFB703': '#FF6EC7', '#E76F00': '#8A2BC2',
    },
    // ali di nebulosa
    back: `<defs><linearGradient id="nebulosa" x1="1" y1="1" x2="0" y2="0">
        <stop offset="0" stop-color="#2A1A66"/><stop offset="0.55" stop-color="#8A2BC2"/><stop offset="1" stop-color="#4DE3FF"/>
      </linearGradient></defs>
      <path d="M46 74 Q26 44 4 46 Q0 66 14 80 Q4 86 6 102 Q24 114 46 98 Z" fill="url(#nebulosa)" ${S}/>
      ${star(16, 60, 5, '#FFFFFF')}${star(28, 70, 3.4, '#FFE1F5')}${star(16, 94, 4, '#FFFFFF')}${star(28, 88, 2.8, '#4DE3FF')}`,
    // anello attorno al pianeta sulla testa e stelle sulla corazza
    front: `<path d="M44 15 Q58 22 74 6" fill="none" stroke="${LINE}" stroke-width="5.4" stroke-linecap="round"/>
      <path d="M44 15 Q58 22 74 6" fill="none" stroke="#4DE3FF" stroke-width="3" stroke-linecap="round"/>
      ${star(52, 48, 5, '#FFFFFF')}${star(66, 52, 3, '#4DE3FF')}${star(68, 28, 3, '#FFFFFF')}
      ${star(52, 82, 4.4, '#FFFFFF')}${star(67, 78, 3.6, '#FFE1F5')}${star(66, 88, 2.6, '#4DE3FF')}
      ${star(44, 116, 3.4, '#FFFFFF')}${star(74, 114, 3.8, '#FFFFFF')}`,
    glow: { color: 0x9a4dff, sparks: 0x9ff3ff },
    shot: { textures: { 'palla-sabbia': SKIN_TEX.pianeta }, trail: [0xffffff, 0x4de3ff, 0xc79bff] },
  },

  // ------------------------------------------------------------ nate con il primo Pass (le prime due ora sono nello Shop)
  'skin-tefnut-tramonto': {
    colors: {
      '#8EEBFF': '#FF9E6B', '#00A6CC': '#DB3F6A', '#005E78': '#5E1F6B', '#D8FAFF': '#FFE6C4', '#3C7E96': '#5E1F6B',
      '#F6D08F': '#FFE3A6', '#D99A48': '#EDB055', '#9C6426': '#B8692E', '#E9A07A': '#F0653A',
    },
  },
  'skin-geb-giardiniere': {
    colors: {
      '#D9B98A': '#8FB6F0', '#9C6B3C': '#3F6FC4', '#5A3A1A': '#1F3A7A', '#6B4C20': '#D0402F',
      '#2E2A22': '#8A4A1E', '#9AA0AA': '#C98A5A', '#5D6475': '#7A4522',
    },
    // rastrello sulla schiena
    back: `<path d="M40 128 L14 44" stroke="${LINE}" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M40 128 L14 44" stroke="#C98A4B" stroke-width="4.2" stroke-linecap="round"/>
      <path d="M2 46 L26 38 M4 45 L1 33 M10 43 L7 31 M17 41 L14 29 M24 39 L21 27" stroke="${LINE}" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M2 46 L26 38 M4 45 L1 33 M10 43 L7 31 M17 41 L14 29 M24 39 L21 27" stroke="#C3CBD8" stroke-width="3.2" stroke-linecap="round"/>`,
    // grembiule con la carota in tasca e coroncina di fiori dell'oca
    front: `<path d="M44 74 L50 74 L52 84 L66 84 L68 74 L73 74 L74 102 L79 122 L41 122 L43 102 Z" fill="#4FA64B" ${S}/>
      <path d="M46 118 L75 118" stroke="#BDF29A" stroke-width="2" stroke-dasharray="4 3"/>
      <path d="M63 100 L60 91 M65 100 L66 89 M67 100 L71 92" stroke="#2F7A35" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M61 99 L70 99 L68 110 L63 110 Z" fill="#FF8C2E" ${S}/>
      <path d="M50 104 L73 104 L71 115 L52 115 Z" fill="#6CC065" ${S}/>
      ${flower(45, 25, '#FF6FA8')}${flower(56, 27, '#FFD23F')}${flower(67, 25, '#FF6FA8')}${flower(70, 6, '#FFFFFF')}`,
  },
  'skin-thoth-inventore': {
    colors: {
      '#9EE7F5': '#D9A066', '#48CAE4': '#9A5A2C', '#1B6F82': '#4E2A12', '#1E2236': '#6B3A1C', '#2B2D42': '#4A2C18',
      '#C9B48A': '#5A3416', '#FFFFFF': '#FFF3DE', '#FFF6D6': '#BFE3FF', '#E0CC93': '#5E9BE0',
    },
    // zaino con i tubi che fumano
    back: `<path d="M22 66 L22 40 M34 66 L34 46" stroke="${LINE}" stroke-width="9" stroke-linecap="round"/>
      <path d="M22 66 L22 40 M34 66 L34 46" stroke="#C97B3A" stroke-width="5.2" stroke-linecap="round"/>
      <circle cx="20" cy="29" r="6.5" fill="#F1F3F8" ${S}/><circle cx="12" cy="20" r="4.6" fill="#F1F3F8" ${S}/><circle cx="33" cy="37" r="4.4" fill="#F1F3F8" ${S}/>
      <rect x="12" y="62" width="32" height="42" rx="6" fill="#B8703A" ${S}/>
      <circle cx="24" cy="84" r="8" fill="#F2B632" ${S}/><circle cx="24" cy="84" r="3" fill="${LINE}"/>`,
    front: `<path d="M43 40 Q56 32 74 36" fill="none" stroke="${LINE}" stroke-width="6.5"/>
      <path d="M43 40 Q56 32 74 36" fill="none" stroke="#5A3416" stroke-width="3.8"/>
      <circle cx="65" cy="38" r="8.6" fill="#F2B632" ${S}/><circle cx="65" cy="38" r="5.6" fill="#7FE3F5" stroke="${LINE}" stroke-width="1.6"/>
      <circle cx="66" cy="38.5" r="2" fill="${LINE}"/><path d="M61.5 36.5 L64 34" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M57 13 Q50 2 60 1 Q70 2 64 13 Z" fill="#FFF27A" ${S}/><rect x="57" y="12" width="7" height="6" rx="1.5" fill="#9AA0AA" ${S}/>
      <path d="M58.5 9 L60.5 5.5 L62.5 9" fill="none" stroke="#E07B1C" stroke-width="1.5"/>
      ${gear(52, 90, 9, '#F2B632')}${gear(65, 95, 6, '#C3CBD8')}`,
  },
  'skin-anubi-sole': {
    colors: {
      '#454A66': '#FFFDF2', '#23263A': '#F7DFA4', '#121424': '#C98B34', '#5E6488': '#FFFFFF', '#191B2C': '#D9A24A',
      '#1F3A93': '#D8372B', '#2EC4B6': '#FF7B1C', '#D8CCB4': '#FFC65C', '#CBBE9F': '#D9822B', '#8A5A2B': '#D8372B',
    },
    // il sole che sorge dietro la testa e un mantello di fuoco
    back: `<defs><radialGradient id="soleRe"><stop offset="0" stop-color="#FFF6C2"/><stop offset="0.6" stop-color="#FFC53A"/><stop offset="1" stop-color="#F2711C"/></radialGradient>
      <linearGradient id="mantelloRe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D8372B"/><stop offset="1" stop-color="#FFB53A"/></linearGradient></defs>
      ${Array.from({ length: 14 }, (_, i) => {
        const a = (i * Math.PI * 2) / 14;
        const at = (r: number, d: number) => `${(56 + Math.cos(a + d) * r).toFixed(1)} ${(46 + Math.sin(a + d) * r).toFixed(1)}`;
        return `<path d="M${at(35, -0.15)} L${at(i % 2 ? 44 : 53, 0)} L${at(35, 0.15)} Z" fill="#FFB02E" stroke="${LINE}" stroke-width="2" stroke-linejoin="round"/>`;
      }).join('')}
      <circle cx="56" cy="46" r="35" fill="url(#soleRe)" ${S}/>
      <path d="M42 72 Q14 92 8 146 Q22 138 32 146 Q44 136 54 140 L62 80 Z" fill="url(#mantelloRe)" ${S}/>`,
    // corona e disco solare sul petto
    front: `<path d="M42 32 L39 17 L47 24 L51 13 L56 25 Q50 27 42 32 Z" fill="#F2B632" ${S}/>
      <circle cx="50.5" cy="22" r="2.4" fill="#E63946" stroke="${LINE}" stroke-width="1.2"/>
      <circle cx="59" cy="93" r="6" fill="#FFF0A8" ${S}/><circle cx="59" cy="93" r="2.8" fill="#F2711C"/>`,
    glow: { color: 0xffb52e, sparks: 0xfff2a8 },
    shot: { textures: { 'colpo-mezzaluna': SKIN_TEX.mezzalunaSole, 'rotolo-bende': SKIN_TEX.rotoloSole }, trail: [0xfff2a8, 0xffb52e, 0xf2511c] },
  },
};

// ------------------------------------------------------------ Pass: le versioni semplici, più belle e migliori

/** Una fiamma o una piuma a punta che parte da (x, y), lunga `l`, girata di `a` gradi. */
const blade = (x: number, y: number, l: number, w: number, a: number, fill: string) =>
  `<path d="M${x} ${y} Q${x - w} ${y - l * 0.45} ${x} ${y - l} Q${x + w} ${y - l * 0.45} ${x} ${y} Z" fill="${fill}" ${S} transform="rotate(${a} ${x} ${y})"/>`;
/** Cristallo sfaccettato. */
const crystal = (x: number, y: number, r: number, a = 0) =>
  `<g transform="rotate(${a} ${x} ${y})"><path d="M${x} ${y - r * 1.7} L${x + r} ${y - r * 0.3} L${x} ${y + r * 1.5} L${x - r} ${y - r * 0.3} Z" fill="#2EC4B6" stroke="${LINE}" stroke-width="2" stroke-linejoin="round"/>
   <path d="M${x} ${y - r * 1.7} L${x} ${y + r * 1.5} L${x - r} ${y - r * 0.3} Z" fill="#A8FFF4"/></g>`;
/** Le vene che brillano nell'ossidiana: un tratto largo di colore e uno sottile chiaro. */
const veins = (d: string, color: string) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#E6FFFB" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>`;
const OBSIDIAN_VEINS = 'M46 47 L52 50 L50 56 M47 84 L53 89 L51 97 M73 78 L67 87 L70 95 M78 81 L86 90 M38 84 L40 95 M82 46 L92 48';

SKIN_ART['skin-thoth-maestro'] = {
  colors: {
    ...SKIN_ART['skin-thoth-inventore'].colors,
    '#9EE7F5': '#FFE9A8', '#48CAE4': '#E8A52C', '#1B6F82': '#8A5410', '#FFF6D6': '#A8FFF4', '#E0CC93': '#1FA79B',
  },
  // ali meccaniche: aste d'ottone con le piume di metallo
  back: `<defs><linearGradient id="ottone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF0B0"/><stop offset="0.6" stop-color="#F2B632"/><stop offset="1" stop-color="#B9701C"/></linearGradient></defs>
    ${[-96, -78, -60, -42, -24].map((a, i) => blade(42, 84, [38, 41, 46, 58, 66][i], 8, a, i % 2 ? '#2EC4B6' : 'url(#ottone)')).join('')}
    ${[30, 48, 66].map((a, i) => blade(68, 82, 62 - i * 10, 7.5, a, i % 2 ? '#2EC4B6' : 'url(#ottone)')).join('')}
    ${gear(32, 82, 12, '#F2B632')}`,
  front: `${SKIN_ART['skin-thoth-inventore'].front}${gear(45, 112, 6.5, '#2EC4B6')}${gear(74, 110, 5, '#F2B632')}`,
  glow: { color: 0xffc94a, sparks: 0x9ffcf0 },
};

SKIN_ART['skin-anubi-imperatore'] = {
  colors: {
    ...SKIN_ART['skin-anubi-sole'].colors,
    '#454A66': '#FFF3C2', '#23263A': '#FFC94F', '#121424': '#B5651A', '#191B2C': '#C07A22',
    '#1F3A93': '#7A1040', '#2EC4B6': '#FF3D2E', '#FFFFFF': '#FF9B4A', '#D8CCB4': '#C2241F', '#CBBE9F': '#FFD75A',
  },
  // il sole doppio con le punte, due ali di fiamma e il mantello porpora
  back: `<defs><radialGradient id="soleImp"><stop offset="0" stop-color="#FFFFFF"/><stop offset="0.45" stop-color="#FFE56B"/><stop offset="1" stop-color="#FF8A1C"/></radialGradient>
    <linearGradient id="alaImp" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#C2183A"/><stop offset="0.5" stop-color="#FF6A1C"/><stop offset="1" stop-color="#FFE56B"/></linearGradient>
    <linearGradient id="mantelloImp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7A1040"/><stop offset="1" stop-color="#E0325A"/></linearGradient></defs>
    ${Array.from({ length: 16 }, (_, i) => blade(56, 46, i % 2 ? 46 : 54, 11, i * 22.5, i % 2 ? '#FF6A1C' : '#FFD23F')).join('')}
    <circle cx="56" cy="46" r="36" fill="#E0325A" ${S}/><circle cx="56" cy="46" r="30" fill="url(#soleImp)" ${S}/>
    ${[-104, -86, -68, -50].map((a, i) => blade(44, 92, 36 + i * 4, 8, a, 'url(#alaImp)')).join('')}
    ${[104, 86, 68, 50].map((a, i) => blade(68, 92, 34 + i * 4, 8, a, 'url(#alaImp)')).join('')}
    <path d="M42 74 Q16 98 12 150 Q24 142 34 149 Q46 140 56 144 L62 82 Z" fill="url(#mantelloImp)" ${S}/><path d="M12 150 Q24 142 34 149 Q46 140 56 144" fill="none" stroke="#FFD75A" stroke-width="3"/>`,
  // corona alta a cinque punte, spallina e sole sul petto
  front: `<path d="M41 33 L36 13 L45 21 L48 7 L54 18 L61 6 L61 24 Q50 27 41 33 Z" fill="#FFD23F" ${S}/>
    <circle cx="49.5" cy="22" r="3" fill="#FF3D2E" stroke="${LINE}" stroke-width="1.3"/><circle cx="57" cy="20.5" r="2" fill="#FFFFFF" stroke="${LINE}" stroke-width="1"/>
    <path d="M36 70 Q40 60 52 66 L48 80 Q40 80 36 70 Z" fill="#FFD23F" ${S}/><path d="M69 66 Q80 62 84 74 L74 81 Z" fill="#FFD23F" ${S}/>
    ${Array.from({ length: 8 }, (_, i) => `<path d="M57 86 L59 80 L61 86 Z" fill="#FF3D2E" transform="rotate(${i * 45} 59 92)"/>`).join('')}
    <circle cx="59" cy="92" r="6" fill="#FFF6C2" ${S}/><circle cx="59" cy="92" r="2.6" fill="#FF3D2E"/>`,
  glow: { color: 0xff8a1c, sparks: 0xffffff },
  shot: { textures: { 'colpo-mezzaluna': SKIN_TEX.mezzalunaImperatore, 'rotolo-bende': SKIN_TEX.rotoloImperatore }, trail: [0xffffff, 0xffd23f, 0xe0325a] },
};

SKIN_ART['skin-anubi-ossidiana'] = {
  colors: {
    '#454A66': '#3E5B70', '#23263A': '#16202F', '#121424': '#070B14', '#5E6488': '#6FF5E6', '#191B2C': '#0B1220',
    '#1F3A93': '#0B6E74', '#2EC4B6': '#6FF5E6', '#FFFFFF': '#C9FFF7', '#D8CCB4': '#2FA79E', '#CBBE9F': '#0E5E60', '#FFF6DA': '#D9FFFA', '#8A5A2B': '#16202F',
  },
  // ali di fuoco turchese e coda di fiamme
  back: `<defs><linearGradient id="fuocoOss" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#0B3F6E"/><stop offset="0.5" stop-color="#16B3AE"/><stop offset="1" stop-color="#C9FFF7"/></linearGradient></defs>
    ${[-112, -92, -72, -52, -32].map((a, i) => blade(46, 82, [40, 42, 47, 54, 58][i], 9, a, 'url(#fuocoOss)')).join('')}
    ${[88, 68, 48, 28].map((a, i) => blade(68, 80, [38, 42, 48, 54][i], 8.5, a, 'url(#fuocoOss)')).join('')}
    <path d="M42 100 Q20 112 10 148 Q20 138 26 146 Q32 134 42 140 Q46 128 56 122 Z" fill="url(#fuocoOss)" ${S}/>`,
  // vene che brillano, corona di cristalli e cristallo sul petto
  front: `${veins(OBSIDIAN_VEINS, '#16B3AE')}
    ${crystal(43, 27, 4.6, -22)}${crystal(51, 22, 5.6, -8)}
    ${crystal(59, 92, 5)}`,
  glow: { color: 0x2ee6d6, sparks: 0xd9fffa },
  shot: { textures: { 'colpo-mezzaluna': SKIN_TEX.mezzalunaOssidiana, 'rotolo-bende': SKIN_TEX.rotoloOssidiana }, trail: [0xd9fffa, 0x2ee6d6, 0x1474b8] },
};

SKIN_ART['skin-anubi-ossidiana-reale'] = {
  colors: {
    ...SKIN_ART['skin-anubi-ossidiana'].colors,
    '#1F3A93': '#14A39B', '#FFFFFF': '#FFF0B0', '#D8CCB4': '#E8A52C', '#CBBE9F': '#9C5F0A',
  },
  // disco d'oro, ali doppie (oro fuori, turchese dentro) e strascico
  back: `<defs><linearGradient id="oroOss" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#9C5F0A"/><stop offset="0.5" stop-color="#F2B632"/><stop offset="1" stop-color="#FFF6C2"/></linearGradient>
    <linearGradient id="fuocoReale" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#0B3F6E"/><stop offset="0.5" stop-color="#16B3AE"/><stop offset="1" stop-color="#C9FFF7"/></linearGradient></defs>
    <circle cx="56" cy="42" r="37" fill="none" stroke="${LINE}" stroke-width="10"/><circle cx="56" cy="42" r="37" fill="none" stroke="#F2B632" stroke-width="5.6"/>
    ${Array.from({ length: 12 }, (_, i) => `<circle cx="56" cy="5" r="2.6" fill="#6FF5E6" stroke="${LINE}" stroke-width="1" transform="rotate(${i * 30} 56 42)"/>`).join('')}
    ${[-116, -97, -78, -59, -40].map((a, i) => blade(46, 84, [42, 43, 46, 54, 60][i], 9.5, a, 'url(#oroOss)') + blade(46, 84, 27 + i * 3, 6, a + 6, 'url(#fuocoReale)')).join('')}
    ${[100, 80, 60, 40].map((a, i) => blade(68, 82, [41, 42, 46, 50][i], 9, a, 'url(#oroOss)') + blade(68, 82, 26 + i * 3, 5.6, a - 6, 'url(#fuocoReale)')).join('')}
    <path d="M42 98 Q18 112 8 152 Q20 142 27 150 Q34 138 44 144 Q48 130 58 122 Z" fill="url(#fuocoReale)" ${S}/><path d="M8 152 Q20 142 27 150 Q34 138 44 144" fill="none" stroke="#F2B632" stroke-width="3.2"/>`,
  // doppia corona, spalline d'oro e tre cristalli
  front: `${veins(OBSIDIAN_VEINS, '#16B3AE')}
    <path d="M41 33 Q34 18 40 10 L45 21 Q44 4 51 1 Q59 4 58 24 Q49 27 41 33 Z" fill="#F2B632" ${S}/><path d="M47 24 Q46 9 51 6 Q55 9 54 22 Z" fill="#C9FFF7" stroke="${LINE}" stroke-width="1.6"/>
    <path d="M41 33 Q49 27 58 25" fill="none" stroke="#6FF5E6" stroke-width="3" stroke-linecap="round"/>
    <path d="M35 71 Q39 60 52 66 L48 81 Q39 81 35 71 Z" fill="#F2B632" ${S}/><path d="M69 66 Q81 61 85 74 L74 82 Z" fill="#F2B632" ${S}/>
    ${crystal(43, 72, 3.2)}${crystal(77, 72, 3)}${crystal(59, 92, 6)}${crystal(60, 115, 3.6)}`,
  glow: { color: 0x5effe8, sparks: 0xffe27a },
  shot: { textures: { 'colpo-mezzaluna': SKIN_TEX.mezzalunaReale, 'rotolo-bende': SKIN_TEX.rotoloReale }, trail: [0xffffff, 0xffd75a, 0x2ee6d6] },
};

// la migliore di Thoth: mantello di notte stellata, ali di cielo e una grande stella d'oro dietro la testa
SKIN_ART['skin-thoth-stelle'] = {
  colors: {
    '#9EE7F5': '#6E6BE8', '#48CAE4': '#2B2A8C', '#1B6F82': '#120F45', '#1E2236': '#2B2A8C', '#2B2D42': '#F2B632', '#C9A86A': '#F2B632',
    '#C9B48A': '#2B2A8C', '#FFFFFF': '#F1EDFF', '#D8CCB4': '#A79BE8', '#FFF6D6': '#3A38B8', '#E0CC93': '#120F45', '#2EC4B6': '#B58CFF',
  },
  back: `<defs><linearGradient id="cieloStelle" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#1A1660"/><stop offset="0.55" stop-color="#6A4BE0"/><stop offset="1" stop-color="#FFC2F2"/></linearGradient>
    <linearGradient id="oroStelle" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#B9701C"/><stop offset="0.5" stop-color="#F2B632"/><stop offset="1" stop-color="#FFF6C2"/></linearGradient></defs>
    ${Array.from({ length: 12 }, (_, i) => blade(57, 42, i % 2 ? 42 : 51, 7, i * 30, i % 2 ? '#B58CFF' : '#FFD75A')).join('')}<circle cx="57" cy="42" r="34" fill="#F2B632" ${S}/><circle cx="57" cy="42" r="28" fill="#1A1660" ${S}/>
    ${star(38, 32, 4, '#FFFFFF')}${star(76, 30, 4.4, '#FFE27A')}${star(78, 54, 3, '#FFFFFF')}${star(36, 52, 3.2, '#FFE27A')}
    ${[-112, -93, -74, -55, -36].map((a, i) => blade(44, 86, [40, 43, 48, 56, 62][i], 9.5, a, i % 2 ? 'url(#oroStelle)' : 'url(#cieloStelle)')).join('')}
    ${[108, 88, 68, 48].map((a, i) => blade(70, 84, [38, 40, 44, 50][i], 9, a, i % 2 ? 'url(#oroStelle)' : 'url(#cieloStelle)')).join('')}
    <path d="M42 98 Q20 114 12 150 Q24 141 33 148 Q46 138 54 142 L62 110 Z" fill="url(#cieloStelle)" ${S}/>${star(28, 132, 4, '#FFFFFF')}${star(41, 124, 3, '#FFE27A')}`,
  // occhialone d'oro con la stella, corona di stelle e costellazione sul petto
  front: `<path d="M43 40 Q56 32 74 36" fill="none" stroke="${LINE}" stroke-width="6.5"/><path d="M43 40 Q56 32 74 36" fill="none" stroke="#F2B632" stroke-width="3.8"/>
    <circle cx="65" cy="38" r="8.6" fill="#F2B632" ${S}/><circle cx="65" cy="38" r="5.8" fill="#2B2A8C" stroke="${LINE}" stroke-width="1.6"/>${star(65, 38, 5, '#FFF6C2')}
    <path d="M43 28 L39 11 L48 18 L53 4 L59 15 L67 4 L69 18 L77 12 L73 28 Q58 20 43 28 Z" fill="#F2B632" ${S}/><circle cx="58.5" cy="18.5" r="3" fill="#B58CFF" stroke="${LINE}" stroke-width="1.3"/>
    <path d="M36 71 Q40 61 52 67 L48 80 Q40 80 36 71 Z" fill="#F2B632" ${S}/><path d="M69 67 Q80 62 84 74 L74 80 Z" fill="#F2B632" ${S}/>
    <path d="M49 88 L57 94 L66 88 L70 96" fill="none" stroke="#FFE27A" stroke-width="1.5"/>${star(49, 88, 3.4, '#FFFFFF')}${star(57, 94, 4, '#FFE27A')}${star(66, 88, 3.4, '#FFFFFF')}`,
  glow: { color: 0x8f6bff, sparks: 0xffe27a },
  shot: {
    textures: { 'geroglifico-0': SKIN_TEX.geroglificoStelle0, 'geroglifico-1': SKIN_TEX.geroglificoStelle1, 'geroglifico-2': SKIN_TEX.geroglificoStelle2 },
    trail: [0xffffff, 0xb58cff, 0xffe27a],
  },
};

// la più semplice di Anubi: il cielo rosa dell'alba e una sciarpa
SKIN_ART['skin-anubi-alba'] = {
  colors: {
    '#454A66': '#FFC9B0', '#23263A': '#E8836F', '#121424': '#8E3B4E', '#5E6488': '#FFE3D1', '#191B2C': '#A84A58',
    '#1F3A93': '#6C4BB0', '#2EC4B6': '#FFD36B', '#D8CCB4': '#F0B7C6', '#8A5A2B': '#6C4BB0',
  },
  back: `<path d="M46 66 Q24 70 10 90 Q20 90 22 98 Q34 82 50 80 Z" fill="#FFD36B" ${S}/><path d="M46 70 Q26 82 20 108 Q28 104 33 110 Q38 92 52 82 Z" fill="#FF9F6B" ${S}/>`,
  // sciarpa e un piccolo sole che nasce
  front: `<path d="M40 64 Q57 78 76 64 L77 73 Q57 87 39 74 Z" fill="#FFD36B" ${S}/><path d="M46 73 Q58 80 71 73" fill="none" stroke="#FF9F6B" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M52 96 A7 7 0 0 1 66 96 Z" fill="#FFD36B" stroke="${LINE}" stroke-width="2" stroke-linejoin="round"/><path d="M59 85 L59 82 M51 89 L48.5 87 M67 89 L69.5 87" stroke="#FFD36B" stroke-width="2.4" stroke-linecap="round"/>`,
};

/** Ala di farfalla (le due parti, sopra e sotto), aperta verso sinistra da (x, y); `k` = grandezza. */
const butterflyWing = (x: number, y: number, k: number, flip: number, top: string, low: string, spot: string, rim = '') =>
  `<g transform="translate(${x} ${y}) scale(${flip * k} ${k})">
    <path d="M0 4 Q-22 2 -30 18 Q-34 34 -20 38 Q-6 36 0 12 Z" fill="${low}" ${S}/><circle cx="-18" cy="24" r="5.4" fill="${spot}" stroke="${LINE}" stroke-width="1.6"/>
    <path d="M0 4 Q-8 -34 -32 -42 Q-50 -42 -46 -20 Q-40 2 0 8 Z" fill="${top}" ${S}/>${rim ? `<path d="M-9 -20 Q-20 -36 -33 -38 Q-45 -37 -42 -20 Q-38 -5 -20 1" fill="none" stroke="${rim}" stroke-width="3.2" stroke-linecap="round"/>` : ''}
    <circle cx="-31" cy="-24" r="7" fill="${spot}" stroke="${LINE}" stroke-width="1.6"/><circle cx="-31" cy="-24" r="3" fill="#FFFFFF"/><circle cx="-18" cy="-12" r="3.6" fill="${spot}"/>
  </g>`;
const ANTENNAE = (color: string) =>
  `<path d="M50 27 Q42 14 34 12 M64 27 Q72 14 80 12" fill="none" stroke="${LINE}" stroke-width="5" stroke-linecap="round"/><path d="M50 27 Q42 14 34 12 M64 27 Q72 14 80 12" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round"/>
   <circle cx="33" cy="11.5" r="4" fill="${color}" stroke="${LINE}" stroke-width="1.8"/><circle cx="81" cy="11.5" r="4" fill="${color}" stroke="${LINE}" stroke-width="1.8"/>`;

SKIN_ART['skin-iside-farfalla'] = {
  colors: {
    '#CBA6F7': '#C8F7A6', '#9B5DE5': '#5CBF5A', '#542A8C': '#24713F', '#1E2236': '#7A3B1E', '#3A4060': '#B5683A',
    '#2EC4B6': '#FFD23F', '#1F3A93': '#FF8FC0', '#E63946': '#FF6FA8',
  },
  back: butterflyWing(46, 80, 0.92, 1, '#FF9CC8', '#FFD23F', '#FFF0A8') + butterflyWing(70, 80, 0.78, -1, '#FF9CC8', '#FFD23F', '#FFF0A8'),
  front: `${ANTENNAE('#FFD23F')}${flower(47, 33, '#FF9CC8')}`,
};

SKIN_ART['skin-iside-regina'] = {
  colors: {
    '#CBA6F7': '#9CF5FF', '#9B5DE5': '#1F8FD0', '#542A8C': '#173A8C', '#1E2236': '#2B1A5C', '#3A4060': '#7A5BD0',
    '#2EC4B6': '#FFD75A', '#1F3A93': '#B04DE0', '#E63946': '#FF6FD0',
  },
  // ali grandi blu e viola con il bordo d'oro, e scia di pollini
  back: `<defs><linearGradient id="alaRegina" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6FF5FF"/><stop offset="0.5" stop-color="#2F7FF0"/><stop offset="1" stop-color="#5A2BC0"/></linearGradient>
    <linearGradient id="alaRegina2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8A4BE8"/><stop offset="1" stop-color="#FF7AD0"/></linearGradient></defs>
    ${butterflyWing(46, 82, 1, 1, 'url(#alaRegina)', 'url(#alaRegina2)', '#FFD75A', '#FFD75A')}${butterflyWing(70, 82, 0.9, -1, 'url(#alaRegina)', 'url(#alaRegina2)', '#FFD75A', '#FFD75A')}
    ${star(14, 126, 4.5, '#FFE27A')}${star(27, 136, 3.4, '#FFFFFF')}${star(96, 130, 4, '#FFE27A')}`,
  // corona con la gemma, antenne d'oro e spilla a farfalla
  front: `${ANTENNAE('#FFD75A')}<path d="M43 33 L40 20 L48 25 L57 13 L66 24 L74 19 L72 32 Q57 24 43 33 Z" fill="#F2B632" ${S}/><circle cx="57" cy="23.5" r="3.4" fill="#FF6FD0" stroke="${LINE}" stroke-width="1.4"/>
    <path d="M59 92 Q49 82 47 90 Q48 96 59 94 Q70 96 71 90 Q69 82 59 92 Z" fill="#FFD75A" stroke="${LINE}" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M37 128 L81 128" stroke="#FFD75A" stroke-width="3.4" stroke-linecap="round"/>`,
  glow: { color: 0x5ab8ff, sparks: 0xffe27a },
};

/** Il disegno di una skin a partire da quello normale (`accessories` solo sul corpo, non su arma e gambe). */
export function dressUp<T extends Drawing>(base: T, art: SkinArt, accessories: boolean): T {
  // tutti i colori in un colpo solo, così un colore nuovo non viene cambiato di nuovo
  const body = base.body.replace(/#[0-9a-f]{6}\b/gi, (c) => art.colors[c.toUpperCase()] ?? c);
  return { ...base, body: accessories ? (art.back ?? '') + body + (art.front ?? '') : body };
}

/** Disegni in più che servono alle skin: colpi speciali e alone di luce. */
export function skinExtraArts(): SvgArt[] {
  const arrow = `
    <path d="M4 15 Q18 2 34 9 Q28 1 48 8 L62 15 L48 22 Q28 29 34 21 Q18 28 4 15 Z" fill="#F0561D" stroke="${LINE}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M14 15 Q26 8 40 12 L58 15 L40 18 Q26 22 14 15 Z" fill="#FFE066"/>
    <path d="M40 15 L78 15" stroke="${LINE}" stroke-width="5"/><path d="M40 15 L78 15" stroke="#FFF0A8" stroke-width="2.6"/>
    <path d="M72 6 L98 15 L72 24 L78 15 Z" fill="#FFB703" stroke="${LINE}" stroke-width="2.2" stroke-linejoin="round"/>`;
  const planet = `
    <defs><radialGradient id="p" cx="0.35" cy="0.3" r="0.8">
      <stop offset="0" stop-color="#FFC2EC"/><stop offset="0.5" stop-color="#B04DE0"/><stop offset="1" stop-color="#3A1680"/>
    </radialGradient></defs>
    <circle cx="36" cy="24" r="20" fill="url(#p)" stroke="${LINE}" stroke-width="3"/>
    <path d="M20 16 Q36 24 53 14 M18 28 Q36 36 55 26" fill="none" stroke="#FFC2EC" stroke-width="3" opacity="0.6"/>
    <path d="M16 20 Q-2 34 12 36 Q38 38 62 18 Q74 6 54 12" fill="none" stroke="${LINE}" stroke-width="7" stroke-linecap="round"/>
    <path d="M16 20 Q-2 34 12 36 Q38 38 62 18 Q74 6 54 12" fill="none" stroke="#4DE3FF" stroke-width="3.6" stroke-linecap="round"/>`;
  /** rotolo di bende che brilla: punte, palla e spirale */
  const glowBall = (spikes: string, ball: string, swirl: string) => `${Array.from({ length: 10 }, (_, i) => `<path d="M20 10 L24 1 L28 10 Z" fill="${spikes}" transform="rotate(${i * 36} 24 24)"/>`).join('')}
    <circle cx="24" cy="24" r="15" fill="${ball}" stroke="${LINE}" stroke-width="2.5"/>
    <path d="M24 24 m-3 0 a3 3 0 1 1 6 0 a6 6 0 1 1 -12 0 a9 9 0 1 1 18 0" fill="none" stroke="${swirl}" stroke-width="2.4"/>`;
  const halo = `<defs><radialGradient id="h"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0.95"/><stop offset="0.45" stop-color="#FFFFFF" stop-opacity="0.5"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient></defs>
    <circle cx="80" cy="80" r="80" fill="url(#h)"/>`;
  return [
    { key: SKIN_TEX.frecciaFenice, width: 100, height: 30, body: arrow },
    { key: SKIN_TEX.pianeta, width: 72, height: 48, body: planet },
    { key: SKIN_TEX.alone, width: 160, height: 160, body: halo },
    { key: SKIN_TEX.mezzalunaSole, ...colorCrescentSvg('#D8261C', '#FF6A1C', '#FFD84A', '#B3261A') },
    { key: SKIN_TEX.rotoloSole, width: 48, height: 48, body: glowBall('#F2511C', '#FFC53A', '#FFF6C2') },
    { key: SKIN_TEX.mezzalunaImperatore, ...colorCrescentSvg('#7A1040', '#F03A3A', '#FFD23F', '#7A1040') },
    { key: SKIN_TEX.rotoloImperatore, width: 48, height: 48, body: glowBall('#E0325A', '#FFD23F', '#FFFFFF') },
    { key: SKIN_TEX.mezzalunaOssidiana, ...colorCrescentSvg('#0B3F6E', '#16B3AE', '#A8FFF4', '#0B3F6E') },
    { key: SKIN_TEX.rotoloOssidiana, width: 48, height: 48, body: glowBall('#16B3AE', '#16202F', '#6FF5E6') },
    { key: SKIN_TEX.mezzalunaReale, ...colorCrescentSvg('#0B6E74', '#2EE6D6', '#FFE27A', '#9C5F0A') },
    { key: SKIN_TEX.rotoloReale, width: 48, height: 48, body: glowBall('#F2B632', '#14A39B', '#FFF0B0') },
    // geroglifici di luce viola con una cometa di stelline
    ...([SKIN_TEX.geroglificoStelle0, SKIN_TEX.geroglificoStelle1, SKIN_TEX.geroglificoStelle2] as const).map((key, i) => ({
      key,
      width: 40,
      height: 40,
      body: `${star(20, 20, 20, '#8F6BFF')}${glyphSvg(i as 0 | 1 | 2).body.replace(/#FFE08A/g, '#FFF1B8')}${star(33, 7, 6, '#FFFFFF')}${star(6, 34, 5, '#FFC2F2')}`,
    })),
  ];
}
