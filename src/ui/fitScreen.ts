import Phaser from 'phaser';
import { PALETTE } from '../art/palette';

// Le schermate dei menu si disegnano una volta sola, per la grandezza che lo schermo ha in quel momento. Se poi cambia
// (schermo intero, schermo diviso, barre del browser, telefono pieghevole) il lato destro resterebbe tagliato fuori.
// Qui si rimedia: subito si rimpicciolisce il disegno così si vede tutto, e appena si può lo si rifà su misura.

interface Size {
  width: number;
  height: number;
}

/** Per ogni schermata aperta: la grandezza per cui è stata disegnata. */
const drawnFor = new WeakMap<Phaser.Scene, Size>();
/** Ogni quanto si guarda se si può ridisegnare (ms). */
const CHECK_EVERY = 300;

/** La grandezza da usare per mettere le cose nella schermata: quella per cui è stata disegnata, o lo schermo. */
export function screenSize(scene: Phaser.Scene): Size {
  return drawnFor.get(scene) ?? scene.scale;
}

/**
 * Da chiamare all'inizio di `create()`.
 * `redraw` = rifà la schermata su misura (di solito la fa ripartire). Chi non può ripartire (per esempio i Risultati,
 * o un sarcofago che si sta aprendo) non lo passa: resta rimpicciolito, con due bande scure.
 * `canRedraw` = adesso si può? Con una finestra aperta o durante una dissolvenza si aspetta comunque.
 */
export function fitToScreen(scene: Phaser.Scene, redraw?: () => void, canRedraw: () => boolean = () => true): void {
  const size: Size = { width: scene.scale.width, height: scene.scale.height };
  drawnFor.set(scene, size);
  const background = scene.game.config.backgroundColor;
  const oldColor = background.color;
  let timer: Phaser.Time.TimerEvent | null = null;
  let last = '';

  const check = () => {
    const { width: w, height: h } = scene.scale;
    const now = `${w}x${h}`;
    const steady = now === last; // lo schermo ha finito di cambiare?
    last = now;
    // in verticale c'è l'avviso "Gira il telefono": si aspetta che lo giri
    if (!steady || w < h || isBusy(scene, size) || !canRedraw()) return;
    redraw?.();
  };

  const fit = () => {
    const { width: w, height: h } = scene.scale;
    const same = Math.abs(w - size.width) < 2 && Math.abs(h - size.height) < 2;
    const zoom = same ? 1 : Math.min(w / size.width, h / size.height);
    const vw = same ? w : size.width * zoom;
    const vh = same ? h : size.height * zoom;
    scene.cameras.main.setOrigin(0, 0).setZoom(zoom).setViewport((w - vw) / 2, (h - vh) / 2, vw, vh);
    if (!same) background.setTo((PALETTE.bluNotte >> 16) & 255, (PALETTE.bluNotte >> 8) & 255, PALETTE.bluNotte & 255);
    timer?.remove();
    timer = same || !redraw ? null : scene.time.addEvent({ delay: CHECK_EVERY, loop: true, callback: check });
  };

  scene.scale.on(Phaser.Scale.Events.RESIZE, fit);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.scale.off(Phaser.Scale.Events.RESIZE, fit);
    drawnFor.delete(scene);
    background.setTo((oldColor >> 16) & 255, (oldColor >> 8) & 255, oldColor & 255);
  });
}

/** C'è una finestra aperta (anche quelle per scrivere), un messaggio, oppure si sta già andando via? */
function isBusy(scene: Phaser.Scene, size: Size): boolean {
  const fade = scene.cameras.main.fadeEffect;
  if (fade.direction && (fade.isRunning || fade.isComplete)) return true; // `direction` vero = si sta scurendo
  if (document.querySelector('.finestrella') || scene.children.getByName('toast')) return true;
  // tutte le finestre del gioco hanno dietro un velo grande come lo schermo che ferma i tocchi
  const isVeil = (o: Phaser.GameObjects.GameObject) =>
    o instanceof Phaser.GameObjects.Rectangle && !!o.input && o.width >= size.width - 1 && o.height >= size.height - 1;
  return scene.children.list.some((o) => isVeil(o) || (o instanceof Phaser.GameObjects.Container && o.list.some(isVeil)));
}
