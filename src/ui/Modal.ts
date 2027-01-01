import Phaser from 'phaser';
import { PALETTE } from '../art/palette';
import { makePressable } from './MenuKit';
import { screenSize } from './fitScreen';

/** Una finestra sopra la schermata: `root` è tutto (da distruggere per chiudere), `box` il riquadro centrato in cui disegnare. */
export interface Modal {
  root: Phaser.GameObjects.Container;
  box: Phaser.GameObjects.Container;
}

/** Riquadro sopra uno sfondo scuro che ferma i tocchi. `onOutside` = si è toccato fuori. */
export function openModal(scene: Phaser.Scene, w: number, h: number, border: number, onOutside: () => void): Modal {
  const { width: W, height: H } = screenSize(scene);
  const root = scene.add.container(0, 0).setDepth(100);
  const shade = scene.add.rectangle(0, 0, W, H, 0x050914, 0.75).setOrigin(0).setInteractive();
  shade.on('pointerup', onOutside);
  const box = scene.add.container(W / 2, H / 2 + 12);
  root.add([shade, box]);
  box.add(scene.add.rectangle(0, 0, w, h, 0, 0).setInteractive());
  const g = scene.add.graphics();
  g.fillStyle(PALETTE.bluNotte, 1).fillRoundedRect(-w / 2, -h / 2, w, h, 28);
  g.lineStyle(6, border, 1).strokeRoundedRect(-w / 2, -h / 2, w, h, 28);
  box.add(g);
  box.setScale(0.85).setAlpha(0);
  scene.tweens.add({ targets: box, scale: 1, alpha: 1, duration: 200, ease: 'Back.out' });
  return { root, box };
}

/** La X rossa per chiudere, nell'angolo in alto a destra di un riquadro largo `w` e alto `h`. */
export function addCloseButton(scene: Phaser.Scene, box: Phaser.GameObjects.Container, w: number, h: number, onClose: () => void): void {
  const close = scene.add.container(w / 2 - 14, -h / 2 + 14);
  const g = scene.add.graphics();
  g.fillStyle(PALETTE.rossoDeserto, 1).fillCircle(0, 0, 30).lineStyle(4, PALETTE.bluNotte, 1).strokeCircle(0, 0, 30);
  g.lineStyle(7, 0xffffff, 1).beginPath().moveTo(-10, -10).lineTo(10, 10).moveTo(10, -10).lineTo(-10, 10).strokePath();
  close.add(g);
  makePressable(close, 74, 74, onClose);
  box.add(close);
}
