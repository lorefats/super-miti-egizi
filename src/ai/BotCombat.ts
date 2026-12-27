import Phaser from 'phaser';
import { BOT_TACTICS as T, type BotLevel } from '../data/bots';
import { shotSeconds, shotWidth } from '../data/characters';
import type { Combat, Damageable, DamageableKind, Hazard, Shot } from '../entities/Combat';
import type { Player } from '../entities/Player';

const FIGHTERS: DamageableKind[] = ['personaggio', 'bersaglio'];

/** Dove un bot resta volentieri dopo la sua super (campo che cura, cupola, obelisco). */
interface Refuge {
  x: number;
  y: number;
  radius: number;
  seconds: number;
}

/**
 * Come combatte un bot, in Battaglia e nel Calcio: sceglie il bersaglio, tiene la distanza giusta per la sua arma,
 * mira (anche in anticipo), schiva, e usa la super per quello a cui serve. Quanto è bravo lo dice il suo livello.
 * Dove andare quando non combatte lo decide il suo cervello (BotBrain, SoccerBrain).
 */
export class BotCombat {
  refuge: Refuge | null = null;
  /** secondi prima di poter attaccare di nuovo: il suo "tempo di reazione" */
  private wait: number;
  private clock = 0;
  private strafeSign = 1;
  private strafeTimer = 0;
  /** ha deciso di tenere la super per il momento giusto? (ci pensa a ogni carica) */
  private wise = false;
  private wasReady = false;
  private dodgeWait = 0;
  private dodgeTime = 0;
  private readonly dodgeDir = new Phaser.Math.Vector2();
  /** colpi già visti, e per ogni zona pericolosa da quando comincia a uscirne (Infinity = non ci fa caso) */
  private readonly seenShots = new WeakSet<Shot>();
  private readonly leaveAt = new WeakMap<Hazard, number>();
  private readonly aimed = { angle: 0, distance: 0 };

  /** `mates` = i compagni di squadra (li cura con la super, se la sua cura). */
  constructor(
    private readonly bot: Player,
    private readonly combat: Combat,
    private readonly level: BotLevel,
    private readonly mates: () => readonly Damageable[],
  ) {
    this.wait = this.randomPause();
  }

  /** Da chiamare a ogni fotogramma, prima del resto. */
  update(dt: number): void {
    this.clock += dt;
    this.wait -= dt;
    this.strafeTimer -= dt;
    if (this.strafeTimer <= 0) {
      this.strafeTimer = Phaser.Math.FloatBetween(...T.strafeSeconds);
      this.strafeSign = Math.random() < 0.5 ? -1 : 1;
    }
    if (this.refuge && (this.refuge.seconds -= dt) <= 0) this.refuge = null;
    const ready = this.bot.superCharge >= 1;
    if (ready && !this.wasReady) this.wise = Math.random() < this.level.superSense;
    this.wasReady = ready;

    if (this.dodgeTime > 0) this.dodgeTime -= dt;
    if (this.dodgeWait > 0) {
      this.dodgeWait -= dt;
      if (this.dodgeWait <= 0) this.dodgeTime = T.dodgeSeconds;
    }
    for (const s of this.combat.shots) if (s.team !== this.bot.team && !this.seenShots.has(s)) this.watch(s);
  }

  // ------------------------------------------------------------------ bersaglio e distanza

  /** Il bersaglio migliore fra i nemici che vede: vicino e, per i bot più bravi, anche con poca vita. */
  chooseTarget(sight: number, current: Damageable | null, interest?: (d: Damageable) => number): Damageable | null {
    const bot = this.bot;
    let best: Damageable | null = null;
    let bestScore = Infinity;
    for (const e of this.combat.enemiesInSight(bot.x, bot.y, bot.team, sight, bot.hideout, FIGHTERS, bot.seesAll())) {
      let score = Math.max(0, this.distance(e) - e.hitRadius) + T.reachMargin;
      score *= 1 - this.level.focusWeak * (1 - lifeOf(e));
      if (e === current) score *= T.keepTarget;
      if (!e.healthFraction) score *= T.helperInterest;
      if (this.wallBefore(e)) score *= T.behindWall;
      if (interest) score /= interest(e);
      if (score < bestScore) {
        bestScore = score;
        best = e;
      }
    }
    return best;
  }

