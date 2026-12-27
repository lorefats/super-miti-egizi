import type Phaser from 'phaser';
import { TEX, characterTexture } from '../art';
import type { Look } from '../data/skins';

/** Quanta parte del disegno di un dio è la testa, partendo dall'alto. */
const HEAD_PART = 0.5;

/** La testa di un dio (la parte alta del suo disegno), grande circa `size` pixel e centrata in (x, y). */
export function addHead(scene: Phaser.Scene, x: number, y: number, characterId: string, look: Look, size: number): Phaser.GameObjects.Image {
  const key = characterTexture(characterId, look);
  const img = scene.add.image(x, y, scene.textures.exists(key) ? key : TEX.sagomaDio);
  const headHeight = img.height * HEAD_PART;
  return img
    .setCrop(0, 0, img.width, headHeight)
    .setOrigin(0.5, HEAD_PART / 2)
    .setScale(Math.min((size - 2) / headHeight, (size + 8) / img.width));
}
