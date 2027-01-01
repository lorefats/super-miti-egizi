import Phaser from 'phaser';
import { PALETTE, css } from '../art/palette';
import { FONT_FAMILY } from '../config';
import { applyVolumes } from '../audio/engine';
import { refreshMusic } from '../audio/Music';
import { playSfx, vibrate } from '../audio/Sound';
import { VOLUME } from '../data/audio';
import type { PassTier } from '../data/pass';
import { SaveManager } from '../save/SaveManager';
import { createGoldButton } from './GoldButton';
import { GIFT_CODE_MAX_LENGTH } from '../data/gifts';
import { goTo, makePressable, outlinedText } from './MenuKit';
import { askReplace, askText, showTextToCopy } from './TextDialog';
import { applyScreenRotation } from './screenRotation';
import { showToast } from './Toast';
import { screenSize } from './fitScreen';

const COLUMN_W = 420;
const ROW_H = 76;
const DEPTH = 5000;

type VolumeKey = 'musicVolume' | 'sfxVolume';
/** Le versioni del Pass in ordine, e come si scrivono nel confronto. */
const tierRank = (t: PassTier | null) => (t === 'egizio' ? 2 : t === 'normale' ? 1 : 0);
const tierName = (t: PassTier | null) => (t === 'egizio' ? 'Egizio' : t === 'normale' ? 'Normale' : 'no');

type SwitchKey = 'vibration' | 'lessFlashes' | 'rotateScreen';

const VOLUMES: { key: VolumeKey; label: string }[] = [
  { key: 'musicVolume', label: 'Musica' },
  { key: 'sfxVolume', label: 'Effetti' },
];
const SWITCHES: { key: SwitchKey; label: string }[] = [
  { key: 'vibration', label: 'Vibrazione' },
  { key: 'lessFlashes', label: 'Meno lampi' },
  { key: 'rotateScreen', label: 'Gira schermo' },
];

interface SettingsCallbacks {
  /** un codice regalo ha dato degli scarabei */
  onGift: () => void;
  /** i progressi sono stati sostituiti con quelli di un codice di backup */
  onRestored: () => void;
}

/**
 * Pannello Impostazioni. A sinistra volumi e interruttori, che si salvano subito; a destra "Codice regalo", il backup
 * ("Salva i progressi", "Ripristina i progressi") e "Rifai il tutorial".
 * Senza `callbacks` (dal menu di pausa della partita) c'è solo la colonna di sinistra, senza "Gira schermo".
 */
export function showSettingsPanel(scene: Phaser.Scene, callbacks?: SettingsCallbacks, onClose?: () => void): void {
  const { width: W, height: H } = screenSize(scene);
  const parts: Phaser.GameObjects.GameObject[] = [];
  const switches = callbacks ? SWITCHES : SWITCHES.filter((s) => s.key !== 'rotateScreen');
  const rows = VOLUMES.length + switches.length;
  const panelW = callbacks ? 1010 : 530;
  const panelH = 240 + rows * ROW_H;
  const firstRowY = -panelH / 2 + 132;
  const leftX = callbacks ? -245 : 0;

  // velo scuro che blocca i tocchi sotto il pannello
  const dim = scene.add.rectangle(0, 0, W, H, PALETTE.bluNotte, 0.65).setOrigin(0).setDepth(DEPTH).setInteractive();
  parts.push(dim);

  const box = scene.add.container(W / 2, H / 2).setDepth(DEPTH + 1);
  parts.push(box);
  const bg = scene.add.graphics();
  bg.fillStyle(PALETTE.lapislazzuli, 1).fillRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 26);
  bg.lineStyle(6, PALETTE.oro, 1).strokeRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 26);
  if (callbacks) bg.fillStyle(PALETTE.oro, 0.45).fillRect(-1.5, firstRowY - 30, 3, panelH - 250);
  box.add(bg);
  box.add(outlinedText(scene, 0, -panelH / 2 + 46, 'Impostazioni', 42, css(PALETTE.oro)));

  [...VOLUMES, ...switches].forEach((row, i) => {
    const y = firstRowY + i * ROW_H;
    const right = leftX + COLUMN_W / 2;
    box.add(scene.add.text(leftX - COLUMN_W / 2, y, row.label, { fontFamily: FONT_FAMILY, fontSize: '34px', color: '#FFFFFF' }).setOrigin(0, 0.5));
    box.add(row.key === 'musicVolume' || row.key === 'sfxVolume' ? makeVolume(scene, right - 125, y, row.key) : makeSwitch(scene, right - 65, y, row.key));
  });

  const actions: [string, () => Promise<void> | void][] = callbacks ? [
    ['Codice regalo', () => redeemGift(scene, callbacks.onGift)],
    ['Salva i progressi', () => showBackup(scene)],
    ['Ripristina i progressi', () => restoreBackup(scene, callbacks.onRestored)],
    ['Rifai il tutorial', () => goTo(scene, 'Tutorial')],
  ] : [];
  actions.forEach(([label, onPress], i) => {
    const b = scene.add.container(252, firstRowY + i * ROW_H);
    const g = scene.add.graphics();
    g.fillStyle(PALETTE.turchese, 1).fillRoundedRect(-COLUMN_W / 2, -32, COLUMN_W, 64, 20);
    g.lineStyle(4, PALETTE.bluNotte, 1).strokeRoundedRect(-COLUMN_W / 2, -32, COLUMN_W, 64, 20);
    b.add([g, scene.add.text(0, -1, label, { fontFamily: FONT_FAMILY, fontSize: '32px', color: css(PALETTE.bluNotte) }).setOrigin(0.5)]);
    makePressable(b, COLUMN_W, 64, () => void onPress());
    box.add(b);
  });

  const close = createGoldButton(scene, W / 2, H / 2 + panelH / 2 - 58, 'Chiudi', () => {
    for (const p of parts) p.destroy();
    onClose?.();
  }, 240, 72, 34);
  close.setDepth(DEPTH + 2);
  parts.push(close);

  box.setScale(0.7).setAlpha(0);
  scene.tweens.add({ targets: box, scale: 1, alpha: 1, duration: 200, ease: 'Back.out' });
}