  /** Chi l'ha appena colpito, anche se è troppo lontano per vederlo. Chi è nascosto resta un mistero. */
  whoHitMe(): Damageable | null {
    const who = this.bot.lastAttacker;
    return who && this.bot.sinceHit < T.rememberHit && who.isTargetable() && !who.hideout ? who : null;
  }

  /** Si è accorto adesso di un nemico: gli serve un attimo prima di attaccare. */
  notice(): void {
    this.wait = Math.max(this.wait, this.level.reactionSeconds + this.randomPause() / 2);
  }

  /** C'è un muro in mezzo che ferma i suoi colpi? (chi tira a parabola ci passa sopra) */
  wallBefore(t: Damageable): boolean {
    const bot = this.bot;
    const w = bot.stats.weapon;
    if (w.kind === 'lancio') return false;
    // fin dove il colpo tocca il bersaglio (un muro appena dietro non conta)
    const k = Math.max(0, 1 - t.hitRadius / Math.max(1, this.distance(t)));
    const x = bot.x + (t.x - bot.x) * k;
    const y = bot.y + (t.y - bot.y) * k;
    return this.combat.shotBlocked(bot.x, bot.y, x, y, shotWidth(w));
  }

  /** Mette in `out` dove camminare mentre combatte contro `t`: alla distanza giusta, girandogli attorno. */
  stepAround(t: Damageable, out: Phaser.Math.Vector2): void {
    const bot = this.bot;
    const dist = this.distance(t);
    // uno sopra l'altro: una direzione vale l'altra, basta staccarsi
    const ux = dist < 1 ? this.strafeSign : (t.x - bot.x) / dist;
    const uy = dist < 1 ? 0 : (t.y - bot.y) / dist;
    const gap = dist - t.hitRadius - this.rightDistance(t);
    let toward = 0.15;
    let around = 1;
    if (gap > T.spacingBand) {
      toward = 1;
      around = t.shoots ? T.zigzag * this.level.spacing : 0;
    } else if (dist < T.tooClose || (gap < -T.spacingBand && this.level.spacing > 0)) {
      toward = -1;
      around = 0.6;
    }
    around *= this.strafeSign;
    out.set(ux * toward - uy * around, uy * toward + ux * around).normalize();
  }

  /** La distanza giusta da `t`: se si può, dove i propri colpi arrivano e i suoi no. */
  private rightDistance(t: Damageable): number {
    const w = this.bot.stats.weapon;
    const near = w.range * T.nearSpacing;
    const sniper = !!w.params.farBonus;
    const far = w.range * (sniper ? T.sniperSpacing : T.farSpacing);
    const outOfReach = (t.reach ?? 0) + T.reachMargin;
    let right = near;
    if (sniper) right = far;
    else if (far > outOfReach) right = (Math.max(near, outOfReach) + far) / 2;
    // colpi finiti: un passo indietro mentre si ricaricano
    if (this.bot.ammo < 1 && outOfReach < T.stepBackWithin) right = Math.max(right, outOfReach);
    return Phaser.Math.Linear(near, right, this.level.spacing);
  }

  // ------------------------------------------------------------------ attacco

  /** Attacca `t` se è a tiro. */
  attack(t: Damageable): boolean {
    const bot = this.bot;
    if (this.wait > 0 || !bot.canAttack()) return false;
    const w = bot.stats.weapon;
    const chest = t.kind === 'baule';
    const a = this.aim(t, T.windupSeconds + shotSeconds(w, this.distance(t)), chest ? 0 : 1);
    if (a.distance - t.hitRadius > w.range * T.attackReach || this.wallBefore(t)) return false;
    if (!bot.tryAttack(a.angle, a.distance)) return false;
    this.wait = chest ? T.chestPause : this.randomPause();
    return true;
  }

