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
  PASS_ROWS,
  PASS_STEPS,
  shownRewards,
  type CosmeticId,
  type CosmeticKind,
  type PassReward,
  type PassRow,
  type PassTier,
} from '../data/pass';
import { getSkin, type SkinData } from '../data/skins';
import { SaveManager } from '../save/SaveManager';
import { createGoldButton } from '../ui/GoldButton';
import { arrowButton, backButton, currencyPill, goTo, makePressable, menuBackground, outlinedText, progressBar, sparkBurst } from '../ui/MenuKit';
import { addCloseButton, openModal } from '../ui/Modal';
import { describePassRewards, passRewardIcon, passRewardsIcon } from '../ui/PassReward';
import { openSkinPanel } from '../ui/SkinPanel';
import { showToast } from '../ui/Toast';
import { flashScreen } from '../ui/screenFx';
import { fitToScreen, screenSize } from '../ui/fitScreen';

/** La tabella: una colonna per soglia, tre file (Gratis, Normale, Egizio) e a sinistra i nomi delle file, sempre fermi. */
const COL_W = 176;
const GAP = 10;
const SIDE = 40;
const LABEL_W = 168;
/** Dove comincia la parte che scorre. */
const LEFT = SIDE + LABEL_W + 14;
const TABLE_TOP = 150;
/** La fila con i numeri delle soglie. */
const HEAD_H = 36;
/** Il pannello in basso: le versioni da comprare e "Ritira tutto". */
const BOTTOM_H = 124;
/** Un tocco che si muove più di così è un trascinamento (non preme le carte). */
const DRAG_SLOP = 14;
/** Righe dell'elenco dei premi e degli oggetti: quante per pagina. */
const LIST_PAGE = 7;
const ITEMS_PAGE = 8;
const GREEN = '#7CF08A';
/** Come si riconoscono le tre versioni: verde, blu e oro. */
const LOOK: Record<PassRow, { short: string; fill: number; border: number; text: string }> = {
  gratis: { short: 'Gratis', fill: 0x1f6b52, border: 0x8ff0b8, text: '#C9FFE0' },
  normale: { short: 'Normale', fill: 0x2f56b8, border: 0x8fb4ff, text: '#DCE6FF' },
  egizio: { short: 'Egizio', fill: 0x8a4a12, border: 0xf2b632, text: '#FFE9A8' },
};
const rank = (row: PassRow) => PASS_ROWS.indexOf(row);
const KIND_NAME: Record<CosmeticKind, string> = { cornice: 'Cornice', titolo: 'Titolo', effetto: 'Effetto dei colpi' };

/**
 * Il Pass (sezione 23): le 35 soglie da scorrere col dito, con tre file di premi (Gratis, Normale, Egizio).
 * La fila della versione che si ha è accesa e dice cosa si può ritirare; quelle da comprare hanno il lucchetto.
 * Si vedono sempre tutti i premi, i prezzi e quanti scarabei mancano. Gli XP si vedono solo qui.
 */
export class PassScene extends Phaser.Scene {
  private strip!: Phaser.GameObjects.Container;
  private columns: Phaser.GameObjects.Container[] = [];
  private labels?: Phaser.GameObjects.Container;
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
    this.labels = undefined;
    this.dragging = false;
    this.velocity = 0;
    this.cameras.main.fadeIn(250, 20, 33, 61);
    menuBackground(this, W, H);

    this.minX = Math.min(0, W - (LEFT + PASS_LAST * (COL_W + GAP) - GAP + SIDE));
    this.strip = this.add.container(0, 0);
    this.buildStrip();
    // chi ha ritirato dei premi quando erano più piccoli riceve adesso la differenza
    const due = SaveManager.takePassDue();
    // si parte dal primo premio da ritirare, o dalla soglia a cui si è
    const focus = SaveManager.getClaimablePassSteps()[0] ?? Math.max(1, SaveManager.getPassProgress().step);
    this.strip.x = Phaser.Math.Clamp(LEFT + (W - LEFT) * 0.3 - this.colX(focus), this.minX, 0);

