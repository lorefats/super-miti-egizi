import Phaser from 'phaser';
import { BOT_STEERING as S } from '../data/bots';
import type { Combat } from '../entities/Combat';
import type { Player } from '../entities/Player';

/**
 * Come cammina un bot tra gli ostacoli: guarda poco più avanti e, se c'è un muro, lo segue da un lato finché la strada
 * torna libera (così esce anche dagli angoli). Se resta fermo lo stesso (un baule, un cammello) scarta di lato.
 */
export class Steering {
  /** da che parte sta girando attorno a un muro (0 = strada libera) */
  private side = 0;
  private freeTime = 0;
  /** da quanti secondi segue il muro da questo lato, e dopo quanti prova dall'altro */
  private followTime = 0;
  private patience = 0;
  private readonly lastPos = new Phaser.Math.Vector2();
  private check = 0;
  private detourTime = 0;
  private readonly detour = new Phaser.Math.Vector2();
  private readonly out = new Phaser.Math.Vector2();

  constructor(
    private readonly bot: Player,
    private readonly combat: Combat,
  ) {
    this.lastPos.set(bot.x, bot.y);
  }

  /** `wanted` = dove vuole andare (lunghezza 0 o 1), `goal` = quanto manca alla meta (pixel). Restituisce dove andare. */
  steer(wanted: Phaser.Math.Vector2, dt: number, goal = Infinity): Phaser.Math.Vector2 {
    const out = this.out.copy(wanted);
    this.noticeStuck(wanted, dt);
    if (this.detourTime > 0) {
      this.detourTime -= dt;
      return out.copy(this.detour);
    }
    if (wanted.lengthSq() === 0 || this.bot.isUnderground()) return out;

    const ahead = Math.min(S.lookAhead, goal);
    if (this.isFree(wanted, ahead)) {
      // la strada è libera: dopo un po' si dimentica del muro che stava seguendo
      this.freeTime += dt;
      if (this.freeTime > S.forgetWallSeconds) this.side = 0;
      return out;
    }
    this.freeTime = 0;
    this.followTime += dt;
    if (this.side === 0) {
      this.side = this.bestSide(wanted, ahead);
      this.followTime = 0;
      this.patience = Phaser.Math.FloatBetween(...S.turnBackSeconds);
    } else if (this.followTime > this.patience) {
      // ci gira attorno da troppo (magari il nemico fa lo stesso, dalla parte opposta): cambia lato, ogni volta più a lungo
      this.side = -this.side;
      this.followTime = 0;
      this.patience *= 2;
    }
    return this.turnUntilFree(wanted, ahead, this.side) ?? out;
  }

  /** Da che parte si gira di meno per trovare la strada libera? */
  private bestSide(wanted: Phaser.Math.Vector2, ahead: number): number {
    for (let a = S.turnStep; a <= Math.PI; a += S.turnStep) {
      const left = this.isFree(this.out.copy(wanted).rotate(-a), ahead);
      const right = this.isFree(this.out.copy(wanted).rotate(a), ahead);
      if (left !== right) return left ? -1 : 1;
      if (left) break;
    }
    return Math.random() < 0.5 ? -1 : 1;
  }

  /** Gira sempre dallo stesso lato finché trova una direzione libera. */
  private turnUntilFree(wanted: Phaser.Math.Vector2, ahead: number, side: number): Phaser.Math.Vector2 | null {
    for (let a = S.turnStep; a <= Math.PI * 1.5; a += S.turnStep) {
      const v = this.out.copy(wanted).rotate(a * side);
      if (this.isFree(v, ahead)) return v;
    }
    return null;
  }

  private isFree(dir: Phaser.Math.Vector2, ahead: number): boolean {
    return !this.combat.touchesWall(this.bot.x + dir.x * ahead, this.bot.y + dir.y * ahead, S.bodyRadius);
  }

  /** Cammina ma non si sposta: per un attimo va di lato. (Stare fermo apposta non conta.) */
  private noticeStuck(wanted: Phaser.Math.Vector2, dt: number): void {
    this.check += dt;
    const standing = wanted.lengthSq() === 0;
    if (this.check < S.stuckSeconds && !standing) return;
    this.check = 0;
    const moved = Phaser.Math.Distance.BetweenPoints(this.bot, this.lastPos);
    this.lastPos.set(this.bot.x, this.bot.y);
    if (moved >= S.stuckDistance || standing || this.detourTime > 0) return;
    this.detour.copy(wanted).rotate((Math.random() < 0.5 ? -1 : 1) * (Math.PI / 2));
    this.detourTime = Phaser.Math.FloatBetween(...S.detourSeconds);
  }
}
