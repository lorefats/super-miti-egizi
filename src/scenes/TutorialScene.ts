import Phaser from 'phaser';
import { stopMenuMusic } from '../audio/Music';
import { playSfx, vibrate } from '../audio/Sound';
import { TEX } from '../art';
import { PALETTE, css } from '../art/palette';
import { CAMERA_LERP, DEPTH } from '../config';
import { getCharacter } from '../data/characters';
import { GEM } from '../data/match';
import { MAPPA_TUTORIAL, TUTORIAL } from '../data/tutorial';
import { Chest, CHEST_BROKEN_EVENT } from '../entities/Chest';
import { Combat } from '../entities/Combat';
import { Gem } from '../entities/Gem';
import { Player } from '../entities/Player';
import { Storm } from '../entities/Storm';
import { Target } from '../entities/Target';
import { SaveManager } from '../save/SaveManager';
import { createGoldButton } from '../ui/GoldButton';
import { goTo, outlinedText, sparkBurst } from '../ui/MenuKit';
import { HitArrows } from '../ui/HitArrows';
import { PlayerControls } from '../ui/PlayerControls';
import { TutorialGuide, type HandHint } from '../ui/TutorialGuide';
import { MapView } from './MapView';

type Point = { x: number; y: number };

/** Una prova del tutorial. */
interface Step {
  /** a quale dei pallini in alto appartiene (alcune cose si imparano in due prove) */
  topic: number;
  text: string;
  hand: HandHint;
  /** prepara la prova: fa comparire la statua, il baule... */
  start: () => void;
  /** superata? (chiamata ogni fotogramma) */
  done: (dt: number) => boolean;
  /** dove andare: la freccia d'oro attorno al giocatore punta lì */
  goal: () => Point | null;
}

const PRAISES = ['Bravo!', 'Ottimo!', 'Che colpo!', 'Fantastico!', 'Super!', 'Perfetto!'];

/**
 * Tutorial (sezione 18): si impara facendo, con Anubi. Cinque cose: camminare, mirare, la super, bauli e gioielli, la tempesta.
 * Parte da solo la prima volta; si può saltare e rifare dalle Impostazioni. Non dà e non toglie niente.
 */
export class TutorialScene extends Phaser.Scene {
  private combat!: Combat;
  private view!: MapView;
  private player!: Player;
  private controls!: PlayerControls;
  private guide!: TutorialGuide;
  private storm: Storm | null = null;
  private stormTick = 0;
  private steps: Step[] = [];
  private index = 0;
  /** pausa prima della prossima prova (secondi); la prova non è ancora cominciata */
  private pause = 0;
  private started = false;
  private finished = false;
  private beacon: Phaser.GameObjects.Container | null = null;
  private arrow!: Phaser.GameObjects.Graphics;

  constructor() {
    super('Tutorial');
  }

  create(): void {
    stopMenuMusic();
    this.storm = null;
    this.stormTick = 0;
    this.beacon = null;
    this.index = 0;
    this.pause = 0.6;
    this.started = false;
    this.finished = false;

    const map = MAPPA_TUTORIAL;
    this.combat = new Combat();
    this.view = new MapView(this, map, this.combat);
    this.player = new Player(this, map.spawn.x, map.spawn.y, {
      characterId: TUTORIAL.characterId,
      team: 0,
      combat: this.combat,
      variant: SaveManager.getLook(TUTORIAL.characterId),
      isHuman: true,
    });
    this.physics.add.collider(this.player, this.view.walls);

    const cam = this.cameras.main;
    cam.fadeIn(300, 20, 33, 61);
    cam.setBounds(0, 0, map.width, map.height);
    cam.startFollow(this.player, true, CAMERA_LERP, CAMERA_LERP);
    cam.setRoundPixels(true);

    this.steps = this.makeSteps();
    this.controls = new PlayerControls(this, this.player);
    new HitArrows(this, this.player);
    this.guide = new TutorialGuide(this, this.steps[this.steps.length - 1].topic + 1, () => this.skip());
    this.controls.ignoreArea = (x, y) => this.guide.covers(x, y);
    this.guide.say(`Ciao! Sono il Sarcofago.\nTi insegno a giocare con ${getCharacter(TUTORIAL.characterId).name}!`);
    this.pause = 2.2;
    this.arrow = this.add.graphics().setDepth(DEPTH.groundMarks);
  }

