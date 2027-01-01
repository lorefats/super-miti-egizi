import Phaser from 'phaser';
import { playSfx } from '../audio/Sound';
import { startMenuMusic } from '../audio/Music';
import { TEX } from '../art';
import { PALETTE, css } from '../art/palette';
import { SHOT_FX, fxBit } from '../art/shotFx';
import { FONT_FAMILY, formatNumber } from '../config';
import { getRosterEntry } from '../data/characters';
import { PASS, PASS_LEVELS, PASS_REWARDS, type EffectId, type PassReward } from '../data/pass';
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

const CARD_W = 196;
const CARD_H = 326;
const GAP = 18;
const SIDE = 40;
/** Il pannello in basso: prezzo e "Compra", oppure "Ritira tutto". */
const BOTTOM_H = 136;
/** Un tocco che si muove più di così è un trascinamento (non preme le carte). */
const DRAG_SLOP = 14;
/** Righe dell'elenco dei premi: quante per pagina (in due colonne). */
const LIST_PAGE = 10;

/**
 * Pass del Faraone (sezione 23): i 30 livelli da scorrere col dito, con i premi ritirati, da ritirare e bloccati.
 * Prima di comprarlo si vedono tutti i premi, il prezzo e quanti scarabei mancano.
 */
export class PassScene extends Phaser.Scene {
  private strip!: Phaser.GameObjects.Container;
  private bottom?: Phaser.GameObjects.Container;
  private panel?: Phaser.GameObjects.Container;
  private money!: Phaser.GameObjects.Text;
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

    this.minX = Math.min(0, W - (2 * SIDE + PASS_LEVELS * (CARD_W + GAP) - GAP));
    this.strip = this.add.container(0, 0);
    this.buildStrip();
    // si parte dal primo premio da ritirare, o dal livello a cui si è
    const { level } = SaveManager.getPassProgress();
    const focus = SaveManager.getClaimablePassLevels()[0] ?? Math.max(1, level);
    this.strip.x = Phaser.Math.Clamp(W * 0.3 - this.cardX(focus), this.minX, 0);

    const top = this.add.graphics();
    top.fillStyle(PALETTE.bluNotte, 0.85).fillRect(0, 0, W, 100);
    top.fillStyle(PALETTE.oro, 1).fillRect(0, 100, W, 3);
    backButton(this, () => goTo(this, 'Shop'));
    outlinedText(this, W / 2, 50, PASS.name, 44, css(PALETTE.oro));
    this.money = currencyPill(this, W - 196, 26, TEX.scarabeo, SaveManager.getCurrencies().scarabs).text;
    this.drawLevelBar(W);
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

  /** Livello e punti (avanzano anche prima di comprare il Pass), e come si sale. */
  private drawLevelBar(W: number): void {
    const { level, points } = SaveManager.getPassProgress();
    const max = level >= PASS_LEVELS;
    const y = 134;
    this.text(SIDE, y, `Livello ${level}`, 32, css(PALETTE.oro)).setOrigin(0, 0.5);
    progressBar(this, SIDE + 170, y - 13, 300, 26, max ? 1 : points / PASS.pointsPerLevel, PALETTE.turchese);
    this.text(SIDE + 320, y, max ? 'Sei in cima!' : `${points} / ${PASS.pointsPerLevel}`, 20);
    const p = PASS.points;
    const how = this.text(W - SIDE, y, `Partita finita +${p.match} · Vittoria +${p.victory} · Missione +${p.mission}`, 24, '#DCE4FF').setOrigin(1, 0.5);
    how.setScale(Math.min(1, (W - 2 * SIDE - 500) / how.width));
  }

  // ------------------------------------------------------------ i livelli

  private cardX(level: number): number {
    return SIDE + CARD_W / 2 + (level - 1) * (CARD_W + GAP);
  }

  private buildStrip(): void {
    this.strip.removeAll(true);
    const y = (164 + screenSize(this).height - BOTTOM_H) / 2 + 12;
    PASS_REWARDS.forEach((reward, i) => this.strip.add(this.buildCard(reward, i + 1, y)));
  }

