import Phaser from 'phaser';
import { playSfx } from '../audio/Sound';
import { TEX } from '../art';
import { PALETTE } from '../art/palette';
import { AIM_STICK, DEPTH, JOYSTICK, SUPER_BUTTON } from '../config';
import { TUTORIAL } from '../data/tutorial';
import { createGoldButton } from './GoldButton';
import { outlinedText } from './MenuKit';

/** Cosa mostra la manina: il joystick, la mira, il pulsante della super (null = niente manina). */
export type HandHint = 'muovi' | 'mira' | 'super' | null;

/** Punta del dito nel disegno della manina (frazione di larghezza e altezza). */
const FINGERTIP = { x: 38 / 92, y: 6 / 116 };
/** Durata di un giro della manina: tocca, trascina, lascia (secondi). */
const HAND_CYCLE = 1.9;
const DRAG = 72;

/**
 * Le scritte del tutorial: in alto il sarcofago che dice cosa fare, a sinistra i pallini delle prove, a destra "Salta",
 * e una manina che mostra come usare i comandi (sparisce mentre si tocca lo schermo).
 */
export class TutorialGuide {
  private readonly bubble: Phaser.GameObjects.Container;
  private readonly box: Phaser.GameObjects.Graphics;
  private readonly text: Phaser.GameObjects.Text;
  private readonly mascot: Phaser.GameObjects.Image;
  private readonly dots: Phaser.GameObjects.Graphics;
  private readonly skip: Phaser.GameObjects.Container;
  private readonly hand: Phaser.GameObjects.Image;
  private hint: HandHint = null;
  /** verso dove trascina la manina (radianti) */
  handAngle = 0;
  private handTime = 0;
  private idle: number = TUTORIAL.hintSeconds;
  private done = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly total: number,
    onSkip: () => void,
  ) {
    this.box = scene.add.graphics();
    this.mascot = scene.add.image(0, 0, TEX.sarcofagoIcona).setScale(0.95);
    this.text = outlinedText(scene, 0, 0, '', 32);
    this.bubble = scene.add.container(0, 0, [this.box, this.mascot, this.text]).setDepth(DEPTH.ui + 50);
    this.dots = scene.add.graphics().setDepth(DEPTH.ui + 50);
    for (const o of [this.bubble, this.box, this.mascot, this.text, this.dots]) o.setScrollFactor(0);
    this.skip = createGoldButton(scene, 0, 0, 'Salta', onSkip, 150, 58, 28, 'blu').setDepth(DEPTH.ui + 60);
    this.hand = scene.add.image(0, 0, TEX.manina).setOrigin(FINGERTIP.x, FINGERTIP.y).setScrollFactor(0).setDepth(DEPTH.ui + 70).setAlpha(0);
    this.layout();
    scene.scale.on(Phaser.Scale.Events.RESIZE, this.layout, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.scale.off(Phaser.Scale.Events.RESIZE, this.layout, this));
  }

  /** Una nuova frase del sarcofago. */
  say(text: string): void {
    this.text.setText(text);
    this.layout();
    this.scene.tweens.add({ targets: this.bubble, scale: { from: 0.85, to: 1 }, duration: 260, ease: 'Back.out' });
    this.scene.tweens.add({ targets: this.mascot, angle: { from: -14, to: 0 }, duration: 420, ease: 'Back.out' });
    playSfx('click');
  }

  /** Quale comando mostrare con la manina. */
  showHand(hint: HandHint, angle = 0): void {
    this.hint = hint;
    this.handAngle = angle;
    this.handTime = 0;
    this.idle = TUTORIAL.hintSeconds;
  }

  /** Quante prove sono già superate (pallini d'oro). */
  setDone(n: number): void {
    this.done = n;
    this.layout();
  }

  /** Il punto dello schermo è sul pulsante "Salta"? (così la mira non lo prende) */
  covers(x: number, y: number): boolean {
    return Math.abs(x - this.skip.x) < 90 && Math.abs(y - this.skip.y) < 44;
  }

  /** Alla fine restano solo le scritte finali. */
  hide(): void {
    this.hint = null;
    for (const o of [this.bubble, this.dots, this.skip, this.hand]) o.setVisible(false);
  }

  private layout(): void {
    const { width } = this.scene.scale;
    const w = this.text.width + 120;
    const h = Math.max(76, this.text.height + 26);
    this.box.clear();
    this.box.fillStyle(PALETTE.bluNotte, 0.88).fillRoundedRect(-w / 2, -h / 2, w, h, 24);
    this.box.lineStyle(4, PALETTE.oro, 1).strokeRoundedRect(-w / 2, -h / 2, w, h, 24);
    this.mascot.setPosition(-w / 2 + 44, 0);
    this.text.setPosition(32, 0);
    this.bubble.setPosition(width / 2, 14 + h / 2);
    this.dots.clear();
    for (let i = 0; i < this.total; i++) {
      const x = 38 + i * 36;
      const y = 46;
      this.dots.fillStyle(PALETTE.bluNotte, 0.9).fillCircle(x, y, 15);
      this.dots.fillStyle(i < this.done ? PALETTE.oro : 0x5b6b95, 1).fillCircle(x, y, 10);
    }
    this.skip.setPosition(width - 96, 46);
  }

  /** Da chiamare ogni fotogramma: muove la manina. */
  update(dt: number): void {
    const touching = this.scene.input.manager.pointers.some((p) => p.isDown);
    this.idle = touching ? 0 : this.idle + dt;
    if (!this.hint || this.idle < TUTORIAL.hintSeconds) {
      this.hand.setAlpha(Math.max(0, this.hand.alpha - dt * 6));
      this.handTime = 0;
      return;
    }
    this.handTime = (this.handTime + dt) % HAND_CYCLE;
    const { width, height } = this.scene.scale;
    const start =
      this.hint === 'muovi'
        ? { x: JOYSTICK.margin + JOYSTICK.radius, y: height - JOYSTICK.margin - JOYSTICK.radius }
        : this.hint === 'mira'
          ? { x: width - AIM_STICK.margin - AIM_STICK.radius, y: height - AIM_STICK.margin - AIM_STICK.radius }
          : { x: width - SUPER_BUTTON.right, y: height - SUPER_BUTTON.bottom };
    // tocca (0,3 s), trascina (fino a 1,1 s), resta un attimo, lascia
    const t = this.handTime;
    const drag = Phaser.Math.Easing.Sine.InOut(Phaser.Math.Clamp((t - 0.35) / 0.75, 0, 1));
    const pressed = t > 0.25 && t < 1.4;
    this.hand.setPosition(start.x + Math.cos(this.handAngle) * DRAG * drag, start.y + Math.sin(this.handAngle) * DRAG * drag);
    this.hand.setScale(pressed ? 0.92 : 1.05).setAngle(-8);
    this.hand.setAlpha(Math.min(1, t / 0.2, (HAND_CYCLE - t) / 0.3));
  }
}
