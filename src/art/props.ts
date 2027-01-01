import { PALETTE, css } from './palette';

const LINE = css(PALETTE.bluNotte);

/** Ombra morbida ellittica che sta sotto personaggi e oggetti. */
export function shadowSvg() {
  const body = `
  <defs><radialGradient id="o" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#14213D" stop-opacity="0.38"/>
    <stop offset="70%" stop-color="#14213D" stop-opacity="0.22"/>
    <stop offset="100%" stop-color="#14213D" stop-opacity="0"/>
  </radialGradient></defs>
  <ellipse cx="40" cy="14" rx="40" ry="14" fill="url(#o)"/>`;
  return { width: 80, height: 28, body };
}

/** Pezzo di terreno di sabbia che si ripete (granelli e piccole dune, sparsi in modo irregolare). */
export function sandTileSvg() {
  const S = 320;
  const sand = css(PALETTE.sabbia);
  const dark = css(PALETTE.sabbiaScura);
  // numeri "a caso" ma sempre uguali, così il terreno non cambia a ogni avvio
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  let dots = '';
  for (let i = 0; i < 26; i++) {
    const x = (rnd() * S).toFixed(0);
    const y = (rnd() * S).toFixed(0);
    dots += `<circle cx="${x}" cy="${y}" r="${(1.2 + rnd() * 1.8).toFixed(1)}" fill="${dark}" opacity="0.5"/>`;
  }
  const dune = (x: number, y: number, w: number, color: string, op: number) =>
    `<path d="M${x} ${y} Q${x + w / 2} ${y - w * 0.18} ${x + w} ${y}" fill="none" stroke="${color}" stroke-width="3" opacity="${op}" stroke-linecap="round"/>`;
  const body = `
  <rect width="${S}" height="${S}" fill="${sand}"/>
  ${dune(20, 60, 54, dark, 0.3)}
  ${dune(190, 30, 40, '#F4D88A', 0.7)}
  ${dune(230, 170, 60, dark, 0.3)}
  ${dune(60, 210, 36, '#F4D88A', 0.7)}
  ${dune(140, 290, 48, dark, 0.3)}
  ${dune(110, 120, 30, dark, 0.22)}
  ${dots}`;
  return { width: S, height: S, body };
}

/** Blocco di pietra in 2.5D: si vede il tetto (chiaro) e il lato davanti (scuro). */
export function stoneBlockSvg(width: number) {
  const w = width;
  const top = '#E8D9B5';
  const front = '#BFA57A';
  const crack = '#9C845C';
  const body = `
  <ellipse cx="${w / 2}" cy="94" rx="${w / 2 - 2}" ry="7" fill="#14213D" opacity="0.2"/>
  <rect x="4" y="4" width="${w - 8}" height="56" rx="6" fill="${top}" stroke="${LINE}" stroke-width="3"/>
  <rect x="4" y="54" width="${w - 8}" height="38" rx="6" fill="${front}" stroke="${LINE}" stroke-width="3"/>
  <path d="M10 58 L${w - 10} 58" stroke="#D6C29A" stroke-width="3"/>
  <path d="M${w * 0.3} 64 L${w * 0.36} 76 L${w * 0.32} 88" fill="none" stroke="${crack}" stroke-width="3" stroke-linecap="round"/>
  <path d="M${w * 0.7} 16 L${w * 0.62} 28" fill="none" stroke="#CDBB92" stroke-width="3" stroke-linecap="round"/>
  <path d="M14 14 L${Math.min(40, w * 0.4)} 14" stroke="#F7EDD6" stroke-width="4" stroke-linecap="round"/>`;
  return { width: w, height: 102, body };
}