  private buildCard(reward: PassReward, level: number, y: number): Phaser.GameObjects.Container {
    const reached = level <= SaveManager.getPassProgress().level;
    const claimed = SaveManager.isPassClaimed(level);
    const ready = reached && !claimed && SaveManager.isPassBought();
    const best = level === PASS_LEVELS;
    const hw = CARD_W / 2;
    const hh = CARD_H / 2;
    const c = this.add.container(this.cardX(level), y);
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.35).fillRoundedRect(-hw, -hh + 6, CARD_W, CARD_H, 20);
    g.fillStyle(best ? 0xb8481f : reached ? 0x2f56b8 : 0x3a4670, 1).fillRoundedRect(-hw, -hh, CARD_W, CARD_H, 20);
    g.fillStyle(PALETTE.bluNotte, 0.45).fillRoundedRect(-hw + 8, -hh + 46, CARD_W - 16, 142, 14);
    g.lineStyle(ready ? 7 : 4, ready || best ? PALETTE.oro : claimed ? PALETTE.verdeNilo : PALETTE.bluNotte, 1).strokeRoundedRect(-hw, -hh, CARD_W, CARD_H, 20);
    c.add(g);
    c.add(this.text(0, -hh + 25, `Livello ${level}`, 26, reached ? css(PALETTE.oro) : '#C6CEE6'));

    const icon = passRewardIcon(this, reward, 0, -hh + 117);
    c.add(icon);
    const { type, name } = describePassReward(reward);
    c.add(this.text(0, 42, type, 20, '#C9D6FF'));
    const label = this.text(0, 78, name, 24);
    label.setWordWrapWidth(CARD_W - 16).setLineSpacing(-4);
    label.setScale(Math.min(1, (CARD_W - 14) / label.width));
    c.add(label);

