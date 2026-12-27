import Phaser from 'phaser';
import { TEX } from '../art';
import type { MapData } from '../data/maps';
import { STORM } from '../data/match';

/** Profondità della tempesta: sopra la mappa e i personaggi, sotto barre della vita e interfaccia. */
const STORM_DEPTH = 40000;

/** Un cerchio sicuro. */
export interface StormCircle {
  x: number;
  y: number;
  r: number;
}

/** Una tappa: dopo un po' di calma la tempesta si stringe fino a questo cerchio. */
export interface StormStop extends StormCircle {
  waitSeconds: number;
  shrinkSeconds: number;
}

/** Il primo cerchio: copre tutta la mappa. */
export function firstCircle(map: MapData): StormCircle {
  const { x, y } = map.stormCenter ?? { x: map.width / 2, y: map.height / 2 };
  const r = Math.hypot(Math.max(x, map.width - x), Math.max(y, map.height - y));
  return { x, y, r: Math.ceil(r) };
}

/**
 * Sceglie a caso i centri dei cerchi di questa partita, uno per tappa. Ogni cerchio sta tutto dentro quello prima, e
 * l'ultimo si chiude in un punto dove si può combattere (`isGood`: niente muri né acqua).
 */
export function pickStormCenters(map: MapData, isGood: (x: number, y: number) => boolean): [number, number][] {
  const somewhere = (c: { x: number; y: number }, r: number) => {
    const angle = Math.random() * Math.PI * 2;
    const d = Math.sqrt(Math.random()) * r;
    return { x: Math.round(c.x + Math.cos(angle) * d), y: Math.round(c.y + Math.sin(angle) * d) };
  };
  let from = firstCircle(map);
  let end = { x: from.x, y: from.y };
  for (let i = 0; i < 80; i++) {
    const p = somewhere(from, STORM.endDrift);
    if (!isGood(p.x, p.y)) continue;
    end = p;
    break;
  }
  return STORM.steps.map(({ radius }) => {
    // quanto si può spostare restando nel cerchio di prima; se non trova di meglio va dritto verso il punto finale
    const room = from.r - radius;
    const toEnd = Phaser.Math.Distance.BetweenPoints(from, end);
    const k = toEnd > room ? room / toEnd : 1;
    let c = { x: Math.round(from.x + (end.x - from.x) * k), y: Math.round(from.y + (end.y - from.y) * k) };
    for (let i = 0; i < 40 && radius > 0; i++) {
      const p = somewhere(from, Math.min(room, STORM.endDrift));
      if (Phaser.Math.Distance.BetweenPoints(p, end) > radius * 0.8) continue;
      c = p;
      break;
    }
    from = { ...c, r: radius };
    return [c.x, c.y];
  });
}

/** Le tappe della partita, con i centri scelti da `pickStormCenters` (con gli amici li manda il capo stanza). */
export function stormStops(map: MapData, centers: readonly [number, number][] = []): StormStop[] {
  const mid = firstCircle(map);
  return STORM.steps.map(({ radius, ...times }, i) => {
    const [x, y] = centers[i] ?? [mid.x, mid.y];
    return { x, y, r: radius, ...times };
  });
}

/**
 * Tempesta di sabbia: tutto ciò che è fuori dal cerchio sicuro è coperto da sabbia che vortica.
 * Si stringe a tappe: un po' di calma, poi si muove verso il cerchio dopo.
 */
export class Storm {
  /** il cerchio sicuro in questo momento, e quello della prossima tappa (null = non si muove più) */
  readonly zone: StormCircle;
  next: StormCircle | null = null;
  /** si sta stringendo? */
  moving = false;
  /** secondi che mancano a quando comincia a stringersi (o, se si sta stringendo, a quando si ferma) */
  secondsLeft = 0;
  /** da quanti secondi ha coperto tutto (0 = c'è ancora un posto sicuro) */
  closedSeconds = 0;
  private elapsed = 0;
  private readonly sand: Phaser.GameObjects.TileSprite;
  private readonly maskShape: Phaser.GameObjects.Graphics;
  private readonly edge: Phaser.GameObjects.Graphics;