  // ------------------------------------------------------------------ le prove

  private makeSteps(): Step[] {
    const me = this.player;
    const dummyName = getCharacter(TUTORIAL.dummyId).name;
    let goal: Point = me;
    let target: Target | null = null;
    let dummy: Player | null = null;
    let chest: Chest | null = null;
    let gem: Gem | null = null;
    let wait = 0;
    return [
      {
        topic: 0,
        text: "Trascina il dito a sinistra per camminare.\nRaggiungi il cerchio d'oro!",
        hand: 'muovi',
        start: () => {
          goal = this.spotAhead(430);
          this.showBeacon(goal);
        },
        done: () => Phaser.Math.Distance.BetweenPoints(me, goal) < TUTORIAL.goalRadius,
        goal: () => goal,
      },
      {
        topic: 1,
        text: 'Trascina il dito a destra, mira e lascia.\nRompi la statua!',
        hand: 'mira',
        start: () => {
          this.hideBeacon();
          target = new Target(this, ...this.popIn(TUTORIAL.targetDistance), this.combat);
          this.physics.add.collider(me, target);
        },
        done: () => !target?.isAlive(),
        goal: () => target,
      },
      {
        topic: 2,
        text: `La super è pronta! Trascina il pulsante con il sole,\nmira verso ${dummyName} e lascia.`,
        hand: 'super',
        start: () => {
          const [x, y] = this.popIn(TUTORIAL.dummyDistance);
          dummy = new Player(this, x, y, { characterId: TUTORIAL.dummyId, team: 1, combat: this.combat, name: dummyName });
          this.chargeSuper();
          wait = 0;
        },
        done: (dt) => {
          // le bende hanno colpito il nemico: Anubi riceve una vita in più
          if (me.extraLives > 0) return true;
          // finché non è in trappola non lo si può sconfiggere
          if (dummy) dummy.health = dummy.maxHealth;
          if (me.superCharge < 1) {
            wait += dt;
            if (wait > TUTORIAL.retrySeconds) {
              wait = 0;
              this.chargeSuper();
              this.guide.say(`Quasi! Riprova:\nmira proprio verso ${dummyName}.`);
            }
          }
          return false;
        },
        goal: () => null,
      },
      {
        topic: 2,
        text: `${dummyName} è in trappola!\nVai vicino e colpiscilo!`,
        hand: 'mira',
        start: () => undefined,
        done: () => !dummy?.isAlive(),
        goal: () => dummy,
      },
      {
        topic: 3,
        text: 'Nei bauli ci sono i gioielli.\nRompi il baule!',
        hand: 'mira',
        start: () => {
          chest = new Chest(this, ...this.popIn(TUTORIAL.chestDistance), this.combat);
          this.physics.add.collider(me, chest);
          chest.on(CHEST_BROKEN_EVENT, (x: number, y: number) => {
            gem = new Gem(this, x, y, x + 60, y + 40);
          });
        },
        done: () => !!gem,
        goal: () => chest,
      },
      {
        topic: 3,
        text: 'Passa sopra il gioiello per prenderlo:\npiù vita e colpi più forti!',
        hand: 'muovi',
        start: () => undefined,
        done: () => {
          if (!gem || !gem.canBePicked() || Phaser.Math.Distance.BetweenPoints(me, gem) > GEM.pickupRadius) return false;
          me.addGem();
          gem.pick(me.x, me.y);
          return true;
        },
        goal: () => gem,
      },
      {
        topic: 4,
        text: 'Arriva la tempesta di sabbia!\nCorri dentro il cerchio!',
        hand: 'muovi',
        start: () => {
          const c = MAPPA_TUTORIAL.stormCenter!;
          const s = TUTORIAL.storm;
          this.storm = new Storm(this, MAPPA_TUTORIAL.width, MAPPA_TUTORIAL.height, c, {
            startRadius: Phaser.Math.Distance.BetweenPoints(me, c) + s.behind,
            endRadius: s.endRadius,
            shrinkSeconds: s.shrinkSeconds,
            startDelaySeconds: 0,
          });
          goal = c;
          playSfx('beep');
        },
        done: () => !!this.storm?.finished && !this.storm.isInside(me.x, me.y),
        goal: () => (Phaser.Math.Distance.BetweenPoints(me, goal) > TUTORIAL.storm.endRadius * 0.8 ? goal : null),
      },
    ];
  }

