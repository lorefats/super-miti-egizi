import Phaser from 'phaser';
import { playSfx } from '../audio/Sound';
import { startMenuMusic } from '../audio/Music';
import { TEX } from '../art';
import { PALETTE, css } from '../art/palette';
import { FONT_FAMILY, formatNumber } from '../config';
import { getRosterEntry } from '../data/characters';
import {
  COSMETICS,
  PASS,
  PASS_LAST,
  PASS_STEPS,
  shownReward,
  type CosmeticId,
  type CosmeticKind,
  type PassReward,
  type PassStep,
  type PassTier,
} from '../data/pass';
import { getSkin, type SkinData } from '../data/skins';
import { SaveManager } from '../save/SaveManager';
import { createGoldButton } from '../ui/GoldButton';
import { arrowButton, backButton, currencyPill, goTo, makePressable, menuBackground, outlinedText, progressBar, sparkBurst } from '../ui/MenuKit';
import { addCloseButton, openModal } from '../ui/Modal';
import { describePassReward, passRewardIcon } from '../ui/PassReward';
import { openSkinPanel } from '../ui/SkinPanel';
import { showToast } from '../ui/Toast';
import { flashScreen } from '../ui/screenFx';
import { fitToScreen, screenSize } from '../ui/fitScreen';

const CARD_W = 200;
const CARD_H = 384;
const GAP = 18;
const SIDE = 40;
/** Il pannello in basso: le due versioni da comprare, oppure "Ritira tutto". */
const BOTTOM_H = 136;
/** Un tocco che si muove più di così è un trascinamento (non preme le carte). */
const DRAG_SLOP = 14;
/** Righe dell'elenco dei premi e degli oggetti: quante per pagina. */
const LIST_PAGE = 7;
const ITEMS_PAGE = 8;
const GREEN = '#7CF08A';
const TIERS: PassTier[] = ['normale', 'egizio'];
/** Come si riconoscono le due versioni: blu e oro. */
const TIER_LOOK: Record<PassTier, { short: string; fill: number; alpha: number; border: number; text: string }> = {
  normale: { short: 'Normale', fill: 0x14213d, alpha: 0.5, border: 0x8fb4ff, text: '#C9D6FF' },
  egizio: { short: 'Egizio', fill: 0xb9701c, alpha: 0.75, border: 0xf2b632, text: '#FFE9A8' },
};
const KIND_NAME: Record<CosmeticKind, string> = { cornice: 'Cornice', titolo: 'Titolo', effetto: 'Effetto dei colpi' };

/**
 * Il Pass (sezione 23): le 35 soglie da scorrere col dito, ognuna con il premio del Normale e quello dell'Egizio.
 * Prima di comprarlo si vedono tutti i premi, i due prezzi e quanti scarabei mancano. Gli XP si vedono solo qui.
 */
export class PassScene extends Phaser.Scene {
  private strip!: Phaser.GameObjects.Container;
  private bottom?: Phaser.GameObjects.Container;
  private panel?: Phaser.GameObjects.Container;
  private money!: Phaser.GameObjects.Text;
  private title!: Phaser.GameObjects.Text;
  private itemsButton?: Phaser.GameObjects.Container;
  private minX = 0;
  private dragging = false;
  private dragStartX = 0;
  private stripStartX = 0;
  private dragDist = 0;
  private velocity = 0;
  private lastMoveX = 0;

  constructor() {
    super('Pass');
  }