    const top = this.add.graphics();
    top.fillStyle(PALETTE.bluNotte, 0.85).fillRect(0, 0, W, 98);
    top.fillStyle(PALETTE.oro, 1).fillRect(0, 98, W, 3);
    backButton(this, () => goTo(this, 'Shop'));
    this.title = outlinedText(this, W / 2, 50, '', 44, css(PALETTE.oro));
    this.money = currencyPill(this, W - 196, 26, TEX.scarabeo, SaveManager.getCurrencies().scarabs).text;
    this.drawXpBar(W);
    createGoldButton(this, W - 330, 50, 'Elenco premi', () => this.openList(0), 210, 60, 25, 'blu');
    this.itemsButton = undefined;
    this.updateTop();
    this.buildBottom();
    this.setupDrag();
    if (due.length) {
      playSfx('reward');
      sparkBurst(this, W / 2, H / 2, 40, 360);
      showToast(this, `I premi del tuo ${PASS.tiers[SaveManager.getPassRow()].name} sono aumentati!\nRicevi anche: ${this.sumUp(due)}`, 5);
    }
  }

  update(_t: number, dtMs: number): void {
    // si disegnano solo le colonne che si vedono
    const W = screenSize(this).width;
    for (const c of this.columns) c.setVisible(this.strip.x + c.x > LEFT - COL_W / 2 - 20 && this.strip.x + c.x < W + COL_W / 2);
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
    this.title.setText(PASS.tiers[SaveManager.getPassRow()].name);
    this.money.setText(String(SaveManager.getCurrencies().scarabs));
    if (!this.itemsButton && SaveManager.getCosmetics().length) {
      this.itemsButton = createGoldButton(this, 226, 50, 'I miei oggetti', () => this.openItems(0), 230, 60, 25, 'blu');
    }
  }

  /** Soglia e XP (avanzano anche prima di comprare il Pass), e come si guadagnano. */
  private drawXpBar(W: number): void {
    const { step, xp } = SaveManager.getPassProgress();
    const max = step >= PASS_LAST;
    const y = 125;
    this.text(SIDE, y, `Soglia ${step}`, 32, css(PALETTE.oro)).setOrigin(0, 0.5);
    progressBar(this, SIDE + 170, y - 13, 300, 26, max ? 1 : xp / PASS.xpPerStep, PALETTE.turchese);
    this.text(SIDE + 320, y, max ? 'Sei in cima!' : `${xp} / ${PASS.xpPerStep} XP`, 20);
    const how = this.text(W - SIDE, y, `Partita finita +${PASS.xp.match} XP · Vittoria +${PASS.xp.victory} · Missione +${PASS.xp.mission}`, 24, '#DCE4FF').setOrigin(1, 0.5);
    how.setScale(Math.min(1, (W - 2 * SIDE - 500) / how.width));
  }

  // ------------------------------------------------------------ le soglie

  private colX(n: number): number {
    return LEFT + COL_W / 2 + (n - 1) * (COL_W + GAP);
  }

  /** Il centro e l'altezza di una fila della tabella. */
  private rowBox(i: number): { y: number; h: number } {
    const top = TABLE_TOP + HEAD_H;
    const each = (screenSize(this).height - BOTTOM_H - 8 - top) / PASS_ROWS.length;
    const h = Math.min(190, each - 8); // sui tablet non diventano troppo alte
    return { y: top + each * (i + 0.5), h };
  }

  private buildStrip(): void {
    this.strip.removeAll(true);
    this.columns = PASS_STEPS.map((_, i) => this.buildColumn(i + 1));
    this.strip.add(this.columns);
    this.buildLabels();
  }

  /** I nomi delle tre file, fermi a sinistra: quella che si ha è accesa, le altre dicono il prezzo. */
  private buildLabels(): void {
    this.labels?.destroy();
    const H = screenSize(this).height;
    const c = (this.labels = this.add.container(0, 0));
    const back = this.add.graphics();
    back.fillStyle(0x14213d, 1).fillRect(0, TABLE_TOP - 2, LEFT - 6, H - BOTTOM_H - TABLE_TOP + 2);
    back.fillStyle(PALETTE.oro, 0.8).fillRect(LEFT - 9, TABLE_TOP - 2, 3, H - BOTTOM_H - TABLE_TOP + 2);
    c.add(back);
    // ferma i tocchi: sotto passano le soglie
    c.add(this.add.zone(0, TABLE_TOP, LEFT - 6, H - BOTTOM_H - TABLE_TOP).setOrigin(0).setInteractive());
    const mine = SaveManager.getPassRow();
    PASS_ROWS.forEach((row, i) => {
      const { y, h } = this.rowBox(i);
      const look = LOOK[row];
      const on = row === mine;
      const price = SaveManager.getPassPrice(row);
      const b = this.add.container(SIDE + LABEL_W / 2, y);
      const g = this.add.graphics();
      g.fillStyle(look.fill, 1).fillRoundedRect(-LABEL_W / 2, -h / 2, LABEL_W, h, 16);
      g.lineStyle(on ? 6 : 3, on ? PALETTE.oro : look.border, on ? 1 : 0.7).strokeRoundedRect(-LABEL_W / 2, -h / 2, LABEL_W, h, 16);
      b.add(g);
      b.add(this.text(0, -26, look.short, 33, look.text));
      if (price === null) b.add(this.text(0, 20, on ? 'Il tuo Pass' : 'Compreso', 24, on ? GREEN : '#DCE4FF'));
      else {
        b.add(this.add.image(-52, 21, TEX.lucchetto).setScale(0.62));
        b.add(this.text(20, 21, formatNumber(price), 27, css(PALETTE.oro)));
      }
      c.add(b);
      if (price !== null) makePressable(b, LABEL_W, h, () => this.wantToBuy(row as PassTier));
    });
  }

  /** Una soglia: il numero in alto e i tre premi, uno per fila. */
  private buildColumn(n: number): Phaser.GameObjects.Container {
    const reached = n <= SaveManager.getPassProgress().step;
    const c = this.add.container(this.colX(n), 0);
    const g = this.add.graphics();
    g.fillStyle(reached ? PALETTE.oro : 0x3a4670, 1).fillRoundedRect(-COL_W / 2, TABLE_TOP + 1, COL_W, 32, 12);
    c.add(g);
    c.add(this.text(0, TABLE_TOP + 17, `Soglia ${n}`, 23, reached ? css(PALETTE.bluNotte) : '#DCE4FF'));
    PASS_ROWS.forEach((row, i) => c.add(this.buildCell(n, row, i)));
    return c;
  }

  /**
   * Un premio. Nella fila della propria versione c'è scritto se è ritirato, da ritirare o a che soglia arriva; nelle file più
   * ricche c'è il lucchetto; in quelle più semplici il premio è già compreso nella propria.
   */
  private buildCell(n: number, row: PassRow, i: number): Phaser.GameObjects.Container {
    const { y, h } = this.rowBox(i);
    const mine = SaveManager.getPassRow();
    const look = LOOK[row];
    const own = row === mine;
    const reached = n <= SaveManager.getPassProgress().step;
    const claimed = SaveManager.isPassClaimed(n);
    const ready = own && reached && !claimed;
    const hw = COL_W / 2;
    const c = this.add.container(0, y);
    const g = this.add.graphics();
    g.fillStyle(look.fill, own ? 1 : 0.55).fillRoundedRect(-hw, -h / 2, COL_W, h, 16);
    g.lineStyle(ready ? 6 : own ? 4 : 2, ready ? PALETTE.oro : own && claimed ? PALETTE.verdeNilo : look.border, own ? 1 : 0.5).strokeRoundedRect(-hw, -h / 2, COL_W, h, 16);
    c.add(g);

    const list = shownRewards(PASS_STEPS[n - 1], row);
    // solo la propria fila ha la scritta in basso: lì disegno e nome stanno un po' più su
    const lift = own ? 16 : 0;
    const k = h / 128;
    const icon = passRewardsIcon(this, list, 0, -14 * k - lift).setScale((own ? 0.51 : 0.56) * k);
    const last = list[list.length - 1];
    const count = list.reduce((sum, r) => sum + (r.kind === 'sarcofago' ? r.count : 0), 0);
    let name = list.length > 1 && count ? `${count} sarcofagi` : describePassRewards(list).name;
    // il dio si vede già dal disegno: senza il suo nome la scritta resta grande
    if (last.kind === 'skin') name = name.replace(`${getRosterEntry(getSkin(last.skin)!.characterId).name} `, '');
    const label = this.text(0, h / 2 - 20 - lift * 1.95, name, last.kind === 'scarabei' || last.kind === 'polvere' ? 29 : 23);
    label.setScale(Math.min(1, (COL_W - 14) / label.width)).setStroke(css(PALETTE.bluNotte), 5);
    c.add([icon, label]);

    if (!own) {
      icon.setAlpha(0.62);
      label.setAlpha(0.8);
      if (rank(row) > rank(mine)) c.add(this.add.image(hw - 22, -h / 2 + 24, TEX.lucchetto).setScale(0.5));
    } else if (ready) {
      const tag = this.add.container(0, h / 2 - 19);
      const tg = this.add.graphics();
      tg.fillStyle(PALETTE.oro, 1).fillRoundedRect(-hw + 6, -15, COL_W - 12, 30, 12);
      tag.add([tg, this.text(0, -1, 'Ritira!', 25, css(PALETTE.bluNotte))]);
      c.add(tag);
      this.tweens.add({ targets: tag, scale: 1.05, duration: 450, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    } else if (claimed) c.add(this.text(0, h / 2 - 18, 'Ritirato', 22, GREEN));
    else c.add(this.text(0, h / 2 - 18, `Alla soglia ${n}`, 20, '#DCE4FF'));
    makePressable(c, COL_W, h, () => (ready ? this.claim(n) : this.openReward(n)), () => this.dragDist < DRAG_SLOP);
    return c;
  }

  private setupDrag(): void {
    this.input.on(Phaser.Input.Events.POINTER_DOWN, (p: Phaser.Input.Pointer) => {
      this.dragDist = 0;
      this.velocity = 0;
      // con una finestra aperta, o toccando il pannello in basso, le soglie stanno ferme
      if (this.panel || p.y > screenSize(this).height - BOTTOM_H || p.y < TABLE_TOP) return;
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

    const mine = SaveManager.getPassRow();
    const ready = SaveManager.getClaimablePassSteps().length;
    let right = W - SIDE;
    if (ready > 1) {
      c.add(createGoldButton(this, right - 125, y, 'Ritira tutto', () => this.claimAll(), 250, 88, 32));
      right -= 266;
    }
    if (mine === 'gratis') {
      // le due versioni da comprare, una accanto all'altra
      const offerW = (right - SIDE - 16) / 2;
      c.add(this.offer(SIDE + offerW / 2, y, offerW, 'normale', PASS.tiers.normale.name));
      c.add(this.offer(right - offerW / 2, y, offerW, 'egizio', PASS.tiers.egizio.name));
      return;
    }
    const done = PASS_STEPS.filter((_, i) => SaveManager.isPassClaimed(i + 1)).length;
    const all = done === PASS_LAST;
    left(-20, ready ? `Hai ${ready} ${ready === 1 ? 'premio' : 'premi'} da ritirare!` : all ? 'Hai ritirato tutti i premi!' : 'Gioca per il prossimo premio', 30, ready || all ? GREEN : '#FFFFFF');
    left(20, `Ritirati ${done} su ${PASS_LAST} · non scade mai`, 23, '#DCE4FF');
    if (mine === 'normale') c.add(this.offer(right - 200, y, 400, 'egizio', "Passa all'Egizio"));
  }

  /** Il pulsante di una versione: nome, prezzo e quanto manca, con la barra. */
  private offer(x: number, y: number, w: number, tier: PassTier, title: string): Phaser.GameObjects.Container {
    const price = SaveManager.getPassPrice(tier)!;
    const money = SaveManager.getCurrencies().scarabs;
    const missing = price - money;
    const h = 100;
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
    makePressable(c, w, h, () => this.wantToBuy(tier));
    return c;
  }

  /** Chiede conferma, oppure dice quanti scarabei mancano. */
  private wantToBuy(tier: PassTier): void {
    const missing = SaveManager.getPassPrice(tier)! - SaveManager.getCurrencies().scarabs;
    if (missing <= 0) {
      this.askConfirm(tier);
      return;
    }
    playSfx('denied');
    showToast(this, `Per il ${PASS.tiers[tier].name} ti mancano ${formatNumber(missing)}\nscarabei d'oro: vinci partite e fai le missioni!`, 2.5);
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
    const w = 1200;
    const h = 620;
    const close = () => this.closePanel();
    const box = this.openBox(w, h, close);
    const from = page * LIST_PAGE;
    const shown = PASS_STEPS.slice(from, from + LIST_PAGE);
    const top = -h / 2;
    const colW = 356;
    const colX = (k: number) => -w / 2 + 76 + k * (colW + 12);
    PASS_ROWS.forEach((row, k) => box.add(outlinedText(this, colX(k) + (k === 2 ? 150 : colW / 2), top + 36, PASS.tiers[row].name, 30, LOOK[row].text)));
    const g = this.add.graphics();
    box.add(g);
    shown.forEach((step, i) => {
      const y = top + 94 + i * 64;
      box.add(this.text(-w / 2 + 42, y, String(from + i + 1), 30, css(PALETTE.oro)));
      PASS_ROWS.forEach((row, k) => {
        const r = shownRewards(step, row);
        const { type, name } = describePassRewards(r);
        const x = colX(k);
        g.fillStyle(LOOK[row].fill, 0.7).fillRoundedRect(x, y - 29, colW, 58, 14);
        box.add(passRewardsIcon(this, r, x + 46, y).setScale(0.36));
        box.add(this.text(x + 94, y - 14, type, 18, LOOK[row].text).setOrigin(0, 0.5));
        const label = this.text(x + 94, y + 11, name, 24).setOrigin(0, 0.5);
        box.add(label.setScale(Math.min(1, (colW - 104) / label.width)));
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
    const upgrade = SaveManager.getPassRow() === 'normale';
    const claimed = PASS_STEPS.filter((_, i) => SaveManager.isPassClaimed(i + 1)).length;
    const left = SaveManager.getCurrencies().scarabs - price;
    const { step } = SaveManager.getPassProgress();
    box.add(outlinedText(this, 0, -h / 2 + 58, upgrade ? 'Passi al Pass Egizio?' : `Compri il ${PASS.tiers[tier].name}?`, 40, css(PALETTE.oro)));
    box.add(outlinedText(this, 0, -h / 2 + 138, `Costa ${formatNumber(price)} scarabei d'oro.\nTe ne restano ${formatNumber(left)}.`, 30));
    // cosa arriva subito, e una cosa utile da sapere
    const now = claimed
      ? `Ricevi subito quello che manca ${claimed === 1 ? 'del premio' : `dei ${claimed} premi`} già ${claimed === 1 ? 'ritirato' : 'ritirati'}!`
      : step === 0
        ? 'I premi arrivano giocando.'
        : step === 1
          ? 'Puoi ritirare subito il primo premio!'
          : `Puoi ritirare subito i primi ${step} premi!`;
    const note = tier === 'normale' ? "Poi, se vuoi, passi all'Egizio pagando la differenza." : 'Si compra una volta sola e non scade mai.';
    box.add(outlinedText(this, 0, -h / 2 + 232, `${now}\n${note}`, 25, '#DCE4FF'));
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
    sparkBurst(this, this.strip.x + this.colX(n), screenSize(this).height / 2, 20, 200);
    const last = rewards.at(-1);
    if (!last) this.openReward(n); // skin e cornici che si avevano già
    else if (last.kind === 'skin') this.openSkin(getSkin(last.skin)!, n, true);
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

  /** La scheda di una soglia: i premi delle tre versioni, con "Usa" o "Guarda", e in fondo cosa serve per averli. */
  private openReward(n: number, celebrate = false): void {
    const w = 1140;
    const h = 560;
    const colW = 352;
    const box = this.openBox(w, h, () => this.closePanel());
    box.add(outlinedText(this, 0, -h / 2 + 42, `Soglia ${n}`, 40, css(PALETTE.oro)));
    const g = this.add.graphics();
    box.add(g);
    const mine = SaveManager.getPassRow();
    PASS_ROWS.forEach((row, i) => {
      const x = (i - 1) * (colW + 14);
      const top = -h / 2 + 78;
      const look = LOOK[row];
      const own = row === mine;
      g.fillStyle(look.fill, own ? 1 : 0.6).fillRoundedRect(x - colW / 2, top, colW, 372, 20);
      g.lineStyle(own ? 7 : 3, own ? PALETTE.oro : look.border, 1).strokeRoundedRect(x - colW / 2, top, colW, 372, 20);
      const list = shownRewards(PASS_STEPS[n - 1], row);
      const r = list[list.length - 1];
      const { type, name } = describePassRewards(list);
      box.add(this.text(x, top + 28, PASS.tiers[row].name, 27, look.text));
      if (rank(row) > rank(mine)) box.add(this.add.image(x + colW / 2 - 34, top + 34, TEX.lucchetto).setScale(0.7));
      box.add(passRewardsIcon(this, list, x, top + 134).setScale(1.2));
      box.add(this.text(x, top + 232, list.length > 1 && r.kind === 'skin' ? `${type} · ${list.length} versioni` : type, 21, '#DCE4FF'));
      const label = outlinedText(this, x, top + 264, name, 32);
      label.setScale(Math.min(1, (colW - 24) / label.width));
      box.add(label);
      const y = top + 326;
      if (r.kind === 'skin') {
        // con due versioni, un pulsante per ognuna (la più bella è l'ultima)
        list.forEach((s, k) => {
          const bw = list.length > 1 ? 156 : 220;
          const bx = x + (k - (list.length - 1) / 2) * (bw + 12);
          if (s.kind === 'skin') box.add(createGoldButton(this, bx, y, k < list.length - 1 ? "L'altra" : 'Guarda', () => this.openSkin(getSkin(s.skin)!, n), bw, 66, 28));
        });
      } else if (r.kind === 'cornice' && SaveManager.getCosmetics().includes(r.id)) {
        const on = SaveManager.getCosmeticInUse('cornice')?.id === r.id;
        box.add(createGoldButton(this, x, y, on ? 'Togli' : 'Usa', () => this.useFrame(r.id, !on, n), 220, 66, 30));
      } else if (r.kind === 'cornice') box.add(this.text(x, y, 'Per il ritratto nella Lobby', 21, '#DCE4FF'));
      else if (row !== 'gratis') box.add(this.text(x, y, row === 'normale' ? 'Il doppio!' : list.length > 1 ? "Uno è d'Oro sicuro!" : '4 volte tanto!', 28, GREEN));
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
    if (SaveManager.isPassClaimed(n)) {
      box.add(this.text(x, y, 'Già ritirato!', 30, GREEN));
      return;
    }
    if (n <= SaveManager.getPassProgress().step) {
      box.add(createGoldButton(this, x, y, 'Ritira!', () => {
        this.closePanel();
        this.claim(n);
      }, 300, 76, 36));
      return;
    }
    const t = this.text(x + 20, y, `Arriva alla soglia ${n}`, 27, '#FFC98A');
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
          return;
        }
        // di che versione è: se non la si ha, prima va comprata
        const row = PASS_ROWS.find((t) => PASS_STEPS[n - 1][t].some((r) => r.kind === 'skin' && r.skin === skin.id))!;
        if (rank(row) > rank(SaveManager.getPassRow())) box.add(this.text(x, y, `Ti serve il ${PASS.tiers[row].name}`, 27, '#FFC98A'));
        else this.addStatus(box, x, y, n);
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
