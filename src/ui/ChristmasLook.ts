import Phaser from 'phaser';
import { TEX } from '../art';
import { getSkin } from '../data/skins';
import { SaveManager } from '../save/SaveManager';
import { CHRISTMAS_LOOK, CHRISTMAS_SCARF_DEFAULT, type ChristmasDecoration } from '../data/natale';

/** Disegno di ogni decorazione, punto da appoggiare sulla testa/collo (0..1) e grandezza di base. */
const DECORATION: Record<ChristmasDecoration, { texture: string; originX: number; originY: number; scale: number }> = {
  cappello: { texture: TEX.cappelloNatale, originX: 0.5, originY: 0.82, scale: 0.56 },
  corna: { texture: TEX.corneRenna, originX: 0.5, originY: 0.86, scale: 0.6 },
  sciarpa: { texture: TEX.sciarpa, originX: 0.5, originY: 0.31, scale: 0.62 },
};

/** Il disegno del personaggio è 112×160 con i piedi in basso: da unità del disegno a punti del contenitore. */
const ART_W = 112;
const ART_H = 160;
const BODY_Y = 2; // il corpo è disegnato 2 punti più in basso dei piedi (vedi CharacterPose)

/**
 * Evento di Natale: aggiunge al personaggio fermo dei menu (CharacterPose) il cappellino di Babbo Natale,
 * le corna da renna o la sciarpa, a seconda del dio (dati in src/data/natale.ts).
 * Chi ha una skin con accessori non mette niente: si coprirebbero a vicenda.
 */
export function addChristmasLook(scene: Phaser.Scene, pose: Phaser.GameObjects.Container, id: string): void {
  const skin = getSkin(SaveManager.getLook(id));
  if (skin && skin.rarity !== 'bronzo') return;
  const look: { kind: ChristmasDecoration; x: number; y: number; scale?: number; angle?: number } =
    CHRISTMAS_LOOK[id] ?? CHRISTMAS_SCARF_DEFAULT;
  const d = DECORATION[look.kind];
  const img = scene.add
    .image(look.x - ART_W / 2, look.y - ART_H + BODY_Y, d.texture)
    .setOrigin(d.originX, d.originY)
    .setScale(d.scale * (look.scale ?? 1))
    .setAngle(look.angle ?? 0);
  pose.add(img);
}
