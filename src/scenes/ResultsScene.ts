import Phaser from 'phaser';
import { startMenuMusic } from '../audio/Music';
import { playSfx } from '../audio/Sound';
import type { Medal } from '../data/medals';
import type { Mission } from '../data/missions';
import { TEX } from '../art';
import { PALETTE, css } from '../art/palette';
import { FONT_FAMILY } from '../config';
import { getCharacter } from '../data/characters';
import { trophyTable, type GameMode } from '../data/progression';
import type { ChristmasPrize, MatchReward } from '../save/SaveManager';
import { createGoldButton } from '../ui/GoldButton';
import { addHead } from '../ui/heads';
import { sparkBurst } from '../ui/MenuKit';
import { createCharacterPose } from '../ui/CharacterPose';
import { addChristmasLook } from '../ui/ChristmasLook';
import { SaveManager } from '../save/SaveManager';
import type { MatchSummary } from './matchSummary';
import { flashScreen } from '../ui/screenFx';
import { fitToScreen, screenSize } from '../ui/fitScreen';

/** Il mio risultato. `playerCount` = giocatori (Solo) o squadre (Duo). `score` = gol (tuoi, loro) nel Calcio. */
export type MatchResult = MatchReward & {
  playerCount: number;
  mode?: GameMode;
  score?: [number, number];
  net?: boolean;
  /** è uscito prima della fine (dal menu di pausa) */
  quit?: boolean;
  /** Evento di Natale: palle di neve guadagnate in questa partita e premi appena presi */
  snowballs?: number;
  christmasPrizes?: ChristmasPrize[];
};

/** Quello che serve alla schermata Risultati. */
export type ResultsData = MatchResult & { summary: MatchSummary };

/** Il pannello a destra: coppe, cosa ho fatto e miglior dio (pixel). */
const PANEL = { width: 560, height: 428, top: 174 };

/** Nel Calcio il "posto" è il risultato: 1 = vinta, 2 = pareggio, 3 = persa. */
const CALCIO_RESULTS = ['Vinta', 'Pari', 'Persa'];

/** Un numero come si scrive in italiano: 12.340. */
const formatNumber = (n: number) => Math.round(n).toLocaleString('it-IT');

/** Al massimo quante coppette volano verso il contatore (con +10 ne volano 10). */
const MAX_FLYING = 10;

/**
 * Schermata Risultati: posizione, personaggio, coppe guadagnate (animate) e pulsante per continuare.
 * Le coppe sono già salvate quando si arriva qui: l'animazione è solo da guardare.
 */
export class ResultsScene extends Phaser.Scene {
  private result!: ResultsData;

  constructor() {
    super('Results');
  }

  init(data: ResultsData): void {
    this.result = data;
  }

