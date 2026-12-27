import Phaser from 'phaser';
import { DEFEAT_FEED as F, DEPTH, FONT_FAMILY } from '../config';
import { PALETTE, css } from '../art/palette';
import type { Player } from '../entities/Player';
import { addHead } from './heads';

/** In alto a destra: chi ha sconfitto chi. Ogni riga sparisce dopo qualche secondo. */
export class DefeatFeed {
  private readonly rows: Phaser.GameObjects.Container[] = [];

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly me: Player,
  ) {
    scene.scale.on(Phaser.Scale.Events.RESIZE, this.layout, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.scale.off(Phaser.Scale.Events.RESIZE, this.layout, this));
  }

  /** `by` = chi l'ha sconfitto (null = la tempesta). */
  add(who: Player, by: Player | null): void {
    const row = this.makeRow(who, by);
    this.rows.push(row);
    if (this.rows.length > F.maxRows) this.remove(this.rows[0]);
    this.layout();
    this.scene.tweens.add({ targets: row, alpha: { from: 0, to: 1 }, duration: 180 });
    this.scene.time.delayedCall(F.seconds * 1000, () => {
      if (row.active) this.scene.tweens.add({ targets: row, alpha: 0, duration: 300, onComplete: () => this.remove(row) });
    });
  }

  private remove(row: Phaser.GameObjects.Container): void {
    const i = this.rows.indexOf(row);
    if (i < 0) return;
    this.rows.splice(i, 1);
    row.destroy();
    this.layout();
  }

  /** Una riga: testa di chi vince, la frase, testa di chi perde. L'origine è a destra, al centro in altezza. */
  private makeRow(who: Player, by: Player | null): Phaser.GameObjects.Container {
    const sc = this.scene;
    const mine = by === this.me;
    const name = (p: Player) => p.displayName.replace(' (amico)', '');
    let phrase: string;
    if (mine) phrase = `Hai sconfitto ${name(who)}!`;
    else if (who === this.me) phrase = by ? `${name(by)} ti ha sconfitto` : 'La tempesta ti ha sconfitto';
    else phrase = `${by ? name(by) : 'La tempesta'} ha sconfitto ${name(who)}`;

    const color = mine ? css(PALETTE.oro) : who === this.me ? '#FFB3B8' : '#FFFFFF';
    const text = sc.add.text(0, 0, phrase, { fontFamily: FONT_FAMILY, fontSize: mine ? '23px' : '20px', color }).setOrigin(1, 0.5);
    const headW = F.rowHeight + 4;
    const w = text.width + 24 + headW + (by ? headW : 0);
    const bg = sc.add.graphics();
    bg.fillStyle(PALETTE.bluNotte, mine ? 0.85 : 0.6).fillRoundedRect(-w, -F.rowHeight / 2, w, F.rowHeight, 12);
    if (mine) bg.lineStyle(3, PALETTE.oro, 1).strokeRoundedRect(-w, -F.rowHeight / 2, w, F.rowHeight, 12);
    text.setX(-headW - 12);
    const head = (p: Player, x: number) => addHead(sc, x, 0, p.stats.id, p.variant, F.rowHeight);
    const parts: Phaser.GameObjects.GameObject[] = [bg, text, head(who, -headW / 2)];
    if (by) parts.push(head(by, -w + headW / 2));
    return sc.add.container(0, 0, parts).setScrollFactor(0).setDepth(DEPTH.ui + 5);
  }

  private layout(): void {
    this.rows.forEach((row, i) => row.setPosition(this.scene.scale.width - F.right, F.top + i * (F.rowHeight + 6)));
  }
}
