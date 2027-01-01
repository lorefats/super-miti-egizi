import Phaser from 'phaser';
import { TEX } from '../art';
import { PALETTE, css } from '../art/palette';
import { FONT_FAMILY } from '../config';
import { SaveManager } from '../save/SaveManager';
import { createGoldButton } from './GoldButton';
import { outlinedText } from './MenuKit';
import { screenSize } from './fitScreen';

const PANEL_W = 820;
const PANEL_H = 570;
const ROW_H = 104;
const DEPTH = 5000;

/** "Missioni di oggi": le tre missioni con quanto manca e il premio (la spunta verde se è già arrivato). */
export function showMissionsPanel(scene: Phaser.Scene): void {
  const { width: W, height: H } = screenSize(scene);
  const dim = scene.add.rectangle(0, 0, W, H, PALETTE.bluNotte, 0.65).setOrigin(0).setDepth(DEPTH).setInteractive();
  const box = scene.add.container(W / 2, H / 2).setDepth(DEPTH + 1);
  const text = (x: number, y: number, t: string, size: number, color = '#FFFFFF') =>
    scene.add.text(x, y, t, { fontFamily: FONT_FAMILY, fontSize: `${size}px`, color, align: 'center' }).setOrigin(0.5);

  const g = scene.add.graphics();
  g.fillStyle(PALETTE.lapislazzuli, 1).fillRoundedRect(-PANEL_W / 2, -PANEL_H / 2, PANEL_W, PANEL_H, 26);
  g.lineStyle(6, PALETTE.oro, 1).strokeRoundedRect(-PANEL_W / 2, -PANEL_H / 2, PANEL_W, PANEL_H, 26);
  box.add([g, outlinedText(scene, 0, -PANEL_H / 2 + 46, 'Missioni di oggi', 42, css(PALETTE.oro))]);

  const left = -PANEL_W / 2 + 30;
  const rowW = PANEL_W - 60;
  SaveManager.getMissions().forEach(({ mission, progress }, i) => {
    const y = -PANEL_H / 2 + 134 + i * (ROW_H + 8);
    const done = progress >= mission.target;
    g.fillStyle(PALETTE.bluNotte, 0.7).fillRoundedRect(left, y - ROW_H / 2, rowW, ROW_H, 18);
    if (done) g.lineStyle(4, PALETTE.verdeNilo, 1).strokeRoundedRect(left, y - ROW_H / 2, rowW, ROW_H, 18);
    box.add(text(left + 24, y - 20, mission.text, 28).setOrigin(0, 0.5));
    // barra di quanto manca
    const barW = 420;
    g.fillStyle(0x4a5578, 1).fillRoundedRect(left + 24, y + 12, barW, 22, 11);
    if (progress > 0) g.fillStyle(done ? PALETTE.verdeNilo : PALETTE.oro, 1).fillRoundedRect(left + 24, y + 12, Math.max(22, (barW * progress) / mission.target), 22, 11);
    const n = (v: number) => v.toLocaleString('it-IT');
    box.add(text(left + 24 + barW + 14, y + 22, `${n(progress)} / ${n(mission.target)}`, 22, '#B9C4E8').setOrigin(0, 0.5));
    // premio
    const px = left + rowW - 66;
    box.add(scene.add.image(px, y - 16, TEX.scarabeo).setScale(0.85).setAlpha(done ? 0.5 : 1));
    box.add(text(px, y + 30, done ? 'Preso!' : `+${mission.scarabs}`, 26, done ? '#7CF08A' : css(PALETTE.oro)));
  });
  box.add(text(0, PANEL_H / 2 - 118, 'Il premio arriva da solo. Domani ce ne sono altre tre!', 22, '#DCE4FF'));
  box.add(createGoldButton(scene, 0, PANEL_H / 2 - 52, 'Chiudi', () => {
    dim.destroy();
    box.destroy();
  }, 240, 68, 34));

  box.setScale(0.7).setAlpha(0);
  scene.tweens.add({ targets: box, scale: 1, alpha: 1, duration: 200, ease: 'Back.out' });
}
