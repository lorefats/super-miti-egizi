import Phaser from 'phaser';
import { TEX } from '../art';
import { PALETTE, css } from '../art/palette';
import { FONT_FAMILY } from '../config';
import { CHRISTMAS_REWARDS, SNOWBALLS } from '../data/natale';
import { SaveManager } from '../save/SaveManager';
import { createGoldButton } from './GoldButton';
import { screenSize } from './fitScreen';

const PANEL_W = 760;
const PANEL_H = 520;
const DEPTH = 5000;

/**
 * Schermata "Evento di Natale" (GAME_DESIGN.md, sezione 14): palle di neve raccolte, i premi lungo la strada
 * (quelli presi hanno la spunta) e quante palle di neve mancano al prossimo.
 */
export function showChristmasPanel(scene: Phaser.Scene): void {
  const { width: W, height: H } = screenSize(scene);
  const parts: Phaser.GameObjects.GameObject[] = [];
  const text = (x: number, y: number, t: string, size: number, color = '#FFFFFF', stroke = 0) =>
    scene.add
      .text(x, y, t, {
        fontFamily: FONT_FAMILY,
        fontSize: `${size}px`,
        color,
        align: 'center',
        stroke: css(PALETTE.bluNotte),
        strokeThickness: stroke,
      })
      .setOrigin(0.5);

  const dim = scene.add.rectangle(0, 0, W, H, PALETTE.bluNotte, 0.7).setOrigin(0).setDepth(DEPTH).setInteractive();
  parts.push(dim);
  const box = scene.add.container(W / 2, H / 2).setDepth(DEPTH + 1);
  parts.push(box);

  // cornice verde e rossa
  const bg = scene.add.graphics();
  bg.fillStyle(0x1b5e3a, 1).fillRoundedRect(-PANEL_W / 2, -PANEL_H / 2, PANEL_W, PANEL_H, 28);
  bg.lineStyle(7, PALETTE.oro, 1).strokeRoundedRect(-PANEL_W / 2, -PANEL_H / 2, PANEL_W, PANEL_H, 28);
  bg.lineStyle(3, 0xd62f3a, 1).strokeRoundedRect(-PANEL_W / 2 + 14, -PANEL_H / 2 + 14, PANEL_W - 28, PANEL_H - 28, 20);
  box.add(bg);
  box.add(scene.add.image(-PANEL_W / 2 + 60, -PANEL_H / 2 + 56, TEX.fioccoIcona).setScale(0.8));
  box.add(scene.add.image(PANEL_W / 2 - 60, -PANEL_H / 2 + 56, TEX.fioccoIcona).setScale(0.8));
  box.add(text(0, -PANEL_H / 2 + 52, 'Evento di Natale', 46, css(PALETTE.oro), 9));
  box.add(text(0, -PANEL_H / 2 + 98, 'fino al 6 gennaio', 22, '#BFEAFF'));

  // quante palle di neve ho
  const have = SaveManager.getSnowballs();
  const next = CHRISTMAS_REWARDS.find((r) => !SaveManager.isChristmasPrizeClaimed(r.snowballs));
  box.add(scene.add.image(-70, -110, TEX.pallaNeve).setScale(1.8));
  box.add(text(-30, -110, String(have), 52, '#FFFFFF', 8).setOrigin(0, 0.5));

  // la strada dei premi: una barra con una tappa per premio
  const barY = 0;
  const left = -PANEL_W / 2 + 80;
  const right = PANEL_W / 2 - 80;
  const max = CHRISTMAS_REWARDS[CHRISTMAS_REWARDS.length - 1].snowballs;
  const xOf = (n: number) => left + ((right - left) * Math.min(n, max)) / max;
  const bar = scene.add.graphics();
  bar.fillStyle(PALETTE.bluNotte, 0.8).fillRoundedRect(left - 10, barY - 12, right - left + 20, 24, 12);
  bar.fillStyle(0xbfeaff, 1).fillRoundedRect(left - 6, barY - 8, Math.max(16, xOf(have) - left + 12), 16, 8);
  box.add(bar);
  for (const r of CHRISTMAS_REWARDS) {
    const x = xOf(r.snowballs);
    const taken = SaveManager.isChristmasPrizeClaimed(r.snowballs);
    const gift = scene.add.image(x, barY - 4, TEX.regalo).setScale(0.62).setOrigin(0.5, 0.8);
    if (taken) gift.setAlpha(0.55);
    box.add(gift);
    if (taken) {
      const tick = scene.add.graphics();
      tick.fillStyle(PALETTE.verdeNilo, 1).fillCircle(x + 22, barY - 40, 15);
      tick.lineStyle(3, PALETTE.bluNotte, 1).strokeCircle(x + 22, barY - 40, 15);
      tick.lineStyle(4, 0xffffff, 1).beginPath().moveTo(x + 15, barY - 40).lineTo(x + 20, barY - 34).lineTo(x + 30, barY - 47).strokePath();
      box.add(tick);
    } else if (r === next) {
      // il prossimo premio saltella
      scene.tweens.add({ targets: gift, y: barY - 14, duration: 450, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
    box.add(text(x, barY + 36, String(r.snowballs), 26, taken ? '#9BE8B5' : '#FFFFFF', 5));
  }

  // cosa manca e come si fa
  const missing = next ? next.snowballs - have : 0;
  const status = next
    ? `Ne mancano ${missing} per il prossimo regalo:\nun dio ancora bloccato, a sorpresa!`
    : 'Hai preso tutti i regali di Natale. Bravissimo!';
  box.add(text(0, 112, status, 28, '#FFFFFF', 6));
  box.add(
    text(
      0,
      178,
      `Raccogli le palle di neve nella Valle Innevata (Solo e Duo).\nOgni regalo rotto ne ha una, e chi vince ne prende ${SNOWBALLS.victoryBonus} in più!`,
      20,
      '#BFEAFF',
    ),
  );

  // neve che cade sopra la finestra
  const snow = scene.add.particles(0, 0, TEX.fiocco, {
    x: { min: W / 2 - PANEL_W / 2, max: W / 2 + PANEL_W / 2 },
    y: H / 2 - PANEL_H / 2,
    speedY: { min: 30, max: 70 },
    speedX: { min: -12, max: 12 },
    scale: { min: 0.35, max: 0.9 },
    alpha: { start: 0.9, end: 0.2 },
    lifespan: (PANEL_H / 50) * 1000,
    frequency: 140,
  });
  snow.setDepth(DEPTH + 2);
  parts.push(snow);

  const close = createGoldButton(scene, W / 2, H / 2 + PANEL_H / 2 + 6, 'Chiudi', () => {
    for (const p of parts) p.destroy();
  }, 220, 70, 34);
  close.setDepth(DEPTH + 3);
  parts.push(close);

  box.setScale(0.7).setAlpha(0);
  scene.tweens.add({ targets: box, scale: 1, alpha: 1, duration: 220, ease: 'Back.out' });
}
