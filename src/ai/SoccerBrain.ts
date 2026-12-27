import Phaser from 'phaser';
import type { BotLevel } from '../data/bots';
import { SOCCER } from '../data/soccer';
import type { Brain } from '../entities/Bot';
import type { Combat, Damageable } from '../entities/Combat';
import type { Player } from '../entities/Player';
import type { SoccerBall } from '../entities/SoccerBall';
import { BotCombat } from './BotCombat';
import { Steering } from './Steering';

/** Cosa sa un bot del campo di calcio. */
export interface SoccerWorld {
  ball: SoccerBall;
  /** Centro della porta in cui segnare / da difendere, per la squadra `team`. */
  attackGoal(team: number): { x: number; y: number };
  ownGoal(team: number): { x: number; y: number };
  /** Altezza dell'apertura della porta (per mirare un po' di lato). */
  goalMouth: number;
  /** Tutti i giocatori in campo. */
  players(): Player[];
  /** Se per andare da (fx, fy) a (tx, ty) bisogna attraversare il fiume: il punto del ponte verso cui andare. */
  bridgeVia(fx: number, fy: number, tx: number, ty: number): { x: number; y: number } | null;
  /** La partita è ferma (dopo un gol)? */
  paused(): boolean;
  /** Gol d'oro: tutti all'attacco, nessuno resta in difesa. */
  allOut(): boolean;
}

type Role = 'palla' | 'difesa' | 'appoggio';

/**
 * Il "cervello" di un bot nel Calcio del Nilo:
 * - con la palla → corre verso la porta, tira quando è vicino; se un nemico lo pressa passa, o la calcia lontano;
 * - palla libera → il compagno più vicino la insegue, uno resta in difesa, uno si smarca avanti;
 * - palla ai nemici → il più vicino attacca chi la porta, uno si mette davanti alla porta;
 * - tiro verso la nostra porta → il compagno messo meglio corre a pararlo;
 * - intanto colpisce i nemici a tiro (prima di tutto chi porta la palla) e usa la super per quello a cui serve.
 * Come combatte (mira, schivate, super) lo sa BotCombat.
 */
export class SoccerBrain implements Brain {
  private thinkTimer = 0;
  private role: Role = 'appoggio';
  private readonly goal = new Phaser.Math.Vector2();
  private readonly wanted = new Phaser.Math.Vector2();
  private readonly out = new Phaser.Math.Vector2();
  private readonly skills: BotCombat;
  private target: Damageable | null = null;
  private holdTime = 0;
  /** secondi che mancano prima di scattare dopo il "VIA!" */
  private startWait: number;
  /** da quanti secondi c'è un tiro da parare: ci mette un attimo ad accorgersene */
  private shotSeen = 0;
  /** di quanto si sposta in alto o in basso quando si smarca (ognuno il suo) */
  private readonly laneY = Phaser.Math.Between(-280, 280);
  private readonly steering: Steering;

  constructor(
    private readonly bot: Player,
    private readonly combat: Combat,
    private readonly level: BotLevel,
    private readonly world: SoccerWorld,
  ) {
    this.thinkTimer = Math.random() * level.thinkSeconds;
    this.skills = new BotCombat(bot, combat, level, () => world.players().filter((p) => p !== bot && p.team === bot.team));
    this.steering = new Steering(bot, combat);
    this.startWait = this.randomStartWait();
  }

  /** Anche i bot ci mettono un attimo a partire, come una persona. */
  private randomStartWait(): number {
    return this.level.reactionSeconds * SOCCER.botStartDelay * Phaser.Math.FloatBetween(0.8, 1.2);
  }

  update(dt: number): Phaser.Math.Vector2 {
    const bot = this.bot;
    if (this.world.paused()) {
      this.startWait = this.randomStartWait();
      return this.out.set(0, 0);
    }
    this.startWait -= dt;
    if (this.startWait > 0) return this.out.set(0, 0);
    this.skills.update(dt);
    this.thinkTimer -= dt;
    if (this.thinkTimer <= 0) {
      this.thinkTimer = this.level.thinkSeconds;
      this.think();
    }
    const ball = this.world.ball;
    if (ball.holder === bot) {
      this.holdTime += dt;
      this.withBall();
      return this.steering.steer(this.wanted, dt);
    }
    this.holdTime = 0;
    const save = this.savePoint();
    this.shotSeen = save ? this.shotSeen + dt : 0;
    if (save) {
      if (this.shotSeen > this.level.reactionSeconds * SOCCER.botSaveDelay) this.headTo(save.x, save.y, 5);
      return this.steering.steer(this.wanted, dt);
    }
    // la palla libera la si insegue sempre (non solo quando si "pensa")
    if (this.role === 'palla' && !ball.holder) this.goal.set(ball.x, ball.y);
    this.headTo(this.goal.x, this.goal.y, 30);
    this.fightNearby();
    // chi corre verso la palla o copre la porta non si sposta per schivare
    if (this.role !== 'palla' && !this.mustCoverGoal()) this.skills.avoidDanger(this.wanted);
    return this.steering.steer(this.wanted, dt);
  }