/** Mostra il codice con tutti i progressi, da copiare in un posto sicuro. */
function showBackup(scene: Phaser.Scene): void {
  showTextToCopy({
    title: 'Salva i progressi',
    hint: 'Copia questo codice e mettilo al sicuro, per esempio in un messaggio a un genitore. Serve a ritrovare tutto, anche su un altro telefono.',
    text: SaveManager.exportBackup(),
    onCopied: () => showToast(scene, 'Codice copiato!'),
  });
}

/** Chiede un codice di backup, lo controlla e, dopo la conferma, sostituisce i progressi. */
async function restoreBackup(scene: Phaser.Scene, onRestored: () => void): Promise<void> {
  const code = await askText({
    title: 'Ripristina i progressi',
    hint: 'Incolla qui il codice che avevi salvato. Prima di cambiare qualcosa ti chiedo conferma.',
    placeholder: 'SME1-…',
    long: true,
  });
  if (!code?.trim()) return;
  const found = SaveManager.readBackup(code);
  if (typeof found === 'string') {
    playSfx('denied');
    const why =
      found === 'nuovo'
        ? 'Questo codice viene da un gioco più nuovo.\nAggiorna il gioco e riprova!'
        : 'Il codice non è giusto o ne manca un pezzo.\nCopialo tutto e riprova!';
    showToast(scene, why, 3.5);
    return;
  }
  const now = SaveManager.getSummary();
  const then = found.summary;
  const yes = await askReplace({
    title: 'Vuoi sostituire i progressi?',
    hint:
      then.trophies < now.trophies || then.gods < now.gods || tierRank(then.passTier) < tierRank(now.passTier) || then.passStep < now.passStep
        ? 'Attenzione: nel codice c\'è meno di quello che hai adesso! I progressi di adesso spariscono.'
        : 'I progressi di adesso spariscono e tornano quelli del codice.',
    rows: [
      ['Coppe', now.trophies, then.trophies],
      ['Dèi', now.gods, then.gods],
      ['Skin', now.skins, then.skins],
      ['Scarabei d\'oro', now.scarabs, then.scarabs],
      ['Soglia del Pass', now.passStep, then.passStep],
      ['Pass comprato', tierName(now.passTier), tierName(then.passTier)],
    ],
    confirm: 'Sì, sostituisci',
  });
  if (!yes) return;
  SaveManager.restoreBackup(found.progress);
  playSfx('reward');
  onRestored();
}