  create(): void {
    startMenuMusic();
    fitToScreen(this);
    const { width: W, height: H } = screenSize(this);
    const d = this.result;
    const victory = d.place === 1;
    this.cameras.main.fadeIn(300, 20, 33, 61);

    this.drawBackground(W, H, victory);

    // ---- titolo: posizione ----
    const title = this.add
      .text(W / 2, 78, victory ? 'VITTORIA!' : d.quit ? 'Sei uscito' : d.mode === 'calcio' ? (d.place === 2 ? 'PAREGGIO' : 'SCONFITTA') : `${d.place}° posto`, {
        fontFamily: FONT_FAMILY,
        fontSize: victory ? '96px' : '84px',
        color: victory ? css(PALETTE.oro) : '#FFFFFF',
        stroke: css(PALETTE.bluNotte),
        strokeThickness: 12,
        shadow: { offsetX: 0, offsetY: 7, color: victory ? css(PALETTE.oroOmbra) : '#000000', fill: true, stroke: true },
      })
      .setOrigin(0.5)
      .setScale(0.3);
    this.tweens.add({ targets: title, scale: 1, duration: 450, ease: 'Back.out' });
    this.add
      .text(W / 2, 146, this.subtitle(victory), {
        fontFamily: FONT_FAMILY,
        fontSize: '28px',
        color: '#DCE4FF',
      })
      .setOrigin(0.5);

    // ---- personaggio sul piedistallo ----
    const cx = W * 0.27;
    const feetY = H * 0.78;
    this.drawPedestal(cx, feetY);
    // vittoria: scettro puntato in avanti, verso l'alto
    const hero = createCharacterPose(this, d.characterId, cx, feetY, victory ? 0.45 : 0.18).container;
    hero.setScale(2.1);
    this.add
      .text(cx, feetY + 54, getCharacter(d.characterId).name, {
        fontFamily: FONT_FAMILY,
        fontSize: '34px',
        color: '#FFFFFF',
        stroke: css(PALETTE.bluNotte),
        strokeThickness: 8,
      })
      .setOrigin(0.5);
    this.showPrize(cx, Math.min(H - 34, feetY + 108));
    if (victory) {
      // saltelli di gioia
      this.tweens.add({ targets: hero, y: feetY - 26, duration: 260, yoyo: true, repeat: -1, repeatDelay: 380, ease: 'Quad.out' });
    } else {
      // respiro tranquillo
      this.tweens.add({ targets: hero, scaleY: 2.14, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }

    // ---- pannello: coppe, cosa ho fatto e miglior dio ----
    const px = Math.min(W * 0.68, W - PANEL.width / 2 - 30);
    const panel = this.add.graphics();
    panel.fillStyle(PALETTE.bluNotte, 0.82).fillRoundedRect(px - PANEL.width / 2, PANEL.top, PANEL.width, PANEL.height, 26);
    panel.lineStyle(5, PALETTE.oro, 1).strokeRoundedRect(px - PANEL.width / 2, PANEL.top, PANEL.width, PANEL.height, 26);

    // quante coppe in questa partita (grande)
    const delta = d.trophiesDelta;
    const deltaColor = delta > 0 ? '#7CF08A' : delta < 0 ? '#FF8A8A' : '#FFFFFF';
    const rowY = PANEL.top + 58;
    const deltaText = this.add
      .text(px - 160, rowY, `${delta > 0 ? '+' : delta < 0 ? '−' : ''}${Math.abs(delta)}`, {
        fontFamily: FONT_FAMILY,
        fontSize: '76px',
        color: deltaColor,
        stroke: css(PALETTE.bluNotte),
        strokeThickness: 10,
      })
      .setOrigin(0.5)
      .setScale(0);
    const deltaIcon = this.add.image(deltaText.x + deltaText.width / 2 + 36, rowY, TEX.coppa);

    // contatore delle coppe del personaggio
    const counterY = PANEL.top + 46;
    const counterIcon = this.add.image(px + 88, counterY, TEX.coppa).setScale(0.9);
    const counter = this.add
      .text(px + 126, counterY, String(d.trophiesBefore), {
        fontFamily: FONT_FAMILY,
        fontSize: '50px',
        color: '#FFFFFF',
        stroke: css(PALETTE.bluNotte),
        strokeThickness: 8,
      })
      .setOrigin(0, 0.5);
    const total = this.add
      .text(px + 146, counterY + 42, `Coppe totali: ${d.totalTrophies - delta}`, {
        fontFamily: FONT_FAMILY,
        fontSize: '22px',
        color: '#B9C4E8',
      })
      .setOrigin(0.5);

    this.drawPlaceTable(px, PANEL.top + 146, d.place);
    this.showMyDeeds(px, PANEL.top + 228);
    this.showBestGod(px, PANEL.top + 344);

    // ---- pulsanti: tornare alla Lobby o rigiocare subito ----
    const btnY = Math.min(H - 58, PANEL.top + PANEL.height + 68);
    let leaving = false;
    const leave = (scene: string, data: object) => {
      if (leaving) return;
      leaving = true;
      this.cameras.main.fadeOut(250, 20, 33, 61);
      this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => this.scene.start(scene, data));
    };
    // i sarcofagi vinti restano salvati: si aprono la prossima volta che si passa dalla Lobby
    // con gli amici si torna nella stanza (i sarcofagi vinti restano salvati)
    const buttons = d.net
      ? [createGoldButton(this, px, btnY, 'Torna nella stanza', () => leave('Friends', {}), 340, 84, 34)]
      : [
          createGoldButton(this, px - 128, btnY, 'Lobby', () => leave('Lobby', { newSarcophagi: d.prize.sarcophagus ? 1 : 0 }), 236, 84, 36),
          createGoldButton(this, px + 128, btnY, 'Gioca ancora', () => leave(d.mode === 'calcio' ? 'Soccer' : 'Match', {}), 236, 84, 32),
        ];
    for (const b of buttons) b.setAlpha(0).disableInteractive();
    let prestigeShown = false;
    const showButton = () => {
      total.setText(`Coppe totali: ${d.totalTrophies}`);
      if (d.prestigeReached && !prestigeShown) {
        prestigeShown = true;
        this.showPrestige(cx, hero);
      }
      if (buttons[0].input?.enabled) return;
      for (const b of buttons) b.setInteractive();
      this.tweens.add({ targets: buttons, alpha: 1, duration: 250 });
    };

    // ---- sequenza animata ----
    this.time.delayedCall(600, () => {
      this.tweens.add({ targets: [deltaText, deltaIcon], scale: 1, duration: 380, ease: 'Back.out' });
    });
    this.time.delayedCall(1100, () =>
      this.animateCounter(delta, deltaIcon, counterIcon, counter, d.trophiesBefore, d.trophiesAfter, showButton),
    );
    // per sicurezza il pulsante compare comunque
    this.time.delayedCall(4500, showButton);

    if (d.missions.length || d.medals.length || d.passLevelReached) this.showNews(W, d.missions, d.medals, d.passLevelReached);

    // Evento di Natale: palle di neve prese e (se si è arrivati a un traguardo) il regalo
    if (d.snowballs !== undefined) {
      this.drawSnowballs(d.snowballs);
      const prizes = d.christmasPrizes ?? [];
      if (prizes.length) this.time.delayedCall(1900, () => this.showChristmasPrizes(prizes));
    }
  }

  /** In alto a destra: missioni compiute (gli scarabei sono già arrivati), livello del Pass e medaglie vinte con questa partita. */
  private showNews(W: number, missions: Mission[], medals: Medal[], passLevel?: number): void {
    const lines = [...missions.map((m) => [m.text, `+${m.scarabs}`]), ...(passLevel ? [[`Pass: sei al livello ${passLevel}!`, '']] : []), ...medals.map((m) => [`Medaglia: ${m.name}`, ''])].slice(0, 5);
    const w = 360;
    const h = 46 + lines.length * 26;
    const c = this.add.container(W - 24, 24);
    const g = this.add.graphics();
    g.fillStyle(PALETTE.bluNotte, 0.9).fillRoundedRect(-w, 0, w, h, 20);
    g.lineStyle(4, PALETTE.verdeNilo, 1).strokeRoundedRect(-w, 0, w, h, 20);
    c.add(g);
    const line = (y: number, text: string, size: number, color: string, right = false) => {
      const t = this.add.text(right ? -18 : -w + 18, y, text, { fontFamily: FONT_FAMILY, fontSize: `${size}px`, color }).setOrigin(right ? 1 : 0, 0.5);
      c.add(right ? t : t.setScale(Math.min(1, (w - 90) / t.width)));
    };
    const title = !missions.length && !medals.length ? 'Livello nuovo!' : !missions.length && !passLevel ? 'Nuova medaglia!' : !missions.length || medals.length ? 'Evviva!' : missions.length > 1 ? 'Missioni compiute!' : 'Missione compiuta!';
    line(23, title, 26, '#7CF08A');
    c.add(this.add.image(-34, 23, missions.length ? TEX.scarabeo : TEX.coppa).setScale(0.45));
    lines.forEach(([text, right], i) => {
      line(52 + i * 26, text, 20, '#FFFFFF');
      if (right) line(52 + i * 26, right, 22, css(PALETTE.oro), true);
    });
    c.setScale(0);
    this.tweens.add({ targets: c, scale: 1, duration: 380, delay: 1300, ease: 'Back.out' });
    this.time.delayedCall(1300, () => playSfx('reward'));
  }

  /** Natale: in alto a sinistra quante palle di neve si sono prese in questa partita e il totale. */
  private drawSnowballs(n: number): void {
    const c = this.add.container(24, 24);
    const g = this.add.graphics();
    g.fillStyle(PALETTE.bluNotte, 0.85).fillRoundedRect(0, 0, 300, 86, 22);
    g.lineStyle(4, 0xbfeaff, 1).strokeRoundedRect(0, 0, 300, 86, 22);
    c.add(g);
    c.add(this.add.image(44, 43, TEX.pallaNeve).setScale(1.5));
    c.add(this.add.text(82, 28, `+${n} palle di neve`, { fontFamily: FONT_FAMILY, fontSize: '28px', color: '#FFFFFF' }).setOrigin(0, 0.5));
    c.add(
      this.add
        .text(82, 62, `Totale di Natale: ${SaveManager.getSnowballs()}`, { fontFamily: FONT_FAMILY, fontSize: '20px', color: '#BFEAFF' })
        .setOrigin(0, 0.5),
    );
    c.setScale(0);
    this.tweens.add({ targets: c, scale: 1, duration: 380, delay: 900, ease: 'Back.out' });
  }

  /** Natale: finestra "Regalo di Natale!" per ogni premio preso (un dio sbloccato o scarabei). */
  private showChristmasPrizes(prizes: ChristmasPrize[]): void {
    const prize = prizes[0];
    if (!prize) return;
    const { width: W, height: H } = screenSize(this);
    const parts: Phaser.GameObjects.GameObject[] = [];
    const dim = this.add.rectangle(0, 0, W, H, PALETTE.bluNotte, 0.75).setOrigin(0).setDepth(9000).setInteractive();
    parts.push(dim);
    const box = this.add.container(W / 2, H / 2).setDepth(9001);
    parts.push(box);
    const g = this.add.graphics();
    g.fillStyle(0x1b5e3a, 1).fillRoundedRect(-300, -250, 600, 500, 30);
    g.lineStyle(7, PALETTE.oro, 1).strokeRoundedRect(-300, -250, 600, 500, 30);
    g.lineStyle(3, 0xd62f3a, 1).strokeRoundedRect(-286, -236, 572, 472, 24);
    box.add(g);
    box.add(
      this.add
        .text(0, -200, 'Regalo di Natale!', {
          fontFamily: FONT_FAMILY,
          fontSize: '50px',
          color: css(PALETTE.oro),
          stroke: css(PALETTE.bluNotte),
          strokeThickness: 9,
        })
        .setOrigin(0.5),
    );
    box.add(
      this.add
        .text(0, -148, `${prize.snowballs} palle di neve raccolte`, { fontFamily: FONT_FAMILY, fontSize: '24px', color: '#BFEAFF' })
        .setOrigin(0.5),
    );
    const halo = this.add.image(0, -10, TEX.bagliore).setTint(PALETTE.oro).setBlendMode(Phaser.BlendModes.ADD).setScale(3.4).setAlpha(0.7);
    box.add(halo);
    this.tweens.add({ targets: halo, scale: 4, alpha: 0.4, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    let line: string;
    if (prize.characterId) {
      const pose = createCharacterPose(this, prize.characterId, 0, 110).container.setScale(1.5);
      addChristmasLook(this, pose, prize.characterId);
      box.add(pose);
      line = `Hai sbloccato ${getCharacter(prize.characterId).name}!`;
    } else {
      box.add(this.add.image(0, -10, TEX.scarabeo).setScale(2.2));
      line = `+${prize.scarabs} scarabei d'oro!`;
    }
    box.add(
      this.add
        .text(0, 150, line, { fontFamily: FONT_FAMILY, fontSize: '36px', color: '#FFFFFF', stroke: css(PALETTE.bluNotte), strokeThickness: 7 })
        .setOrigin(0.5),
    );
    const snow = this.add.particles(0, 0, TEX.fiocco, {
      x: { min: W / 2 - 290, max: W / 2 + 290 },
      y: H / 2 - 250,
      speedY: { min: 40, max: 90 },
      speedX: { min: -15, max: 15 },
      scale: { min: 0.4, max: 1 },
      lifespan: 5500,
      frequency: 90,
    });
    snow.setDepth(9002);
    parts.push(snow);
    flashScreen(this, 300, 255, 255, 255);
    const ok = createGoldButton(this, W / 2, H / 2 + 208, 'Evviva!', () => {
      for (const p of parts) p.destroy();
      this.showChristmasPrizes(prizes.slice(1));
    }, 220, 70, 34);
    ok.setDepth(9003);
    parts.push(ok);
    box.setScale(0.5).setAlpha(0);
    this.tweens.add({ targets: box, scale: 1, alpha: 1, duration: 350, ease: 'Back.out' });
  }

  /** Il personaggio ha appena raggiunto 1000 coppe: Prestigio 1 con il suo titolo. */
  private showPrestige(cx: number, hero: Phaser.GameObjects.Container): void {
    const data = getCharacter(this.result.characterId);
    flashScreen(this, 400, 255, 230, 160);
    const halo = this.add.image(hero.x, hero.y - 170, TEX.bagliore).setTint(PALETTE.oro).setBlendMode(Phaser.BlendModes.ADD).setScale(0);
    this.children.moveBelow(halo, hero);
    this.tweens.add({ targets: halo, scale: 5, alpha: 0.7, duration: 600, ease: 'Back.out' });
    const box = this.add.container(cx - 30, 200).setScale(0);
    const g = this.add.graphics();
    g.fillStyle(PALETTE.bluNotte, 0.92).fillRoundedRect(-200, -52, 400, 104, 22);
    g.lineStyle(5, PALETTE.oro, 1).strokeRoundedRect(-200, -52, 400, 104, 22);
    box.add(g);
    box.add(this.add.image(-152, 0, TEX.stemmaPrestigio).setScale(0.75));
    box.add(this.add.text(36, -18, 'PRESTIGIO 1!', { fontFamily: FONT_FAMILY, fontSize: '40px', color: css(PALETTE.oro) }).setOrigin(0.5));
    box.add(this.add.text(36, 24, `${data.name} — ${data.title}`, { fontFamily: FONT_FAMILY, fontSize: '24px', color: '#FFFFFF' }).setOrigin(0.5));
    this.tweens.add({ targets: box, scale: 1, duration: 450, ease: 'Back.out' });
    for (let i = 0; i < 24; i++) {
      const p = this.add.image(hero.x, hero.y - 150, TEX.scintilla).setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({
        targets: p,
        x: p.x + Phaser.Math.Between(-220, 220),
        y: p.y - Phaser.Math.Between(40, 260),
        alpha: 0,
        angle: 180,
        duration: Phaser.Math.Between(600, 1200),
        onComplete: () => p.destroy(),
      });
    }
  }

  /** Cosa ho fatto io: danni, avversari sconfitti e (nel Calcio) gol. */
  private showMyDeeds(cx: number, y: number): void {
    const { damage, defeats, goals } = this.result.summary.mine;
    const deeds: { icon: string; scale: number; n: number; label: string }[] = [
      { icon: TEX.scoppio, scale: 0.85, n: damage, label: damage === 1 ? 'danno' : 'danni' },
      { icon: TEX.spadeIncrociate, scale: 0.85, n: defeats, label: defeats === 1 ? 'sconfitto' : 'sconfitti' },
    ];
    if (this.result.mode === 'calcio') deeds.push({ icon: TEX.palla, scale: 0.8, n: goals, label: 'gol' });
    // icona, numero e parola in fila; le file una accanto all'altra, centrate
    const items = deeds.map((it) => {
      const c = this.add.container(0, y);
      const icon = this.add.image(22, 0, it.icon).setScale(it.scale);
      const n = this.add.text(52, 0, formatNumber(it.n), { fontFamily: FONT_FAMILY, fontSize: '36px', color: '#FFFFFF' }).setOrigin(0, 0.5);
      const label = this.add.text(52 + n.width + 8, 3, it.label, { fontFamily: FONT_FAMILY, fontSize: '22px', color: '#B9C4E8' }).setOrigin(0, 0.5);
      c.add([icon, n, label]).setSize(label.x + label.width, 50);
      return c;
    });
    const gap = 34;
    const total = items.reduce((sum, c) => sum + c.width, 0) + gap * (items.length - 1);
    const fit = Math.min(1, (PANEL.width - 50) / total);
    let left = cx - (total * fit) / 2;
    items.forEach((c, i) => {
      c.setPosition(left, y).setScale(fit).setAlpha(0);
      left += (c.width + gap) * fit;
      this.tweens.add({ targets: c, alpha: 1, x: { from: c.x - 20, to: c.x }, delay: 1100 + 150 * i, duration: 300, ease: 'Quad.out' });
    });
  }

  /** Il miglior dio della partita: testa, nome e cosa ha fatto. Se sono io, si festeggia! */
  private showBestGod(cx: number, y: number): void {
    const { best, finished } = this.result.summary;
    if (!best) return;
    const w = PANEL.width - 40;
    const h = 124;
    const box = this.add.container(cx, y);
    const g = this.add.graphics();
    g.fillStyle(best.isMe ? 0x7a5410 : 0x24345e, 1).fillRoundedRect(-w / 2, -h / 2, w, h, 20);
    g.lineStyle(best.isMe ? 5 : 3, PALETTE.oro, 1).strokeRoundedRect(-w / 2, -h / 2, w, h, 20);
    box.add(g);
    const headX = -w / 2 + 70;
    box.add(this.add.image(headX, 0, TEX.bagliore).setTint(PALETTE.oro).setBlendMode(Phaser.BlendModes.ADD).setScale(1.5).setAlpha(0.55));
    box.add(addHead(this, headX, 0, best.characterId, best.look, 100));
    const { damage, defeats, goals } = best.tally;
    const did = [`${formatNumber(damage)} danni`, `${defeats} ${defeats === 1 ? 'sconfitto' : 'sconfitti'}`];
    if (this.result.mode === 'calcio') did.push(`${goals} gol`);
    const god = getCharacter(best.characterId).name;
    const line = (dy: number, text: string, size: number, color: string) => {
      const t = this.add.text(-w / 2 + 136, dy, text, { fontFamily: FONT_FAMILY, fontSize: `${size}px`, color }).setOrigin(0, 0.5);
      box.add(t.setScale(Math.min(1, (w - 156) / t.width)));
    };
    line(-38, finished ? 'Miglior dio della partita' : 'Miglior dio finora', 22, css(PALETTE.oro));
    line(-4, best.isMe ? `Sei tu, con ${god}!` : `${best.name} con ${god}`, 34, '#FFFFFF');
    line(34, did.join('  ·  '), 22, '#DCE4FF');
    box.setScale(0);
    this.tweens.add({ targets: box, scale: 1, delay: 1500, duration: 380, ease: 'Back.out' });
    if (best.isMe) this.time.delayedCall(1800, () => sparkBurst(this, cx + headX, y, 16, 150));
  }

  /** Il premio per il posto, sotto al piedistallo: un sarcofago (si apre nella Lobby) e/o scarabei. */
  private showPrize(x: number, y: number): void {
    const { sarcophagus, scarabs } = this.result.prize;
    const items: { icon: string; scale: number; text: string }[] = [];
    if (sarcophagus) items.push({ icon: TEX.sarcofagoIcona, scale: 0.55, text: sarcophagus === 'legno' ? '+1 sarcofago di legno' : '+1 sarcofago!' });
    if (scarabs) items.push({ icon: TEX.scarabeo, scale: 0.7, text: `+${scarabs}` });
    if (!items.length) return;
    const box = this.add.container(x, y);
    const g = this.add.graphics();
    box.add(g);
    // si mettono in fila icona e scritta, poi la pillola si allarga quanto serve
    const parts = items.map((it) => ({
      icon: this.add.image(0, -4, it.icon).setScale(it.scale),
      text: this.add.text(0, 0, it.text, { fontFamily: FONT_FAMILY, fontSize: '28px', color: css(PALETTE.oro) }).setOrigin(0, 0.5),
    }));
    const ICON = 50;
    const GAP = 26;
    const total = parts.reduce((sum, p) => sum + ICON + p.text.width, 0) + GAP * (parts.length - 1);
    let left = -total / 2;
    for (const p of parts) {
      p.icon.x = left + ICON / 2 - 4;
      p.text.x = left + ICON;
      left += ICON + p.text.width + GAP;
      box.add([p.icon, p.text]);
    }
    const w = total + 44;
    g.fillStyle(PALETTE.bluNotte, 0.85).fillRoundedRect(-w / 2, -28, w, 56, 28);
    g.lineStyle(3, PALETTE.oro, 1).strokeRoundedRect(-w / 2, -28, w, 56, 28);
    box.setScale(0);
    this.tweens.add({ targets: box, scale: 1, delay: 900, duration: 380, ease: 'Back.out' });
    const first = parts[0].icon;
    this.tweens.add({ targets: first, angle: { from: -8, to: 8 }, duration: 260, yoyo: true, repeat: -1, delay: 1300, repeatDelay: 900 });
  }

  /** Le coppe volano una alla volta nel contatore (o, se si perdono, il numero scende). */
  private animateCounter(
    delta: number,
    from: Phaser.GameObjects.Image,
    to: Phaser.GameObjects.Image,
    counter: Phaser.GameObjects.Text,
    before: number,
    after: number,
    done: () => void,
  ): void {
    if (delta === 0) {
      done();
      return;
    }
    const steps = Math.min(Math.abs(delta), MAX_FLYING);
    const gap = 120;
    for (let i = 0; i < steps; i++) {
      this.time.delayedCall(i * gap, () => {
        const value = Math.round(before + ((after - before) * (i + 1)) / steps);
        if (delta > 0) {
          const cup = this.add.image(from.x, from.y, TEX.coppa).setScale(0.6);
          const midX = (from.x + to.x) / 2 + Phaser.Math.Between(-60, 60);
          const midY = Math.min(from.y, to.y) - 70;
          // volo ad arco: prima su, poi giù nel contatore
          this.tweens.addCounter({
            from: 0,
            to: 1,
            duration: 420,
            ease: 'Sine.in',
            onUpdate: (tw) => {
              const t = tw.getValue() ?? 0;
              const u = 1 - t;
              cup.setPosition(u * u * from.x + 2 * u * t * midX + t * t * to.x, u * u * from.y + 2 * u * t * midY + t * t * to.y);
              cup.setScale(0.6 + 0.3 * t);
            },
            onComplete: () => {
              cup.destroy();
              this.bumpCounter(counter, to, value, '#7CF08A');
              if (i === steps - 1) done();
            },
          });
        } else {
          this.bumpCounter(counter, to, value, '#FF8A8A');
          if (i === steps - 1) this.time.delayedCall(200, done);
        }
      });
    }
  }

  private bumpCounter(counter: Phaser.GameObjects.Text, icon: Phaser.GameObjects.Image, value: number, flash: string): void {
    counter.setText(String(value)).setColor(flash);
    this.tweens.killTweensOf([counter, icon]);
    counter.setScale(1);
    icon.setScale(0.9);
    this.tweens.add({ targets: counter, scale: 1.2, duration: 70, yoyo: true });
    this.tweens.add({ targets: icon, scale: 1.08, duration: 70, yoyo: true });
    this.time.delayedCall(150, () => counter.setColor('#FFFFFF'));
  }

  /** Riga sotto il titolo: com'è andata, in Solo o in Duo. */
  private subtitle(victory: boolean): string {
    const d = this.result;
    if (d.quit) return d.mode === 'calcio' ? 'Uscire conta come partita persa' : 'Uscire conta come ultimo posto';
    if (d.mode === 'calcio') return `Calcio del Nilo — Noi ${d.score?.[0] ?? 0} – ${d.score?.[1] ?? 0} Loro`;
    if (d.mode === 'duo') return victory ? 'La tua squadra è l’ultima rimasta!' : `su ${d.playerCount} squadre`;
    return victory ? 'Sei l’ultimo rimasto!' : `su ${d.playerCount} giocatori`;
  }

  /** Tabellina dei posti: quante coppe dà ogni posizione, con la tua evidenziata. */
  private drawPlaceTable(cx: number, y: number, place: number): void {
    const table = trophyTable(this.result.mode ?? 'solo');
    const n = table.length;
    const calcio = this.result.mode === 'calcio';
    const cellW = calcio ? 110 : n <= 5 ? 74 : 44;
    const gap = 3;
    const startX = cx - ((cellW + gap) * n - gap) / 2 + cellW / 2;
    const g = this.add.graphics();
    table.forEach((t, i) => {
      const x = startX + i * (cellW + gap);
      const mine = i + 1 === place;
      g.fillStyle(mine ? PALETTE.oro : 0x24345e, 1).fillRoundedRect(x - cellW / 2, y - 30, cellW, 60, 8);
      if (mine) g.lineStyle(3, 0xffffff, 1).strokeRoundedRect(x - cellW / 2, y - 30, cellW, 60, 8);
      const color = mine ? css(PALETTE.bluNotte) : '#B9C4E8';
      this.add.text(x, y - 13, calcio ? CALCIO_RESULTS[i] : `${i + 1}°`, { fontFamily: FONT_FAMILY, fontSize: '18px', color }).setOrigin(0.5);
      this.add
        .text(x, y + 12, t > 0 ? `+${t}` : t < 0 ? `−${-t}` : '0', { fontFamily: FONT_FAMILY, fontSize: '20px', color })
        .setOrigin(0.5);
    });
  }

  private drawBackground(W: number, H: number, victory: boolean): void {
    const bg = this.add.graphics();
    bg.fillGradientStyle(PALETTE.lapislazzuli, PALETTE.lapislazzuli, PALETTE.bluNotte, PALETTE.bluNotte, 1);
    bg.fillRect(0, 0, W, H);
    // pavimento di sabbia in basso
    bg.fillStyle(PALETTE.sabbiaScura, 1).fillRect(0, H * 0.82, W, H * 0.18);
    bg.fillStyle(PALETTE.sabbia, 1).fillRect(0, H * 0.82, W, 10);

    // raggi di luce che girano dietro al personaggio (più forti se hai vinto)
    const rays = this.add.graphics({ x: W * 0.27, y: H * 0.5 });
    const n = 14;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      rays.fillStyle(victory ? PALETTE.oro : 0x6f86d6, victory ? 0.22 : 0.1);
      rays.slice(0, 0, 520, a, a + Math.PI / n, false).fillPath();
    }
    this.tweens.add({ targets: rays, angle: 360, duration: 30000, repeat: -1 });

    if (victory) {
      // scintille d'oro che salgono
      this.add.particles(0, 0, TEX.scintilla, {
        x: { min: 0, max: W },
        y: H + 20,
        speedY: { min: -160, max: -70 },
        speedX: { min: -20, max: 20 },
        scale: { start: 0.7, end: 0.1 },
        alpha: { start: 1, end: 0 },
        lifespan: 4500,
        frequency: 90,
        tint: [PALETTE.oro, 0xfff1c1, PALETTE.turchese],
      });
    }
  }

  private drawPedestal(cx: number, feetY: number): void {
    const g = this.add.graphics();
    g.fillStyle(0x8c6a3f, 1).fillRect(cx - 120, feetY, 240, 34);
    g.fillStyle(0xc9a36a, 1).fillEllipse(cx, feetY, 240, 46);
    g.lineStyle(4, PALETTE.bluNotte, 1).strokeEllipse(cx, feetY, 240, 46);
    g.lineStyle(4, PALETTE.oro, 1).strokeEllipse(cx, feetY, 200, 34);
  }
}
