import Phaser from 'phaser';
import { TEX } from '../art';
import { PALETTE, css } from '../art/palette';
import { SKIN_ART } from '../art/skins';
import { FONT_FAMILY } from '../config';
import { RARITIES, getRosterEntry } from '../data/characters';
import { SKIN_RARITY_TEXT, type SkinData } from '../data/skins';
import { SaveManager } from '../save/SaveManager';
import { createCharacterPose } from './CharacterPose';
import { sparkBurst } from './MenuKit';
import { addCloseButton, openModal } from './Modal';
import { flashScreen } from './screenFx';

const PANEL_W = 940;
const PANEL_H = 560;

/**
 * Scheda grande di una skin (Shop e Pass): anteprima, rarità, descrizione e colpo speciale.
 * Il pulsante in basso lo mette chi la apre con `addAction`. Restituisce tutto: si distrugge per chiudere.
 */
export function openSkinPanel(
  scene: Phaser.Scene,
  skin: SkinData,
  opt: { onClose: () => void; addAction: (box: Phaser.GameObjects.Container, x: number, y: number) => void; celebrate?: boolean },
): Phaser.GameObjects.Container {
  const rarity = RARITIES[skin.rarity];
  const god = getRosterEntry(skin.characterId);
  const { root, box } = openModal(scene, PANEL_W, PANEL_H, rarity.color, opt.onClose);

  // ---- a sinistra: l'anteprima grande ----
  const side = scene.add.graphics();
  side.fillStyle(rarity.color, 0.35).fillRoundedRect(-PANEL_W / 2 + 12, -PANEL_H / 2 + 12, 350, PANEL_H - 24, 22);
  box.add(side);
  const hx = -PANEL_W / 2 + 187;
  const feetY = 160;
  box.add(scene.add.image(hx, feetY, TEX.piedistallo).setOrigin(0.5, 34 / 168).setScale(0.66));
  const hero = createCharacterPose(scene, skin.characterId, hx, feetY, 0.18, false, skin.id).container.setScale(1.9);
  box.add(hero);
  scene.tweens.add({ targets: hero, scaleY: 1.94, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

  // ---- a destra: nome, rarità, descrizione ----
  const rx = -PANEL_W / 2 + 396;
  const write = (y: number, text: string, size: number, color: string, wrap = 0) => {
    const t = scene.add.text(rx, y, text, { fontFamily: FONT_FAMILY, fontSize: `${size}px`, color, wordWrap: wrap ? { width: wrap } : undefined });
    box.add(t);
    return t;
  };
  const title = write(-PANEL_H / 2 + 34, skin.name, 46, '#FFFFFF');
  if (title.width > 450) title.setScale(450 / title.width);
  const chip = scene.add.graphics();
  chip.fillStyle(rarity.color, 1).fillRoundedRect(rx, -PANEL_H / 2 + 98, 160, 36, 18);
  box.add(chip);
  box.add(scene.add.text(rx + 80, -PANEL_H / 2 + 116, rarity.name, { fontFamily: FONT_FAMILY, fontSize: '22px', color: css(PALETTE.bluNotte) }).setOrigin(0.5));
  box.add(scene.add.text(rx + 176, -PANEL_H / 2 + 116, SKIN_RARITY_TEXT[skin.rarity], { fontFamily: FONT_FAMILY, fontSize: '22px', color: '#DCE4FF' }).setOrigin(0, 0.5));
  write(-PANEL_H / 2 + 154, skin.text, 27, '#FFFFFF', 500);
  const shot = SKIN_ART[skin.id]?.shot;
  if (shot) {
    const y = -PANEL_H / 2 + 256;
    box.add(scene.add.text(rx, y, 'Il suo colpo:', { fontFamily: FONT_FAMILY, fontSize: '25px', color: css(PALETTE.oro) }).setOrigin(0, 0.5));
    const ball = scene.add.image(rx + 200, y, Object.values(shot.textures)[0]);
    ball.setScale(Math.min(1, 110 / ball.height));
    box.add(ball);
    scene.tweens.add({ targets: ball, x: rx + 420, duration: 900, repeat: -1, repeatDelay: 300, ease: 'Sine.in' });
  }
  if (!SaveManager.isUnlocked(skin.characterId)) {
    const y = 24;
    box.add(scene.add.image(rx + 20, y + 24, TEX.lucchetto));
    write(y, `Non hai ancora ${god.name}: potrai usare\nquesta skin quando lo sblocchi.`, 24, '#FFC98A').setX(rx + 52);
  }

  opt.addAction(box, rx + 250, PANEL_H / 2 - 84);

  addCloseButton(scene, box, PANEL_W, PANEL_H, opt.onClose);

  if (opt.celebrate) {
    flashScreen(scene, 200, 255, 240, 190);
    sparkBurst(scene, box.x + hx, box.y + 20, 28, 240);
    scene.tweens.add({ targets: hero, y: feetY - 34, duration: 200, yoyo: true, repeat: 1, ease: 'Quad.out' });
  }
  return root;
}