/** Chiede il codice regalo e dice com'è andata. */
async function redeemGift(scene: Phaser.Scene, onGift: () => void): Promise<void> {
  const code = await askText({
    title: 'Codice regalo',
    hint: 'Scrivi qui il codice che hai ricevuto.',
    maxLength: GIFT_CODE_MAX_LENGTH,
    upperCase: true,
  });
  if (!code?.trim()) return;
  const { result, scarabs } = SaveManager.redeemGift(code);
  if (result === 'ok') {
    playSfx('reward');
    onGift();
    showToast(scene, `Regalo! +${scarabs} scarabei d'oro!`, 3);
  } else {
    playSfx('denied');
    showToast(scene, result === 'usato' ? 'Hai già usato questo codice\nsu questo telefono!' : 'Codice sbagliato.\nControlla e riprova!', 2.5);
  }
}

/** Interruttore a pillola: verde con "SÌ" quando è acceso, grigio con "NO" quando è spento. */
function makeSwitch(scene: Phaser.Scene, x: number, y: number, key: SwitchKey): Phaser.GameObjects.Container {
  const w = 130;
  const h = 56;
  const c = scene.add.container(x, y);
  const g = scene.add.graphics();
  const knob = scene.add.circle(0, 0, h / 2 - 7, 0xffffff).setStrokeStyle(3, PALETTE.bluNotte);
  const text = scene.add.text(0, 0, '', { fontFamily: FONT_FAMILY, fontSize: '26px', color: '#FFFFFF' }).setOrigin(0.5);
  c.add([g, text, knob]);

  const draw = () => {
    const on = SaveManager.getSettings()[key];
    g.clear();
    g.fillStyle(on ? PALETTE.verdeNilo : 0x6b7280, 1).fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
    g.lineStyle(4, PALETTE.bluNotte, 1).strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
    knob.setX(on ? w / 2 - h / 2 : -w / 2 + h / 2);
    text.setText(on ? 'SÌ' : 'NO').setX(on ? -18 : 18);
  };
  draw();

  makePressable(c, w, h, () => {
    const on = !SaveManager.getSettings()[key];
    SaveManager.setSetting(key, on);
    draw();
    // una piccola prova di come vibra
    if (key === 'vibration' && on) vibrate('super');
    if (key === 'lessFlashes' && on) showToast(scene, 'Niente più lampi e scosse\ndello schermo!');
    if (key === 'rotateScreen') {
      applyScreenRotation();
      if (on) showToast(scene, 'Con il telefono in verticale\nil gioco si gira da solo!');
    }
  });
  return c;
}

/** Barra del volume a gradini: si tocca o si trascina il dito; toccando l'altoparlante si spegne o si riaccende. */
function makeVolume(scene: Phaser.Scene, x: number, y: number, key: VolumeKey): Phaser.GameObjects.Container {
  const icon = 50;
  const stepW = 21;
  const w = icon + stepW * VOLUME.steps;
  const h = 64;
  const c = scene.add.container(x, y);
  const g = scene.add.graphics();
  c.add(g);

  const draw = () => {
    const level = SaveManager.getSettings()[key];
    const left = -w / 2;
    g.clear();
    // altoparlante, con una croce rossa quando è spento
    g.fillStyle(level ? 0xffffff : 0x8c94ad, 1);
    g.fillRect(left + 2, -9, 10, 18).fillTriangle(left + 8, 0, left + 26, -17, left + 26, 17);
    if (level) g.lineStyle(4, 0xffffff, 1).beginPath().arc(left + 26, 0, 9, -0.9, 0.9).strokePath();
    else g.lineStyle(5, PALETTE.rossoDeserto, 1).lineBetween(left + 2, -16, left + 30, 16);
    for (let i = 0; i < VOLUME.steps; i++) {
      const barH = 14 + (i * 38) / (VOLUME.steps - 1);
      g.fillStyle(i < level ? PALETTE.oro : 0x4a5578, 1).fillRoundedRect(left + icon + i * stepW, 26 - barH, stepW - 5, barH, 4);
    }
  };
  draw();

  const set = (level: number) => {
    if (level === SaveManager.getSettings()[key]) return;
    SaveManager.setSetting(key, level);
    draw();
    applyVolumes();
    if (key === 'musicVolume') refreshMusic();
    else playSfx('gem');
  };
  const touch = (localX: number) => set(Phaser.Math.Clamp(Math.ceil((localX - icon) / stepW), 0, VOLUME.steps));
  c.setSize(w, h).setInteractive({ useHandCursor: true });
  c.on('pointerdown', (_p: Phaser.Input.Pointer, localX: number) => {
    if (localX < icon - 8) set(SaveManager.getSettings()[key] ? 0 : VOLUME.normal);
    else touch(localX);
  });
  c.on('pointermove', (p: Phaser.Input.Pointer, localX: number) => {
    if (p.isDown && localX >= icon - 8) touch(localX);
  });
  return c;
}
