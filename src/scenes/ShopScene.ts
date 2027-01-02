import Phaser from 'phaser';
import { playSfx } from '../audio/Sound';
import { startMenuMusic } from '../audio/Music';
import { TEX } from '../art';
import { PALETTE, css } from '../art/palette';
import { FONT_FAMILY, formatNumber } from '../config';
import { RARITIES, getRosterEntry } from '../data/characters';
import { ROAD_CHARACTERS } from '../data/progression';
import { PASS, PASS_LAST, PASS_STAR, PASS_ROWS } from '../data/pass';
import { SHOP_SKINS, getSkin, skinPrice, type SkinData } from '../data/skins';
import { SaveManager } from '../save/SaveManager';
import { createCharacterPose } from '../ui/CharacterPose';
import { createGoldButton } from '../ui/GoldButton';
import { backButton, currencyPill, goTo, makePressable, menuBackground, outlinedText, sunRays } from '../ui/MenuKit';
import { openModal } from '../ui/Modal';
import { openSkinPanel } from '../ui/SkinPanel';
import { showToast } from '../ui/Toast';
import { fitToScreen, screenSize } from '../ui/fitScreen';

const CARD_W = 214;
const CARD_H = 282;
const GAP = 16;
const TOP = 98;
/** Il riquadro del Pass, in basso. */
const PASS_H = 304;
const MARGIN = 16;

