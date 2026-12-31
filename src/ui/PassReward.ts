import Phaser from 'phaser';
import { TEX } from '../art';
import { PALETTE } from '../art/palette';
import { FRAME_RADIUS, PASS_TEX } from '../art/pass';
import { SARC_TINT } from '../art/sarcophagi';
import { SHOT_FX } from '../art/shotFx';
import { getCosmetic, type EffectId, type PassReward } from '../data/pass';
import { getSarcophagus } from '../data/progression';
import { SKIN_RARITY_TEXT, getSkin } from '../data/skins';
import { RARITIES } from '../data/characters';
import { SaveManager } from '../save/SaveManager';
import { createCharacterPose } from './CharacterPose';
import { addHead } from './heads';

/** Che cos'è un premio del Pass: il tipo (es. "Cornice"), il nome e una frase che lo spiega. */
export function describePassReward(r: PassReward): { type: string; name: string; text: string } {
  switch (r.kind) {
    case 'scarabei':
      return { type: 'Scarabei', name: `+${r.amount}`, text: "Scarabei d'oro da spendere come vuoi." };
    case 'sarcofago':
      return { type: 'Sarcofago', name: getSarcophagus(r.tier).name.replace('Sarcofago ', ''), text: 'Lo apri nella Lobby, insieme agli altri sarcofagi.' };
    case 'skin': {
      const skin = getSkin(r.skin)!;
      return { type: `Skin ${RARITIES[skin.rarity].name}`, name: skin.name, text: SKIN_RARITY_TEXT[skin.rarity] };
    }
    case 'cornice':
      return { type: 'Cornice', name: getCosmetic('cornice', r.id)!.name, text: 'Decora il tuo ritratto nella Lobby e nel Profilo.' };
    case 'titolo':
      return { type: 'Titolo', name: getCosmetic('titolo', r.id)!.name, text: 'Si legge sotto il tuo nome, nella Lobby e nel Profilo.' };
    case 'effetto':
      return { type: 'Effetto dei colpi', name: getCosmetic('effetto', r.id)!.name, text: "La scia dei tuoi colpi: cambia l'aspetto, non il danno." };
  }
}

/** Il disegno di un premio, centrato in (x, y) e alto circa 120 pixel. */
export function passRewardIcon(scene: Phaser.Scene, r: PassReward, x: number, y: number): Phaser.GameObjects.Container {
  const c = scene.add.container(x, y);
  switch (r.kind) {
    case 'scarabei':
      c.add([scene.add.image(-20, 14, TEX.scarabeo), scene.add.image(22, 14, TEX.scarabeo), scene.add.image(0, -14, TEX.scarabeo).setScale(1.3)]);
      break;
    case 'sarcofago':
      c.add(scene.add.image(0, 0, TEX.sarcofagoIcona).setScale(1.1).setTint(SARC_TINT[r.tier]));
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
