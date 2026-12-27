import Phaser from 'phaser';
import { DEPTH, GUIDE_ARROW, HIT_ARROW } from '../config';
import { PALETTE } from '../art/palette';

/** Freccia d'oro attorno al giocatore: dice da che parte andare. */
export class GuideArrow {
  private readonly g: Phaser.GameObjects.Graphics;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly me: { x: number; y: number },
  ) {
    this.g = scene.add.graphics().setDepth(DEPTH.overhead + 1).setVisible(false);
    this.g.fillStyle(PALETTE.oro, 1).lineStyle(5, PALETTE.bluNotte, 1);
    this.g.beginPath().moveTo(58, 0).lineTo(0, -34).lineTo(17, 0).lineTo(0, 34).closePath().fillPath().strokePath();
  }

  /** Da chiamare a ogni fotogramma: indica `goal`, oppure sparisce (null). */
  point(goal: { x: number; y: number } | null): void {
    this.g.setVisible(!!goal);
    if (!goal) return;
    const { me } = this;
    const angle = Phaser.Math.Angle.BetweenPoints(me, goal);
    const d = GUIDE_ARROW.distance + Math.sin(this.scene.time.now / 130) * GUIDE_ARROW.swing;
    this.g.setPosition(me.x + Math.cos(angle) * d, me.y - HIT_ARROW.chest + Math.sin(angle) * d).setRotation(angle);
  }
}