/** Piramide in 2.5D: faccia davanti chiara, fianco destro in ombra, punta d'oro. */
export function pyramidSvg() {
  const W = 440;
  const H = 330;
  const A = { x: 220, y: 18 }; // punta
  const L = { x: 22, y: 300 }; // base sinistra davanti
  const R = { x: 330, y: 306 }; // base destra davanti
  const B = { x: 418, y: 250 }; // base destra dietro
  const lerp = (p: { x: number; y: number }, q: { x: number; y: number }, t: number) => ({
    x: p.x + (q.x - p.x) * t,
    y: p.y + (q.y - p.y) * t,
  });
  const pt = (p: { x: number; y: number }) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`;

  // file di blocchi (righe) su entrambe le facce
  let rows = '';
  for (let i = 1; i < 9; i++) {
    const t = i / 9;
    rows += `<polyline points="${pt(lerp(A, L, t))} ${pt(lerp(A, R, t))} ${pt(lerp(A, B, t))}" fill="none" stroke="#B88A4E" stroke-width="2.5" opacity="0.7"/>`;
  }
  const capT = 0.16;
  const cL = lerp(A, L, capT);
  const cR = lerp(A, R, capT);
  const cB = lerp(A, B, capT);

  const body = `
  <ellipse cx="240" cy="300" rx="215" ry="26" fill="#14213D" opacity="0.22"/>
  <polygon points="${pt(A)} ${pt(R)} ${pt(B)}" fill="#C99A5B"/>
  <polygon points="${pt(A)} ${pt(L)} ${pt(R)}" fill="#EBC982"/>
  ${rows}
  <polygon points="${pt(A)} ${pt(cR)} ${pt(cB)}" fill="${css(PALETTE.oroOmbra)}"/>
  <polygon points="${pt(A)} ${pt(cL)} ${pt(cR)}" fill="${css(PALETTE.oro)}"/>
  <polyline points="${pt(lerp(A, L, 0.05))} ${pt(lerp(A, L, 0.12))}" stroke="#FFF1C1" stroke-width="4" stroke-linecap="round"/>
  <polygon points="${pt(A)} ${pt(L)} ${pt(R)} ${pt(B)}" fill="none" stroke="${LINE}" stroke-width="3.5" stroke-linejoin="round"/>
  <line x1="${A.x}" y1="${A.y}" x2="${R.x}" y2="${R.y}" stroke="${LINE}" stroke-width="3"/>`;
  return { width: W, height: H, body };
}

/** Base del joystick: cerchio lapislazzuli trasparente con anello d'oro. */
export function joystickBaseSvg() {
  const body = `
  <circle cx="90" cy="90" r="84" fill="${css(PALETTE.lapislazzuli)}" fill-opacity="0.35" stroke="${css(PALETTE.oro)}" stroke-width="6"/>
  <circle cx="90" cy="90" r="84" fill="none" stroke="${LINE}" stroke-width="2" opacity="0.6"/>
  <path d="M90 16 l-8 10 h16 Z M90 164 l-8 -10 h16 Z M16 90 l10 -8 v16 Z M164 90 l-10 -8 v16 Z" fill="${css(PALETTE.oro)}" opacity="0.8"/>`;
  return { width: 180, height: 180, body };
}

/** Pomello del joystick: disco d'oro con contorno blu notte. */
export function joystickKnobSvg() {
  const body = `
  <circle cx="40" cy="42" r="34" fill="${css(PALETTE.oroOmbra)}" stroke="${LINE}" stroke-width="3"/>
  <circle cx="40" cy="38" r="34" fill="${css(PALETTE.oro)}" stroke="${LINE}" stroke-width="3"/>
  <circle cx="30" cy="28" r="9" fill="#FFF1C1" opacity="0.8"/>`;
  return { width: 80, height: 80, body };
}

/** Pomello dello stick di mira: disco rosso deserto. */
export function aimKnobSvg() {
  const body = `
  <circle cx="40" cy="42" r="34" fill="#9E1F2A" stroke="${LINE}" stroke-width="3"/>
  <circle cx="40" cy="38" r="34" fill="${css(PALETTE.rossoDeserto)}" stroke="${LINE}" stroke-width="3"/>
  <circle cx="30" cy="28" r="9" fill="#FFD3D6" opacity="0.7"/>
  <path d="M40 22 L40 54 M24 38 L56 38" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity="0.9"/>`;
  return { width: 80, height: 80, body };
}

/**
 * Bersaglio d'allenamento: statuetta di terracotta su un piedistallo di pietra.
 * La base tocca il fondo dell'immagine.
 */
export function targetStatueSvg() {
  const lapis = css(PALETTE.lapislazzuli);
  const gold = css(PALETTE.oro);
  const s = `stroke="${LINE}" stroke-width="2.6" stroke-linejoin="round"`;
  const body = `
  <defs>
    <linearGradient id="argilla" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#E39A62"/><stop offset="0.6" stop-color="#C46E3A"/><stop offset="1" stop-color="#8F4A22"/>
    </linearGradient>
    <linearGradient id="pietraB" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#E8D9B5"/><stop offset="1" stop-color="#B49A70"/>
    </linearGradient>
  </defs>
  <path d="M10 108 L74 108 L70 124 L14 124 Z" fill="url(#pietraB)" ${s}/>
  <rect x="6" y="100" width="72" height="10" rx="3" fill="#EFE3C6" ${s}/>
  <path d="M28 100 Q22 70 26 44 L58 44 Q62 70 56 100 Z" fill="url(#argilla)" ${s}/>
  <path d="M30 60 L54 60 M29 72 L55 72 M29 84 L55 84" stroke="#8F4A22" stroke-width="2"/>
  <path d="M34 64 L50 64 L50 80 L34 80 Z" fill="#F1D9A0" stroke="#8F4A22" stroke-width="1.5"/>
  <path d="M38 68 L46 68 M38 72 L46 72 M38 76 L44 76" stroke="${lapis}" stroke-width="1.6"/>
  <path d="M24 44 Q22 18 42 14 Q62 18 60 44 L54 52 L30 52 Z" fill="${lapis}" ${s}/>
  <path d="M28 30 L56 30 M26 38 L58 38" stroke="${gold}" stroke-width="3"/>
  <path d="M32 26 Q32 18 42 18 Q52 18 52 26 L52 40 Q42 48 32 40 Z" fill="url(#argilla)" ${s}/>
  <path d="M35 29 L40 29 M44 29 L49 29" stroke="${LINE}" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M38 38 Q42 40 46 38" fill="none" stroke="#8F4A22" stroke-width="1.8" stroke-linecap="round"/>
  <path d="M30 22 Q34 12 42 12" fill="none" stroke="#FFFFFF" stroke-width="2" opacity="0.35" stroke-linecap="round"/>`;
  return { width: 84, height: 126, body };
}

/**
 * Colpo a mezzaluna, rivolto verso destra (angolo 0). Il centro dell'immagine è il punto da cui parte il colpo.
 * Raggio esterno 120px: va scalato in base alla portata dell'arma.
 */
export function crescentSvg() {
  const C = 128;
  const R = 120;
  const half = (55 * Math.PI) / 180;
  const p1 = { x: C + R * Math.cos(-half), y: C + R * Math.sin(-half) };
  const p2 = { x: C + R * Math.cos(half), y: C + R * Math.sin(half) };
  const f = (n: number) => n.toFixed(1);
  const body = `
  <defs><radialGradient id="mz" cx="${C}" cy="${C}" r="${R}" gradientUnits="userSpaceOnUse">
    <stop offset="0.6" stop-color="#F2B632" stop-opacity="0.15"/>
    <stop offset="0.82" stop-color="#F2B632" stop-opacity="0.85"/>
    <stop offset="0.93" stop-color="#FFF3C4" stop-opacity="1"/>
    <stop offset="1" stop-color="#FFFFFF" stop-opacity="1"/>
  </radialGradient></defs>
  <path d="M${f(p1.x)} ${f(p1.y)} A ${R} ${R} 0 0 1 ${f(p2.x)} ${f(p2.y)} A ${R * 1.35} ${R * 1.35} 0 0 0 ${f(p1.x)} ${f(p1.y)} Z"
    fill="url(#mz)" stroke="${css(PALETTE.oroOmbra)}" stroke-width="3" stroke-opacity="0.9"/>`;
  return { width: C * 2, height: C * 2, body };
}

/** Il fendente delle skin di Anubi: stessa forma e grandezza della mezzaluna, con altri colori (dall'interno al bordo). */
export function colorCrescentSvg(inner: string, mid: string, light: string, edge: string) {
  const art = crescentSvg();
  const colors: [string, string][] = [['stop-color="#F2B632" stop-opacity="0.15"', `stop-color="${inner}" stop-opacity="0.25"`], ['stop-color="#F2B632"', `stop-color="${mid}"`], ['#FFF3C4', light], [css(PALETTE.oroOmbra), edge]];
  return { ...art, body: colors.reduce((body, [from, to]) => body.replace(from, to), art.body) };
}

/** Granello di sabbia per le particelle. */
export function grainSvg() {
  const body = `<circle cx="5" cy="5" r="4" fill="${css(PALETTE.sabbia)}" stroke="${css(PALETTE.sabbiaScura)}" stroke-width="1.5"/>`;
  return { width: 10, height: 10, body };
}

/** Mucchietto di sabbia che resta dove un personaggio o un bersaglio è stato sconfitto. */
export function sandPileSvg() {
  const dark = css(PALETTE.sabbiaScura);
  const body = `
  <ellipse cx="40" cy="26" rx="38" ry="8" fill="#14213D" opacity="0.15"/>
  <path d="M4 26 Q14 8 32 10 Q40 2 50 10 Q68 8 76 26 Z" fill="#E2BC62" stroke="${dark}" stroke-width="2"/>
  <path d="M24 16 Q32 12 40 14" fill="none" stroke="#F4D88A" stroke-width="2.5" stroke-linecap="round"/>
  <circle cx="54" cy="20" r="1.6" fill="${dark}"/><circle cx="20" cy="22" r="1.4" fill="${dark}"/><circle cx="44" cy="22" r="1.2" fill="${dark}"/>`;
  return { width: 80, height: 32, body };
}

/** Scintilla dorata a 4 punte (particelle dei colpi). */
export function sparkSvg() {
  const body = `<path d="M8 0 L10 6 L16 8 L10 10 L8 16 L6 10 L0 8 L6 6 Z" fill="#FFF3C4" stroke="${css(PALETTE.oro)}" stroke-width="1.2"/>`;
  return { width: 16, height: 16, body };
}

/** Stella di luce che appare dove un colpo va a segno. */
export function impactSvg() {
  const pts: string[] = [];
  for (let i = 0; i < 16; i++) {
    const r = i % 2 === 0 ? 46 : 16;
    const a = (i / 16) * Math.PI * 2;
    pts.push(`${(48 + Math.cos(a) * r).toFixed(1)},${(48 + Math.sin(a) * r).toFixed(1)}`);
  }
  const body = `
  <defs><radialGradient id="im"><stop offset="0" stop-color="#FFFFFF"/><stop offset="0.5" stop-color="#FFE08A"/><stop offset="1" stop-color="${css(PALETTE.oro)}"/></radialGradient></defs>
  <polygon points="${pts.join(' ')}" fill="url(#im)" stroke="${css(PALETTE.oroOmbra)}" stroke-width="2" stroke-linejoin="round"/>
  <circle cx="48" cy="48" r="10" fill="#FFFFFF"/>`;
  return { width: 96, height: 96, body };
}

/**
 * Sarcofago in piedi (visto di fronte): serve per imprigionare e per resuscitare.
 * Il fondo del disegno tocca terra.
 */
export function standingSarcophagusSvg() {
  const gold = css(PALETTE.oro);
  const lapis = css(PALETTE.lapislazzuli);
  const turq = css(PALETTE.turchese);
  const s = `stroke="${LINE}" stroke-width="2.6" stroke-linejoin="round"`;
  const body = `
  <defs>
    <linearGradient id="sg" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#FFE08A"/><stop offset="0.45" stop-color="${gold}"/><stop offset="1" stop-color="#A86A0C"/>
    </linearGradient>
  </defs>
  <path d="M30 168 L24 96 Q18 70 26 46 Q34 8 60 6 Q86 8 94 46 Q102 70 96 96 L90 168 Z" fill="url(#sg)" ${s}/>
  <path d="M32 50 Q34 14 60 12 Q86 14 88 50 L84 82 L36 82 Z" fill="${lapis}" ${s}/>
  <path d="M36 30 H84 M34 44 H86 M35 58 H85 M37 72 H83" stroke="${gold}" stroke-width="3"/>
  <path d="M44 34 Q44 20 60 20 Q76 20 76 34 L76 56 Q60 70 44 56 Z" fill="#F3D27A" ${s}/>
  <path d="M49 38 L56 38 M64 38 L71 38" stroke="${LINE}" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M48 36 Q52 33 57 36 M63 36 Q68 33 72 36" stroke="${LINE}" stroke-width="1.6" fill="none"/>
  <path d="M54 50 Q60 53 66 50" stroke="#8C5A0C" stroke-width="2" fill="none" stroke-linecap="round"/>
  <path d="M57 58 L60 70 L63 58" fill="${lapis}" stroke="${LINE}" stroke-width="1.6"/>
  <path d="M34 92 Q60 108 86 92 L84 104 Q60 120 36 104 Z" fill="${turq}" ${s}/>
  <path d="M38 98 Q60 112 82 98" stroke="${lapis}" stroke-width="2.5" fill="none"/>
  <path d="M40 118 L80 118 M38 132 L82 132 M36 146 L84 146" stroke="#8C5A0C" stroke-width="2"/>
  <rect x="52" y="122" width="16" height="36" rx="3" fill="${lapis}" stroke="${LINE}" stroke-width="2"/>
  <path d="M55 128 H65 M55 136 H65 M55 144 H65 M55 152 H65" stroke="${gold}" stroke-width="2"/>
  <path d="M30 160 L90 160" stroke="${LINE}" stroke-width="2.6"/>`;
  return { width: 120, height: 172, body };
}

/** Striscia di benda bianca (per l'avvolgimento). */
export function bandageStripSvg() {
  const body = `
  <rect x="2" y="2" width="76" height="12" rx="5" fill="#FBF6EA" stroke="${LINE}" stroke-width="2"/>
  <path d="M14 4 L10 12 M30 4 L26 12 M46 4 L42 12 M62 4 L58 12" stroke="#D9CBB0" stroke-width="2"/>`;
  return { width: 80, height: 16, body };
}

/** Rotolo di bende: la "testa" del fascio lanciato da Anubi. */
export function bandageRollSvg() {
  const body = `
  <circle cx="18" cy="18" r="15" fill="#FBF6EA" stroke="${LINE}" stroke-width="2.5"/>
  <path d="M18 18 m-3 0 a3 3 0 1 1 6 0 a6 6 0 1 1 -12 0 a9 9 0 1 1 18 0" fill="none" stroke="#C9B994" stroke-width="2"/>
  <circle cx="12" cy="11" r="3" fill="#FFFFFF"/>`;
  return { width: 36, height: 36, body };
}

/** Ankh d'oro: indica la vita extra. */
export function ankhSvg() {
  const gold = css(PALETTE.oro);
  const body = `
  <path d="M15 4 Q4 4 5 14 Q6 21 13 23 L3 23 L3 29 L12 29 L12 44 L18 44 L18 29 L27 29 L27 23 L17 23 Q24 21 25 14 Q26 4 15 4 Z M15 9 Q20 9 20 14 Q20 19 15 20 Q10 19 10 14 Q10 9 15 9 Z"
    fill="${gold}" stroke="${LINE}" stroke-width="2.4" fill-rule="evenodd" stroke-linejoin="round"/>
  <path d="M8 13 Q9 7 14 7" stroke="#FFF1C1" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  return { width: 30, height: 48, body };
}

