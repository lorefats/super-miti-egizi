import Phaser from 'phaser';
import { BOT_FLEE_HEALTH, BOT_RECOVER_HEALTH, BOT_STORM, BOT_TACTICS, type BotLevel } from '../data/bots';
import { BLIND } from '../data/combat';
import type { Combat, Damageable } from '../entities/Combat';
import type { Player } from '../entities/Player';
import { BotCombat } from './BotCombat';
import type { StormCircle } from '../entities/Storm';
import { Steering } from './Steering';

type Mode = 'tempesta' | 'scappa' | 'nascondi' | 'combatti' | 'baule' | 'gioiello' | 'esplora' | 'segui';

/** Cosa sa un bot della mappa. */
export interface BotWorld {
  width: number;
  height: number;
  /**
   * Se per andare da (fx, fy) a (tx, ty) bisogna passare da una porta (es. piramide grande),
   * restituisce il punto verso cui andare prima; altrimenti null.
   */
  routeVia?(fx: number, fy: number, tx: number, ty: number): { x: number; y: number } | null;
  /** La tempesta (fuori dal cerchio sicuro si perde vita). */
  storm?(): { zone: StormCircle; next: StormCircle | null; moving: boolean };
  /** Centro del cespuglio più vicino entro maxDist, oppure null. */
  nearestBush?(x: number, y: number, maxDist: number): { x: number; y: number } | null;
  /** Gioiello a terra più vicino entro maxDist, oppure null. */
  nearestGem?(x: number, y: number, maxDist: number): { x: number; y: number } | null;
  /** Compagno di squadra da non lasciare solo (Duo), oppure null. */
  teammate?(): Damageable | null;
  /** Entro quanti pixel restare vicino al compagno quando non si combatte. */
  stayClose?: number;
}

/**
 * Il "cervello" di un bot in Battaglia (sezione 11 di GAME_DESIGN.md), in ordine di priorità:
 * 1. nella tempesta → verso la zona sicura (e intanto colpisce chi ha a tiro)
 * 2. poca vita → scappa e si nasconde nei cespugli, a meno che convenga finire il nemico
 * 3. nemico in vista → combatte
 * 4. in squadra → non si allontana dal compagno
 * 5. altrimenti → gioielli e bauli più vicini, poi esplora
 * Come combatte (mira, distanza, schivate, super) lo sa BotCombat.
 */
export class BotBrain {
  private mode: Mode = 'esplora';
  private thinkTimer = 0;
  private target: Damageable | null = null;
  private readonly skills: BotCombat;
  private readonly goal = new Phaser.Math.Vector2();
  private readonly wanted = new Phaser.Math.Vector2();
  private readonly wander = new Phaser.Math.Vector2();
  /** il baule che sta rompendo: da quanto non perde vita; quelli che non riesce a colpire li lascia stare */
  private chestHealth = 0;
  private chestTime = 0;
  private readonly skipped = new WeakSet<Damageable>();
  /** quanto manca al punto verso cui cammina (pixel) */
  private wayLeft = Infinity;
  private readonly steering: Steering;

  constructor(
    private readonly bot: Player,
    private readonly combat: Combat,
    private readonly level: BotLevel,
    private readonly world: BotWorld,
  ) {
    this.skills = new BotCombat(bot, combat, level, () => {
      const mate = world.teammate?.();
      return mate ? [mate] : [];
    });
    this.steering = new Steering(bot, combat);
    this.pickWanderPoint();
    this.thinkTimer = Math.random() * level.thinkSeconds;
  }

  /** Restituisce la direzione in cui il bot vuole camminare (lunghezza 0 o 1). */
  update(dt: number): Phaser.Math.Vector2 {
    const bot = this.bot;
    const skills = this.skills;
    skills.update(dt);
    this.thinkTimer -= dt;
    if (this.thinkTimer <= 0 || (this.target && !this.target.isAlive())) {
      this.thinkTimer = this.level.thinkSeconds;
      this.think();
    }
    const t = this.target;
    this.wanted.set(0, 0);
    this.wayLeft = Infinity;

    switch (this.mode) {
      case 'tempesta':
        // rientra; intanto colpisce chi gli capita a tiro
        this.headTo(this.goal.x, this.goal.y);
        if (t && !skills.useSuper(t)) skills.attack(t);
        break;
      case 'gioiello':
      case 'segui':
        this.headTo(this.goal.x, this.goal.y);
        break;
      case 'nascondi':
        // arrivato nel cespuglio: resta fermo e recupera vita
        if (Phaser.Math.Distance.Between(bot.x, bot.y, this.goal.x, this.goal.y) > 24) this.headTo(this.goal.x, this.goal.y);
        break;
      case 'scappa':
        if (t) {
          this.runFrom(t);
          // i più bravi, mentre scappano, usano la super e tirano indietro qualche colpo
          if (!skills.useSuper(t, this.wanted) && this.level.spacing > 0) skills.attack(t);
        }
        break;
      case 'combatti':
        if (t) {
          this.fight(t);
          if (!skills.useSuper(t)) skills.attack(t);
        }
        break;
      case 'baule':
        if (t) {
          const far = Phaser.Math.Distance.Between(bot.x, bot.y, t.x, t.y) - t.hitRadius > bot.stats.weapon.range * 0.6;
          if (far || skills.wallBefore(t)) this.headTo(t.x, t.y);
          skills.attack(t);
          this.checkChest(t, dt);
        }
        break;
      default:
        // esplora: cammina verso un punto a caso (dentro il cerchio sicuro)
        if (Phaser.Math.Distance.Between(bot.x, bot.y, this.wander.x, this.wander.y) < 60) this.pickWanderPoint();
        this.headTo(this.wander.x, this.wander.y);
    }

    if (this.mode !== 'tempesta' && !bot.isUnderground()) skills.avoidDanger(this.wanted);
    return this.steering.steer(this.wanted, dt, this.wayLeft);
  }

