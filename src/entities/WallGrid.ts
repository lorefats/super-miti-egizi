import Phaser from 'phaser';

/** Lato di una casella (pixel). */
const CELL = 240;

/**
 * I muri della mappa divisi in caselle: per sapere se un punto o una linea tocca un muro si guardano solo quelli
 * vicini. Proiettili e bot lo chiedono centinaia di volte al secondo.
 */
export class WallGrid {
  private readonly cells = new Map<number, Phaser.Geom.Rectangle[]>();
  private count = -1;
  private last: Phaser.GameObjects.GameObject | undefined;
  private readonly circle = new Phaser.Geom.Circle();
  private readonly line = new Phaser.Geom.Line();

  constructor(private readonly group: Phaser.Physics.Arcade.StaticGroup) {}

  /** Il cerchio (x, y, r) tocca un muro? */
  touchesCircle(x: number, y: number, r: number): boolean {
    this.circle.setTo(x, y, r);
    return this.search(x - r, y - r, x + r, y + r, (box) => Phaser.Geom.Intersects.CircleToRectangle(this.circle, box));
  }

  /** Tra (x1, y1) e (x2, y2) c'è un muro in mezzo? */
  crossesLine(x1: number, y1: number, x2: number, y2: number): boolean {
    this.line.setTo(x1, y1, x2, y2);
    return this.search(Math.min(x1, x2), Math.min(y1, y2), Math.max(x1, x2), Math.max(y1, y2), (box) =>
      Phaser.Geom.Intersects.LineToRectangle(this.line, box),
    );
  }

  private search(x1: number, y1: number, x2: number, y2: number, hit: (box: Phaser.Geom.Rectangle) => boolean): boolean {
    this.refresh();
    const right = Math.floor(x2 / CELL);
    const bottom = Math.floor(y2 / CELL);
    for (let cx = Math.floor(x1 / CELL); cx <= right; cx++) {
      for (let cy = Math.floor(y1 / CELL); cy <= bottom; cy++) {
        const boxes = this.cells.get(key(cx, cy));
        if (boxes) for (const b of boxes) if (hit(b)) return true;
      }
    }
    return false;
  }

  /** I muri possono cambiare (le rocce di Geb spuntano e rientrano): se è successo, si rifanno le caselle. */
  private refresh(): void {
    const walls = this.group.getChildren();
    const last = walls[walls.length - 1];
    if (walls.length === this.count && last === this.last) return;
    this.count = walls.length;
    this.last = last;
    this.cells.clear();
    for (const wall of walls) {
      const body = (wall as Phaser.GameObjects.Zone).body as Phaser.Physics.Arcade.StaticBody | null;
      if (!body) continue;
      const box = new Phaser.Geom.Rectangle(body.x, body.y, body.width, body.height);
      for (let cx = Math.floor(box.x / CELL); cx <= Math.floor(box.right / CELL); cx++) {
        for (let cy = Math.floor(box.y / CELL); cy <= Math.floor(box.bottom / CELL); cy++) {
          const k = key(cx, cy);
          const list = this.cells.get(k);
          if (list) list.push(box);
          else this.cells.set(k, [box]);
        }
      }
    }
  }
}

/** Una casella, anche un po' fuori dalla mappa (numeri negativi). */
function key(cx: number, cy: number): number {
  return (cx + 100) * 10000 + cy + 100;
}
