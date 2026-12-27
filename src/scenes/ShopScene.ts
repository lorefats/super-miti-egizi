import Phaser from 'phaser';
import { playSfx } from '../audio/Sound';
import { startMenuMusic } from '../audio/Music';
import { TEX } from '../art';
import { PALETTE, css } from '../art/palette';
import { SKIN_ART } from '../art/skins';
import { FONT_FAMILY } from '../config';
import { RARITIES, getRosterEntry } from '../data/characters';
import { ROAD_CHARACTERS } from '../data/progression';
import { SKINS, SKIN_RARITY_TEXT, skinPrice, type SkinData } from '../data/skins';
import { SaveManager } from '../save/SaveManager';
import { createCharacterPose } from '../ui/CharacterPose';
import { createGoldButton } from '../ui/GoldButton';
import { backButton, currencyPill, goTo, makePressable, menuBackground, outlinedText, sparkBurst } from '../ui/MenuKit';
import { showToast } from '../ui/Toast';
import { flashScreen } from '../ui/screenFx';

const COLS = 5;
const ROWS = 2;
const CARD_W = 214;
const CARD_H = 282;
const GAP = 16;
const TOP = 104;
const PANEL_W = 940;
const PANEL_H = 560;

/**
 * Shop delle skin (sezione 15): si pagano solo con gli scarabei d'oro. Toccando una skin si apre la scheda con
 * "Compra" (chiede sempre conferma) oppure "Equipaggia". Se le skin sono più di 10 compaiono le frecce delle pagine.
 */
export class ShopScene extends Phaser.Scene {
  private page = 0;
  private grid?: Phaser.GameObjects.Container;
  private panel?: Phaser.GameObjects.Container;
  private money!: Phaser.GameObjects.Text;

  constructor() {
    super('Shop');
  }

  create(): void {
    startMenuMusic();
    const { width: W, height: H } = this.scale;
    this.page = 0;
    this.grid = undefined;
    this.panel = undefined;
    this.cameras.main.fadeIn(250, 20, 33, 61);
    menuBackground(this, W, H);
    backButton(this, () => goTo(this, 'Lobby'));
    outlinedText(this, W / 2, 34, 'Shop', 46, css(PALETTE.oro));
    this.add
      .text(W / 2, 74, 'Le skin cambiano solo l\'aspetto, non la forza', { fontFamily: FONT_FAMILY, fontSize: '22px', color: '#B9C4E8' })
      .setOrigin(0.5);
    this.money = currencyPill(this, W - 196, 22, TEX.scarabeo, SaveManager.getCurrencies().scarabs).text;
    this.buildGrid();
  }

  // ------------------------------------------------------------ griglia

  private buildGrid(): void {
    this.grid?.destroy();
    const { width: W, height: H } = this.scale;
    const grid = (this.grid = this.add.container(0, 0));
    const perPage = COLS * ROWS;
    const pages = Math.ceil(SKINS.length / perPage);
    const left = W / 2 - (COLS * CARD_W + (COLS - 1) * GAP) / 2 + CARD_W / 2;
    SKINS.slice(this.page * perPage, (this.page + 1) * perPage).forEach((skin, i) => {
      const x = left + (i % COLS) * (CARD_W + GAP);
      const y = TOP + CARD_H / 2 + Math.floor(i / COLS) * (CARD_H + GAP);
      grid.add(this.buildCard(skin, x, y));
    });
    if (pages < 2) return;
    for (const dir of [-1, 1]) {
      const next = this.page + dir;
      if (next < 0 || next >= pages) continue;
      const b = this.add.container(W / 2 + dir * (W / 2 - 34), H / 2);
      const g = this.add.graphics();
      g.fillStyle(PALETTE.oro, 1).fillCircle(0, 0, 32).lineStyle(4, PALETTE.bluNotte, 1).strokeCircle(0, 0, 32);
      g.lineStyle(8, PALETTE.bluNotte, 1).beginPath().moveTo(-6 * dir, -14).lineTo(9 * dir, 0).lineTo(-6 * dir, 14).strokePath();
      b.add(g);
      makePressable(b, 68, 100, () => {
        this.page = next;
        this.buildGrid();
      });
      grid.add(b);
    }
  }

