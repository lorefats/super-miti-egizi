import Phaser from 'phaser';
import { playSfxAt } from '../audio/Sound';
import { TEX } from '../art';
import { dustPuff } from '../art/effects';
import { SOCCER } from '../data/soccer';
import type { Player } from './Player';
import { RemoteMotion } from '../net/RemoteMotion';

const B = SOCCER.ball;

/**
 * La palla del Calcio del Nilo. Chi la tocca la prende e la porta davanti ai piedi; con il colpo la calcia.
 * Se chi la porta viene colpito, la perde. Da sola rotola, rimbalza sui muri e nel fiume va più piano
 * e si fa trascinare dalla corrente.
 */
export class SoccerBall extends Phaser.GameObjects.Container {
  declare body: Phaser.Physics.Arcade.Body;
  /** Chi la porta adesso (null = è libera). */
  holder: Player | null = null;
  /** L'ultimo che l'ha avuta tra i piedi: se entra in porta, il gol è suo. */
  lastHolder: Player | null = null;
  /** Ferma (dopo un gol, aspettando il calcio d'inizio): nessuno la può prendere. */
  frozen = false;
  private readonly sprite: Phaser.GameObjects.Image;
  private readonly shadow: Phaser.GameObjects.Image;
  /** La velocità vera della palla (senza la corrente). */
  private readonly vel = new Phaser.Math.Vector2();
  private readonly drift = new Phaser.Math.Vector2();
  private holderHealth = 0;
  /** Chi l'ha appena calciata e fino a quando (secondi) non la può riprendere. */
  private kicker: Player | null = null;
  private kickerWait = 0;
  private spin = 0;
  /** Da che parte dei piedi sta la palla mentre la si porta (gira piano, non scatta). */
  private carryAngle = 0;
  /**
   * Multiplayer: sul telefono del capo stanza (authority) la palla fa tutto da sola; sugli altri telefoni
   * segue i messaggi del capo stanza (`netState`) e chi la calcia la vede partire subito (`netKick`).
   */
  net: { authority: boolean } | null = null;
  private readonly netMotion = new RemoteMotion();
  /** secondi in cui la palla calciata da me rotola da sola su questo telefono, prima di seguire di nuovo la rete */
  private netLocal = 0;
  /** chi l'ha appena calciata da questo telefono: per un attimo i messaggi vecchi "ce l'ha lui" non valgono */
  private netKicker: Player | null = null;
  private netKickerUntil = 0;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    /** Corrente dell'acqua in (x, y), oppure null se lì è asciutto. */
    private readonly flowAt: (x: number, y: number) => { x: number; y: number } | null,
  ) {
    super(scene, x, y);
    this.shadow = scene.add.image(0, 4, TEX.ombra).setScale(0.55);
    this.sprite = scene.add.image(0, -B.radius + 4, TEX.palla);
    this.add([this.shadow, this.sprite]);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.body.setCircle(B.radius, -B.radius, -B.radius);
    this.body.setCollideWorldBounds(true);
    this.body.setBounce(B.bounce, B.bounce);
  }

  /** Rimette la palla ferma in (x, y), libera. */
  placeAt(x: number, y: number): void {
    this.release();
    this.lastHolder = null;
    this.vel.set(0, 0);
    this.body.reset(x, y);
    this.setPosition(x, y);
  }

  /** Calcia la palla nella direzione `angle` (chi la porta). */
  kick(angle: number, speed: number): void {
    const from = this.holder;
    if (!from) return;
    this.release();
    this.kicker = from;
    this.kickerWait = B.kickerWait;
    // parte da davanti ai piedi, così non resta incastrata in chi la calcia
    const x = from.x + Math.cos(angle) * B.carryOffset;
    const y = from.y + Math.sin(angle) * B.carryOffset * 0.7;
    this.body.reset(x, y);
    this.setPosition(x, y);
    this.vel.set(Math.cos(angle) * speed, Math.sin(angle) * speed);
    this.body.setVelocity(this.vel.x, this.vel.y);
    dustPuff(this.scene, x, y, angle + Math.PI, y - 1);
    playSfxAt(this.scene, x, y, 'kick');
  }

  /** Chi la porta la perde: rotola via un po' a caso. */
  drop(): void {
    const from = this.holder;
    if (!from) return;
    this.release();
    this.kicker = from;
    this.kickerWait = B.kickerWait;
    const a = Math.random() * Math.PI * 2;
    this.body.reset(this.x, this.y);
    this.vel.set(Math.cos(a) * B.dropSpeed, Math.sin(a) * B.dropSpeed);
    this.body.setVelocity(this.vel.x, this.vel.y);
  }

  private release(): void {
    this.holder = null;
    this.body.enable = true;
    this.drift.set(0, 0);
  }

  /** Può essere presa da `p` adesso? */
  canBeTakenBy(p: Player): boolean {
    if (this.holder || this.frozen) return false;
    if (p === this.kicker && this.kickerWait > 0) return false;
    return p.canAct() && !p.isUnderground() && !p.isInvisible();
  }

  /** Velocità della palla libera (pixel al secondo, senza la corrente). */
  get speed(): number {
    return this.vel.length();
  }

  /** Da che parte rotola la palla libera (radianti). */
  get heading(): number {
    return this.vel.angle();
  }

  /** "Calamita": la palla libera scivola un po' verso (x, y). */
  pullToward(x: number, y: number, pull: number, dt: number): void {
    if (this.holder || this.frozen) return;
    // spinta verso i piedi, senza mai farla andare più veloce di prima (o di `pull`)
    const before = Math.max(pull, this.vel.length());
    const a = Phaser.Math.Angle.Between(this.x, this.y, x, y);
    this.vel.x += Math.cos(a) * pull * dt * 4;
    this.vel.y += Math.sin(a) * pull * dt * 4;
    if (this.vel.length() > before) this.vel.setLength(before);
    this.body.setVelocity(this.vel.x + this.drift.x, this.vel.y + this.drift.y);
  }

  /** `p` prende la palla. */
  take(p: Player): void {
    this.holder = p;
    this.lastHolder = p;
    // resta dalla parte da cui è arrivata, poi gira piano verso dove si cammina
    this.carryAngle = Phaser.Math.Angle.Between(p.x, p.y, this.x, this.y);
    this.holderHealth = p.health;
    this.vel.set(0, 0);
    this.body.stop();
    this.body.enable = false;
  }

  // ------------------------------------------------------------------ multiplayer (non capo stanza)

  /** Com'è la palla secondo il capo stanza: dove, quanto veloce e chi la porta. */
  netState(x: number, y: number, vx: number, vy: number, holder: Player | null): void {
    // ho appena calciato io: i messaggi partiti prima del mio calcio dicono ancora "ce l'ha lui"
    if (holder && holder === this.netKicker && this.scene.time.now < this.netKickerUntil) holder = null;
    if (holder !== this.holder) {
      if (holder) {
        this.holder = holder;
        this.carryAngle = Phaser.Math.Angle.Between(holder.x, holder.y, this.x, this.y);
        this.body.enable = false;
        this.netLocal = 0;
      } else {
        this.holder = null;
        this.netMotion.clear();
      }
    }
    this.netMotion.push(x, y, vx, vy);
  }

  /** Calcio fatto da questo telefono: la palla parte subito qui (poi si allinea a quella del capo stanza). */
  netKick(angle: number, speed: number): void {
    const from = this.holder;
    if (!from) return;
    this.netKicker = from;
    this.netKickerUntil = this.scene.time.now + 700;
    this.kick(angle, speed);
    this.netLocal = 0.45;
  }

  private netUpdate(dt: number): void {
    const h = this.holder;
    if (h) {
      if (!h.isAlive()) return;
      this.carry(h, dt);
      return;
    }
    if (this.netLocal > 0) {
      this.netLocal -= dt;
      this.roll(dt);
      return;
    }
    const at = this.netMotion.sample();
    if (!at) return;
    this.body.enable = false;
    this.setPosition(at.x, at.y);
    this.spin += (at.vx / B.radius) * dt;
    this.sprite.setRotation(this.spin);
    this.setDepth(this.y);
  }

  /** Davanti ai piedi di chi la porta, dalla parte dove si cammina: quando si gira, la palla gira piano attorno ai piedi. */
  private carry(h: Player, dt: number): void {
    const moving = h.body.velocity.lengthSq() > 400 || h.isMovingByNetwork();
    const v = h.isMovingByNetwork() ? h.netVelocity : h.body.velocity;
    if (moving && v.lengthSq() > 400) {
      const target = Math.atan2(v.y, v.x);
      this.carryAngle = Phaser.Math.Angle.RotateTo(this.carryAngle, target, B.carryTurnRate * dt);
    }
    const a = this.carryAngle;
    this.setPosition(h.x + Math.cos(a) * B.carryOffset, h.y + Math.sin(a) * B.carryOffset * 0.6 + 4);
    if (moving) this.spin += dt * 12 * Math.sign(Math.cos(a) || 1);
    this.sprite.setRotation(this.spin);
    this.setDepth(this.y + 1);
  }

  preUpdate(_t: number, delta: number): void {
    const dt = delta / 1000;
    this.kickerWait -= dt;
    if (this.net && !this.net.authority) {
      this.netUpdate(dt);
      return;
    }
    const h = this.holder;
    if (h) {
      // chi la porta la perde se viene colpito, sconfitto, stordito o va sotto terra
      if (!h.isAlive() || !h.canAct() || h.isUnderground() || h.isInvisible() || h.health < this.holderHealth) {
        this.drop();
      } else {
        this.holderHealth = h.health;
        h.changeSpeed('palla', 0.2, SOCCER.carrierSpeedFactor);
        this.carry(h, dt);
        return;
      }
    }
    this.roll(dt);
  }

  /** La palla libera rotola, rallenta e si fa trascinare dalla corrente del fiume. */
  private roll(dt: number): void {
    this.body.enable = true;
    // libera: la velocità vera è quella dopo gli urti, meno la corrente aggiunta prima
    this.vel.set(this.body.velocity.x - this.drift.x, this.body.velocity.y - this.drift.y);
    const flow = this.flowAt(this.x, this.y);
    const k = Math.exp(-(flow ? B.waterDrag : B.drag) * dt);
    this.vel.scale(k);
    if (this.vel.lengthSq() < 100) this.vel.set(0, 0);
    if (flow) this.drift.set(flow.x * B.flowFactor, flow.y * B.flowFactor);
    else this.drift.set(0, 0);
    this.body.setVelocity(this.vel.x + this.drift.x, this.vel.y + this.drift.y);
    this.spin += (this.vel.x / B.radius) * dt;
    this.sprite.setRotation(this.spin);
    // nell'acqua galleggia: si abbassa un po' e dondola
    this.sprite.y = -B.radius + 4 + (flow ? 10 + Math.sin(this.scene.time.now / 200) * 3 : 0);
    this.shadow.setVisible(!flow);
    this.setDepth(this.y);
  }
}
