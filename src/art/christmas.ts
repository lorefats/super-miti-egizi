// Disegni dell'Evento di Natale (GAME_DESIGN.md, sezione 14): Lobby, Valle Innevata e decorazioni dei dèi.
import { PALETTE, css } from './palette';
import { pyramidSvg } from './props';
import { palmSvg } from './valley';

const L = '#14213D';
const s = (w = 3) => `stroke="${L}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const shadow = (cx: number, cy: number, rx: number, ry: number) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${L}" opacity="0.22"/>`;
type Art = { width: number; height: number; body: string };

const SNOW = '#F7FBFF';
const SNOW_SHADE = '#C9DCEF';
const RED = '#D62F3A';
const RED_DARK = '#8E1B24';
const GREEN = '#2E8B57';
const GREEN_DARK = '#1B5E3A';
/** Colori delle lucine (si colorano con il tint, il disegno è bianco). */
export const LIGHT_COLORS = [0xff5a5a, 0xffd23f, 0x4fd1ff, 0x7cf08a, 0xff8ad8];

function seeded(seed: number) {
  return () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
}

// ---------------------------------------------------------------- Lobby

/** Albero di Natale per la Lobby: tre piani di rami, palline, festone d'oro e stella in cima. Le lucine sono a parte. */
export function christmasTreeSvg(): Art {
  const tier = (top: number, bottom: number, half: number) =>
    `<path d="M120 ${top} Q${120 - half * 0.5} ${(top + bottom) / 2} ${120 - half} ${bottom} Q120 ${bottom + 16} ${120 + half} ${bottom} Q${120 + half * 0.5} ${(top + bottom) / 2} 120 ${top} Z" fill="url(#rami)" ${s()}/>`;
  const balls: [number, number, string][] = [
    [96, 128, RED], [146, 140, '#F2B632'], [76, 196, '#2EC4B6'], [130, 206, RED], [172, 198, '#F2B632'],
    [60, 270, '#F2B632'], [104, 282, '#2EC4B6'], [156, 276, RED], [190, 262, '#2EC4B6'],
  ];
  const body = `
  <defs>
    <linearGradient id="rami" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4CC27A"/><stop offset="0.6" stop-color="${GREEN}"/><stop offset="1" stop-color="${GREEN_DARK}"/></linearGradient>
  </defs>
  ${shadow(120, 352, 92, 12)}
  <rect x="104" y="300" width="32" height="44" rx="4" fill="#7A4A26" ${s()}/>
  <path d="M84 330 L156 330 L148 352 L92 352 Z" fill="${RED}" ${s()}/>
  <path d="M84 330 L156 330" stroke="#F2B632" stroke-width="5"/>
  ${tier(150, 310, 110)}
  ${tier(96, 236, 84)}
  ${tier(44, 160, 58)}
  <path d="M74 140 Q120 160 162 132 M52 214 Q120 236 184 206 M30 290 Q120 314 210 284" fill="none" stroke="#F2B632" stroke-width="4" stroke-linecap="round"/>
  <path d="M84 120 Q100 112 110 98 M66 196 Q82 186 92 170" stroke="#7FE0A0" stroke-width="3" fill="none" stroke-linecap="round"/>
  ${balls.map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="9" fill="${c}" ${s(2.2)}/><circle cx="${x - 3}" cy="${y - 3}" r="2.6" fill="#FFFFFF" opacity="0.8"/>`).join('')}
  <path d="M120 6 L129 30 L154 30 L134 45 L142 70 L120 55 L98 70 L106 45 L86 30 L111 30 Z" fill="#FFD84A" ${s(2.6)}/>
  <path d="M112 30 L120 14" stroke="#FFF6C8" stroke-width="3" stroke-linecap="round"/>`;
  return { width: 240, height: 366, body };
}

/** Lucina dell'albero (bianca: il colore si dà con il tint). */
export function bulbSvg(): Art {
  const body = `<circle cx="8" cy="8" r="6" fill="#FFFFFF" stroke="${L}" stroke-width="1.6"/><circle cx="6" cy="6" r="2" fill="#FFFFFF"/>`;
  return { width: 16, height: 16, body };
}

/** Fiocco di neve che cade (morbido, bianco). */
export function snowflakeSvg(): Art {
  const body = `<circle cx="7" cy="7" r="5" fill="#FFFFFF" opacity="0.95"/><circle cx="7" cy="7" r="6.5" fill="#FFFFFF" opacity="0.3"/>`;
  return { width: 14, height: 14, body };
}

/** Icona dell'evento: fiocco di neve a sei punte, azzurro e bianco. */
export function snowflakeIconSvg(): Art {
  let arms = '';
  for (let i = 0; i < 6; i++) {
    const a = (i * 60 * Math.PI) / 180;
    const x = 40 + Math.cos(a) * 30;
    const y = 40 + Math.sin(a) * 30;
    const bx = 40 + Math.cos(a) * 18;
    const by = 40 + Math.sin(a) * 18;
    const side = (d: number) => `${bx + Math.cos(a + d) * 10},${by + Math.sin(a + d) * 10}`;
    arms += `<path d="M40 40 L${x} ${y} M${side(0.9)} L${bx} ${by} L${side(-0.9)}" />`;
  }
  const body = `
  <g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <g stroke="${L}" stroke-width="10">${arms}</g>
    <g stroke="#BFEAFF" stroke-width="5.5">${arms}</g>
  </g>
  <circle cx="40" cy="40" r="8" fill="#FFFFFF" ${s(2.5)}/>`;
  return { width: 80, height: 80, body };
}

// ---------------------------------------------------------------- decorazioni dei dèi

/** Cappellino di Babbo Natale: la punta ricade all'indietro (a sinistra, il dio guarda a destra). Base in basso al centro. */
export function santaHatSvg(): Art {
  const body = `
  <path d="M12 46 Q14 18 40 8 Q60 2 66 16 Q56 12 48 22 Q60 30 62 46 Z" fill="${RED}" ${s(2.6)}/>
  <path d="M22 40 Q24 22 40 14" fill="none" stroke="#FF6B74" stroke-width="3" stroke-linecap="round"/>
  <path d="M48 22 Q56 32 58 44" fill="none" stroke="${RED_DARK}" stroke-width="3" stroke-linecap="round"/>
  <path d="M66 16 Q74 24 70 34" fill="none" stroke="${RED}" stroke-width="7" stroke-linecap="round"/>
  <path d="M66 16 Q74 24 70 34" fill="none" stroke="${L}" stroke-width="2" stroke-linecap="round" opacity="0.4"/>
  <circle cx="69" cy="38" r="8" fill="${SNOW}" ${s(2.4)}/>
  <rect x="4" y="40" width="66" height="14" rx="7" fill="${SNOW}" ${s(2.6)}/>
  <path d="M12 48 H30 M40 46 H52" stroke="${SNOW_SHADE}" stroke-width="2.5" stroke-linecap="round"/>`;
  return { width: 80, height: 58, body };
}

/** Corna da renna (con due foglie di agrifoglio e bacche). Base in basso al centro. */
export function antlersSvg(): Art {
  const brown = '#8A5A2B';
  const branch = (m: number) => {
    const x = (v: number) => 40 + m * v;
    return `<path d="M${x(6)} 50 Q${x(10)} 30 ${x(20)} 14 M${x(14)} 26 Q${x(24)} 24 ${x(30)} 16 M${x(18)} 18 Q${x(16)} 8 ${x(12)} 2 M${x(10)} 36 Q${x(22)} 38 ${x(32)} 32"/>`;
  };
  const body = `
  <g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <g stroke="${L}" stroke-width="9">${branch(-1)}${branch(1)}</g>
    <g stroke="${brown}" stroke-width="5">${branch(-1)}${branch(1)}</g>
  </g>
  <path d="M30 48 Q34 40 42 44 Q38 52 30 48 Z" fill="${GREEN}" ${s(1.8)}/>
  <path d="M50 48 Q46 40 38 44 Q42 52 50 48 Z" fill="${GREEN}" ${s(1.8)}/>
  <circle cx="40" cy="47" r="4" fill="${RED}" ${s(1.8)}/>`;
  return { width: 80, height: 56, body };
}

/** Sciarpa a righe rosse e bianche avvolta al collo, con una coda che ricade dietro. Centro = collo. */
export function scarfSvg(): Art {
  const body = `
  <defs>
    <pattern id="righe" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
      <rect width="10" height="10" fill="${RED}"/><rect width="5" height="10" fill="${SNOW}"/>
    </pattern>
  </defs>
  <path d="M14 18 Q10 40 6 58 L20 60 Q22 42 26 24 Z" fill="url(#righe)" ${s(2.4)}/>
  <path d="M6 58 L8 64 M12 59 L13 65 M18 60 L18 66" stroke="${RED}" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M6 14 Q30 4 54 12 Q58 20 54 28 Q30 36 6 28 Q2 20 6 14 Z" fill="url(#righe)" ${s(2.6)}/>
  <path d="M10 18 Q30 10 50 16" fill="none" stroke="#FFFFFF" stroke-width="2" opacity="0.6" stroke-linecap="round"/>`;
  return { width: 60, height: 68, body };
}

// ---------------------------------------------------------------- Valle Innevata

/** Terreno innevato: bianco azzurro con piccole onde di neve e scintille. */
export function snowGroundSvg(): Art {
  const r = seeded(77);
  let m = '';
  for (let i = 0; i < 12; i++) {
    const x = r() * 256;
    const y = r() * 256;
    const w = 26 + r() * 30;
    m += `<path d="M${x.toFixed(0)} ${y.toFixed(0)} q${(w / 2).toFixed(0)} -8 ${w.toFixed(0)} 0" fill="none" stroke="${SNOW_SHADE}" stroke-width="3" stroke-linecap="round" opacity="0.8"/>`;
  }
  for (let i = 0; i < 18; i++) m += `<circle cx="${(r() * 256).toFixed(0)}" cy="${(r() * 256).toFixed(0)}" r="${(1 + r() * 1.5).toFixed(1)}" fill="#FFFFFF"/>`;
  for (let i = 0; i < 6; i++) m += `<circle cx="${(r() * 256).toFixed(0)}" cy="${(r() * 256).toFixed(0)}" r="1.6" fill="#A9C6E4" opacity="0.7"/>`;
  return { width: 256, height: 256, body: `<rect width="256" height="256" fill="#E8F1FA"/>${m}` };
}

/** La piramide di sempre con la cima coperta di neve e un po' di neve alla base. */
export function snowPyramidSvg(): Art {
  const base = pyramidSvg();
  const A = { x: 220, y: 18 };
  const Lp = { x: 22, y: 300 };
  const R = { x: 330, y: 306 };
  const B = { x: 418, y: 250 };
  const at = (p: { x: number; y: number }, t: number) => `${(A.x + (p.x - A.x) * t).toFixed(1)},${(A.y + (p.y - A.y) * t).toFixed(1)}`;
  const t = 0.34;
  // bordo della neve un po' ondulato, con qualche goccia che scende
  const front = `${at(Lp, t)} ${at(Lp, t + 0.02)} ${at({ x: 110, y: 304 }, t + 0.05)} ${at({ x: 176, y: 304 }, t - 0.01)} ${at({ x: 250, y: 305 }, t + 0.06)} ${at(R, t)}`;
  const back = `${at(R, t)} ${at({ x: 380, y: 276 }, t + 0.04)} ${at(B, t)}`;
  const body = `
  ${base.body}
  <polygon points="${A.x},${A.y} ${front}" fill="${SNOW}" ${s(3)}/>
  <polygon points="${A.x},${A.y} ${back}" fill="${SNOW_SHADE}" ${s(3)}/>
  <path d="M${A.x - 14} 60 L${A.x - 40} 96" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>
  <path d="M30 300 Q80 284 130 302 Q170 290 220 304 Q280 290 328 306 L328 312 L28 306 Z" fill="${SNOW}" ${s(2.5)}/>`;
  return { width: base.width, height: base.height, body };
}

/** Palma con un filo di lucine colorate attorno al tronco e neve sulle foglie. */
export function lightPalmSvg(): Art {
  const base = palmSvg();
  const colors = ['#FF5A5A', '#FFD23F', '#4FD1FF', '#7CF08A', '#FF8AD8'];
  let lights = '';
  let wire = 'M84 270';
  for (let i = 0; i < 9; i++) {
    const y = 262 - i * 20;
    const x = i % 2 === 0 ? 82 + i * 1.4 : 102 + i * 0.4;
    wire += ` L${x.toFixed(0)} ${y}`;
    lights += `<circle cx="${x.toFixed(0)}" cy="${y}" r="5" fill="${colors[i % colors.length]}" stroke="${L}" stroke-width="1.6"/><circle cx="${(x - 1.5).toFixed(0)}" cy="${y - 1.5}" r="1.6" fill="#FFFFFF"/>`;
  }
  const body = `
  ${base.body}
  <path d="M30 66 Q50 58 70 62 M120 20 Q130 16 138 18 M150 62 Q164 62 172 68" stroke="${SNOW}" stroke-width="6" stroke-linecap="round" fill="none"/>
  <path d="${wire}" fill="none" stroke="#2B3550" stroke-width="1.6"/>
  ${lights}`;
  return { width: base.width, height: base.height, body };
}

/** Pupazzo di neve (ostacolo): tre palle, cappello, sciarpa, naso a carota, rametti per braccia. */
export function snowmanSvg(): Art {
  const body = `
  <defs><radialGradient id="neve" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#FFFFFF"/><stop offset="0.7" stop-color="${SNOW}"/><stop offset="1" stop-color="${SNOW_SHADE}"/></radialGradient></defs>
  ${shadow(60, 150, 44, 8)}
  <path d="M28 86 L4 70 M12 76 L6 64 M92 86 L116 70 M108 76 L114 64" stroke="#6B4A2A" stroke-width="4" stroke-linecap="round" fill="none"/>
  <circle cx="60" cy="118" r="34" fill="url(#neve)" ${s()}/>
  <circle cx="60" cy="78" r="25" fill="url(#neve)" ${s()}/>
  <circle cx="60" cy="42" r="19" fill="url(#neve)" ${s()}/>
  <circle cx="60" cy="74" r="3" fill="${L}"/><circle cx="60" cy="88" r="3" fill="${L}"/><circle cx="60" cy="108" r="3" fill="${L}"/>
  <path d="M40 58 Q60 66 80 58 L80 64 Q60 72 40 64 Z" fill="${RED}" ${s(2.2)}/>
  <path d="M72 62 L80 82 L88 80 L78 60 Z" fill="${RED}" ${s(2.2)}/>
  <circle cx="53" cy="38" r="2.8" fill="${L}"/><circle cx="67" cy="38" r="2.8" fill="${L}"/>
  <path d="M60 44 L80 48 L60 49 Z" fill="#F28C28" ${s(1.8)}/>
  <path d="M52 52 Q60 56 68 52" fill="none" stroke="${L}" stroke-width="2" stroke-linecap="round"/>
  <rect x="44" y="20" width="32" height="6" rx="2" fill="#26304F" ${s(2.2)}/>
  <rect x="49" y="2" width="22" height="20" rx="3" fill="#26304F" ${s(2.2)}/>
  <rect x="49" y="14" width="22" height="5" fill="${GREEN}"/>`;
  return { width: 120, height: 158, body };
}

/** Regalo (al posto del baule): pacco rosso con nastro d'oro e fiocco. Stesse misure del baule. */
export function giftSvg(): Art {
  const gold = css(PALETTE.oro);
  const body = `
  <defs>
    <linearGradient id="carta" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F0525C"/><stop offset="1" stop-color="${RED_DARK}"/></linearGradient>
    <linearGradient id="coperchioRegalo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4CC27A"/><stop offset="1" stop-color="${GREEN}"/></linearGradient>
  </defs>
  ${shadow(46, 80, 44, 7)}
  <rect x="8" y="34" width="76" height="46" rx="4" fill="url(#carta)" ${s(2.6)}/>
  <circle cx="22" cy="52" r="3" fill="#FFD6D9" opacity="0.8"/><circle cx="70" cy="66" r="3" fill="#FFD6D9" opacity="0.8"/><circle cx="26" cy="72" r="2.5" fill="#FFD6D9" opacity="0.8"/>
  <rect x="4" y="24" width="84" height="16" rx="4" fill="url(#coperchioRegalo)" ${s(2.6)}/>
  <rect x="39" y="24" width="14" height="56" fill="${gold}" ${s(2.2)}/>
  <path d="M46 24 Q30 4 20 14 Q16 24 46 24 Z" fill="${gold}" ${s(2.4)}/>
  <path d="M46 24 Q62 4 72 14 Q76 24 46 24 Z" fill="${gold}" ${s(2.4)}/>
  <circle cx="46" cy="23" r="5" fill="#FFE08A" ${s(2)}/>
  <path d="M10 28 H30" stroke="#9BE8B5" stroke-width="2.5" stroke-linecap="round"/>`;
  return { width: 92, height: 88, body };
}

/** Pezzetto di nastro (vola via quando il regalo si apre). */
export function ribbonBitSvg(): Art {
  const body = `<rect x="1" y="1" width="18" height="7" rx="3" fill="#FFFFFF" stroke="${L}" stroke-width="1.4"/>`;
  return { width: 20, height: 9, body };
}

/** Palla di neve da raccogliere. */
export function snowballSvg(): Art {
  const body = `
  <defs><radialGradient id="palla" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#FFFFFF"/><stop offset="0.65" stop-color="#EAF3FC"/><stop offset="1" stop-color="#A9C6E4"/></radialGradient></defs>
  <circle cx="18" cy="18" r="14" fill="url(#palla)" ${s(2.4)}/>
  <path d="M10 14 Q13 9 19 8" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
  <circle cx="22" cy="22" r="1.6" fill="#BCD4EC"/><circle cx="14" cy="23" r="1.2" fill="#BCD4EC"/>`;
  return { width: 36, height: 36, body };
}