  create(): void {
    startMenuMusic();
    fitToScreen(this, () => this.scene.restart({}));
    const { width: W, height: H } = screenSize(this);
    this.panel = undefined;
    this.bottom = undefined;
    this.dragging = false;
    this.velocity = 0;
    this.cameras.main.fadeIn(250, 20, 33, 61);
    menuBackground(this, W, H);

    this.minX = Math.min(0, W - (2 * SIDE + PASS_LAST * (CARD_W + GAP) - GAP));
    this.strip = this.add.container(0, 0);
    this.buildStrip();
    // si parte dal primo premio da ritirare, o dalla soglia a cui si è
    const focus = SaveManager.getClaimablePassSteps()[0] ?? Math.max(1, SaveManager.getPassProgress().step);
    this.strip.x = Phaser.Math.Clamp(W * 0.3 - this.cardX(focus), this.minX, 0);

    const top = this.add.graphics();
    top.fillStyle(PALETTE.bluNotte, 0.85).fillRect(0, 0, W, 100);
    top.fillStyle(PALETTE.oro, 1).fillRect(0, 100, W, 3);
    backButton(this, () => goTo(this, 'Shop'));
    this.title = outlinedText(this, W / 2, 50, '', 44, css(PALETTE.oro));
    this.money = currencyPill(this, W - 196, 26, TEX.scarabeo, SaveManager.getCurrencies().scarabs).text;
    this.drawXpBar(W);
    this.itemsButton = undefined;
    this.updateTop();
    this.buildBottom();
    this.setupDrag();
  }

  update(_t: number, dtMs: number): void {
    if (this.dragging || Math.abs(this.velocity) < 0.01) return;
    // scivola ancora un po' dopo aver lasciato il dito
    this.strip.x = Phaser.Math.Clamp(this.strip.x + this.velocity * dtMs, this.minX, 0);
    this.velocity *= Math.pow(0.92, dtMs / 16.7);
  }

  private text(x: number, y: number, text: string, size: number, color = '#FFFFFF'): Phaser.GameObjects.Text {
    return this.add.text(x, y, text, { fontFamily: FONT_FAMILY, fontSize: `${size}px`, color, align: 'center' }).setOrigin(0.5);
  }

  /** Il nome della versione che si ha, gli scarabei e il pulsante con le cose già prese (se ce n'è). */
  private updateTop(): void {
    const tier = SaveManager.getPassTier();
    this.title.setText(tier ? PASS.tiers[tier].name : PASS.name);
    this.money.setText(String(SaveManager.getCurrencies().scarabs));
    if (!this.itemsButton && SaveManager.getCosmetics().length) {
      this.itemsButton = createGoldButton(this, 226, 50, 'I miei oggetti', () => this.openItems(0), 230, 60, 25, 'blu');
    }
  }

  /** Soglia e XP (avanzano anche prima di comprare il Pass), e come si guadagnano. */
  private drawXpBar(W: number): void {
    const { step, xp } = SaveManager.getPassProgress();
    const max = step >= PASS_LAST;
    const y = 134;
    this.text(SIDE, y, `Soglia ${step}`, 32, css(PALETTE.oro)).setOrigin(0, 0.5);
    progressBar(this, SIDE + 170, y - 13, 300, 26, max ? 1 : xp / PASS.xpPerStep, PALETTE.turchese);
    this.text(SIDE + 320, y, max ? 'Sei in cima!' : `${xp} / ${PASS.xpPerStep} XP`, 20);
    const how = this.text(W - SIDE, y, `Partita finita +${PASS.xp.match} XP · Vittoria +${PASS.xp.victory} · Missione +${PASS.xp.mission}`, 24, '#DCE4FF').setOrigin(1, 0.5);
    how.setScale(Math.min(1, (W - 2 * SIDE - 500) / how.width));
  }

  // ------------------------------------------------------------ le soglie

  private cardX(n: number): number {
    return SIDE + CARD_W / 2 + (n - 1) * (CARD_W + GAP);
  }

  private buildStrip(): void {
    this.strip.removeAll(true);
    const y = (152 + screenSize(this).height - BOTTOM_H) / 2 + 8;
    PASS_STEPS.forEach((step, i) => this.strip.add(this.buildCard(step, i + 1, y)));
  }

