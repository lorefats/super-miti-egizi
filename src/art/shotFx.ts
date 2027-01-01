import Phaser from 'phaser';
import type { EffectId } from '../data/pass';
import { TEX } from './index';
import { PASS_TEX } from './pass';
import { isOnScreen } from './effects';

/** Effetto dei colpi (premio del primo Pass): cosa vola nella scia e nello scoppio. Solo aspetto: il danno non cambia. */
export interface ShotFx {
  textures: string[];
  /** colori a caso (se mancano: quelli del disegno) */
  tints?: number[];
  scale: number;
}

export const SHOT_FX: Record<EffectId, ShotFx> = {
  'effetto-sabbia': { textures: [TEX.granello, TEX.scintilla], tints: [0xffe08a, 0xf2b632, 0xffffff], scale: 1.5 },
  'effetto-gocce': { textures: [TEX.goccia], scale: 0.9 },
  'effetto-petali': { textures: [PASS_TEX.petalo], scale: 0.9 },
  'effetto-geroglifici': { textures: [TEX.geroglifico0, TEX.geroglifico1, TEX.geroglifico2], scale: 0.6 },
  'effetto-stelle': { textures: [TEX.stellaCielo], tints: [0xffffff, 0x8fe3ff, 0xffe27a, 0xe0a6ff], scale: 2.4 },
};

/** Un pezzetto dell'effetto che si allontana di `spread` pixel e svanisce. */
export function fxBit(scene: Phaser.Scene, fx: ShotFx, x: number, y: number, depth: number, spread: number, seconds: number): Phaser.GameObjects.Image {
  const a = Math.random() * Math.PI * 2;
  const bit = scene.add
    .image(x + Phaser.Math.Between(-6, 6), y + Phaser.Math.Between(-6, 6), Phaser.Utils.Array.GetRandom(fx.textures))
    .setScale(fx.scale * Phaser.Math.FloatBetween(0.7, 1.15))
    .setAngle(Phaser.Math.Between(-40, 40))
    .setDepth(depth);
  if (fx.tints) bit.setTint(Phaser.Utils.Array.GetRandom(fx.tints));
  scene.tweens.add({
    targets: bit,
    x: bit.x + Math.cos(a) * spread,
    y: bit.y + Math.sin(a) * spread,
    scale: 0,
    angle: bit.angle + 120,
    duration: seconds * 1000,
    onComplete: () => bit.destroy(),
  });
  return bit;
}

/** Lo scoppio di pezzetti dove un colpo va a segno. */
export function fxBurst(scene: Phaser.Scene, fx: ShotFx, x: number, y: number, depth: number): void {
  if (!isOnScreen(scene, x, y, 60)) return;
  for (let i = 0; i < 9; i++) fxBit(scene, fx, x, y, depth, Phaser.Math.Between(45, 90), 0.5);
}
