import Phaser from 'phaser';
import { TEX } from '../art';
import { SKIN_ART, type SkinShotArt } from '../art/skins';
import { isOnScreen } from '../art/effects';
import { fxBit } from '../art/shotFx';
import type { SkinId } from '../data/skins';
import type { Combat, Damageable, Shot } from './Combat';

/** Ogni quanti secondi un colpo con la skin (o con un effetto del Pass) lascia una stellina dietro di sé. */
const SKIN_TRAIL_EVERY = 0.03;

export interface ProjectileOptions {
  owner: Damageable;
  combat: Combat;
  angle: number;
  speed: number;
  range: number;
  /** raggio per colpire (pixel) */
  radius: number;
  /** altezza da terra a cui vola (pixel) */
  height: number;
  texture: string;
  /** Chiamato quando tocca qualcuno (nemico o compagno). `travelled` = pixel percorsi fin lì. */
  onHit: (target: Damageable, x: number, y: number, travelled: number) => void;
  /** Attraversa i bersagli invece di fermarsi al primo (ognuno viene colpito una volta sola). */
  pierce?: boolean;
  /** Quanto gira su sé stesso (radianti al secondo). 0 = vola dritto con la punta in avanti. */
  spin?: number;
  /** Quante volte rimbalza sui muri invece di fermarsi. */
  bounces?: number;
  /** Quanto cresce fino a fine portata (1.2 = +120% di grandezza, anche per colpire). */
  grow?: number;
  /** Boomerang: a fine portata (o contro un muro) torna da chi l'ha lanciato, colpendo di nuovo lungo la strada. */
  boomerang?: boolean;
  /** Curva verso il nemico più vicino entro `range`, girando al massimo di `turnRate` radianti al secondo. */
  homing?: { turnRate: number; range: number };
  /** Bersagli da non toccare (es. chi è già stato colpito dal vaso intero, per le schegge). */
  ignore?: Damageable[];
  /** Chiamato quando finisce (colpito, muro o portata finita). */
  onEnd?: (x: number, y: number) => void;
  /** Disegna la scia ogni fotogramma (da dove è partito fino a dove è ora). */
  drawTrail?: (g: Phaser.GameObjects.Graphics, sx: number, sy: number, x: number, y: number, t: number) => void;
}

/**
 * Qualcosa che vola in linea retta (frecce, bende, palle di fuoco…).
 * Si ferma contro i muri, colpisce il primo personaggio che tocca, o sparisce a fine portata.
 * La posizione (x, y) è a terra: il disegno sta più in alto di `height`.
 */