  private buildCard(step: PassStep, n: number, y: number): Phaser.GameObjects.Container {
    const mine = SaveManager.getPassTier();
    const reached = n <= SaveManager.getPassProgress().step;
    const claimed = SaveManager.isPassClaimed(n);
    const ready = reached && !claimed && !!mine;
    const best = n === PASS_LAST;
    const hw = CARD_W / 2;
    const hh = CARD_H / 2;
    const c = this.add.container(this.cardX(n), y);
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.35).fillRoundedRect(-hw, -hh + 6, CARD_W, CARD_H, 20);
    g.fillStyle(best ? 0xb8481f : reached ? 0x2f56b8 : 0x3a4670, 1).fillRoundedRect(-hw, -hh, CARD_W, CARD_H, 20);
    g.lineStyle(ready ? 7 : 4, ready || best ? PALETTE.oro : claimed ? PALETTE.verdeNilo : PALETTE.bluNotte, 1).strokeRoundedRect(-hw, -hh, CARD_W, CARD_H, 20);
    c.add(g);
    c.add(this.text(0, -hh + 24, `Soglia ${n}`, 25, reached ? css(PALETTE.oro) : '#C6CEE6'));

    // sopra il premio del Normale, sotto quello dell'Egizio
    TIERS.forEach((tier, i) => {
      const look = TIER_LOOK[tier];
      const top = -hh + 44 + i * 142;
      const half = this.add.container(0, top);
      const hg = this.add.graphics();
      hg.fillStyle(look.fill, look.alpha).fillRoundedRect(-hw + 8, 0, CARD_W - 16, 136, 14);
      hg.lineStyle(mine === tier ? 4 : 2, look.border, mine === tier ? 1 : 0.6).strokeRoundedRect(-hw + 8, 0, CARD_W - 16, 136, 14);
      half.add(hg);
      half.add(this.text(-hw + 18, 15, look.short, 18, look.text).setOrigin(0, 0.5));
      const r = shownReward(step, tier);
      half.add(passRewardIcon(this, r, 0, 64).setScale(0.62));
      const { type, name } = describePassReward(r);
      const isAmount = r.kind === 'scarabei' || r.kind === 'polvere';
      const label = this.text(0, 117, r.kind === 'cornice' ? `${type} ${name}` : name, isAmount ? 27 : 21);
      label.setScale(Math.min(1, (CARD_W - 28) / label.width));
      half.add(label);
      // quello che non si ha è più spento
      if (mine === 'normale' && tier === 'egizio') half.setAlpha(0.6);
      c.add(half);
    });