  /** Se il baule non perde vita (non riesce a colpirlo o ad arrivarci) dopo un po' ne cerca un altro. */
  private checkChest(chest: Damageable, dt: number): void {
    const left = chest.healthLeft?.() ?? 0;
    this.chestTime = left === this.chestHealth ? this.chestTime + dt : 0;
    this.chestHealth = left;
    if (this.chestTime > BOT_TACTICS.giveUpChest) {
      this.chestTime = 0;
      this.skipped.add(chest);
      this.think();
    }
  }

  /** Il baule più vicino tra quelli che vede. */
  private nearestChest(sight: number): Damageable | null {
    const bot = this.bot;
    let best: Damageable | null = null;
    let bestDist = Infinity;
    for (const c of this.combat.enemiesInSight(bot.x, bot.y, bot.team, sight, bot.hideout, ['baule'])) {
      const d = Phaser.Math.Distance.Between(bot.x, bot.y, c.x, c.y);
      if (d < bestDist && !this.skipped.has(c) && this.isSafe(c)) {
        best = c;
        bestDist = d;
      }
    }
    return best;
  }

  /** Dove camminare mentre combatte. */
  private fight(t: Damageable): void {
    const refuge = this.skills.refuge;
    // dopo una super che cura o protegge resta lì vicino
    if (refuge && Phaser.Math.Distance.Between(this.bot.x, this.bot.y, refuge.x, refuge.y) > refuge.radius) this.headTo(refuge.x, refuge.y);
    // sotto terra (Khepri) corre dritto verso il nemico per riemergergli addosso;
    // con un muro in mezzo prima bisogna girarci attorno
    else if (this.bot.isUnderground() || this.skills.wallBefore(t)) this.headTo(t.x, t.y);
    else this.skills.stepAround(t, this.wanted);
  }

  /** Scappa lontano da `t`, girando al largo dal bordo della tempesta e della mappa. */
  private runFrom(t: Damageable): void {
    const bot = this.bot;
    const m = BOT_TACTICS.edgeMargin;
    const v = this.wanted.set(bot.x - t.x, bot.y - t.y);
    if (v.lengthSq() < 1) v.set(1, 0);
    v.normalize();
    const zone = this.goodZone();
    if (zone) {
      const d = Phaser.Math.Distance.Between(bot.x, bot.y, zone.x, zone.y);
      const k = 1.5 * Phaser.Math.Clamp((d - (zone.r - m)) / m, 0, 1);
      if (d > 1) v.add({ x: ((zone.x - bot.x) / d) * k, y: ((zone.y - bot.y) / d) * k });
    }
    v.x += 1.5 * (Math.max(0, m - bot.x) - Math.max(0, bot.x - (this.world.width - m))) / m;
    v.y += 1.5 * (Math.max(0, m - bot.y) - Math.max(0, bot.y - (this.world.height - m))) / m;
    // il nemico è proprio dalla parte del centro: gli scivola di fianco
    if (v.lengthSq() < 0.1) v.set(-(bot.y - t.y), bot.x - t.x);
    v.normalize();
  }