/** Pulsante della super: disco lapislazzuli con un sole d'oro al centro (l'anello di carica si disegna a parte). */
export function superButtonSvg() {
  const gold = css(PALETTE.oro);
  let rays = '';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r1 = 22;
    const r2 = i % 2 === 0 ? 38 : 32;
    rays += `<path d="M${(64 + Math.cos(a - 0.12) * r1).toFixed(1)} ${(64 + Math.sin(a - 0.12) * r1).toFixed(1)} L${(64 + Math.cos(a) * r2).toFixed(1)} ${(64 + Math.sin(a) * r2).toFixed(1)} L${(64 + Math.cos(a + 0.12) * r1).toFixed(1)} ${(64 + Math.sin(a + 0.12) * r1).toFixed(1)} Z" fill="${gold}" stroke="${LINE}" stroke-width="1.5"/>`;
  }
  const body = `
  <circle cx="64" cy="68" r="56" fill="#10224F" stroke="${LINE}" stroke-width="3"/>
  <circle cx="64" cy="64" r="56" fill="${css(PALETTE.lapislazzuli)}" stroke="${LINE}" stroke-width="3"/>
  <circle cx="64" cy="64" r="48" fill="none" stroke="#3456B8" stroke-width="3"/>
  ${rays}
  <circle cx="64" cy="64" r="20" fill="${gold}" stroke="${LINE}" stroke-width="2.5"/>
  <circle cx="58" cy="58" r="6" fill="#FFF1C1" opacity="0.85"/>`;
  return { width: 128, height: 128, body };
}