    // in basso: ritirato, da ritirare o bloccato
    const by = hh - 30;
    if (claimed) c.add(this.text(0, by, 'Ritirato', 25, GREEN));
    else if (ready) {
      const tag = this.add.container(0, by);
      const tg = this.add.graphics();
      tg.fillStyle(PALETTE.oro, 1).fillRoundedRect(-78, -22, 156, 44, 16).lineStyle(4, PALETTE.bluNotte, 1).strokeRoundedRect(-78, -22, 156, 44, 16);
      tag.add([tg, this.text(0, -1, 'Ritira!', 27, css(PALETTE.bluNotte))]);
      c.add(tag);
      this.tweens.add({ targets: tag, scale: 1.07, duration: 450, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    } else {
      c.add(this.add.image(-58, by, TEX.lucchetto).setScale(0.55));
      c.add(this.text(14, by, reached ? 'Col Pass' : 'Bloccato', 23, '#C6CEE6'));
    }
    makePressable(c, CARD_W, CARD_H, () => (ready ? this.claim(n) : this.openReward(n)), () => this.dragDist < DRAG_SLOP);
    return c;
  }

  private setupDrag(): void {
    this.input.on(Phaser.Input.Events.POINTER_DOWN, (p: Phaser.Input.Pointer) => {
      this.dragDist = 0;
      this.velocity = 0;
      // con una finestra aperta, o toccando il pannello in basso, le soglie stanno ferme
      if (this.panel || p.y > screenSize(this).height - BOTTOM_H) return;
      this.dragging = true;
      this.dragStartX = this.lastMoveX = p.x;
      this.stripStartX = this.strip.x;
    });
    this.input.on(Phaser.Input.Events.POINTER_MOVE, (p: Phaser.Input.Pointer) => {
      if (!this.dragging || !p.isDown) return;
      this.dragDist = Math.max(this.dragDist, Math.abs(p.x - this.dragStartX));
      this.strip.x = Phaser.Math.Clamp(this.stripStartX + p.x - this.dragStartX, this.minX, 0);
      this.velocity = (p.x - this.lastMoveX) / Math.max(8, this.game.loop.delta);
      this.lastMoveX = p.x;
    });
    const up = () => {
      this.dragging = false;
      if (this.dragDist < DRAG_SLOP) this.velocity = 0;
    };
    this.input.on(Phaser.Input.Events.POINTER_UP, up);
    this.input.on(Phaser.Input.Events.POINTER_UP_OUTSIDE, up);
    // rotella del mouse (per provare al computer)
    this.input.on(Phaser.Input.Events.POINTER_WHEEL, (_p: Phaser.Input.Pointer, _o: unknown, dx: number, dy: number) => {
      if (!this.panel) this.strip.x = Phaser.Math.Clamp(this.strip.x - (dx || dy), this.minX, 0);
    });
  }

  // ------------------------------------------------------------ pannello in basso

  private buildBottom(): void {
    this.bottom?.destroy();
    const { width: W, height: H } = screenSize(this);
    const c = (this.bottom = this.add.container(0, H - BOTTOM_H));
    const g = this.add.graphics();
    g.fillStyle(PALETTE.bluNotte, 0.92).fillRect(0, 0, W, BOTTOM_H).fillStyle(PALETTE.oro, 1).fillRect(0, 0, W, 4);
    c.add(g);
    const y = BOTTOM_H / 2 + 2;
    const left = (dy: number, text: string, size: number, color = '#FFFFFF') => {
      const t = this.text(SIDE, y + dy, text, size, color).setOrigin(0, 0.5);
      c.add(t);
      return t;
    };

    const tier = SaveManager.getPassTier();
    if (!tier) {
      // le due versioni una accanto all'altra, e l'elenco di tutti i premi
      const offerW = (W - 2 * SIDE - 220 - 32) / 2;
      TIERS.forEach((t, i) => c.add(this.offer(SIDE + offerW / 2 + i * (offerW + 16), y, offerW, t, PASS.tiers[t].name)));
      c.add(createGoldButton(this, W - SIDE - 110, y, 'Elenco premi', () => this.openList(0), 220, 96, 28, 'blu'));
      return;
    }

    const ready = SaveManager.getClaimablePassSteps().length;
    const done = PASS_STEPS.filter((_, i) => SaveManager.isPassClaimed(i + 1)).length;
    const all = done === PASS_LAST;
    left(-20, ready ? `Hai ${ready} ${ready === 1 ? 'premio' : 'premi'} da ritirare!` : all ? 'Hai ritirato tutti i premi!' : 'Gioca per il prossimo premio', 30, ready || all ? GREEN : '#FFFFFF');
    left(20, `Ritirati ${done} su ${PASS_LAST} · non scade mai`, 23, '#DCE4FF');
    let right = W - SIDE;
    if (ready > 1) {
      c.add(createGoldButton(this, right - 135, y, 'Ritira tutto', () => this.claimAll(), 270, 88, 34));
      right -= 286;
    }
    if (tier === 'normale') c.add(this.offer(right - 200, y, 400, 'egizio', "Passa all'Egizio"));
  }

  /** Il pulsante di una versione: nome, prezzo e quanto manca, con la barra. */
  private offer(x: number, y: number, w: number, tier: PassTier, title: string): Phaser.GameObjects.Container {
    const price = SaveManager.getPassPrice(tier)!;
    const money = SaveManager.getCurrencies().scarabs;
    const missing = price - money;
    const h = 104;
    const hw = w / 2;
    const gold = tier === 'egizio';
    const c = this.add.container(x, y);
    const g = this.add.graphics();
    g.fillStyle(gold ? 0x8a4a12 : 0x2f56b8, 1).fillRoundedRect(-hw, -h / 2, w, h, 20);
    g.lineStyle(missing > 0 ? 3 : 6, gold ? PALETTE.oro : 0x8fb4ff, 1).strokeRoundedRect(-hw, -h / 2, w, h, 20);
    c.add(g);
    c.add(this.text(-hw + 20, -25, title, 29).setOrigin(0, 0.5));
    const cost = this.text(hw - 20, -25, formatNumber(price), 32, css(PALETTE.oro)).setOrigin(1, 0.5);
    c.add([cost, this.add.image(cost.x - cost.width - 24, -25, TEX.scarabeo).setScale(0.68)]);
    c.add(progressBar(this, -hw + 20, 8, w - 40, 30, money / price, missing > 0 ? PALETTE.oro : PALETTE.verdeNilo));
    c.add(this.text(0, 23, missing > 0 ? `Ti mancano ${formatNumber(missing)} scarabei` : 'Tocca per comprarlo!', 20));
    makePressable(c, w, h, () => {
      if (missing <= 0) {
        this.askConfirm(tier);
        return;
      }
      playSfx('denied');
      showToast(this, `Ti mancano ${formatNumber(missing)} scarabei d'oro:\nvinci partite e fai le missioni!`, 2.5);
    });
    return c;
  }

  // ------------------------------------------------------------ finestre

  private closePanel(): void {
    this.panel?.destroy();
    this.panel = undefined;
  }

  private openBox(w: number, h: number, onOutside: () => void): Phaser.GameObjects.Container {
    this.closePanel();
    const { root, box } = openModal(this, w, h, PALETTE.oro, onOutside);
    this.panel = root;
    return box;
  }

  /** Le frecce e il numero di pagina in fondo a un elenco. */
  private addPager(box: Phaser.GameObjects.Container, y: number, page: number, pages: number, open: (page: number) => void): void {
    if (pages < 2) return;
    if (page > 0) box.add(arrowButton(this, -90, y, -1, () => open(page - 1)));
    if (page < pages - 1) box.add(arrowButton(this, 90, y, 1, () => open(page + 1)));
    box.add(this.text(0, y, `${page + 1} / ${pages}`, 28));
  }

  /** Tutti i premi in un elenco, a pagine: una colonna per versione. */
  private openList(page: number): void {
    const w = 1080;
    const h = 620;
    const close = () => this.closePanel();
    const box = this.openBox(w, h, close);
    const from = page * LIST_PAGE;
    const shown = PASS_STEPS.slice(from, from + LIST_PAGE);
    const top = -h / 2;
    const colW = 455;
    const colX = [-w / 2 + 100, -w / 2 + 100 + colW + 16];
    TIERS.forEach((tier, i) => box.add(outlinedText(this, colX[i] + colW / 2, top + 36, PASS.tiers[tier].name, 32, TIER_LOOK[tier].text)));
    const g = this.add.graphics();
    box.add(g);
    shown.forEach((step, i) => {
      const y = top + 94 + i * 64;
      box.add(this.text(-w / 2 + 56, y, String(from + i + 1), 30, css(PALETTE.oro)));
      TIERS.forEach((tier, k) => {
        const r = shownReward(step, tier);
        const { type, name } = describePassReward(r);
        g.fillStyle(tier === 'egizio' ? 0x8a4a12 : 0x2f56b8, 0.6).fillRoundedRect(colX[k], y - 29, colW, 58, 14);
        box.add(passRewardIcon(this, r, colX[k] + 48, y).setScale(0.38));
        box.add(this.text(colX[k] + 100, y - 13, type, 17, TIER_LOOK[tier].text).setOrigin(0, 0.5));
        box.add(this.text(colX[k] + 100, y + 11, name, 24).setOrigin(0, 0.5));
      });
    });
    this.addPager(box, h / 2 - 48, page, Math.ceil(PASS_LAST / LIST_PAGE), (p) => this.openList(p));
    addCloseButton(this, box, w, h, close);
  }

  /** Cornici, titoli ed effetti già presi: toccandone uno lo si usa o lo si toglie. */
  private openItems(page: number): void {
    const w = 1000;
    const h = 580;
    const close = () => this.closePanel();
    const box = this.openBox(w, h, close);
    const mine = new Set(SaveManager.getCosmetics());
    const items = (Object.keys(COSMETICS) as CosmeticKind[]).flatMap((kind) => COSMETICS[kind].filter((c) => mine.has(c.id)).map((c) => ({ kind, ...c })));
    box.add(outlinedText(this, 0, -h / 2 + 42, 'I miei oggetti', 38, css(PALETTE.oro)));
    box.add(this.text(0, -h / 2 + 82, 'Toccane uno per usarlo o toglierlo. Le skin le trovi nelle soglie.', 21, '#DCE4FF'));
    items.slice(page * ITEMS_PAGE, (page + 1) * ITEMS_PAGE).forEach(({ kind, id, name }, i) => {
      const cw = (w - 76) / 2;
      const c = this.add.container(i % 2 ? cw / 2 + 8 : -cw / 2 - 8, -h / 2 + 146 + Math.floor(i / 2) * 90);
      const on = SaveManager.getCosmeticInUse(kind)?.id === id;
      const g = this.add.graphics();
      g.fillStyle(0x2f56b8, 0.6).fillRoundedRect(-cw / 2, -40, cw, 80, 16);
      g.lineStyle(on ? 5 : 2, on ? PALETTE.verdeNilo : 0x8fb4ff, 1).strokeRoundedRect(-cw / 2, -40, cw, 80, 16);
      c.add(g);
      c.add(passRewardIcon(this, { kind, id }, -cw / 2 + 56, 0).setScale(0.5));
      c.add(this.text(-cw / 2 + 112, -16, KIND_NAME[kind], 18, '#C9D6FF').setOrigin(0, 0.5));
      const label = this.text(-cw / 2 + 112, 12, name, 25).setOrigin(0, 0.5);
      label.setScale(Math.min(1, (cw - 210) / label.width));
      c.add(label);
      c.add(this.text(cw / 2 - 20, 0, on ? 'In uso' : 'Usa', 24, on ? GREEN : css(PALETTE.oro)).setOrigin(1, 0.5));
      makePressable(c, cw, 80, () => {
        SaveManager.useCosmetic(kind, id, !on);
        this.openItems(page);
      });
      box.add(c);
    });
    this.addPager(box, h / 2 - 48, page, Math.ceil(items.length / ITEMS_PAGE), (p) => this.openItems(p));
    addCloseButton(this, box, w, h, close);
  }

  /** Niente si paga senza questa conferma. */
  private askConfirm(tier: PassTier): void {
    const back = () => this.closePanel();
    const h = 420;
    const box = this.openBox(800, h, back);
    const price = SaveManager.getPassPrice(tier)!;
    const upgrade = SaveManager.getPassTier() === 'normale';
    const left = SaveManager.getCurrencies().scarabs - price;
    const { step } = SaveManager.getPassProgress();
    box.add(outlinedText(this, 0, -h / 2 + 58, upgrade ? 'Passi al Pass Egizio?' : `Compri il ${PASS.tiers[tier].name}?`, 40, css(PALETTE.oro)));
    box.add(outlinedText(this, 0, -h / 2 + 138, `Costa ${formatNumber(price)} scarabei d'oro.\nTe ne restano ${formatNumber(left)}.`, 30));
    const now = upgrade
      ? 'Ricevi subito quello che manca\ndei premi che hai già ritirato!'
      : `${step === 0 ? 'I premi arrivano giocando.' : step === 1 ? 'Puoi ritirare subito il primo premio!' : `Puoi ritirare subito i primi ${step} premi!`}\n${tier === 'normale' ? "Poi, se vuoi, passi all'Egizio pagando la differenza." : 'Si compra una volta sola e non scade mai.'}`;
    box.add(outlinedText(this, 0, -h / 2 + 232, now, 25, '#DCE4FF'));
    box.add(createGoldButton(this, -170, h / 2 - 64, 'No', back, 220, 80, 36));
    box.add(createGoldButton(this, 140, h / 2 - 64, 'Sì, compra!', () => this.buy(tier), 320, 80, 36));
  }

  private buy(tier: PassTier): void {
    this.closePanel();
    const { result, extras } = SaveManager.buyPass(tier);
    if (result !== 'ok') return;
    playSfx('victory');
    flashScreen(this, 300, 255, 230, 160);
    sparkBurst(this, screenSize(this).width / 2, screenSize(this).height / 2, 40, 360);
    showToast(this, `Il ${PASS.tiers[tier].name} è tuo!${extras.length ? `\nIn più ricevi: ${this.sumUp(extras)}` : ''}`, extras.length ? 4.5 : 2.5);
    this.refresh();
  }

  /** Cosa si è ricevuto, in poche parole: "+80 scarabei, +60 polvere, 1 sarcofago...". */
  private sumUp(rewards: PassReward[]): string {
    const total = { scarabei: 0, polvere: 0, sarcofago: 0, cornice: 0, skin: 0, titolo: 0, effetto: 0 };
    for (const r of rewards) total[r.kind] += r.kind === 'scarabei' || r.kind === 'polvere' ? r.amount : r.kind === 'sarcofago' ? r.count : 1;
    const parts: string[] = [];
    if (total.scarabei) parts.push(`+${total.scarabei} scarabei`);
    if (total.polvere) parts.push(`+${total.polvere} polvere`);
    if (total.sarcofago) parts.push(`${total.sarcofago} ${total.sarcofago === 1 ? 'sarcofago' : 'sarcofagi'}`);
    if (total.cornice) parts.push(`${total.cornice} ${total.cornice === 1 ? 'cornice' : 'cornici'}`);
    if (total.skin) parts.push(`${total.skin} skin`);
    return parts.join(', ');
  }

  /** Ridisegna tutto quello che cambia, restando nello stesso punto delle soglie. */
  private refresh(): void {
    this.updateTop();
    this.buildStrip();
    this.buildBottom();
  }

  private claim(n: number): void {
    const rewards = SaveManager.claimPassReward(n);
    if (!rewards) return;
    playSfx('reward');
    this.refresh();
    sparkBurst(this, this.strip.x + this.cardX(n), screenSize(this).height / 2, 20, 200);
    const last = rewards[rewards.length - 1];
    if (last.kind === 'skin') this.openSkin(getSkin(last.skin)!, n, true);
    else if (last.kind === 'cornice') this.openReward(n, true); // così la si può usare subito
    else showToast(this, `${this.sumUp(rewards)}${last.kind === 'sarcofago' ? '\nSi aprono nella Lobby' : ''}`, 2);
  }

  private claimAll(): void {
    const steps = SaveManager.getClaimablePassSteps();
    const rewards = steps.flatMap((n) => SaveManager.claimPassReward(n) ?? []);
    playSfx('reward');
    this.refresh();
    sparkBurst(this, screenSize(this).width / 2, screenSize(this).height / 2, 40, 360);
    showToast(this, `Hai ritirato ${steps.length} premi!\n${this.sumUp(rewards)}`, 4);
  }

  /** La scheda di una soglia: i premi delle due versioni, con "Usa" o "Guarda", e in fondo cosa serve per averli. */
  private openReward(n: number, celebrate = false): void {
    const w = 900;
    const h = 560;
    const box = this.openBox(w, h, () => this.closePanel());
    box.add(outlinedText(this, 0, -h / 2 + 42, `Soglia ${n}`, 40, css(PALETTE.oro)));
    const g = this.add.graphics();
    box.add(g);
    TIERS.forEach((tier, i) => {
      const x = i ? 216 : -216;
      const top = -h / 2 + 78;
      const look = TIER_LOOK[tier];
      g.fillStyle(tier === 'egizio' ? 0x8a4a12 : 0x2f56b8, 0.7).fillRoundedRect(x - 204, top, 408, 372, 20);
      g.lineStyle(4, look.border, 1).strokeRoundedRect(x - 204, top, 408, 372, 20);
      const r = shownReward(PASS_STEPS[n - 1], tier);
      const { type, name } = describePassReward(r);
      box.add(this.text(x, top + 28, PASS.tiers[tier].name, 26, look.text));
      box.add(passRewardIcon(this, r, x, top + 130).setScale(1.25));
      box.add(this.text(x, top + 232, type, 21, '#DCE4FF'));
      const label = outlinedText(this, x, top + 264, name, 32);
      label.setScale(Math.min(1, 380 / label.width));
      box.add(label);
      if (r.kind === 'skin') box.add(createGoldButton(this, x, top + 326, 'Guarda', () => this.openSkin(getSkin(r.skin)!, n), 220, 66, 30));
      else if (r.kind === 'cornice' && SaveManager.getCosmetics().includes(r.id)) {
        const on = SaveManager.getCosmeticInUse('cornice')?.id === r.id;
        box.add(createGoldButton(this, x, top + 326, on ? 'Togli' : 'Usa', () => this.useFrame(r.id, !on, n), 220, 66, 30));
      } else if (r.kind === 'cornice') box.add(this.text(x, top + 326, 'Per il ritratto nella Lobby', 21, '#DCE4FF'));
      else if (tier === 'egizio') box.add(this.text(x, top + 326, 'Il doppio!', 28, GREEN));
    });
    this.addStatus(box, 0, h / 2 - 54, n);
    addCloseButton(this, box, w, h, () => this.closePanel());
    if (celebrate) sparkBurst(this, box.x, box.y - 40, 24, 260);
  }

  private useFrame(id: CosmeticId, on: boolean, n: number): void {
    SaveManager.useCosmetic('cornice', id, on);
    this.openReward(n);
    showToast(this, on ? 'Guardala nella Lobby, sul tuo ritratto!' : 'Cornice tolta');
  }

  /** "Ritira!" se si può, altrimenti cosa manca. */
  private addStatus(box: Phaser.GameObjects.Container, x: number, y: number, n: number): void {
    const tier = SaveManager.getPassTier();
    if (SaveManager.isPassClaimed(n)) {
      box.add(this.text(x, y, 'Già ritirato!', 30, GREEN));
      return;
    }
    const reached = n <= SaveManager.getPassProgress().step;
    if (reached && tier) {
      box.add(createGoldButton(this, x, y, 'Ritira!', () => {
        this.closePanel();
        this.claim(n);
      }, 300, 76, 36));
      return;
    }
    const t = this.text(x + 20, y, reached ? 'Soglia raggiunta: ti serve il Pass!' : tier ? `Arriva alla soglia ${n}` : `Ti servono il Pass e la soglia ${n}`, 27, '#FFC98A');
    box.add([t, this.add.image(t.x - t.width / 2 - 28, y, TEX.lucchetto).setScale(0.6)]);
  }

  /** La scheda grande di una skin: chiudendola si torna alla soglia. */
  private openSkin(skin: SkinData, n: number, celebrate = false): void {
    this.closePanel();
    this.panel = openSkinPanel(this, skin, {
      onClose: () => this.openReward(n),
      addAction: (box, x, y) => {
        if (SaveManager.isSkinOwned(skin.id)) {
          const on = SaveManager.getLook(skin.characterId) === skin.id;
          box.add(createGoldButton(this, x, y, on ? 'Togli' : 'Equipaggia', () => this.equipSkin(skin, n), 320, 84, 40));
        } else if (SaveManager.isPassClaimed(n)) {
          box.add(this.text(x, y, 'Ti serve il Pass Egizio', 27, '#FFC98A'));
        } else this.addStatus(box, x, y, n);
      },
      celebrate,
    });
  }

  private equipSkin(skin: SkinData, n: number): void {
    const on = SaveManager.getLook(skin.characterId) !== skin.id;
    SaveManager.equipSkin(skin.id, on);
    this.openSkin(skin, n);
    const god = getRosterEntry(skin.characterId).name;
    if (!on) showToast(this, `${god} torna al suo aspetto normale`);
    else if (SaveManager.isUnlocked(skin.characterId)) showToast(this, `${god} ora si veste così!`);
    else showToast(this, `Fatto! La vedrai quando sblocchi ${god}`, 2);
  }
}