  /** Mira dove sarà `t` fra `seconds` (quanto lo sa fare), con il suo errore. */
  private aim(t: Damageable, seconds: number, error: number): { angle: number; distance: number } {
    const bot = this.bot;
    const k = Math.min(seconds, T.maxLeadSeconds) * this.level.lead;
    const x = t.x + (t.motion?.x ?? 0) * k;
    const y = t.y + (t.motion?.y ?? 0) * k;
    const wrong = Phaser.Math.DegToRad(this.level.aimErrorDeg) * error;
    this.aimed.angle = Phaser.Math.Angle.Between(bot.x, bot.y, x, y) + Phaser.Math.FloatBetween(-wrong, wrong);
    this.aimed.distance = Phaser.Math.Distance.Between(bot.x, bot.y, x, y);
    return this.aimed;
  }

  // ------------------------------------------------------------------ super

  /** Usa la super, se è il momento giusto. `escape` = la direzione in cui sta scappando da `t` (null se combatte). */
  useSuper(t: Damageable, escape: Phaser.Math.Vector2 | null = null): boolean {
    if (this.wait > 0 || !this.bot.canUseSuper()) return false;
    const done = this.wise ? this.superForPurpose(t, escape) : this.superAtOnce(t, escape);
    if (done) this.wait = this.randomPause();
    return done;
  }

  /** Chi non ci pensa troppo: la usa contro il primo nemico a portata. */
  private superAtOnce(t: Damageable, escape: Phaser.Math.Vector2 | null): boolean {
    if (escape || this.wallBefore(t) || this.distance(t) > this.bot.stats.super.range * 0.85) return false;
    return this.superAt(t);
  }

  /** Guarda a cosa serve la sua super (`tactic` in data/characters.ts) e la usa solo quando serve. */
  private superForPurpose(t: Damageable, escape: Phaser.Math.Vector2 | null): boolean {
    const bot = this.bot;
    const { tactic, aim, range } = bot.stats.super;
    const dist = this.distance(t);
    const life = bot.healthFraction();
    const open = tactic.overWalls || !this.wallBefore(t);
    const inReach = open && dist >= tactic.near[0] && dist <= tactic.near[1];
    const chased = !!escape && dist < Math.min(tactic.near[1], T.escapeWithin);

    for (const use of tactic.uses) {
      switch (use) {
        case 'attacco':
          if (!escape && inReach && (!tactic.risky || life > T.riskyAbove || life > lifeOf(t))) return this.superAt(t);
          break;
        case 'finale': {
          const prey = this.weakEnough(range * T.attackReach);
          if (prey) return this.superAt(prey);
          break;
        }
        case 'controllo':
        case 'aiutante':
          if (!escape ? inReach : open && (chased || (!!tactic.placeBeyond && dist < T.escapeWithin))) return this.superAt(t, !!escape);
          break;
        case 'cura': {
          const mate = this.mates().find((m) => m.isAlive() && lifeOf(m) < T.healMateBelow && this.distance(m) < range);
          // in linea si cura solo chi viene colpito; a zona o attorno a sé ci si cura anche da soli
          if (aim === 'linea') {
            if (mate && !this.combat.lineBlocked(bot.x, bot.y, mate.x, mate.y)) return this.superAt(mate);
          } else if (dist <= tactic.near[1] || escape) {
            if (life < T.healBelow) return this.cast(0, 0);
            if (mate) return this.superAt(mate);
          }
          break;
        }
        case 'scudo':
          if (t.shoots && life < T.shieldBelow && dist < (t.reach ?? 0) + T.reachMargin) return this.cast(0, 0);
          break;
        case 'scambio': {
          const rich = this.healthiest(tactic.near[1]);
          if (rich && lifeOf(rich) - life > T.swapGain) return this.superAt(rich);
          break;
        }
        case 'fuga':
          if (escape && chased) return this.cast(escape.angle(), range);
          break;
      }
    }
    return false;
  }

  private superAt(t: Damageable, fleeing = false): boolean {
    const { tactic, params } = this.bot.stats.super;
    const flight = params.projectileSpeed ? this.distance(t) / params.projectileSpeed : 0;
    const a = this.aim(t, T.superWindupSeconds + (tactic.delay ?? 0) + flight, T.superAimError);
    let d = a.distance;
    if (tactic.placeWithin) d = Math.min(d, tactic.placeWithin);
    if (fleeing && tactic.placeBeyond) d = Math.max(d, tactic.placeBeyond);
    return this.cast(a.angle, d);
  }

