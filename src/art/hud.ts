import { PALETTE, css } from './palette';

// Simboli che si vedono sopra la partita (sezione 19 del GAME_DESIGN).

const LINE = css(PALETTE.bluNotte);
const GOLD = css(PALETTE.oro);
const GOLD_DARK = css(PALETTE.oroOmbra);
const RED = css(PALETTE.rossoDeserto);

/** Freccia rossa che dice da che parte arriva un colpo. Punta a destra; il lato curvo guarda il giocatore. */
export function hitArrowSvg() {
  return {
    width: 60,
    height: 104,
    body: `
    <path d="M10 8 Q26 52 10 96 Q34 80 54 52 Q34 24 10 8 Z" fill="${RED}" stroke="#FFF3E0" stroke-width="5" stroke-linejoin="round"/>
    <path d="M10 8 Q26 52 10 96 Q34 80 54 52 Q34 24 10 8 Z" fill="none" stroke="${LINE}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M26 34 Q34 42 42 52 Q34 62 26 70" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>`,
  };
}

/** Uno scoppio a otto punte: quanto danno hai fatto. */
export function burstSvg() {
  const star = (r1: number, r2: number) =>
    Array.from({ length: 16 }, (_, i) => {
      const r = i % 2 ? r2 : r1;
      const a = (i / 16) * Math.PI * 2 - Math.PI / 2;
      return `${(26 + Math.cos(a) * r).toFixed(1)},${(26 + Math.sin(a) * r).toFixed(1)}`;
    }).join(' ');
  return {
    width: 52,
    height: 52,
    body: `
    <polygon points="${star(23, 13)}" fill="${RED}" stroke="${LINE}" stroke-width="2.6" stroke-linejoin="round"/>
    <polygon points="${star(13, 7)}" fill="${GOLD}"/>`,
  };
}

/** Due khopesh (le spade ricurve egizie) incrociate: quanti avversari hai sconfitto. */
export function crossedSwordsSvg() {
  const sword = `
    <path d="M10 40 L22 27 Q31 18 27 9 Q38 14 34 26 Q31 33 26 31 L14 44 Z" fill="${GOLD}" stroke="${LINE}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M7 37 L17 47" stroke="${LINE}" stroke-width="8" stroke-linecap="round"/>
    <path d="M7 37 L17 47" stroke="${GOLD_DARK}" stroke-width="4" stroke-linecap="round"/>`;
  return { width: 48, height: 52, body: `<g transform="translate(48 0) scale(-1 1)">${sword}</g>${sword}` };
}