    // in basso: ritirato, da ritirare o bloccato
    const by = hh - 32;
    if (claimed) {
      icon.setAlpha(0.6);
      const inUse = this.isInUse(reward);
      c.add(this.text(0, by, inUse ? 'In uso' : 'Ritirato', 25, '#7CF08A'));
    } else if (ready) {
      const tag = this.add.container(0, by);
      const tg = this.add.graphics();
      tg.fillStyle(PALETTE.oro, 1).fillRoundedRect(-78, -23, 156, 46, 16).lineStyle(4, PALETTE.bluNotte, 1).strokeRoundedRect(-78, -23, 156, 46, 16);
      tag.add([tg, this.text(0, -1, 'Ritira!', 28, css(PALETTE.bluNotte))]);
      c.add(tag);
      this.tweens.add({ targets: tag, scale: 1.07, duration: 450, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    } else {
      c.add(this.add.image(-58, by, TEX.lucchetto).setScale(0.6));
      c.add(this.text(14, by, reached ? 'Col Pass' : 'Bloccato', 23, '#C6CEE6'));
    }
    makePressable(c, CARD_W, CARD_H, () => (ready ? this.claim(level) : this.openReward(level)), () => this.dragDist < DRAG_SLOP);
    return c;
  }

  private isInUse(r: PassReward): boolean {
    if (r.kind === 'skin') return SaveManager.getLook(getSkin(r.skin)!.characterId) === r.skin;
    return r.kind !== 'scarabei' && r.kind !== 'sarcofago' && SaveManager.getCosmeticInUse(r.kind)?.id === r.id;
  }

  private setupDrag(): void {
    this.input.on(Phaser.Input.Events.POINTER_DOWN, (p: Phaser.Input.Pointer) => {
      this.dragDist = 0;
      this.velocity = 0;
      // con una finestra aperta, o toccando il pannello in basso, i livelli stanno fermi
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
    const bx = W - SIDE - 170;
    const left = (dy: number, text: string, size: number, color = '#FFFFFF') => {
      const t = this.text(SIDE, y + dy, text, size, color).setOrigin(0, 0.5);
      c.add(t);
      return t;
    };

    if (SaveManager.isPassBought()) {
      const ready = SaveManager.getClaimablePassLevels().length;
      const done = PASS_REWARDS.filter((_, i) => SaveManager.isPassClaimed(i + 1)).length;
      const all = done === PASS_LEVELS;
      left(-20, ready ? `Hai ${ready} ${ready === 1 ? 'premio' : 'premi'} da ritirare!` : all ? 'Hai ritirato tutti i premi!' : 'Gioca e fai le missioni per il prossimo premio', 30, ready || all ? '#7CF08A' : '#FFFFFF');
      left(20, `Ritirati ${done} su ${PASS_LEVELS} · il Pass non scade mai`, 23, '#DCE4FF');
      if (ready > 1) c.add(createGoldButton(this, bx, y, 'Ritira tutto', () => this.claimAll(), 320, 84, 38));
      return;
    }

    const money = SaveManager.getCurrencies().scarabs;
    const missing = PASS.price - money;
    c.add(this.add.image(SIDE + 24, y - 22, TEX.scarabeo).setScale(0.85));
    c.add(this.text(SIDE + 56, y - 22, formatNumber(PASS.price), 38, css(PALETTE.oro)).setOrigin(0, 0.5));
    const note = missing > 0 ? `Ti mancano ${formatNumber(missing)} scarabei` : 'Hai abbastanza scarabei!';
    c.add(this.text(SIDE + 190, y - 21, note, 26, missing > 0 ? '#FFFFFF' : '#7CF08A').setOrigin(0, 0.5));
    c.add(progressBar(this, SIDE, y + 14, 540, 28, money / PASS.price, PALETTE.oro));
    c.add(this.text(SIDE + 270, y + 28, `${formatNumber(Math.min(money, PASS.price))} / ${formatNumber(PASS.price)}`, 19));
    c.add(createGoldButton(this, bx - 300, y, 'Elenco premi', () => this.openList(0), 240, 84, 32, 'blu'));
    if (missing <= 0) {
      c.add(createGoldButton(this, bx, y, 'Compra', () => this.askConfirm(), 320, 84, 42));
      return;
    }
    const off = this.add.container(bx, y);
    const og = this.add.graphics();
    og.fillStyle(0x4a5578, 1).fillRoundedRect(-160, -42, 320, 84, 22).lineStyle(4, 0x6a7397, 1).strokeRoundedRect(-160, -42, 320, 84, 22);
    off.add([og, this.text(0, 0, 'Compra', 42, '#AEB6CF')]);
    makePressable(off, 320, 84, () => {
      playSfx('denied');
      showToast(this, `Ti mancano ${formatNumber(missing)} scarabei d'oro:\nvinci partite e fai le missioni!`, 2.5);
    });
    c.add(off);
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

  /** Tutti i premi in un elenco, a pagine. */
  private openList(page: number): void {
    const w = 1080;
    const h = 580;
    const close = () => this.closePanel();
    const box = this.openBox(w, h, close);
    const pages = Math.ceil(PASS_LEVELS / LIST_PAGE);
    const from = page * LIST_PAGE;
    const shown = PASS_REWARDS.slice(from, from + LIST_PAGE);
    box.add(outlinedText(this, 0, -h / 2 + 42, `I premi dal livello ${from + 1} al ${from + shown.length}`, 36, css(PALETTE.oro)));
    const g = this.add.graphics();
    box.add(g);
    shown.forEach((r, i) => {
      const x = i < LIST_PAGE / 2 ? -w / 2 + 28 : 10;
      const y = -h / 2 + 118 + (i % (LIST_PAGE / 2)) * 80;
      const { type, name } = describePassReward(r);
      g.fillStyle(0x2f56b8, 0.55).fillRoundedRect(x, y - 36, w / 2 - 38, 72, 16);
      box.add(this.text(x + 34, y, String(from + i + 1), 30, css(PALETTE.oro)));
      box.add(passRewardIcon(this, r, x + 104, y).setScale(0.48));
      box.add(this.text(x + 160, y - 15, type, 19, '#C9D6FF').setOrigin(0, 0.5));
      box.add(this.text(x + 160, y + 13, name, 27).setOrigin(0, 0.5));
    });
    if (page > 0) box.add(arrowButton(this, -90, h / 2 - 46, -1, () => this.openList(page - 1)));
    if (page < pages - 1) box.add(arrowButton(this, 90, h / 2 - 46, 1, () => this.openList(page + 1)));
    box.add(this.text(0, h / 2 - 46, `${page + 1} / ${pages}`, 28));
    addCloseButton(this, box, w, h, close);
  }

  /** Niente si paga senza questa conferma. */
  private askConfirm(): void {
    const back = () => this.closePanel();
    const h = 400;
    const box = this.openBox(760, h, back);
    const left = SaveManager.getCurrencies().scarabs - PASS.price;
    const { level } = SaveManager.getPassProgress();
    box.add(outlinedText(this, 0, -h / 2 + 58, `Compri il ${PASS.name}?`, 40, css(PALETTE.oro)));
    box.add(outlinedText(this, 0, -h / 2 + 136, `Costa ${formatNumber(PASS.price)} scarabei d'oro.\nTe ne restano ${formatNumber(left)}.`, 30));
    const now = level === 0 ? 'I premi arrivano salendo di livello.' : level === 1 ? 'Puoi ritirare subito il premio del livello 1!' : `Puoi ritirare subito i premi dei primi ${level} livelli!`;
    box.add(outlinedText(this, 0, -h / 2 + 222, `${now}\nSi compra una volta sola e non scade mai.`, 25, '#DCE4FF'));
    box.add(createGoldButton(this, -170, h / 2 - 64, 'No', back, 220, 80, 36));
    box.add(createGoldButton(this, 140, h / 2 - 64, 'Sì, compra!', () => this.buy(), 320, 80, 36));
  }

  private buy(): void {
    this.closePanel();
    if (SaveManager.buyPass() !== 'ok') return;
    playSfx('victory');
    flashScreen(this, 300, 255, 230, 160);
    sparkBurst(this, screenSize(this).width / 2, screenSize(this).height / 2, 40, 360);
    showToast(this, `Il ${PASS.name} è tuo!`, 2.5);
    this.refresh();
  }

  /** Ridisegna tutto quello che cambia, restando nello stesso punto dei livelli. */
  private refresh(): void {
    this.money.setText(String(SaveManager.getCurrencies().scarabs));
    this.buildStrip();
    this.buildBottom();
  }

  private claim(level: number): void {
    const reward = SaveManager.claimPassReward(level);
    if (!reward) return;
    playSfx('reward');
    this.refresh();
    sparkBurst(this, this.strip.x + this.cardX(level), screenSize(this).height / 2, 20, 200);
    if (reward.kind === 'scarabei') showToast(this, `+${reward.amount} scarabei d'oro!`);
    else if (reward.kind === 'sarcofago') showToast(this, 'Sarcofago preso!\nAprilo nella Lobby', 2);
    else this.openReward(level, true); // così lo si può usare subito
  }

  private claimAll(): void {
    const rewards = SaveManager.getClaimablePassLevels().map((l) => SaveManager.claimPassReward(l));
    playSfx('reward');
    this.refresh();
    sparkBurst(this, screenSize(this).width / 2, screenSize(this).height / 2, 40, 360);
    const chests = rewards.filter((r) => r?.kind === 'sarcofago').length;
    const extra = chests === 1 ? '\nIl sarcofago ti aspetta nella Lobby' : chests ? `\nI ${chests} sarcofagi ti aspettano nella Lobby` : '';
    showToast(this, `Hai ritirato ${rewards.length} premi!${extra}`, 3);
  }

  /** La scheda di un premio: cos'è e, se è già tuo, il pulsante per usarlo. */
  private openReward(level: number, celebrate = false): void {
    const reward = PASS_REWARDS[level - 1];
    if (reward.kind === 'skin') {
      const skin = getSkin(reward.skin)!;
      this.closePanel();
      this.panel = openSkinPanel(this, skin, {
        onClose: () => this.closePanel(),
        addAction: (box, x, y) => this.addAction(box, x, y, level, () => this.equipSkin(skin, level)),
        celebrate,
      });
      return;
    }
    const w = 720;
    const h = 470;
    const box = this.openBox(w, h, () => this.closePanel());
    const { type, name, text } = describePassReward(reward);
    box.add(this.text(0, -h / 2 + 40, type, 26, '#C9D6FF'));
    box.add(outlinedText(this, 0, -h / 2 + 82, name, 42, css(PALETTE.oro)));
    const icon = passRewardIcon(this, reward, 0, -20).setScale(1.35);
    box.add(icon);
    box.add(this.text(0, 86, text, 23, '#FFFFFF').setWordWrapWidth(w - 80));
    if (reward.kind === 'effetto') this.previewEffect(box, icon, reward.id as EffectId);
    this.addAction(box, 0, h / 2 - 62, level, () => {
      if (reward.kind === 'scarabei' || reward.kind === 'sarcofago') return;
      const on = !this.isInUse(reward);
      SaveManager.useCosmetic(reward.kind, reward.id, on);
      this.refresh();
      this.openReward(level);
      showToast(this, on ? `${type}: ora usi "${name}"!` : `${type}: tolto`);
    });
    addCloseButton(this, box, w, h, () => this.closePanel());
    if (celebrate) sparkBurst(this, box.x, box.y - 20, 24, 220);
  }

  /** Un colpo che vola con la scia, come in partita. */
  private previewEffect(box: Phaser.GameObjects.Container, icon: Phaser.GameObjects.Container, id: EffectId): void {
    icon.setVisible(false);
    const start = this.time.now;
    const timer = this.time.addEvent({
      delay: 28,
      loop: true,
      callback: () => {
        const k = ((this.time.now - start) / 1300) % 1;
        const bit = fxBit(this, SHOT_FX[id], -230 + 460 * k, -20 + Math.sin(k * Math.PI * 2) * 22, 0, 14, 0.55);
        box.add(bit);
      },
    });
    box.once(Phaser.GameObjects.Events.DESTROY, () => timer.remove());
  }

  /** "Usa"/"Togli" se il premio è già tuo, altrimenti cosa serve per averlo. */
  private addAction(box: Phaser.GameObjects.Container, x: number, y: number, level: number, onUse: () => void): void {
    const reward = PASS_REWARDS[level - 1];
    if (SaveManager.isPassClaimed(level)) {
      if (reward.kind === 'scarabei' || reward.kind === 'sarcofago') box.add(this.text(x, y, 'Già ritirato!', 32, '#7CF08A'));
      else box.add(createGoldButton(this, x, y, this.isInUse(reward) ? 'Togli' : reward.kind === 'skin' ? 'Equipaggia' : 'Usa', onUse, 320, 84, 40));
      return;
    }
    const reached = level <= SaveManager.getPassProgress().level;
    if (reached && SaveManager.isPassBought()) {
      box.add(createGoldButton(this, x, y, 'Ritira!', () => {
        this.closePanel();
        this.claim(level);
      }, 320, 84, 40));
      return;
    }
    const need = reached ? 'Livello raggiunto: ti serve il Pass!' : SaveManager.isPassBought() ? `Arriva al livello ${level}` : `Ti servono il Pass e il livello ${level}`;
    box.add(this.add.image(x, y - 26, TEX.lucchetto).setScale(0.7));
    box.add(this.text(x, y + 20, need, 27, '#FFC98A'));
  }

  private equipSkin(skin: SkinData, level: number): void {
    const on = SaveManager.getLook(skin.characterId) !== skin.id;
    SaveManager.equipSkin(skin.id, on);
    this.refresh();
    this.openReward(level);
    const god = getRosterEntry(skin.characterId).name;
    if (!on) showToast(this, `${god} torna al suo aspetto normale`);
    else if (SaveManager.isUnlocked(skin.characterId)) showToast(this, `${god} ora si veste così!`);
    else showToast(this, `Fatto! La vedrai quando sblocchi ${god}`, 2);
  }
}