  private cast(angle: number, distance: number): boolean {
    const bot = this.bot;
    const { tactic, params } = bot.stats.super;
    if (!bot.tryUseSuper(angle, distance)) return false;
    if (tactic.stay) {
      const d = Math.min(distance, bot.stats.super.range);
      this.refuge = { x: bot.x + Math.cos(angle) * d, y: bot.y + Math.sin(angle) * d, radius: tactic.stay, seconds: params.seconds };
    }
    return true;
  }

  /** Un nemico che la super può sconfiggere in un colpo. */
  private weakEnough(maxDist: number): Damageable | null {
    const damage = this.bot.scaledDamage(this.bot.stats.super.params.damage ?? 0);
    return this.inSight(maxDist).find((e) => (e.healthLeft?.() ?? Infinity) <= damage) ?? null;
  }

  private healthiest(maxDist: number): Damageable | null {
    return this.inSight(maxDist).sort((a, b) => lifeOf(b) - lifeOf(a))[0] ?? null;
  }

  private inSight(maxDist: number): Damageable[] {
    const bot = this.bot;
    return this.combat
      .enemiesInSight(bot.x, bot.y, bot.team, maxDist, bot.hideout, FIGHTERS, bot.seesAll())
      .filter((e) => e.healthFraction);
  }

  // ------------------------------------------------------------------ scappare e schivare

  /** Con poca vita: meglio restare a combattere? Sì se il nemico è quasi sconfitto, o è troppo vicino e più debole. */
  standsGround(t: Damageable): boolean {
    const bot = this.bot;
    if (this.refuge) return true;
    if (this.level.focusWeak <= 0 || bot.ammo < 1) return false;
    if ((t.healthLeft?.() ?? Infinity) <= bot.attackDamage()) return true;
    return this.distance(t) < T.corneredWithin && lifeOf(t) < bot.healthFraction();
  }

  /** Se deve schivare un colpo o uscire da una zona pericolosa, mette in `out` da che parte andare. */
  avoidDanger(out: Phaser.Math.Vector2): boolean {
    const bot = this.bot;
    if (this.dodgeTime > 0) {
      out.copy(this.dodgeDir);
      return true;
    }
    for (const h of this.combat.hazards) {
      if (h.team === bot.team || Phaser.Math.Distance.Between(bot.x, bot.y, h.x, h.y) > h.radius) continue;
      let at = this.leaveAt.get(h);
      if (at === undefined) {
        at = Math.random() < this.level.dodge * T.leaveDanger ? this.clock + this.level.reactionSeconds : Infinity;
        this.leaveAt.set(h, at);
      }
      if (this.clock < at) continue;
      out.set(bot.x - h.x, bot.y - h.y);
      if (out.lengthSq() < 1) out.set(1, 0);
      out.normalize();
      return true;
    }
    return false;
  }

  /** Un colpo che vola: se gli sta venendo addosso decide (una volta sola) se provare a schivarlo. */
  private watch(s: Shot): void {
    const bot = this.bot;
    const cos = Math.cos(s.heading);
    const sin = Math.sin(s.heading);
    const dx = bot.x - s.x;
    const dy = bot.y - s.y;
    const ahead = dx * cos + dy * sin;
    if (ahead <= 0 || ahead > Math.min(s.reachLeft, T.shotSight)) return;
    // di quanto passerebbe di lato
    const side = dy * cos - dx * sin;
    if (Math.abs(side) > s.hitSize + bot.hitRadius + T.dodgeMargin) return;
    this.seenShots.add(s);
    if (ahead / s.speed <= this.level.reactionSeconds || Math.random() >= this.level.dodge) return;
    const sign = side < 0 ? -1 : 1;
    this.dodgeDir.set(-sin * sign, cos * sign);
    this.dodgeWait = this.level.reactionSeconds;
  }

  private distance(t: { x: number; y: number }): number {
    return Phaser.Math.Distance.Between(this.bot.x, this.bot.y, t.x, t.y);
  }

  private randomPause(): number {
    return Phaser.Math.FloatBetween(...this.level.attackPause);
  }
}

/** Vita rimasta (0-1). Golem, obelischi e bersagli contano come pieni. */
function lifeOf(d: Damageable): number {
  return d.healthFraction?.() ?? 1;
}