/** Baule del tesoro in 2.5D: coperchio lapislazzuli con angoli d'oro, fianco di legno. Base in fondo al disegno. */
export function chestSvg() {
  const gold = css(PALETTE.oro);
  const lapis = css(PALETTE.lapislazzuli);
  const s = `stroke="${LINE}" stroke-width="2.6" stroke-linejoin="round"`;
  const body = `
  <defs>
    <linearGradient id="legno" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A86B3C"/><stop offset="1" stop-color="#6E4122"/></linearGradient>
    <linearGradient id="coperchio" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3456B8"/><stop offset="1" stop-color="${lapis}"/></linearGradient>
  </defs>
  <ellipse cx="46" cy="80" rx="44" ry="7" fill="#14213D" opacity="0.22"/>
  <rect x="6" y="38" width="80" height="42" rx="4" fill="url(#legno)" ${s}/>
  <path d="M10 52 H82 M10 66 H82" stroke="#5A331A" stroke-width="2"/>
  <path d="M6 30 Q6 12 46 10 Q86 12 86 30 L86 40 L6 40 Z" fill="url(#coperchio)" ${s}/>
  <path d="M14 24 Q46 14 78 24" fill="none" stroke="#5B7BD6" stroke-width="3" stroke-linecap="round"/>
  <rect x="38" y="10" width="16" height="70" fill="${gold}" ${s}/>
  <path d="M6 30 L16 30 L16 40 M86 30 L76 30 L76 40 M6 70 L16 70 L16 80 M86 70 L76 70 L76 80" fill="none" stroke="${gold}" stroke-width="4"/>
  <rect x="40" y="40" width="12" height="14" rx="2" fill="#FFE08A" ${s}/>
  <circle cx="46" cy="46" r="2" fill="${LINE}"/>
  <path d="M40 18 L44 14" stroke="#FFF1C1" stroke-width="2" stroke-linecap="round"/>`;
  return { width: 92, height: 88, body };
}

