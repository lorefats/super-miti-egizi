import Phaser from 'phaser';
import { DEPTH, HIT_ARROW } from '../config';
import { TEX } from '../art';
import { HIT_EVENT, type Player } from '../entities/Player';

interface Arrow {
  image: Phaser.GameObjects.Image;
  /** da dove è arrivato il colpo */
  x: number;
  y: number;
  /** secondi prima di sparire */
  left: number;
}

/** Frecce rosse attorno al giocatore: dicono da che parte arrivano i colpi, anche da fuori schermo. */
export class HitArrows {
  private readonly arrows: Arrow[] = [];

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly me: Player,
  ) {
    me.on(HIT_EVENT, this.show, this);
    // dopo che il giocatore si è mosso, così la freccia non trema
    scene.events.on(Phaser.Scenes.Events.POST_UPDATE, this.update, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(Phaser.Scenes.Events.POST_UPDATE, this.update, this));
  }

  private angleTo(p: { x: number; y: number }): number {
    return Phaser.Math.Angle.Between(this.me.x, this.me.y, p.x, p.y);
  }

  /** Un colpo da (x, y). Se da quella parte c'è già una freccia, si riaccende quella. */
  private show(x: number, y: number): void {
    const angle = this.angleTo({ x, y });
    const close = (a: Arrow) => a.left > 0 && Math.abs(Phaser.Math.Angle.Wrap(this.angleTo(a) - angle)) < HIT_ARROW.mergeAngle;
    let arrow = this.arrows.find(close) ?? this.arrows.find((a) => a.left <= 0);
    if (!arrow) {
      arrow = { image: this.scene.add.image(0, 0, TEX.frecciaColpo).setDepth(DEPTH.overhead + 2), x, y, left: 0 };
      this.arrows.push(arrow);
    }
    arrow.x = x;
    arrow.y = y;
    arrow.left = HIT_ARROW.seconds;
  }

  private update(_time: number, delta: number): void {
    for (const a of this.arrows) {
      if (a.left <= 0) continue;
      a.left = this.me.isAlive() ? a.left - delta / 1000 : 0;
      a.image.setVisible(a.left > 0);
      if (a.left <= 0) continue;
      const angle = this.angleTo(a);
      // appena accesa è più grande, poi si calma e svanisce
      const fresh = Math.max(0, 1 - (HIT_ARROW.seconds - a.left) / HIT_ARROW.popSeconds);
      a.image
        .setPosition(this.me.x + Math.cos(angle) * HIT_ARROW.distance, this.me.y - HIT_ARROW.chest + Math.sin(angle) * HIT_ARROW.distance)
        .setRotation(angle)
        .setScale(0.8 + 0.35 * fresh)
        .setAlpha(Math.min(1, a.left / HIT_ARROW.fadeSeconds));
    }
  }
}