/**
 * Shop (sezioni 15 e 23): sopra le skin, sotto il Pass. Si paga solo con gli scarabei d'oro.
 * Toccando una skin si apre la scheda con "Compra" (chiede sempre conferma) oppure "Equipaggia"; se non ci stanno tutte
 * si cambia pagina con le frecce. Toccando il riquadro del Pass si apre la sua schermata.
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
    fitToScreen(this, () => this.scene.restart({}));
    const { width: W, height: H } = screenSize(this);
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
    this.buildPassBox();
  }

  // ------------------------------------------------------------ riquadro del Pass

  private buildPassBox(): void {
    const { width: W, height: H } = screenSize(this);
    const w = Math.min(1240, W - 40);
    const hw = w / 2;
    const hh = PASS_H / 2;
    const c = this.add.container(W / 2, H - MARGIN - hh);
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.35).fillRoundedRect(-hw, -hh + 6, w, PASS_H, 28);
    g.fillStyle(0x7a2a1c, 1).fillRoundedRect(-hw, -hh, w, PASS_H, 28);
    g.fillStyle(0xb8481f, 1).fillRoundedRect(-hw + 10, -hh + 10, 330, PASS_H - 20, 20);
    g.lineStyle(6, PALETTE.oro, 1).strokeRoundedRect(-hw, -hh, w, PASS_H, 28);
    c.add(g);

    // a sinistra la skin più bella
    const star = getSkin(PASS_STAR)!;
    const hx = -hw + 175;
    const rays = sunRays(this, hx, 0, 135, 0xffd166, 0.4, 12);
    const pose = createCharacterPose(this, star.characterId, hx, hh - 34, 0.18, false, star.id).container.setScale(1.45);
    c.add([rays, pose]);
    this.tweens.add({ targets: rays, angle: 360, duration: 24000, repeat: -1 });

    const x = -hw + 372;
    const barW = w - 372 - 340;
    const write = (y: number, text: string, size: number, color: string) => {
      const t = this.add.text(x, y, text, { fontFamily: FONT_FAMILY, fontSize: `${size}px`, color }).setOrigin(0, 0.5);
      if (t.width > barW) t.setScale(barW / t.width);
      c.add(t);
    };
    const mine = SaveManager.getPassRow();
    const money = SaveManager.getCurrencies().scarabs;
    const ready = SaveManager.getPassWaiting();
    write(-hh + 42, mine === 'gratis' ? PASS.name : PASS.tiers[mine].name, 44, css(PALETTE.oro));
    write(-hh + 82, `${PASS_LAST} premi · non scade mai`, 24, '#FFFFFF');

    // le tre versioni con il prezzo di adesso (gli XP si vedono solo nella schermata del Pass)
    PASS_ROWS.forEach((t, i) => {
      const y = -hh + 130 + i * 56;
      const price = SaveManager.getPassPrice(t);
      const row = this.add.graphics();
      row.fillStyle(t === 'egizio' ? 0xf2b632 : t === 'normale' ? 0x2f56b8 : 0x2f8f6a, t === 'egizio' ? 0.3 : 0.6).fillRoundedRect(x, y - 24, barW, 48, 14);
      row.lineStyle(3, t === 'egizio' ? PALETTE.oro : t === 'normale' ? 0x8fb4ff : 0x8ff0b8, 1).strokeRoundedRect(x, y - 24, barW, 48, 14);
      c.add(row);
      c.add(this.add.text(x + 18, y, PASS.tiers[t].name, { fontFamily: FONT_FAMILY, fontSize: '26px', color: '#FFFFFF' }).setOrigin(0, 0.5));
      const right = mine === t ? (t === 'gratis' ? 'Per tutti!' : 'È tuo!') : price === null ? 'Compreso' : formatNumber(price);
      const label = this.add.text(x + barW - 18, y, right, { fontFamily: FONT_FAMILY, fontSize: '26px', color: mine === t ? '#7CF08A' : css(PALETTE.oro) }).setOrigin(1, 0.5);
      c.add(label);
      if (price !== null) c.add(this.add.image(label.x - label.width - 24, y, TEX.scarabeo).setScale(0.6));
    });

    // a destra: premi da ritirare, oppure quanto manca alla versione più vicina
    const bx = hw - 172;
    const next = mine === 'egizio' ? null : SaveManager.getPassPrice(mine === 'gratis' ? 'normale' : 'egizio');
    const missing = next === null ? 0 : next - money;
    const note = ready
      ? `${ready} ${ready === 1 ? 'premio' : 'premi'}\nda ritirare!`
      : next === null
        ? 'Gioca per\ni prossimi premi'
        : missing > 0
          ? `Ti mancano\n${formatNumber(missing)} scarabei`
          : mine === 'normale'
            ? 'Puoi passare\nall\'Egizio!'
            : 'Hai abbastanza\nscarabei!';
    c.add(
      this.add
        .text(bx, -58, note, { fontFamily: FONT_FAMILY, fontSize: '31px', color: ready || (next !== null && missing <= 0) ? '#7CF08A' : '#FFFFFF', align: 'center' })
        .setOrigin(0.5),
    );
    const open = () => goTo(this, 'Pass');
    makePressable(c, w, PASS_H, open);
    c.add(createGoldButton(this, bx, 46, 'Apri il Pass', open, 290, 92, 36));
  }

  // ------------------------------------------------------------ griglia

  private buildGrid(): void {
    this.grid?.destroy();
    const { width: W, height: H } = screenSize(this);
    const grid = (this.grid = this.add.container(0, 0));
    // quante ce ne stanno: una fila sola sui telefoni, di più sui tablet
    const cols = Math.max(1, Math.floor((W - 146 + GAP) / (CARD_W + GAP)));
    const room = H - TOP - PASS_H - 2 * MARGIN;
    const rows = Math.max(1, Math.floor((room + GAP) / (CARD_H + GAP)));
    const perPage = cols * rows;
    const pages = Math.ceil(SHOP_SKINS.length / perPage);
    const left = W / 2 - (cols * CARD_W + (cols - 1) * GAP) / 2 + CARD_W / 2;
    const gridH = rows * CARD_H + (rows - 1) * GAP;
    SHOP_SKINS.slice(this.page * perPage, (this.page + 1) * perPage).forEach((skin, i) => {
      const x = left + (i % cols) * (CARD_W + GAP);
      const y = TOP + CARD_H / 2 + Math.floor(i / cols) * (CARD_H + GAP);
      grid.add(this.buildCard(skin, x, y));
    });
    if (pages < 2) return;
    for (const dir of [-1, 1]) {
      const next = this.page + dir;
      if (next < 0 || next >= pages) continue;
      const b = this.add.container(W / 2 + dir * (W / 2 - 36), TOP + gridH / 2);
      const g = this.add.graphics();
      g.fillStyle(PALETTE.oro, 1).fillCircle(0, 0, 32).lineStyle(4, PALETTE.bluNotte, 1).strokeCircle(0, 0, 32);
      g.lineStyle(8, PALETTE.bluNotte, 1).beginPath().moveTo(-6 * dir, -14).lineTo(9 * dir, 0).lineTo(-6 * dir, 14).strokePath();
      b.add(g);
      makePressable(b, 72, 160, () => {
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

  private openPanel(skin: SkinData, celebrate = false): void {
    this.closePanel();
    this.panel = openSkinPanel(this, skin, {
      onClose: () => this.closePanel(),
      addAction: (box, x, y) => this.addAction(box, x, y, skin),
      celebrate,
    });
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
    this.closePanel();
    const { root, box } = openModal(this, 700, h, PALETTE.oro, back);
    this.panel = root;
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
