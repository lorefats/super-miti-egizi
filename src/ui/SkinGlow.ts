import Phaser from 'phaser';
import { TEX } from '../art';
import { SKIN_ART, SKIN_TEX, type SkinGlowArt } from '../art/skins';
import type { Look, SkinId } from '../data/skins';

const SPARKS = 5;

/** Luce attorno a chi ha una skin d'Oro o del Sole: un alone dietro al corpo e stelline che gli girano attorno. */
export class SkinGlow {
  private readonly halo: Phaser.GameObjects.Image;
  private readonly sparks: Phaser.GameObjects.Image[] = [];

  /** Da chiamare subito dopo aver messo l'ombra nel contenitore: così l'alone resta dietro al corpo. */
  static create(scene: Phaser.Scene, holder: Phaser.GameObjects.Container, look: Look): SkinGlow | null {
    const glow = SKIN_ART[look as SkinId]?.glow;
    return glow ? new SkinGlow(scene, holder, glow) : null;
  }

  private constructor(scene: Phaser.Scene, private readonly holder: Phaser.GameObjects.Container, art: SkinGlowArt) {
    this.halo = scene.add.image(0, -78, SKIN_TEX.alone).setTint(art.color);
    holder.add(this.halo);
    for (let i = 0; i < SPARKS; i++) this.sparks.push(scene.add.image(0, 0, TEX.stellaCielo).setTint(art.sparks));
    holder.add(this.sparks);
    this.update(0);
  }

  /** Mette le stelline davanti al corpo (da chiamare quando il personaggio è completo). */
  sparksToFront(): this {
    for (const s of this.sparks) this.holder.bringToTop(s);
    return this;
  }

  /** `t` = secondi, `visible` = si vede il corpo?, `dy` = di quanto il corpo è sollevato. */
  update(t: number, visible = true, dy = 0): void {
    const pulse = Math.sin(t * 2.6);
    this.halo.setVisible(visible).setY(-78 + dy).setScale(1.05 + pulse * 0.07, 1.3 + pulse * 0.07).setAlpha(0.7 + pulse * 0.12);
    this.sparks.forEach((s, i) => {
      // salgono girando attorno al corpo e ricominciano dal basso
      const k = (t * 0.35 + i / SPARKS) % 1;
      const a = t * 1.8 + (i * Math.PI * 2) / SPARKS;
      s.setVisible(visible)
        .setPosition(Math.cos(a) * 50, -10 - k * 150 + dy)
        .setScale(1.5 * Math.sin(k * Math.PI))
        .setRotation(t * 2 + i);
    });
  }

  hide(): void {
    this.update(0, false);
  }
}
