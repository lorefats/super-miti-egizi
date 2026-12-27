import Phaser from 'phaser';
import { BOT_LEVELS, type BotLevel } from '../data/bots';
import type { Player } from '../entities/Player';
import type { FighterSetup } from '../net/protocol';
import { FIRST_BOT_ID, MatchScene } from '../scenes/MatchScene';

/** Una partita da simulare. */
export interface SimMatch {
  map: string;
  /** i dèi in campo (uno per squadra) */
  gods: string[];
  /** posizione in BOT_LEVELS, uguale per tutti */
  level: number;
  /** oltre questi secondi si ferma (non dovrebbe succedere) */
  maxSeconds: number;
}

/** Com'è andata: dal primo sconfitto al vincitore, con il secondo in cui ognuno è uscito. */
export interface SimResult {
  map: string;
  seconds: number;
  /** nessuno ha vinto entro il tempo massimo */
  stuck: boolean;
  /** [dio, secondi] in ordine di uscita; l'ultimo è il vincitore */
  order: [string, number][];
}

/** La partita Solo vera, ma con soli bot: la usa `npm run simula` (scripts/simula.mjs), mai il gioco. */
export class SimulationScene extends MatchScene {
  static request: SimMatch;
  private clock = 0;
  private order: [string, number][] = [];

  create(): void {
    this.clock = 0;
    this.order = [];
    super.create();
    // nessun giocatore vero: niente coppe da salvare e niente Risultati
    this.finished = true;
    this.over = true;
    // le decorazioni che si muovono all'infinito (torce, foglie...) non le guarda nessuno
    for (const t of this.tweens.getTweens()) if (t.isInfinite) t.remove();
  }

  protected override chooseMapKey(): string {
    return SimulationScene.request.map;
  }

  protected override botLevel(): BotLevel {
    return BOT_LEVELS[SimulationScene.request.level];
  }

  protected override makeFighters(): FighterSetup[] {
    const level = this.botLevel().characterLevel;
    const spawns = Phaser.Utils.Array.Shuffle([this.map.spawn, ...(this.map.botSpawns ?? [])]);
    return SimulationScene.request.gods.map((characterId, i) => ({
      id: FIRST_BOT_ID + i,
      characterId,
      level,
      team: i,
      x: spawns[i].x,
      y: spawns[i].y,
      name: characterId,
    }));
  }

  protected override onDefeated(who: Player, by: Player | null): void {
    super.onDefeated(who, by);
    this.order.push([who.stats.id, Math.round(this.clock * 10) / 10]);
  }

  override update(time: number, delta: number): void {
    super.update(time, delta);
    if (!this.intro) this.clock += delta / 1000;
  }

  /** Il risultato, quando la partita è finita (null = si combatte ancora). */
  result(): SimResult | null {
    const { map, maxSeconds } = SimulationScene.request;
    const alive = this.fighters.filter((f) => f.isAlive());
    const stuck = this.clock >= maxSeconds && alive.length > 1;
    if (!this.fighters.length || (alive.length > 1 && !stuck)) return null;
    const seconds = Math.round(this.clock * 10) / 10;
    return { map, seconds, stuck, order: [...this.order, ...alive.map((f): [string, number] => [f.stats.id, seconds])] };
  }
}
