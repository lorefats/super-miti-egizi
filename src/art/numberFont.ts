import type Phaser from 'phaser';
import { FONT_FAMILY } from '../config';
import { PALETTE, css } from './palette';

/** I caratteri dei numeri che saltano fuori in partita (danno, cure), da usare con `scene.add.bitmapText`. */
export const NUMBER_FONT = 'numeri';
/** Altezza dei caratteri e spessore del bordo (pixel). */
export const NUMBER_SIZE = 34;
const BORDER = 7;
const CHARS = [...new Set('0123456789+−% vita')];
/** Spazio in più attorno a ogni carattere: il bordo dai due lati e un po' d'aria. */
const CELL = BORDER * 2 + 2;

/**
 * Disegna una volta sola tutti i caratteri che servono (bianchi con il bordo scuro: il colore si dà con `setTint`).
 * In uno scontro i numeri sono decine: scriverli ogni volta da capo, come un testo normale, sarebbe pesante.
 */
export function createNumberFont(scene: Phaser.Scene): void {
  if (scene.textures.exists(NUMBER_FONT)) return;
  const font = `${NUMBER_SIZE}px ${FONT_FAMILY}`;
  const ruler = document.createElement('canvas').getContext('2d');
  if (!ruler) return;
  ruler.font = font;
  const advances = CHARS.map((c) => Math.ceil(ruler.measureText(c).width));
  const height = Math.ceil(NUMBER_SIZE * 1.2) + BORDER * 2;
  const texture = scene.textures.createCanvas(NUMBER_FONT, advances.reduce((sum, w) => sum + w + CELL, 0), height);
  if (!texture) return;
  const ctx = texture.getContext();
  ctx.font = font;
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = BORDER;
  ctx.strokeStyle = css(PALETTE.bluNotte);
  ctx.fillStyle = '#FFFFFF';

  const chars: Record<number, object> = {};
  let x = 0;
  CHARS.forEach((c, i) => {
    const advance = advances[i];
    const width = advance + BORDER * 2;
    ctx.strokeText(c, x + BORDER, height / 2);
    ctx.fillText(c, x + BORDER, height / 2);
    chars[c.charCodeAt(0)] = {
      x,
      y: 0,
      width,
      height,
      centerX: Math.floor(width / 2),
      centerY: Math.floor(height / 2),
      xOffset: -BORDER,
      yOffset: 0,
      // un po' più larghi del normale: così il bordo di un numero non copre quello prima
      xAdvance: advance + 2,
      data: {},
      kerning: {},
      u0: x / texture.width,
      v0: 0,
      u1: (x + width) / texture.width,
      v1: 1,
    };
    x += advance + CELL;
  });
  texture.refresh();
  scene.cache.bitmapFont.add(NUMBER_FONT, {
    data: { retroFont: false, font: NUMBER_FONT, size: NUMBER_SIZE, lineHeight: height, chars },
    texture: NUMBER_FONT,
    frame: null,
  });
}
