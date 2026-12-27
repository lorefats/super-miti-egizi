import Phaser from 'phaser';
import { playSfx, vibrate } from '../audio/Sound';
import { DEPTH, FONT_FAMILY } from '../config';
import { PALETTE, css } from '../art/palette';
import { createGoldButton } from './GoldButton';

/** Un pulsante sotto la scritta finale. */
export interface EndChoice {
  label: string;
  /** la scelta principale è d'oro, l'altra blu */
  tone: 'oro' | 'blu';
  onPress: () => void;
}

/**
 * Scritta grande di fine partita ("VITTORIA!" / "Sconfitto — 4° posto"), prima dei Risultati. Con `choices` sotto ci
 * sono anche dei pulsanti. Restituisce la funzione per toglierla.
 */
export function showEndOverlay(scene: Phaser.Scene, title: string, victory: boolean, choices: EndChoice[] = []): () => void {
  const dim = scene.add
    .rectangle(0, 0, 10, 10, PALETTE.bluNotte, 0.6)
    .setOrigin(0)
    .setScrollFactor(0)
    .setDepth(DEPTH.ui + 100)
    .setAlpha(0);
  // blocca i tocchi sotto la scritta
  dim.setInteractive();

  const titleText = scene.add
    .text(0, 0, title, {
      fontFamily: FONT_FAMILY,
      fontSize: victory ? '110px' : '76px',
      color: victory ? css(PALETTE.oro) : '#FFFFFF',
      stroke: css(PALETTE.bluNotte),
      strokeThickness: 12,
      shadow: { offsetX: 0, offsetY: 8, color: victory ? css(PALETTE.oroOmbra) : '#000000', fill: true, stroke: true },
      align: 'center',
    })
    .setOrigin(0.5)
    .setScale(0.3)
    .setScrollFactor(0)
    .setDepth(DEPTH.ui + 101);
  const buttons = choices.map((c) => createGoldButton(scene, 0, 0, c.label, c.onPress, 400, 88, 38, c.tone).setDepth(DEPTH.ui + 101).setAlpha(0));

  const layout = () => {
    const { width, height } = scene.scale;
    dim.setSize(width, height);
    dim.input?.hitArea.setSize(width, height);
    titleText.setPosition(width / 2, height * (choices.length ? 0.4 : 0.5));
    buttons.forEach((b, i) => b.setPosition(width / 2 + (i - (choices.length - 1) / 2) * 440, height * 0.66));
  };
  layout();
  const forget = () => scene.scale.off(Phaser.Scale.Events.RESIZE, layout);
  scene.scale.on(Phaser.Scale.Events.RESIZE, layout);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, forget);

  playSfx(victory ? 'victory' : 'lose');
  if (victory) vibrate('victory');
  scene.tweens.add({ targets: dim, alpha: 1, duration: 250 });
  scene.tweens.add({ targets: titleText, scale: 1, duration: 450, ease: 'Back.out' });
  if (buttons.length) scene.tweens.add({ targets: buttons, alpha: 1, delay: 350, duration: 200 });

  return () => {
    forget();
    scene.events.off(Phaser.Scenes.Events.SHUTDOWN, forget);
    const all = [dim, titleText, ...buttons];
    scene.tweens.killTweensOf(all);
    for (const o of [dim, ...buttons]) o.disableInteractive();
    scene.tweens.add({ targets: all, alpha: 0, duration: 200, onComplete: () => all.forEach((o) => o.destroy()) });
  };
}