/** Asse di legno (pezzi del baule rotto). */
export function plankSvg() {
  const body = `<rect x="1" y="1" width="22" height="8" rx="2" fill="#8E5A2E" stroke="${LINE}" stroke-width="1.5"/>`;
  return { width: 24, height: 10, body };
}

/** Gioiello = Cubo Energia: un cubo di turchese sfaccettato che brilla. */
export function gemSvg() {
  const body = `
  <polygon points="20,3 37,12 20,21 3,12" fill="#8FF5EA" stroke="${LINE}" stroke-width="2.2" stroke-linejoin="round"/>
  <polygon points="3,12 20,21 20,40 3,30" fill="${css(PALETTE.turchese)}" stroke="${LINE}" stroke-width="2.2" stroke-linejoin="round"/>
  <polygon points="37,12 20,21 20,40 37,30" fill="#1C8F84" stroke="${LINE}" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M9 13 L20 8" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M7 18 L7 26" stroke="#C9FFF8" stroke-width="2" stroke-linecap="round"/>`;
  return { width: 40, height: 43, body };
}

/** Pezzo di tempesta di sabbia che si ripete: vortici e strisce di vento. */
export function stormTileSvg() {
  const S = 256;
  let streaks = '';
  let seed = 11;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 14; i++) {
    const x = rnd() * S;
    const y = rnd() * S;
    const w = 40 + rnd() * 80;
    streaks += `<path d="M${x.toFixed(0)} ${y.toFixed(0)} q${(w / 2).toFixed(0)} -10 ${w.toFixed(0)} 0" fill="none" stroke="${rnd() < 0.5 ? '#E8B878' : '#8C5A2B'}" stroke-width="${(3 + rnd() * 4).toFixed(1)}" stroke-linecap="round" opacity="0.6"/>`;
    // copia spostata per far combaciare i bordi
    streaks += `<path d="M${(x - S).toFixed(0)} ${y.toFixed(0)} q${(w / 2).toFixed(0)} -10 ${w.toFixed(0)} 0" fill="none" stroke="#E8B878" stroke-width="3" stroke-linecap="round" opacity="0.4"/>`;
  }
  const body = `<rect width="${S}" height="${S}" fill="#B9773C"/>${streaks}`;
  return { width: S, height: S, body };
}