  /** Un tiro sta andando verso la nostra porta e tocca a me pararlo: il punto dove passerà più vicino a me (se no null). */
  private savePoint(): { x: number; y: number } | null {
    const { ball, goalMouth } = this.world;
    if (ball.holder || ball.speed < SOCCER.botSaveSpeed) return null;
    const own = this.world.ownGoal(this.bot.team);
    const dx = Math.cos(ball.heading);
    const dy = Math.sin(ball.heading);
    const toGoal = (own.x - ball.x) / dx;
    if (toGoal <= 0 || Math.abs(ball.y + dy * toGoal - own.y) > goalMouth * 0.6) return null;
    const pass = (p: { x: number; y: number }) => {
      const along = Phaser.Math.Clamp((p.x - ball.x) * dx + (p.y - ball.y) * dy, 0, toGoal);
      return { x: ball.x + dx * along, y: ball.y + dy * along };
    };
    const missing = (p: Player) => Phaser.Math.Distance.BetweenPoints(p, pass(p));
    const best = this.mates()
      .filter((m) => !m.isHuman)
      .sort((a, b) => missing(a) - missing(b))[0];
    return best === this.bot ? pass(best) : null;
  }

  /** Difendo e la palla (non nostra) è vicina alla nostra porta. */
  private mustCoverGoal(): boolean {
    const { ball } = this.world;
    if (this.role !== 'difesa' || ball.holder?.team === this.bot.team) return false;
    return Phaser.Math.Distance.BetweenPoints(ball, this.world.ownGoal(this.bot.team)) < SOCCER.botStandGround;
  }

  /** I giocatori in piedi della mia squadra (anche io). */
  private mates(): Player[] {
    return this.world.players().filter((p) => p.team === this.bot.team && p.isAlive());
  }

  /** Decide il ruolo e il punto dove andare. */
  private think(): void {
    const bot = this.bot;
    const ball = this.world.ball;
    const reach = Math.max(bot.stats.weapon.range, bot.stats.super.tactic.near[1]);
    const enemy = this.skills.chooseTarget(reach, this.target, (d) => (d === ball.holder ? SOCCER.botHolderInterest : 1));
    if (enemy && enemy !== this.target) this.skills.notice();
    this.target = enemy;
    const mates = this.mates();
    const own = this.world.ownGoal(bot.team);
    const att = this.world.attackGoal(bot.team);
    const dist = (p: { x: number; y: number }, q: { x: number; y: number }) => Phaser.Math.Distance.Between(p.x, p.y, q.x, q.y);
    const holder = ball.holder;
    const enemyBall = !!holder && holder.team !== bot.team;
    // il compagno più vicino alla palla (il giocatore vero conta solo se è proprio lì)
    const chaser = mates
      .filter((m) => !m.isHuman || dist(m, ball) < 160)
      .sort((a, b) => dist(a, ball) - dist(b, ball))[0];
    // il difensore: quello più vicino alla propria porta (se la palla non è dei nemici, prima si pensa a chi la insegue)
    const defender = this.world.allOut()
      ? null
      : mates.filter((m) => !m.isHuman && (enemyBall || m !== chaser)).sort((a, b) => dist(a, own) - dist(b, own))[0];

    if (enemyBall) {
      // palla ai nemici: il difensore si mette davanti alla porta, gli altri vanno a prendersela
      if (bot === defender) this.guardGoal(own, holder);
      else {
        this.role = 'palla';
        this.goal.set(holder.x, holder.y);
      }
      return;
    }
    if (holder) {
      // palla a un compagno: uno resta indietro, gli altri si smarcano verso la porta avversaria
      if (bot === defender && mates.length > 2) this.guardGoal(own, ball);
      else {
        this.role = 'appoggio';
        const ahead = Math.sign(att.x - own.x) * 380;
        const x = Phaser.Math.Clamp(holder.x + ahead, Math.min(own.x, att.x) + 150, Math.max(own.x, att.x) - 150);
        this.goal.set(x, att.y + this.laneY);
      }
      return;
    }
    // palla libera
    if (bot === chaser) {
      this.role = 'palla';
      this.goal.set(ball.x, ball.y);
    } else if (bot === defender) {
      this.guardGoal(own, ball);
    } else {
      this.role = 'appoggio';
      this.goal.set(Phaser.Math.Linear(ball.x, att.x, 0.35), Phaser.Math.Clamp(ball.y + this.laneY, 150, own.y * 2 - 150));
    }
  }

  /** Si mette tra la palla e la propria porta, più vicino alla porta. */
  private guardGoal(own: { x: number; y: number }, from: { x: number; y: number }): void {
    this.role = 'difesa';
    this.goal.set(Phaser.Math.Linear(own.x, from.x, SOCCER.botGuardPart), Phaser.Math.Linear(own.y, from.y, SOCCER.botGuardPart));
  }