  constructor(
    scene: Phaser.Scene,
    map: { width: number; height: number },
    private readonly start: StormCircle,
    private readonly stops: readonly StormStop[],
  ) {
    this.zone = { ...start };
    // un po' più grande della mappa, così copre anche i bordi
    this.sand = scene.add
      .tileSprite(-400, -400, map.width + 800, map.height + 800, TEX.tempesta)
      .setOrigin(0)
      .setAlpha(0.72)
      .setDepth(STORM_DEPTH);
    this.maskShape = scene.make.graphics({}, false);
    const mask = this.maskShape.createGeometryMask();
    mask.setInvertAlpha(true); // la sabbia si vede FUORI dal cerchio
    this.sand.setMask(mask);
    this.edge = scene.add.graphics().setDepth(STORM_DEPTH + 1);
    this.locate();
    this.redraw();
  }

  /** Secondi passati dall'inizio (quanto si è già stretta). */
  get secondsElapsed(): number {
    return this.elapsed;
  }

  /** Multiplayer: si mette al passo con la tempesta del capo stanza (se è indietro o avanti di un attimo). */
  syncElapsed(seconds: number): void {
    if (Math.abs(seconds - this.elapsed) > 0.25) this.elapsed = seconds;
  }

  /** Vita che toglie ogni secondo a chi è fuori dal cerchio. Quando ha coperto tutto fa sempre più male. */
  get damage(): number {
    return STORM.damagePerSecond + STORM.closedExtraDamage * this.closedSeconds;
  }

  /** Il punto è dentro la tempesta (cioè fuori dal cerchio sicuro)? */
  isInside(x: number, y: number): boolean {
    return Phaser.Math.Distance.Between(x, y, this.zone.x, this.zone.y) >= this.zone.r;
  }

  /** `view` = la parte di mappa che si vede sullo schermo. */
  update(dt: number, view: Phaser.Geom.Rectangle): void {
    this.elapsed += dt;
    this.locate();
    // se lo schermo è tutto dentro il cerchio sicuro, la tempesta non si vede: niente da disegnare
    const { x, y, r } = this.zone;
    const far = Math.max(
      Phaser.Math.Distance.Between(x, y, view.x, view.y),
      Phaser.Math.Distance.Between(x, y, view.right, view.y),
      Phaser.Math.Distance.Between(x, y, view.x, view.bottom),
      Phaser.Math.Distance.Between(x, y, view.right, view.bottom),
    );
    const visible = far > r - 20;
    this.sand.setVisible(visible);
    this.edge.setVisible(visible);
    if (!visible) return;
    // il vento muove la sabbia
    this.sand.tilePositionX += dt * 90;
    this.sand.tilePositionY += dt * 25;
    this.redraw();
  }

  /** Dov'è il cerchio dopo `elapsed` secondi: dipende solo dal tempo, così è uguale su tutti i telefoni. */
  private locate(): void {
    let t = this.elapsed;
    let from = this.start;
    for (const stop of this.stops) {
      this.next = stop;
      this.moving = t >= stop.waitSeconds;
      if (!this.moving) {
        this.secondsLeft = stop.waitSeconds - t;
        this.setZone(from, from, 0);
        return;
      }
      t -= stop.waitSeconds;
      if (t < stop.shrinkSeconds) {
        this.secondsLeft = stop.shrinkSeconds - t;
        this.setZone(from, stop, t / stop.shrinkSeconds);
        return;
      }
      t -= stop.shrinkSeconds;
      from = stop;
    }
    this.next = null;
    this.moving = false;
    this.secondsLeft = 0;
    this.setZone(from, from, 0);
    this.closedSeconds = from.r > 0 ? 0 : t;
  }

  private setZone(a: StormCircle, b: StormCircle, k: number): void {
    this.zone.x = Phaser.Math.Linear(a.x, b.x, k);
    this.zone.y = Phaser.Math.Linear(a.y, b.y, k);
    this.zone.r = Phaser.Math.Linear(a.r, b.r, k);
  }

  private redraw(): void {
    const { x, y, r } = this.zone;
    this.maskShape.clear().fillStyle(0xffffff).fillCircle(x, y, r);
    this.edge.clear();
    if (r < 5) return;
    this.edge.lineStyle(14, 0x8c5a2b, 0.55).strokeCircle(x, y, r);
    this.edge.lineStyle(4, 0xffe0a8, 0.9).strokeCircle(x, y, r - 4);
  }
}
