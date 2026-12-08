import Phaser from 'phaser';
import { playSfxAt } from '../audio/Sound';
import { TEX } from '../art';

/**
 * Evento di Natale: una palla di neve a terra nella Valle Innevata. Saltella piano e brilla;
 * la raccoglie solo il giocatore passandoci sopra (i bot no).
 */
export class Snowball extends Phaser.GameObjects.Container {
  private readonly icon: Phaser.GameObjects.Image;
  private taken = false;

  /** (x, y) = dove sta; se c'è `from` salta fuori da lì (da un regalo appena aperto). */
  constructor(scene: Phaser.Scene, x: number, y: number, from?: { x: number; y: number }) {
    super(scene, x, y);
    const shadow = scene.add.image(0, 0, TEX.ombra).setScale(0.4);
    const glow = scene.add.image(0, -18, TEX.bagliore).setScale(0.4).setTint(0xbfeaff).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.5);
    this.icon = scene.add.image(0, -18, TEX.pallaNeve);
    this.add([shadow, glow, this.icon]);
    this.setDepth(y);
    scene.add.existing(this);

    if (from) {
      this.setPosition(from.x, from.y);
      scene.tweens.add({ targets: this, x, y, duration: 420, ease: 'Linear' });
      scene.tweens.add({ targets: this.icon, y: { from: -18, to: -80 }, duration: 210, yoyo: true, ease: 'Quad.out' });
    }
    scene.tweens.add({ targets: this.icon, scale: { from: 0.95, to: 1.08 }, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.inOut', delay: Math.random() * 800 });
    scene.tweens.add({ targets: glow, alpha: { from: 0.3, to: 0.7 }, duration: 900, yoyo: true, repeat: -1 });
  }

  get isTaken(): boolean {
    return this.taken;
  }

  /** Raccolta: vola verso il giocatore e sparisce. */
  pick(byX: number, byY: number): void {
    this.taken = true;
    playSfxAt(this.scene, this.x, this.y, 'gem');
    this.scene.tweens.killTweensOf([this, this.icon]);
    this.scene.tweens.add({
      targets: this,
      x: byX,
      y: byY - 60,
      scale: 0.4,
      alpha: 0,
      duration: 220,
      ease: 'Quad.in',
      onComplete: () => this.destroy(),
    });
  }
}