  /** Con la palla: verso la porta, tira da vicino, passa se pressato. */
  private withBall(): void {
    const bot = this.bot;
    const ball = this.world.ball;
    const att = this.world.attackGoal(bot.team);
    const d = Phaser.Math.Distance.Between(bot.x, bot.y, att.x, att.y);
    const error = () => Phaser.Math.DegToRad(Phaser.Math.FloatBetween(-this.level.aimErrorDeg, this.level.aimErrorDeg) * 0.5);
    // un attimo di "tempo di reazione" prima di calciare
    const ready = this.holdTime > this.level.attackPause[0] * 0.6;
    if (ready && d < SOCCER.botShootRange && !this.combat.lineBlocked(bot.x, bot.y, att.x, att.y)) {
      const aimY = att.y + Phaser.Math.FloatBetween(-0.3, 0.3) * this.world.goalMouth;
      ball.kick(Phaser.Math.Angle.Between(bot.x, bot.y, att.x, aimY) + error(), SOCCER.ball.shotSpeed);
      return;
    }
    // pressato da un nemico: passa a un compagno più avanti e libero
    const enemyClose = this.world
      .players()
      .some((p) => p.team !== bot.team && p.isAlive() && Phaser.Math.Distance.Between(p.x, p.y, bot.x, bot.y) < SOCCER.botPassPressure);
    if (ready && enemyClose) {
      const mate = this.world
        .players()
        .filter((p) => p !== bot && p.team === bot.team && p.isAlive())
        .filter((p) => Phaser.Math.Distance.Between(p.x, p.y, att.x, att.y) < d - 120)
        .filter((p) => !this.combat.lineBlocked(bot.x, bot.y, p.x, p.y) && this.roomAround(p.x, p.y) > SOCCER.botPassRoom)
        .sort((a, b) => Phaser.Math.Distance.Between(a.x, a.y, bot.x, bot.y) - Phaser.Math.Distance.Between(b.x, b.y, bot.x, bot.y))[0];
      if (mate) {
        ball.kick(Phaser.Math.Angle.Between(bot.x, bot.y, mate.x, mate.y) + error(), SOCCER.ball.passSpeed);
        return;
      }
      // nessuno a cui passarla, vicino alla nostra porta: via, dove ci sono meno nemici
      const own = this.world.ownGoal(bot.team);
      if (Phaser.Math.Distance.Between(bot.x, bot.y, own.x, own.y) < SOCCER.botClearRange) {
        ball.kick(this.clearAngle(att.x > own.x ? 0 : Math.PI) + error(), SOCCER.ball.shotSpeed);
        return;
      }
    }
    this.headTo(att.x, att.y, 0);
  }

  /** Quanto spazio c'è (pixel) tra la strada della palla da me a (x, y) e il nemico più vicino a quella strada. */
  private roomAround(x: number, y: number): number {
    const me = this.bot;
    const dx = x - me.x;
    const dy = y - me.y;
    let room = Infinity;
    for (const p of this.world.players()) {
      if (p.team === me.team || !p.isAlive()) continue;
      const at = Phaser.Math.Clamp(((p.x - me.x) * dx + (p.y - me.y) * dy) / Math.max(1, dx * dx + dy * dy), 0, 1);
      room = Math.min(room, Phaser.Math.Distance.Between(p.x, p.y, me.x + dx * at, me.y + dy * at));
    }
    return room;
  }

  /** Per calciarla lontano: la direzione in avanti (`forward`, un po' in su o in giù) con meno nemici sulla strada. */
  private clearAngle(forward: number): number {
    const { x, y } = this.bot;
    const far = SOCCER.ball.shotSpeed / SOCCER.ball.drag;
    let best = forward;
    let bestRoom = -1;
    for (const turn of [0, -0.35, 0.35, -0.7, 0.7, -1.05, 1.05]) {
      const a = forward + turn;
      const tx = x + Math.cos(a) * far;
      const ty = y + Math.sin(a) * far;
      const room = this.combat.lineBlocked(x, y, tx, ty) ? 0 : this.roomAround(tx, ty);
      if (room > bestRoom) {
        bestRoom = room;
        best = a;
      }
    }
    return best;
  }

  /** Colpisce i nemici a tiro e usa la super. */
  private fightNearby(): void {
    const t = this.target;
    if (t?.isAlive() && !this.skills.useSuper(t)) this.skills.attack(t);
  }

  /** Cammina verso (x, y), passando dal ponte se c'è il fiume in mezzo. */
  private headTo(x: number, y: number, stopAt: number): void {
    const bot = this.bot;
    if (Phaser.Math.Distance.Between(bot.x, bot.y, x, y) <= stopAt) {
      this.wanted.set(0, 0);
      return;
    }
    const via = this.world.bridgeVia(bot.x, bot.y, x, y) ?? { x, y };
    this.wanted.set(via.x - bot.x, via.y - bot.y).normalize();
  }
}
