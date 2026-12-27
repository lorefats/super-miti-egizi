import Phaser from 'phaser';
import { DEPTH } from '../config';
import { PALETTE } from '../art/palette';
import type { MapData } from '../data/maps';
import type { StormCircle } from '../entities/Storm';

/** Lato della minimappa sullo schermo (pixel). */
const SIZE = 190;
const MARGIN = 14;

/** Quando il giocatore ci finisce sotto (negli angoli della mappa) diventa trasparente, così lo si vede. */
const FADED = 0.35;
/** Colori dei due cerchi: quello della tempesta adesso e quello della prossima zona sicura. */
const STORM_COLOR = 0xc1440e;
const NEXT_COLOR = 0xffffff;

/** Minimappa in alto a sinistra: zone colorate, acqua, bauli, tempesta, prossima zona sicura e dove sei tu. */
export class Minimap {
  private readonly dyn: Phaser.GameObjects.Graphics;
  private readonly chests: Phaser.GameObjects.Graphics;
  /** tutto quello che la compone, e quanto è trasparente adesso */
  private readonly layers: Phaser.GameObjects.Graphics[];
  private alpha = 1;
  /** quanti pixel della minimappa vale un pixel della mappa */
  private readonly k: number;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly map: MapData,
  ) {
    this.k = SIZE / Math.max(map.width, map.height);
    const k = this.k;
    const bg = scene.add.graphics().setScrollFactor(0).setDepth(DEPTH.ui);
    const ox = MARGIN;
    const oy = MARGIN;
    bg.fillStyle(PALETTE.bluNotte, 0.7).fillRoundedRect(ox - 5, oy - 5, map.width * k + 10, map.height * k + 10, 10);
    bg.fillStyle(PALETTE.sabbia, 1).fillRect(ox, oy, map.width * k, map.height * k);
    for (const z of map.zones ?? []) bg.fillStyle(z.color, 1).fillRect(ox + z.x * k, oy + z.y * k, z.w * k, z.h * k);
    for (const w of map.water ?? []) bg.fillStyle(PALETTE.acquaNilo, 1).fillRect(ox + w.x * k, oy + w.y * k, w.w * k, w.h * k);
    for (const i of map.islands ?? []) bg.fillStyle(0x6fa84a, 1).fillRoundedRect(ox + i.x * k, oy + i.y * k, i.w * k, i.h * k, 2);
    for (const b of map.bridges ?? []) bg.fillStyle(0x9c6b3a, 1).fillRect(ox + b.x * k, oy + b.y * k, Math.max(2, b.w * k), b.h * k);
    for (const p of map.bigPyramids ?? []) {
      bg.fillStyle(0xb88a4e, 1).fillTriangle(ox + (p.x - 450) * k, oy + p.y * k, ox + (p.x + 450) * k, oy + p.y * k, ox + p.x * k, oy + (p.y - 500) * k);
    }
    bg.lineStyle(2, PALETTE.oro, 1).strokeRect(ox, oy, map.width * k, map.height * k);
    this.chests = scene.add.graphics().setScrollFactor(0).setDepth(DEPTH.ui);
    this.dyn = scene.add.graphics().setScrollFactor(0).setDepth(DEPTH.ui + 1);
    // il cerchio della tempesta non deve uscire dal riquadro della minimappa
    const clip = scene.make.graphics({}, false).setScrollFactor(0);
    clip.fillStyle(0xffffff).fillRect(ox, oy, map.width * k, map.height * k);
    this.dyn.setMask(clip.createGeometryMask());
    this.layers = [bg, this.chests, this.dyn];
  }

  /** I bauli ancora interi: quadratini d'oro (da chiamare quando se ne rompe uno). */
  setChests(list: readonly { x: number; y: number }[]): void {
    const g = this.chests.clear();
    for (const c of list) {
      const x = Math.round(MARGIN + c.x * this.k);
      const y = Math.round(MARGIN + c.y * this.k);
      g.fillStyle(PALETTE.bluNotte, 1).fillRect(x - 4, y - 4, 9, 8);
      g.fillStyle(PALETTE.oro, 1).fillRect(x - 3, y - 3, 7, 6);
    }
  }

  /** Disegna la tempesta, la prossima zona sicura e il giocatore (da chiamare ogni fotogramma). */
  update(
    player: { x: number; y: number; alive: boolean },
    storm: { zone: StormCircle; next: StormCircle | null },
    mate: { x: number; y: number } | null = null,
  ): void {
    this.fade(player);
    const k = this.k;
    const g = this.dyn;
    g.clear();
    // i cerchi restano dentro la minimappa
    const { zone, next } = storm;
    if (next) {
      const nx = MARGIN + next.x * k;
      const ny = MARGIN + next.y * k;
      const nr = Math.max(3, next.r * k);
      g.lineStyle(2.5, NEXT_COLOR, 0.95).strokeCircle(nx, ny, nr);
      // chi è fuori vede la strada più corta per entrarci
      const angle = Phaser.Math.Angle.BetweenPoints(next, player);
      if (player.alive && Phaser.Math.Distance.BetweenPoints(next, player) > next.r) {
        g.lineStyle(2, NEXT_COLOR, 0.7).lineBetween(MARGIN + player.x * k, MARGIN + player.y * k, nx + Math.cos(angle) * nr, ny + Math.sin(angle) * nr);
      }
    }
    if (zone.r > 0) g.lineStyle(3, STORM_COLOR, 0.95).strokeCircle(MARGIN + zone.x * k, MARGIN + zone.y * k, zone.r * k);
    if (mate) {
      // il compagno di squadra (Duo): pallino azzurro
      g.fillStyle(PALETTE.bluNotte, 1).fillCircle(MARGIN + mate.x * k, MARGIN + mate.y * k, 5);
      g.fillStyle(PALETTE.turchese, 1).fillCircle(MARGIN + mate.x * k, MARGIN + mate.y * k, 3.5);
    }
    if (player.alive) {
      const px = MARGIN + player.x * k;
      const py = MARGIN + player.y * k;
      g.fillStyle(PALETTE.bluNotte, 1).fillCircle(px, py, 6);
      g.fillStyle(0xffffff, 1).fillCircle(px, py, 4);
    }
  }

  /** Il giocatore è finito sotto la minimappa? Allora la minimappa si fa trasparente (piano, senza scatti). */
  private fade(player: { x: number; y: number; alive: boolean }): void {
    const view = this.scene.cameras.main.worldView;
    // (x, y) sono i piedi: il corpo sta sopra
    const under =
      player.alive && player.x - view.x < MARGIN + this.map.width * this.k + 50 && player.y - view.y < MARGIN + this.map.height * this.k + 170;
    const target = under ? FADED : 1;
    if (this.alpha === target) return;
    this.alpha = Math.abs(this.alpha - target) < 0.02 ? target : Phaser.Math.Linear(this.alpha, target, 0.15);
    for (const l of this.layers) l.setAlpha(this.alpha);
  }
}