  private buildCard(skin: SkinData, x: number, y: number): Phaser.GameObjects.Container {
    const rarity = RARITIES[skin.rarity];
    const owned = SaveManager.isSkinOwned(skin.id);
    const worn = SaveManager.getLook(skin.characterId) === skin.id;
    const hw = CARD_W / 2;
    const hh = CARD_H / 2;
    const c = this.add.container(x, y);
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.35).fillRoundedRect(-hw, -hh + 6, CARD_W, CARD_H, 18);
    g.fillStyle(rarity.color, 1).fillRoundedRect(-hw, -hh, CARD_W, CARD_H, 18);
    g.fillStyle(PALETTE.bluNotte, 0.5).fillRoundedRect(-hw + 7, -hh + 34, CARD_W - 14, CARD_H - 118, 12);
    g.lineStyle(worn ? 6 : 3, worn ? 0xffffff : PALETTE.bluNotte, 1).strokeRoundedRect(-hw, -hh, CARD_W, CARD_H, 18);
    c.add(g);
    c.add(this.add.text(0, -hh + 18, rarity.name, { fontFamily: FONT_FAMILY, fontSize: '21px', color: css(PALETTE.bluNotte) }).setOrigin(0.5));
    c.add(createCharacterPose(this, skin.characterId, 0, hh - 98, 0.18, false, skin.id).container.setScale(0.86));
    // il dio non è ancora sbloccato
    if (!SaveManager.isUnlocked(skin.characterId)) c.add(this.add.image(hw - 28, -hh + 58, TEX.lucchetto).setScale(0.95));
    const name = outlinedText(this, 0, hh - 64, skin.name, 23);
    if (name.width > CARD_W - 14) name.setScale((CARD_W - 14) / name.width);
    c.add(name);
    // in basso: prezzo, oppure "Comprata" / "In uso"
    const tag = this.add.graphics();
    tag.fillStyle(worn ? PALETTE.verdeNilo : PALETTE.bluNotte, 1).fillRoundedRect(-78, hh - 46, 156, 36, 18);
    c.add(tag);
    const label = owned ? (worn ? 'In uso' : 'Comprata') : String(skinPrice(skin));
    c.add(this.add.text(owned ? 0 : 14, hh - 28, label, { fontFamily: FONT_FAMILY, fontSize: '24px', color: '#FFFFFF' }).setOrigin(0.5));
    if (!owned) c.add(this.add.image(-38, hh - 28, TEX.scarabeo).setScale(0.48));
    makePressable(c, CARD_W, CARD_H, () => this.openPanel(skin));
    return c;
  }

  // ------------------------------------------------------------ scheda della skin

  private closePanel(): void {
    this.panel?.destroy();
    this.panel = undefined;
  }

  /** Riquadro sopra uno sfondo scuro che ferma i tocchi. Restituisce il contenitore centrato in cui disegnare. */
  private openBox(w: number, h: number, border: number, onOutside: () => void): Phaser.GameObjects.Container {
    this.closePanel();
    const { width: W, height: H } = this.scale;
    const root = (this.panel = this.add.container(0, 0).setDepth(100));
    const shade = this.add.rectangle(0, 0, W, H, 0x050914, 0.75).setOrigin(0).setInteractive();
    shade.on('pointerup', onOutside);
    const box = this.add.container(W / 2, H / 2 + 12);
    root.add([shade, box]);
    box.add(this.add.rectangle(0, 0, w, h, 0, 0).setInteractive());
    const g = this.add.graphics();
    g.fillStyle(PALETTE.bluNotte, 1).fillRoundedRect(-w / 2, -h / 2, w, h, 28);
    g.lineStyle(6, border, 1).strokeRoundedRect(-w / 2, -h / 2, w, h, 28);
    box.add(g);
    box.setScale(0.85).setAlpha(0);
    this.tweens.add({ targets: box, scale: 1, alpha: 1, duration: 200, ease: 'Back.out' });
    return box;
  }

  private openPanel(skin: SkinData, celebrate = false): void {
    const rarity = RARITIES[skin.rarity];
    const god = getRosterEntry(skin.characterId);
    const box = this.openBox(PANEL_W, PANEL_H, rarity.color, () => this.closePanel());

    // ---- a sinistra: l'anteprima grande ----
    const side = this.add.graphics();
    side.fillStyle(rarity.color, 0.35).fillRoundedRect(-PANEL_W / 2 + 12, -PANEL_H / 2 + 12, 350, PANEL_H - 24, 22);
    box.add(side);
    const hx = -PANEL_W / 2 + 187;
    const feetY = 160;
    box.add(this.add.image(hx, feetY, TEX.piedistallo).setOrigin(0.5, 34 / 168).setScale(0.66));
    const hero = createCharacterPose(this, skin.characterId, hx, feetY, 0.18, false, skin.id).container.setScale(1.9);
    box.add(hero);
    this.tweens.add({ targets: hero, scaleY: 1.94, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

    // ---- a destra: nome, rarità, descrizione ----
    const rx = -PANEL_W / 2 + 396;
    const write = (y: number, text: string, size: number, color: string, wrap = 0) => {
      const t = this.add.text(rx, y, text, { fontFamily: FONT_FAMILY, fontSize: `${size}px`, color, wordWrap: wrap ? { width: wrap } : undefined });
      box.add(t);
      return t;
    };
    const title = write(-PANEL_H / 2 + 34, skin.name, 46, '#FFFFFF');
    if (title.width > 450) title.setScale(450 / title.width);
    const chip = this.add.graphics();
    chip.fillStyle(rarity.color, 1).fillRoundedRect(rx, -PANEL_H / 2 + 98, 160, 36, 18);
    box.add(chip);
    box.add(this.add.text(rx + 80, -PANEL_H / 2 + 116, rarity.name, { fontFamily: FONT_FAMILY, fontSize: '22px', color: css(PALETTE.bluNotte) }).setOrigin(0.5));
    box.add(this.add.text(rx + 176, -PANEL_H / 2 + 116, SKIN_RARITY_TEXT[skin.rarity], { fontFamily: FONT_FAMILY, fontSize: '22px', color: '#DCE4FF' }).setOrigin(0, 0.5));
    write(-PANEL_H / 2 + 154, skin.text, 27, '#FFFFFF', 500);
    const shot = SKIN_ART[skin.id]?.shot;
    if (shot) {
      const y = -PANEL_H / 2 + 256;
      box.add(this.add.text(rx, y, 'Il suo colpo:', { fontFamily: FONT_FAMILY, fontSize: '25px', color: css(PALETTE.oro) }).setOrigin(0, 0.5));
      const ball = this.add.image(rx + 200, y, Object.values(shot.textures)[0]);
      box.add(ball);
      this.tweens.add({ targets: ball, x: rx + 420, duration: 900, repeat: -1, repeatDelay: 300, ease: 'Sine.in' });
    }
    if (!SaveManager.isUnlocked(skin.characterId)) {
      const y = 24;
      box.add(this.add.image(rx + 20, y + 24, TEX.lucchetto));
      write(y, `Non hai ancora ${god.name}: potrai usare\nquesta skin quando lo sblocchi.`, 24, '#FFC98A').setX(rx + 52);
    }

    this.addAction(box, rx + 250, PANEL_H / 2 - 84, skin);

    const close = this.add.container(PANEL_W / 2 - 14, -PANEL_H / 2 + 14);
    const cg = this.add.graphics();
    cg.fillStyle(PALETTE.rossoDeserto, 1).fillCircle(0, 0, 30).lineStyle(4, PALETTE.bluNotte, 1).strokeCircle(0, 0, 30);
    cg.lineStyle(7, 0xffffff, 1).beginPath().moveTo(-10, -10).lineTo(10, 10).moveTo(10, -10).lineTo(-10, 10).strokePath();
    close.add(cg);
    makePressable(close, 74, 74, () => this.closePanel());
    box.add(close);

    if (celebrate) {
      flashScreen(this, 200, 255, 240, 190);
      sparkBurst(this, box.x + hx, box.y + 20, 28, 240);
      this.tweens.add({ targets: hero, y: feetY - 34, duration: 200, yoyo: true, repeat: 1, ease: 'Quad.out' });
    }
  }

  /** Il pulsante giusto: "Equipaggia"/"Togli" se è comprata, "Compra", oppure quanti scarabei mancano. */
  private addAction(box: Phaser.GameObjects.Container, x: number, y: number, skin: SkinData): void {
    if (SaveManager.isSkinOwned(skin.id)) {
      const worn = SaveManager.getLook(skin.characterId) === skin.id;
      if (worn) box.add(this.add.text(x, y - 76, 'La stai usando!', { fontFamily: FONT_FAMILY, fontSize: '26px', color: '#7CF08A' }).setOrigin(0.5));
      box.add(createGoldButton(this, x, y, worn ? 'Togli' : 'Equipaggia', () => this.equip(skin, !worn), 340, 92, 42));
      return;
    }
    const price = skinPrice(skin);
    const missing = price - SaveManager.getCurrencies().scarabs;
    box.add(this.add.image(x - 48, y - 82, TEX.scarabeo).setScale(0.8));
    box.add(this.add.text(x - 14, y - 82, String(price), { fontFamily: FONT_FAMILY, fontSize: '40px', color: missing > 0 ? '#FF8A8A' : css(PALETTE.oro) }).setOrigin(0, 0.5));
    if (missing <= 0) {
      box.add(createGoldButton(this, x, y, 'Compra', () => this.askConfirm(skin), 340, 92, 42));
      return;
    }
    const c = this.add.container(x, y);
    const g = this.add.graphics();
    g.fillStyle(0x4a5578, 1).fillRoundedRect(-215, -46, 430, 92, 22).lineStyle(4, 0x6a7397, 1).strokeRoundedRect(-215, -46, 430, 92, 22);
    c.add([g, this.add.text(0, 0, missing === 1 ? 'Ti manca 1 scarabeo' : `Ti mancano ${missing} scarabei`, { fontFamily: FONT_FAMILY, fontSize: '32px', color: '#FFFFFF' }).setOrigin(0.5)]);
    makePressable(c, 430, 92, () => {
      playSfx('denied');
      showToast(this, 'Vinci partite: gli scarabei d\'oro\nsono nei sarcofagi!', 2);
    });
    box.add(c);
  }

  /** "Vuoi comprarla?": niente si paga senza questa conferma. */
  private askConfirm(skin: SkinData): void {
    const god = getRosterEntry(skin.characterId);
    const locked = !SaveManager.isUnlocked(skin.characterId);
    const price = skinPrice(skin);
    const back = () => this.openPanel(skin);
    const h = locked ? 440 : 340;
    const box = this.openBox(700, h, PALETTE.oro, back);
    box.add(outlinedText(this, 0, -h / 2 + 56, `Compri ${skin.name}?`, 40, css(PALETTE.oro)));
    const left = SaveManager.getCurrencies().scarabs - price;
    box.add(outlinedText(this, 0, -h / 2 + 128, `Costa ${price} scarabei d'oro.\nTe ne restano ${left}.`, 28));
    if (locked) {
      const text =
        `Attenzione: ${god.name} è ancora bloccato!\nPotrai usare la skin solo quando lo trovi\n` +
        (ROAD_CHARACTERS.includes(god.id) ? 'nel Cammino delle Coppe.' : 'nei sarcofagi.');
      box.add(outlinedText(this, 0, -h / 2 + 230, text, 26, '#FFC98A'));
    }
    box.add(createGoldButton(this, -160, h / 2 - 64, 'No', back, 220, 80, 36));
    box.add(createGoldButton(this, 140, h / 2 - 64, 'Sì, compra!', () => this.buy(skin), 300, 80, 36));
  }

  private buy(skin: SkinData): void {
    const result = SaveManager.buySkin(skin.id);
    if (result === 'ok') playSfx('reward');
    this.money.setText(String(SaveManager.getCurrencies().scarabs));
    this.buildGrid();
    this.openPanel(skin, result === 'ok');
    if (result === 'ok') showToast(this, `${skin.name} è tua!`);
  }

  private equip(skin: SkinData, on: boolean): void {
    SaveManager.equipSkin(skin.id, on);
    this.buildGrid();
    this.openPanel(skin);
    const god = getRosterEntry(skin.characterId).name;
    if (!on) showToast(this, `${god} torna al suo aspetto normale`);
    else if (SaveManager.isUnlocked(skin.characterId)) showToast(this, `${god} ora si veste così!`);
    else showToast(this, `Fatto! La vedrai quando sblocchi ${god}`, 2);
  }
}
