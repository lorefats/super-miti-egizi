import Phaser from 'phaser';
import { TEX } from '../art';
import { PALETTE, css } from '../art/palette';
import { FRAME_RADIUS, PASS_TEX } from '../art/pass';
import { SARC_TINT } from '../art/sarcophagi';
import { SHOT_FX } from '../art/shotFx';
import { FONT_FAMILY } from '../config';
import { getCosmetic, type EffectId, type PassReward } from '../data/pass';
import { getSarcophagus, type SarcophagusTier } from '../data/progression';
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

/** Come sopra, per tutto quello che una versione dà a una soglia: più sarcofagi si contano insieme, di due skin si dice la più bella. */
export function describePassRewards(list: PassReward[]): { type: string; name: string } {
  const last = list[list.length - 1];
  if (list.length === 1 || last.kind !== 'sarcofago') return describePassReward(last);
  return { type: 'Sarcofagi', name: list.map((r) => describePassReward(r).name.replace(/^d'/, "1 d'")).join(' + ') };
}

/** Il disegno di tutto quello che una versione dà a una soglia (di due skin si vede la più bella). */
export function passRewardsIcon(scene: Phaser.Scene, list: PassReward[], x: number, y: number): Phaser.GameObjects.Container {
  const sarcophagi = list.flatMap((r) => (r.kind === 'sarcofago' ? Array.from({ length: r.count }, () => r.tier) : []));
  if (sarcophagi.length < 2) return passRewardIcon(scene, list[list.length - 1], x, y);
  const c = scene.add.container(x, y);
  const step = sarcophagi.length > 2 ? 40 : 48;
  sarcophagi.forEach((tier, i) => addSarcophagus(scene, c, tier, (i - (sarcophagi.length - 1) / 2) * step, 0.95));
  return c;
}

/** Un sarcofago del suo colore; quello di tipo a caso ha un punto di domanda. */
function addSarcophagus(scene: Phaser.Scene, c: Phaser.GameObjects.Container, tier: SarcophagusTier | 'sorpresa', x: number, scale: number): void {
  const img = scene.add.image(x, 0, TEX.sarcofagoIcona).setScale(scale);
  c.add(img);
  if (tier !== 'sorpresa') {
    img.setTint(SARC_TINT[tier]);
    return;
  }
  const q = { fontFamily: FONT_FAMILY, fontSize: '54px', color: '#FFFFFF', stroke: css(PALETTE.bluNotte), strokeThickness: 9 };
  c.add(scene.add.text(x, 6, '?', q).setOrigin(0.5));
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
      addSarcophagus(scene, c, r.tier, 0, 1.1);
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