  private think(): void {
    const bot = this.bot;
    const lifeFrac = bot.healthFraction();
    // nella tempesta di sabbia si vede solo vicino
    const sight = bot.hasBuff('accecato') ? BLIND.sight : this.level.sightRange;

    // 1) tempesta: rientra verso la zona sicura
    const enemy = this.skills.chooseTarget(sight, this.target) ?? this.skills.whoHitMe();
    const zone = this.goodZone();
    if (zone && !this.isSafe(bot)) {
      this.mode = 'tempesta';
      this.goal.set(zone.x, zone.y);
      this.target = enemy;
      return;
    }

    // 2) poca vita: scappa e nasconditi in un cespuglio (e continua finché non si è ripreso)
    const hiding = this.mode === 'scappa' || this.mode === 'nascondi';
    const weak = lifeFrac < BOT_FLEE_HEALTH || (hiding && lifeFrac < BOT_RECOVER_HEALTH);
    if (weak && !(enemy && this.skills.standsGround(enemy))) {
      const bush = this.world.nearestBush?.(bot.x, bot.y, 800);
      const enemyClose = enemy && Phaser.Math.Distance.Between(bot.x, bot.y, enemy.x, enemy.y) < 180;
      // va al cespuglio solo se non deve passare vicino al nemico
      if (bush && this.isSafe(bush) && !enemyClose && (!enemy || Phaser.Math.Distance.Between(enemy.x, enemy.y, bush.x, bush.y) > Phaser.Math.Distance.Between(bot.x, bot.y, bush.x, bush.y))) {
        this.mode = 'nascondi';
        this.goal.set(bush.x, bush.y);
        this.target = enemy;
        return;
      }
      if (enemy) {
        this.mode = 'scappa';
        this.target = enemy;
        return;
      }
    }

    // 3) nemico in vista: combatti
    if (enemy) {
      if (this.mode !== 'combatti' || this.target !== enemy) this.skills.notice();
      this.mode = 'combatti';
      this.target = enemy;
      return;
    }

    // 4) in squadra: se il compagno è lontano, raggiungilo (si combatte meglio in due)
    const mate = this.world.teammate?.();
    const close = this.world.stayClose ?? 320;
    if (mate && Phaser.Math.Distance.Between(bot.x, bot.y, mate.x, mate.y) > close * (this.mode === 'segui' ? 0.5 : 1)) {
      this.mode = 'segui';
      this.goal.set(mate.x, mate.y);
      this.target = null;
      return;
    }

    // 5) gioielli a terra, poi bauli
    const gem = this.world.nearestGem?.(bot.x, bot.y, sight);
    if (gem && this.isSafe(gem)) {
      this.mode = 'gioiello';
      this.goal.set(gem.x, gem.y);
      this.target = null;
      return;
    }
    const chest = this.nearestChest(sight);
    if (chest) {
      this.mode = 'baule';
      this.target = chest;
      return;
    }

    if (this.mode !== 'esplora') this.pickWanderPoint();
    this.mode = 'esplora';
    this.target = null;
  }

  /** Cammina verso (x, y), passando dalla porta se serve. */
  private headTo(x: number, y: number): void {
    const via = this.world.routeVia?.(this.bot.x, this.bot.y, x, y);
    const p = via ?? { x, y };
    this.wanted.set(p.x - this.bot.x, p.y - this.bot.y);
    this.wayLeft = this.wanted.length();
    this.wanted.normalize();
  }

  /** Il cerchio in cui conviene stare: mentre la tempesta si muove, già quello nuovo. */
  private goodZone(): StormCircle | null {
    const storm = this.world.storm?.();
    if (!storm) return null;
    return storm.moving && storm.next ? storm.next : storm.zone;
  }

  /** Il punto è al sicuro dalla tempesta, con un po' di margine? Quando ha coperto quasi tutto non conta più: si combatte. */
  private isSafe(p: { x: number; y: number }): boolean {
    const zone = this.world.storm?.().zone;
    if (!zone || zone.r < BOT_STORM.ignoreBelow) return true;
    return Phaser.Math.Distance.BetweenPoints(p, zone) < zone.r - stormMargin(zone.r);
  }

  /** Punto a caso dove andare, dentro la mappa e dentro il cerchio sicuro. */
  private pickWanderPoint(): void {
    const m = 200;
    const zone = this.goodZone();
    if (!zone) {
      this.wander.set(Phaser.Math.Between(m, this.world.width - m), Phaser.Math.Between(m, this.world.height - m));
      return;
    }
    const r = zone.r - stormMargin(zone.r) * 2;
    for (let i = 0; i < 10; i++) {
      this.wander.set(
        Phaser.Math.Between(Math.max(m, zone.x - r), Math.min(this.world.width - m, zone.x + r)),
        Phaser.Math.Between(Math.max(m, zone.y - r), Math.min(this.world.height - m, zone.y + r)),
      );
      if (Phaser.Math.Distance.BetweenPoints(this.wander, zone) < r) return;
    }
    this.wander.set(zone.x + Phaser.Math.Between(-80, 80), zone.y + Phaser.Math.Between(-80, 80));
  }
}

/** A quanti pixel dal bordo comincia già a rientrare: meno, quando il cerchio è piccolo. */
function stormMargin(radius: number): number {
  return Math.min(BOT_STORM.margin, radius * BOT_STORM.marginPart);
}
