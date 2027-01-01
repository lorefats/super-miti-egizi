import Phaser from 'phaser';
import { TEX } from '../art';
import { PALETTE, css } from '../art/palette';
import { FONT_FAMILY } from '../config';
import type { MedalId } from '../data/medals';
import { SaveManager } from '../save/SaveManager';
import { createGoldButton } from './GoldButton';
import { makePressable, outlinedText } from './MenuKit';
import { screenSize } from './fitScreen';

const PANEL_W = 960;
const PANEL_H = 610;
const COLS = 5;
const CELL_W = 180;
const CELL_H = 186;
/** Sopra al Profilo, da cui si apre. */
const DEPTH = 5100;

const ICONS: Record<MedalId, string> = {
  passo: TEX.coppa,
  colpi: TEX.scoppio,
  bomber: TEX.palla,
  compagnia: TEX.iconaClub,
  instancabile: TEX.iconaPersonaggi,
  tuttofare: TEX.camminoIcona,
  khopesh: TEX.spadeIncrociate,
  potenza: TEX.polvereStelle,
  prestigio: TEX.stemmaPrestigio,
  faraone: TEX.sarcofagoIcona,
};

/** Le medaglie: d'oro quelle vinte, grigie le altre con quanto manca. Toccandone una si legge come si vince. */
export function showMedalsPanel(scene: Phaser.Scene): void {
  const { width: W, height: H } = screenSize(scene);
  const dim = scene.add.rectangle(0, 0, W, H, PALETTE.bluNotte, 0.65).setOrigin(0).setDepth(DEPTH).setInteractive();
  const box = scene.add.container(W / 2, H / 2).setDepth(DEPTH + 1);
  const text = (x: number, y: number, t: string, size: number, color = '#FFFFFF') =>
    scene.add.text(x, y, t, { fontFamily: FONT_FAMILY, fontSize: `${size}px`, color, align: 'center' }).setOrigin(0.5);
  const n = (v: number) => v.toLocaleString('it-IT');

  const medals = SaveManager.getMedals();
  const bg = scene.add.graphics();
  bg.fillStyle(PALETTE.lapislazzuli, 1).fillRoundedRect(-PANEL_W / 2, -PANEL_H / 2, PANEL_W, PANEL_H, 26);
  bg.lineStyle(6, PALETTE.oro, 1).strokeRoundedRect(-PANEL_W / 2, -PANEL_H / 2, PANEL_W, PANEL_H, 26);
  box.add([bg, outlinedText(scene, 0, -PANEL_H / 2 + 44, `Medaglie: ${medals.filter((m) => m.earned).length} / ${medals.length}`, 40, css(PALETTE.oro))]);
  const how = text(0, PANEL_H / 2 - 122, 'Tocca una medaglia per sapere come si vince', 24, '#DCE4FF');
  box.add(how);

  medals.forEach(({ medal, value, earned }, i) => {
    const cell = scene.add.container(((i % COLS) - (COLS - 1) / 2) * CELL_W, -PANEL_H / 2 + 166 + Math.floor(i / COLS) * CELL_H);
    const g = scene.add.graphics();
    // nastro e medaglione
    if (earned) {
      g.fillStyle(PALETTE.rossoDeserto, 1).fillTriangle(-26, 20, -40, 66, -6, 50).fillTriangle(26, 20, 40, 66, 6, 50);
      g.fillStyle(PALETTE.oroOmbra, 1).fillCircle(0, 4, 50);
    }
    g.fillStyle(earned ? PALETTE.oro : 0x4a5578, 1).fillCircle(0, 0, 50);
    g.fillStyle(earned ? 0xfff1c1 : 0x33406b, 1).fillCircle(0, 0, 39);
    g.lineStyle(4, PALETTE.bluNotte, 1).strokeCircle(0, 0, 50);
    const icon = scene.add.image(0, 0, ICONS[medal.id]);
    icon.setScale(56 / Math.max(icon.width, icon.height));
    if (!earned) icon.setTint(0x7f8bb8).setAlpha(0.55);
    cell.add([g, icon, text(0, 76, medal.name, 20, earned ? css(PALETTE.oro) : '#B9C4E8')]);
    if (!earned) cell.add(text(0, 100, `${n(value)} / ${n(medal.target)}`, 18, '#8F9CC9'));
    makePressable(cell, CELL_W - 10, CELL_H - 16, () => how.setText(earned ? `${medal.name}: vinta! (${medal.text})` : `${medal.name}: ${medal.text}`).setColor('#FFFFFF'));
    box.add(cell);
  });

  box.add(createGoldButton(scene, 0, PANEL_H / 2 - 56, 'Chiudi', () => {
    dim.destroy();
    box.destroy();
  }, 240, 70, 34));
  box.setScale(0.7).setAlpha(0);
  scene.tweens.add({ targets: box, scale: 1, alpha: 1, duration: 200, ease: 'Back.out' });
}
