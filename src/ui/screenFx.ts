import type Phaser from 'phaser';
import { SCREEN_FLASH_ALPHA } from '../config';
import { SaveManager } from '../save/SaveManager';

// Lampi e scosse a tutto schermo: passano TUTTI da qui, così "Meno lampi" nelle Impostazioni li spegne.

/** Lampo di colore che svanisce in `ms` millisecondi (mai del tutto coprente: non deve abbagliare). */
export function flashScreen(scene: Phaser.Scene, ms: number, r: number, g: number, b: number): void {
  if (SaveManager.getSettings().lessFlashes) return;
  const cam = scene.cameras.main;
  if (cam.flashEffect.isRunning) return;
  cam.flashEffect.alpha = SCREEN_FLASH_ALPHA;
  cam.flash(ms, r, g, b);
}

/** Lo schermo trema per `ms` millisecondi. */
export function shakeScreen(scene: Phaser.Scene, ms: number, strength: number): void {
  if (SaveManager.getSettings().lessFlashes) return;
  scene.cameras.main.shake(ms, strength);
}