  /** Un punto libero davanti al giocatore (verso destra, o verso sinistra se la mappa sta per finire), sulla strada. */
  private spotAhead(distance: number): Point {
    const me = this.player;
    const { width, height } = MAPPA_TUTORIAL;
    const dir = me.x + distance > width - 200 ? -1 : 1;
    return this.combat.freeSpot(me.x, me.y, me.x + dir * distance, Phaser.Math.Clamp(me.y, height * 0.42, height * 0.72), 50);
  }

  /** Dove far comparire qualcosa di nuovo, con uno sbuffo di scintille. */
  private popIn(distance: number): [number, number] {
    const p = this.spotAhead(distance);
    sparkBurst(this, p.x, p.y - 50, 14, 110);
    playSfx('chest');
    return [p.x, p.y];
  }

  private chargeSuper(): void {
    this.player.superCharge = 1;
    playSfx('superReady');
    vibrate('superReady');
  }

  /** Il cerchio d'oro da raggiungere: un anello a terra con un raggio di luce. */
  private showBeacon(p: Point): void {
    const ring = this.add.graphics();
    ring.lineStyle(10, PALETTE.oro, 1).strokeEllipse(0, 0, TUTORIAL.goalRadius * 2, TUTORIAL.goalRadius * 1.25);
    ring.fillStyle(PALETTE.oro, 0.25).fillEllipse(0, 0, TUTORIAL.goalRadius * 2, TUTORIAL.goalRadius * 1.25);
    const light = this.add.image(0, 10, TEX.raggioLuce).setOrigin(0.5, 1).setAlpha(0.5).setBlendMode(Phaser.BlendModes.ADD);
    this.beacon = this.add.container(p.x, p.y, [ring, light]).setDepth(DEPTH.groundMarks);
    this.tweens.add({ targets: ring, scale: { from: 1, to: 1.12 }, duration: 550, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.tweens.add({ targets: light, alpha: { from: 0.55, to: 0.25 }, duration: 550, yoyo: true, repeat: -1 });
  }

  private hideBeacon(): void {
    const b = this.beacon;
    this.beacon = null;
    if (b) this.tweens.add({ targets: b, alpha: 0, duration: 250, onComplete: () => b.destroy() });
  }

  // ------------------------------------------------------------------ andamento

  private updateSteps(dt: number): void {
    if (this.finished) return;
    if (this.pause > 0) {
      this.pause -= dt;
      return;
    }
    const step = this.steps[this.index];
    if (!this.started) {
      this.started = true;
      this.guide.say(step.text);
      this.guide.showHand(step.hand);
      step.start();
      return;
    }
    if (!step.done(dt)) return;
    // superata!
    this.index++;
    this.started = false;
    this.pause = TUTORIAL.pauseSeconds;
    this.guide.showHand(null);
    this.guide.setDone(this.steps[this.index]?.topic ?? step.topic + 1);
    this.praise(PRAISES[(this.index - 1) % PRAISES.length]);
    if (this.index >= this.steps.length) this.finish();
  }

  /** "Bravo!" sotto i piedi del giocatore (sopra ci sono la vita e le scritte). */
  private praise(text: string): void {
    const me = this.player;
    playSfx('reward');
    sparkBurst(this, me.x, me.y - 90, 16, 150);
    const t = outlinedText(this, me.x, me.y + 90, text, 52, css(PALETTE.oro)).setDepth(DEPTH.overhead + 10).setScale(0.3);
    this.tweens.add({ targets: t, scale: 1, duration: 260, ease: 'Back.out' });
    this.tweens.add({ targets: t, alpha: 0, y: t.y - 30, delay: 750, duration: 300, onComplete: () => t.destroy() });
  }

  /** Freccia d'oro ai piedi del giocatore, che indica dove andare (se è lontano). */
  private updateArrow(): void {
    const g = this.arrow;
    g.clear();
    const goal = this.started && !this.finished ? this.steps[this.index]?.goal() : null;
    const me = this.player;
    if (!goal || Phaser.Math.Distance.BetweenPoints(me, goal) < 190) return;
    const a = Phaser.Math.Angle.BetweenPoints(me, goal);
    const r = 92 + Math.sin(this.time.now / 130) * 10;
    const at = (d: number, side: number) => ({
      x: me.x + Math.cos(a) * d - Math.sin(a) * side,
      y: me.y + (Math.sin(a) * d + Math.cos(a) * side) * 0.75,
    });
    const tip = at(r + 58, 0);
    const p1 = at(r, -38);
    const p2 = at(r + 17, 0);
    const p3 = at(r, 38);
    g.fillStyle(PALETTE.oro, 1).lineStyle(5, PALETTE.bluNotte, 1);
    g.beginPath().moveTo(tip.x, tip.y).lineTo(p1.x, p1.y).lineTo(p2.x, p2.y).lineTo(p3.x, p3.y).closePath().fillPath().strokePath();
  }

  /** Nella tempesta si perde un po' di vita, ma qui non si può essere sconfitti. */
  private updateStorm(dt: number): void {
    if (!this.storm) return;
    this.storm.update(dt, this.cameras.main.worldView);
    this.stormTick += dt;
    if (this.stormTick < 1) return;
    this.stormTick -= 1;
    const me = this.player;
    const s = TUTORIAL.storm;
    if (!this.finished && this.storm.isInside(me.x, me.y) && me.healthFraction() > s.minHealthFraction) {
      me.takeDamage(me.maxHealth * s.damageFraction);
      this.cameras.main.shake(90, 0.004);
    }
  }

  update(_time: number, delta: number): void {
    const dt = delta / 1000;
    this.view.update(dt, this.cameras.main);
    this.view.updateTallThings(this.player, dt);
    this.updateStorm(dt);
    this.updateSteps(dt);
    this.updateArrow();
    this.guide.update(dt);
    if (!this.finished) this.controls.update(dt);
  }

  // ------------------------------------------------------------------ fine

  private skip(): void {
    if (this.finished) return;
    this.finished = true;
    this.controls.setEnabled(false);
    // la prima volta si dice dove ritrovarlo
    const first = !SaveManager.isTutorialDone();
    SaveManager.finishTutorial();
    goTo(this, 'Lobby', first ? { message: 'Se vuoi imparare a giocare,\nil tutorial è nelle Impostazioni!' } : {});
  }

  private finish(): void {
    this.finished = true;
    this.controls.setEnabled(false);
    SaveManager.finishTutorial();
    this.time.delayedCall(900, () => {
      this.guide.hide();
      playSfx('victory');
      vibrate('victory');
      const { width: W, height: H } = this.scale;
      const depth = DEPTH.ui + 100;
      const veil = this.add.rectangle(0, 0, W, H, PALETTE.bluNotte, 0.6).setOrigin(0).setScrollFactor(0).setDepth(depth).setAlpha(0).setInteractive();
      this.tweens.add({ targets: veil, alpha: 1, duration: 250 });
      const title = outlinedText(this, W / 2, H * 0.32, 'Sei pronto!', 96, css(PALETTE.oro));
      const text = outlinedText(this, W / 2, H * 0.53, 'In battaglia vince chi resta in piedi per ultimo.\nTrova i gioielli e stai lontano dalla tempesta!', 34);
      const go = createGoldButton(this, W / 2, H * 0.76, 'Andiamo!', () => goTo(this, 'Lobby'), 320, 92, 44);
      [title, text, go].forEach((o, i) => {
        o.setScrollFactor(0).setDepth(depth + 1).setScale(0);
        this.tweens.add({ targets: o, scale: 1, delay: 150 + i * 200, duration: 380, ease: 'Back.out' });
      });
    });
  }
}