/** Coppa: calice d'oro egizio con fascia di lapislazzuli e un piccolo sole. */
export function trophySvg() {
  const gold = css(PALETTE.oro);
  const s = `stroke="${LINE}" stroke-width="2.6" stroke-linejoin="round"`;
  const body = `
  <defs><linearGradient id="coppa" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#FFE08A"/><stop offset="0.55" stop-color="${gold}"/><stop offset="1" stop-color="#A86A0C"/>
  </linearGradient></defs>
  <path d="M9 10 Q1 10 2 18 Q4 27 14 28" fill="none" stroke="${LINE}" stroke-width="6" stroke-linecap="round"/>
  <path d="M9 10 Q1 10 2 18 Q4 27 14 28" fill="none" stroke="${gold}" stroke-width="3" stroke-linecap="round"/>
  <path d="M43 10 Q51 10 50 18 Q48 27 38 28" fill="none" stroke="${LINE}" stroke-width="6" stroke-linecap="round"/>
  <path d="M43 10 Q51 10 50 18 Q48 27 38 28" fill="none" stroke="${gold}" stroke-width="3" stroke-linecap="round"/>
  <path d="M8 5 L44 5 Q44 30 26 36 Q8 30 8 5 Z" fill="url(#coppa)" ${s}/>
  <rect x="8" y="9" width="36" height="6" fill="${css(PALETTE.lapislazzuli)}" stroke="${LINE}" stroke-width="1.6"/>
  <circle cx="26" cy="23" r="5" fill="${css(PALETTE.rossoDeserto)}" stroke="${LINE}" stroke-width="1.6"/>
  <rect x="22" y="35" width="8" height="8" fill="url(#coppa)" ${s}/>
  <path d="M14 50 L38 50 L35 42 L17 42 Z" fill="url(#coppa)" ${s}/>
  <path d="M13 9 Q13 22 19 28" fill="none" stroke="#FFF1C1" stroke-width="2.4" stroke-linecap="round"/>`;
  return { width: 52, height: 54, body };
}