export class Projectile extends Phaser.GameObjects.Container implements Shot {
  private readonly head: Phaser.GameObjects.Image;
  private readonly shadow: Phaser.GameObjects.Image;
  private readonly trail: Phaser.GameObjects.Graphics | null;
  private readonly startX: number;
  private readonly startY: number;
  private travelled = 0;
  private time = 0;
  private done = false;
  private readonly alreadyHit = new Set<Damageable>();
  heading: number;
  private bouncesLeft: number;
  private returning = false;
  /** Colpo diverso dato da una skin del Sole (solo aspetto). */
  private readonly skinShot: SkinShotArt | undefined;
  private trailTimer = 0;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    private readonly opt: ProjectileOptions,
  ) {
    super(scene, x, y);
    this.startX = x;
    this.startY = y;
    this.heading = opt.angle;
    this.bouncesLeft = opt.bounces ?? 0;
    for (const t of opt.ignore ?? []) this.alreadyHit.add(t);
    this.shadow = scene.add.image(0, 0, TEX.ombra).setScale(0.45);
    this.skinShot = SKIN_ART[opt.owner.variant as SkinId]?.shot;
    this.head = scene.add.image(0, -opt.height, this.skinShot?.textures[opt.texture] ?? opt.texture);
    if (opt.spin === 0) this.head.setRotation(opt.angle);
    this.add([this.shadow, this.head]);
    this.trail = opt.drawTrail ? scene.add.graphics() : null;
    scene.add.existing(this);
    opt.combat.shots.add(this);
  }

  get team(): number {
    return this.opt.owner.team;
  }

  get speed(): number {
    return this.opt.speed;
  }

  get hitSize(): number {
    return this.opt.radius * (1 + (this.opt.grow ?? 0));
  }

  get reachLeft(): number {
    return this.returning ? this.opt.range : this.opt.range - this.travelled;
  }

  preUpdate(_t: number, delta: number): void {
    if (this.done) return;
    const dt = delta / 1000;
    this.time += dt;
    const step = this.opt.speed * dt;
    if (this.returning) {
      // il boomerang torna da chi l'ha lanciato
      const owner = this.opt.owner;
      this.heading = Phaser.Math.Angle.Between(this.x, this.y, owner.x, owner.y);
      if (!owner.isAlive() || Phaser.Math.Distance.Between(this.x, this.y, owner.x, owner.y) < 34 || this.travelled > this.opt.range * 3) {
        this.finish();
        return;
      }
    }
    if (this.opt.homing && !this.returning) {
      const h = this.opt.homing;
      const prey = this.opt.combat.nearestEnemy(this.x, this.y, this.opt.owner.team, h.range, null, ['personaggio', 'bersaglio']);
      if (prey) {
        const want = Phaser.Math.Angle.Between(this.x, this.y, prey.x, prey.y);
        this.heading = Phaser.Math.Angle.RotateTo(this.heading, want, h.turnRate * dt);
        if (this.opt.spin === 0) this.head.setRotation(this.heading);
      }
    }
    const dx = Math.cos(this.heading) * step;
    const dy = Math.sin(this.heading) * step;
    this.x += dx;
    this.y += dy;
    this.travelled += step;
    if (!this.returning && this.bouncesLeft > 0 && this.hitsWall(this.x, this.y)) this.bounce(dx, dy);
    // una cupola dei nemici (Iside) ferma il proiettile
    if (this.opt.combat.shieldedAt(this.x, this.y, this.opt.owner.team)) {
      this.finish();
      return;
    }
    this.head.rotation += dt * (this.opt.spin ?? 14);
    const size = 1 + (this.opt.grow ?? 0) * Math.min(1, this.travelled / this.opt.range);
    if (this.opt.grow) {
      this.head.setScale(size);
      this.head.y = -this.opt.height * size; // una palla che rotola resta appoggiata a terra
      this.shadow.setScale(0.45 * size);
    }
    const radius = this.opt.radius * size;
    this.setDepth(this.y + 1);
    this.trailTimer -= dt;
    if ((this.skinShot || this.opt.owner.shotFx) && this.trailTimer <= 0) {
      this.trailTimer = SKIN_TRAIL_EVERY;
      this.skinSpark(6, 0.32);
    }

    if (this.trail && this.opt.drawTrail) {
      this.trail.clear();
      this.trail.setDepth(Math.max(this.y, this.startY) + 1);
      this.opt.drawTrail(this.trail, this.startX, this.startY - this.opt.height, this.x, this.y - this.opt.height, this.time);
    }

    if (this.opt.pierce) {
      for (const t of this.opt.combat.touchingAll(this.x, this.y, radius, this.opt.owner)) {
        if (this.alreadyHit.has(t)) continue;
        this.alreadyHit.add(t);
        this.opt.onHit(t, this.x, this.y, this.travelled);
      }
    } else {
      const target = this.opt.combat
        .touchingAll(this.x, this.y, radius, this.opt.owner)
        .find((t) => !this.alreadyHit.has(t));
      if (target) {
        this.opt.onHit(target, this.x, this.y, this.travelled);
        this.finish();
        return;
      }
    }
    if (this.returning) return;
    if (this.travelled >= this.opt.range || this.hitsWall(this.x, this.y)) {
      if (this.opt.boomerang) {
        this.returning = true;
        this.alreadyHit.clear(); // al ritorno può colpire di nuovo
      } else this.finish();
    }
  }

  /** Torna indietro di un passo e rimbalza: gira la direzione dal lato del muro che ha toccato. */
  private bounce(dx: number, dy: number): void {
    this.bouncesLeft -= 1;
    this.x -= dx;
    this.y -= dy;
    const hitX = this.hitsWall(this.x + dx, this.y);
    const hitY = this.hitsWall(this.x, this.y + dy);
    if (hitX) this.heading = Math.PI - this.heading;
    if (hitY) this.heading = -this.heading;
    if (!hitX && !hitY) this.heading += Math.PI;
    if (this.opt.spin === 0) this.head.setRotation(this.heading);
  }

  private hitsWall(x: number, y: number): boolean {
    return this.opt.combat.touchesWall(x, y, this.opt.radius * 0.5);
  }

  /** Una stellina colorata della skin (o un pezzetto dell'effetto del Pass), che si allontana di `spread` pixel e svanisce. */
  private skinSpark(spread: number, seconds: number): void {
    const fx = this.opt.owner.shotFx;
    if ((!this.skinShot && !fx) || !isOnScreen(this.scene, this.x, this.y, 60)) return;
    // l'effetto del Pass, se scelto, prende il posto delle stelline della skin
    if (fx) {
      fxBit(this.scene, fx, this.x, this.y + this.head.y, this.y, spread, seconds);
      return;
    }
    if (!this.skinShot) return;
    const s = this.scene.add
      .image(this.x + Phaser.Math.Between(-6, 6), this.y + this.head.y + Phaser.Math.Between(-6, 6), TEX.stellaCielo)
      .setTint(Phaser.Utils.Array.GetRandom(this.skinShot.trail))
      .setScale(Phaser.Math.FloatBetween(1.4, 2.4))
      .setDepth(this.y);
    const a = Math.random() * Math.PI * 2;
    this.scene.tweens.add({
      targets: s,
      x: s.x + Math.cos(a) * spread,
      y: s.y + Math.sin(a) * spread,
      scale: 0,
      angle: 120,
      duration: seconds * 1000,
      onComplete: () => s.destroy(),
    });
  }

  private finish(): void {
    this.done = true;
    this.opt.combat.shots.delete(this);
    if (this.skinShot || this.opt.owner.shotFx) for (let i = 0; i < 10; i++) this.skinSpark(70, 0.45);
    this.opt.onEnd?.(this.x, this.y);
    // la scia si ritira e tutto svanisce
    this.scene.tweens.add({
      targets: [this, ...(this.trail ? [this.trail] : [])],
      alpha: 0,
      duration: 220,
      onComplete: () => {
        this.trail?.destroy();
        this.destroy();
      },
    });
  }
}
