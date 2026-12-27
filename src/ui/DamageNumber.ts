import Phaser from 'phaser';
import { DAMAGE_NUMBER as N, DEPTH } from '../config';
import { isOnScreen } from '../art/effects';
import { NUMBER_FONT, NUMBER_SIZE } from '../art/numberFont';

/** Un colore per ogni tipo di numero. */
export const NUMBER_COLORS = {
  damage: 0xffffff,
  /** il danno che prendi tu */
  hurt: 0xffb3b8,
  heal: 0x7cf29a,
  extraLife: 0xffe08a,
  chest: 0xffe2b0,
};

export interface NumberOptions {
  /** di chi è: i colpi ravvicinati sulla stessa persona si sommano in un numero solo */
  owner?: object;
  color?: number;
  prefix?: string;
  suffix?: string;
  /** riguarda altri (due bot che si colpiscono tra loro): più piccolo e più tenue */
  faint?: boolean;
}

interface Floating extends Required<Omit<NumberOptions, 'owner'>> {
  text: Phaser.GameObjects.BitmapText;
  owner: object | undefined;
  value: number;
  x: number;
  y: number;
  /** quanto deve ancora salire di scatto per fare spazio a un numero nuovo (pixel) */
  lift: number;
  /** secondi da quando è nato, e dall'ultimo colpo sommato */
  life: number;
  since: number;
}

/** I numeri che galleggiano in una scena: si muovono qui, tutti insieme, e i testi si riusano. */
class NumberLayer {
  private static readonly layers = new Map<Phaser.Scene, NumberLayer>();
  private readonly live: Floating[] = [];
  private readonly spare: Phaser.GameObjects.BitmapText[] = [];

  static of(scene: Phaser.Scene): NumberLayer {
    let layer = this.layers.get(scene);
    if (!layer) {
      layer = new NumberLayer(scene);
      this.layers.set(scene, layer);
      const update = (_t: number, delta: number) => layer!.update(delta / 1000);
      scene.events.on(Phaser.Scenes.Events.UPDATE, update);
      scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
        scene.events.off(Phaser.Scenes.Events.UPDATE, update);
        this.layers.delete(scene);
      });
    }
    return layer;
  }

  private constructor(private readonly scene: Phaser.Scene) {}

  show(x: number, y: number, amount: number, opt: NumberOptions): void {
    const { owner, color = 0xffffff, prefix = '', suffix = '', faint = false } = opt;
    const same = owner && this.live.find((n) => n.owner === owner && n.color === color && n.prefix === prefix && n.since < N.sumSeconds && n.life < N.sumMaxSeconds);
    if (same) {
      same.value += amount;
      same.since = 0;
      same.faint &&= faint;
      this.write(same);
      return;
    }
    y = this.makeRoom(x, y);
    const text = this.spare.pop() ?? this.scene.add.bitmapText(0, 0, NUMBER_FONT, '', NUMBER_SIZE).setOrigin(0.5).setDepth(DEPTH.overhead + 1);
    const n: Floating = { text, owner, color, prefix, suffix, faint, value: amount, x, y, lift: 0, life: 0, since: 0 };
    text.setTint(color).setVisible(true);
    this.live.push(n);
    this.write(n);
    this.place(n);
  }

  private write(n: Floating): void {
    n.text.setText(n.prefix + String(Math.round(n.value)) + n.suffix);
  }

  /**
   * Trova l'altezza giusta per un numero nuovo vicino a (x, y): sopra quelli che stanno appena più in basso
   * (di un altro bersaglio), mentre quelli alla stessa altezza o più su salgono e gli fanno posto.
   */
  private makeRoom(x: number, y: number): number {
    const line = N.lineHeight;
    const top = (n: Floating) => n.y - n.lift;
    const below = (n: Floating) => top(n) > y + line / 2;
    const near = this.live.filter((n) => Math.abs(n.x - x) < N.width).sort((a, b) => top(b) - top(a));
    for (const n of near) if (below(n) && top(n) < y + line) y = top(n) - line;
    let room = y - line;
    for (const n of near) {
      if (below(n)) continue;
      if (top(n) <= room) break; // da qui in su c'è già posto
      n.lift += top(n) - room;
      room -= line;
    }
    return y;
  }

  private place(n: Floating): void {
    const pop = Math.max(0, 1 - n.since / N.popSeconds);
    n.text
      .setPosition(n.x, n.y)
      .setScale((n.faint ? N.faintScale : 1) * (1 + 0.35 * pop))
      .setAlpha((n.faint ? N.faintAlpha : 1) * Math.min(1, (N.seconds - n.since) / N.fadeSeconds));
  }

  private update(dt: number): void {
    for (let i = this.live.length - 1; i >= 0; i--) {
      const n = this.live[i];
      n.life += dt;
      n.since += dt;
      if (n.since >= N.seconds) {
        this.live.splice(i, 1);
        this.spare.push(n.text.setVisible(false));
        continue;
      }
      const step = n.lift * Math.min(1, dt * N.liftRate);
      n.lift -= step;
      n.y -= step + N.riseSpeed * dt;
      this.place(n);
    }
  }
}

/**
 * Un numero che salta fuori sopra qualcuno (danno o cura), sale e svanisce. Non si coprono mai: i colpi ravvicinati
 * sulla stessa persona si sommano, e i numeri vecchi salgono per fare posto a quelli nuovi.
 */
export function showDamageNumber(scene: Phaser.Scene, x: number, y: number, amount: number, opt: NumberOptions = {}): void {
  if (!isOnScreen(scene, x, y, 100)) return; // fuori schermo: nessuno lo vedrebbe
  if (!scene.cache.bitmapFont.exists(NUMBER_FONT)) return; // nelle simulazioni non c'è niente da vedere
  NumberLayer.of(scene).show(x, y, amount, opt);
}
