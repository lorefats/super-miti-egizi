import Phaser from 'phaser';
import { PALETTE, css } from '../art/palette';
import { FONT_FAMILY } from '../config';
import { startMenuMusic, stopMenuMusic } from '../audio/Music';
import { playSfx, vibrate } from '../audio/Sound';
import { SaveManager, type Settings } from '../save/SaveManager';
import { createGoldButton } from './GoldButton';
import { GIFT_CODE_MAX_LENGTH } from '../data/gifts';
import { goTo, makePressable, outlinedText } from './MenuKit';
import { askReplace, askText, showTextToCopy } from './TextDialog';
import { applyScreenRotation } from './screenRotation';
import { showToast } from './Toast';

const PANEL_W = 1010;
const PANEL_H = 560;
/** Centro delle due colonne: a sinistra le impostazioni, a destra i pulsanti. */
const LEFT_X = -245;
const RIGHT_X = 252;
const COLUMN_W = 420;
const FIRST_ROW_Y = -PANEL_H / 2 + 134;
const ROW_H = 78;
const DEPTH = 5000;

const ROWS: { key: keyof Settings; label: string }[] = [
  { key: 'sound', label: 'Suoni' },
  { key: 'music', label: 'Musica' },
  { key: 'vibration', label: 'Vibrazione' },
  { key: 'rotateScreen', label: 'Gira schermo' },
];

interface SettingsCallbacks {
  /** un codice regalo ha dato degli scarabei */
  onGift: () => void;
  /** i progressi sono stati sostituiti con quelli di un codice di backup */
  onRestored: () => void;
}

/**
 * Pannello Impostazioni. A sinistra gli interruttori (suoni, musica, vibrazione, gira schermo), che si salvano subito;
 * a destra "Codice regalo", il backup ("Salva i progressi", "Ripristina i progressi") e "Rifai il tutorial".
 */
export function showSettingsPanel(scene: Phaser.Scene, callbacks: SettingsCallbacks): void {
  const { width: W, height: H } = scene.scale;
  const parts: Phaser.GameObjects.GameObject[] = [];

  // velo scuro che blocca i tocchi sotto il pannello
  const dim = scene.add.rectangle(0, 0, W, H, PALETTE.bluNotte, 0.65).setOrigin(0).setDepth(DEPTH).setInteractive();
  parts.push(dim);

  const box = scene.add.container(W / 2, H / 2).setDepth(DEPTH + 1);
  parts.push(box);
  const bg = scene.add.graphics();
  bg.fillStyle(PALETTE.lapislazzuli, 1).fillRoundedRect(-PANEL_W / 2, -PANEL_H / 2, PANEL_W, PANEL_H, 26);
  bg.lineStyle(6, PALETTE.oro, 1).strokeRoundedRect(-PANEL_W / 2, -PANEL_H / 2, PANEL_W, PANEL_H, 26);
  bg.fillStyle(PALETTE.oro, 0.45).fillRect(-1.5, FIRST_ROW_Y - 30, 3, PANEL_H - 250);
  box.add(bg);
  box.add(outlinedText(scene, 0, -PANEL_H / 2 + 46, 'Impostazioni', 42, css(PALETTE.oro)));

  ROWS.forEach((row, i) => {
    const y = FIRST_ROW_Y + i * ROW_H;
    box.add(scene.add.text(LEFT_X - COLUMN_W / 2, y, row.label, { fontFamily: FONT_FAMILY, fontSize: '34px', color: '#FFFFFF' }).setOrigin(0, 0.5));
    box.add(makeSwitch(scene, LEFT_X + COLUMN_W / 2 - 65, y, row.key));
  });

  const actions: [string, () => Promise<void> | void][] = [
    ['Codice regalo', () => redeemGift(scene, callbacks.onGift)],
    ['Salva i progressi', () => showBackup(scene)],
    ['Ripristina i progressi', () => restoreBackup(scene, callbacks.onRestored)],
    ['Rifai il tutorial', () => goTo(scene, 'Tutorial')],
  ];
  actions.forEach(([label, onPress], i) => {
    const b = scene.add.container(RIGHT_X, FIRST_ROW_Y + i * ROW_H);
    const g = scene.add.graphics();
    g.fillStyle(PALETTE.turchese, 1).fillRoundedRect(-COLUMN_W / 2, -32, COLUMN_W, 64, 20);
    g.lineStyle(4, PALETTE.bluNotte, 1).strokeRoundedRect(-COLUMN_W / 2, -32, COLUMN_W, 64, 20);
    b.add([g, scene.add.text(0, -1, label, { fontFamily: FONT_FAMILY, fontSize: '32px', color: css(PALETTE.bluNotte) }).setOrigin(0.5)]);
    makePressable(b, COLUMN_W, 64, () => void onPress());
    box.add(b);
  });

  const close = createGoldButton(scene, W / 2, H / 2 + PANEL_H / 2 - 58, 'Chiudi', () => {
    for (const p of parts) p.destroy();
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
      then.trophies < now.trophies || then.gods < now.gods
        ? 'Attenzione: nel codice c\'è meno di quello che hai adesso! I progressi di adesso spariscono.'
        : 'I progressi di adesso spariscono e tornano quelli del codice.',
    rows: [
      ['Coppe', now.trophies, then.trophies],
      ['Dèi', now.gods, then.gods],
      ['Skin', now.skins, then.skins],
      ['Scarabei d\'oro', now.scarabs, then.scarabs],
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
function makeSwitch(scene: Phaser.Scene, x: number, y: number, key: keyof Settings): Phaser.GameObjects.Container {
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
    if (key === 'music') {
      if (on) startMenuMusic();
      else stopMenuMusic();
    }
    // una piccola prova di come suona / vibra
    if (key === 'sound' && on) playSfx('gem');
    if (key === 'vibration' && on) vibrate('super');
    if (key === 'rotateScreen') {
      applyScreenRotation();
      if (on) showToast(scene, 'Con il telefono in verticale\nil gioco si gira da solo!');
    }
  });
  return c;
}
