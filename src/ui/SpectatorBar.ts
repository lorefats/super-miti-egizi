import Phaser from 'phaser';
import { DEPTH, FONT_FAMILY } from '../config';
import { PALETTE } from '../art/palette';
import type { Player } from '../entities/Player';
import { createGoldButton } from './GoldButton';
import { addHead } from './heads';
import { arrowButton } from './MenuKit';

export interface SpectatorOptions {
  /** cambia chi si guarda: 1 = il prossimo, -1 = quello prima */
  onChange: (step: 1 | -1) => void;
  /** esce dalla partita (null = non può: il capo stanza deve restare finché giocano gli amici) */
  onExit: (() => void) | null;
}

const WIDTH = 330;
const HEIGHT = 64;

/** In basso, quando si guarda la partita dopo la sconfitta: chi si sta seguendo, due frecce per cambiare e "Esci". */
export class SpectatorBar {
  private readonly box: Phaser.GameObjects.Container;
  private readonly name: Phaser.GameObjects.Text;
  private readonly exit: Phaser.GameObjects.Container | null;
  private head: Phaser.GameObjects.Image | null = null;

  constructor(
    private readonly scene: Phaser.Scene,
    opt: SpectatorOptions,
  ) {
    const g = scene.add.graphics();
    g.fillStyle(PALETTE.bluNotte, 0.8).fillRoundedRect(-WIDTH / 2, -HEIGHT / 2, WIDTH, HEIGHT, 18);
    this.name = scene.add.text(26, 0, '', { fontFamily: FONT_FAMILY, fontSize: '26px', color: '#FFFFFF' }).setOrigin(0.5);
    const arrows = ([-1, 1] as const).map((dir) => arrowButton(scene, dir * (WIDTH / 2 + 50), 0, dir, () => opt.onChange(dir)).setScrollFactor(0, 0, true));
    this.box = scene.add
      .container(0, 0, [g, this.name, ...arrows])
      .setScrollFactor(0)
      .setDepth(DEPTH.ui + 20);
    this.exit = opt.onExit && createGoldButton(scene, 0, 0, 'Esci', opt.onExit, 180, 72, 36).setDepth(DEPTH.ui + 20);
    this.layout();
    scene.scale.on(Phaser.Scale.Events.RESIZE, this.layout, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.scale.off(Phaser.Scale.Events.RESIZE, this.layout, this));
  }

  /** Mostra il nome e la testa di chi si sta guardando. */
  setTarget(p: Player): void {
    this.name.setText(p.displayName.replace(' (amico)', ''));
    this.head?.destroy();
    this.head = addHead(this.scene, -WIDTH / 2 + 44, 0, p.stats.id, p.variant, HEIGHT);
    this.box.add(this.head);
    this.scene.tweens.add({ targets: this.name, scale: { from: 1.25, to: 1 }, duration: 200, ease: 'Back.out' });
  }

  private layout(): void {
    const { width, height } = this.scene.scale;
    this.box.setPosition(width / 2, height - 58);
    this.exit?.setPosition(width - 120, height - 62);
  }
}
