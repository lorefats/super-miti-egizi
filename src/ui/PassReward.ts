import Phaser from 'phaser';
import { TEX } from '../art';
import { PALETTE, css } from '../art/palette';
import { FRAME_RADIUS, PASS_TEX } from '../art/pass';
import { SARC_TINT } from '../art/sarcophagi';
import { SHOT_FX } from '../art/shotFx';
import { FONT_FAMILY } from '../config';
import { getCosmetic, type EffectId, type PassReward } from '../data/pass';
import { getSarcophagus } from '../data/progression';
import { getSkin } from '../data/skins';
import { RARITIES } from '../data/characters';
import { SaveManager } from '../save/SaveManager';
import { createCharacterPose } from './CharacterPose';
import { addHead } from './heads';

/** Che cos'è un premio del Pass: il tipo (es. "Cornice") e il nome. */
export function describePassReward(r: PassReward): { type: string; name: string } {
  switch (r.kind) {
    case 'scarabei':
      return { type: "Scarabei d'oro", name: `+${r.amount}` };
    case 'polvere':
      return { type: 'Polvere di stelle', name: `+${r.amount}` };
    case 'sarcofago': {
      const what = r.tier === 'sorpresa' ? 'a sorpresa' : getSarcophagus(r.tier).name.replace('Sarcofago ', '');
      return r.count > 1 ? { type: 'Sarcofagi', name: `${r.count} ${what}` } : { type: 'Sarcofago', name: what };
    }
    case 'skin': {
      const skin = getSkin(r.skin)!;
      return { type: `Skin ${RARITIES[skin.rarity].name}`, name: skin.name };
    }
    case 'cornice':
      return { type: 'Cornice', name: getCosmetic('cornice', r.id)!.name };
    case 'titolo':
      return { type: 'Titolo', name: getCosmetic('titolo', r.id)!.name };
    case 'effetto':
      return { type: 'Effetto dei colpi', name: getCosmetic('effetto', r.id)!.name };
  }
}

/** Il disegno di un premio, centrato in (x, y) e alto circa 120 pixel. */
export function passRewardIcon(scene: Phaser.Scene, r: PassReward, x: number, y: number): Phaser.GameObjects.Container {
  const c = scene.add.container(x, y);
  switch (r.kind) {
    case 'scarabei':
      c.add([scene.add.image(-20, 14, TEX.scarabeo), scene.add.image(22, 14, TEX.scarabeo), scene.add.image(0, -14, TEX.scarabeo).setScale(1.3)]);
      break;
    case 'polvere':
      c.add([scene.add.image(-24, 16, TEX.polvereStelle), scene.add.image(24, 16, TEX.polvereStelle), scene.add.image(0, -16, TEX.polvereStelle).setScale(1.3)]);
      break;
    case 'sarcofago':
      for (let i = 0; i < r.count; i++) {
        const dx = (i - (r.count - 1) / 2) * 46;
        const img = scene.add.image(dx, 0, TEX.sarcofagoIcona).setScale(r.count > 1 ? 0.95 : 1.1);
        if (r.tier !== 'sorpresa') img.setTint(SARC_TINT[r.tier]);
        c.add(img);
        // di tipo a caso: un punto di domanda
        if (r.tier === 'sorpresa') {
          const q = { fontFamily: FONT_FAMILY, fontSize: '54px', color: '#FFFFFF', stroke: css(PALETTE.bluNotte), strokeThickness: 9 };
          c.add(scene.add.text(dx, 6, '?', q).setOrigin(0.5));
        }
      }
      break;
    case 'skin':
      c.add(createCharacterPose(scene, getSkin(r.skin)!.characterId, 0, 62, 0.18, false, r.skin).container.setScale(0.8));
      break;
    case 'cornice': {
      const id = SaveManager.getSelectedCharacter();
      const radius = 44;
      c.add(scene.add.circle(0, 0, radius, PALETTE.lapislazzuli));
      c.add(addHead(scene, 0, 0, id, SaveManager.getLook(id), 62));
      c.add(scene.add.image(0, 0, r.id).setScale(radius / FRAME_RADIUS));
      break;
    }
    case 'titolo':
      c.add(scene.add.image(0, 0, PASS_TEX.pergamena).setScale(1.05));
      break;
    case 'effetto': {
      const fx = SHOT_FX[r.id as EffectId];
      // una scia che sale: pezzetti sempre più grandi
      for (let i = 0; i < 7; i++) {
        const img = scene.add.image(-48 + i * 16, 34 - i * 11 + (i % 2 ? 10 : -10), fx.textures[i % fx.textures.length]);
        img.setScale(fx.scale * (0.7 + i * 0.14)).setAngle(i * 25 - 60);
        if (fx.tints) img.setTint(fx.tints[i % fx.tints.length]);
        c.add(img);
      }
      break;
    }
  }
  return c;
}
