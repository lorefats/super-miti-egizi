import Phaser from 'phaser';
import { SaveManager } from '../save/SaveManager';

/**
 * "Gira schermo": se il telefono è in verticale (e magari il blocco rotazione impedisce di girarlo),
 * il gioco si ruota da solo di 90° e si gioca tenendo il telefono di traverso.
 *
 * Come funziona: il contenitore del gioco (#gioco) viene ruotato con il CSS. Phaser però non sa che è ruotato,
 * quindi qui gli si correggono tre cose:
 *  1. la grandezza dello schermo (largo = l'altezza del telefono, alto = la sua larghezza);
 *  2. la posizione del disegno sullo schermo;
 *  3. i tocchi: un tocco sullo schermo viene "girato al contrario" prima di arrivare al gioco,
 *     così joystick, mira e pulsanti funzionano come sempre.
 */

let game: Phaser.Game | null = null;
let rotated = false;

/** Il gioco è ruotato in questo momento? */
export function isScreenRotated(): boolean {
  return rotated;
}

/** Il telefono è in verticale? */
function isPortrait(): boolean {
  return window.innerHeight > window.innerWidth;
}

/** Da chiamare una volta all'avvio, dopo aver creato il gioco. */
export function setupScreenRotation(g: Phaser.Game): void {
  game = g;
  patchPhaser(g);

  // il pulsante "Gira schermo" sotto l'avviso "Gira il telefono"
  document.getElementById('gira-schermo')?.addEventListener('click', () => {
    SaveManager.setSetting('rotateScreen', true);
    applyScreenRotation();
  });
  window.addEventListener('resize', () => applyScreenRotation());
  window.addEventListener('orientationchange', () => setTimeout(applyScreenRotation, 200));
  applyScreenRotation();
}

/** Ruota (o raddrizza) il gioco secondo l'impostazione e la posizione del telefono. */
export function applyScreenRotation(): void {
  const el = document.getElementById('gioco');
  if (!el) return;
  const want = SaveManager.getSettings().rotateScreen && isPortrait();
  rotated = want;
  document.body.classList.toggle('ruotato', want);
  if (want) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    // il contenitore diventa "orizzontale" (largo h, alto w) e poi gira di 90° in senso orario:
    // la parte alta del gioco finisce sul lato destro del telefono
    Object.assign(el.style, {
      inset: 'auto',
      left: '0px',
      top: '0px',
      width: `${h}px`,
      height: `${w}px`,
      transformOrigin: '0 0',
      transform: `translateX(${w}px) rotate(90deg)`,
    });
  } else {
    for (const k of ['inset', 'left', 'top', 'width', 'height', 'transformOrigin', 'transform'] as const) el.style[k] = '';
  }
  refreshGame();
  // anche un attimo dopo: su iPhone le misure della finestra arrivano in ritardo
  setTimeout(refreshGame, 250);
}

/** Fa rimisurare lo schermo a Phaser. */
function refreshGame(): void {
  if (!game) return;
  const scale = game.scale as Phaser.Scale.ScaleManager & { getParentBounds: () => boolean };
  scale.getParentBounds();
  scale.refresh();
}

/** Le tre correzioni a Phaser (valgono solo quando il gioco è ruotato). */
function patchPhaser(g: Phaser.Game): void {
  const scale = g.scale as Phaser.Scale.ScaleManager & {
    getParentBounds: () => boolean;
    updateBounds: () => void;
  };

  // 1. grandezza: si usa la misura "vera" del contenitore, non quella del rettangolo girato
  const getParentBounds = scale.getParentBounds.bind(scale);
  scale.getParentBounds = () => {
    if (!rotated) return getParentBounds();
    const parent = scale.parent as HTMLElement | null;
    if (!parent) return false;
    const w = parent.clientWidth;
    const h = parent.clientHeight;
    if (scale.parentSize.width !== w || scale.parentSize.height !== h) {
      scale.parentSize.setSize(w, h);
      return true;
    }
    return false;
  };

  // 2. posizione: il rettangolo occupato sullo schermo è girato, quindi larghezza e altezza si scambiano
  const updateBounds = scale.updateBounds.bind(scale);
  scale.updateBounds = () => {
    updateBounds();
    if (!rotated) return;
    const b = scale.canvasBounds;
    const w = b.width;
    b.width = b.height;
    b.height = w;
  };

  // 2b. centratura: Phaser misura il disegno già girato e lo sposterebbe; da ruotato riempie già tutto
  const s = scale as unknown as { updateCenter: () => void; canvas: HTMLCanvasElement };
  const updateCenter = s.updateCenter.bind(scale);
  s.updateCenter = () => {
    if (!rotated) {
      updateCenter();
      return;
    }
    s.canvas.style.marginLeft = '0px';
    s.canvas.style.marginTop = '0px';
  };

  // 3. tocchi: dallo schermo del telefono alle coordinate del gioco
  const input = g.input as unknown as {
    transformPointer: (pointer: Phaser.Input.Pointer, pageX: number, pageY: number, wasMove: boolean) => void;
  };
  const transformPointer = input.transformPointer.bind(input);
  input.transformPointer = (pointer, pageX, pageY, wasMove) => {
    if (!rotated) {
      transformPointer(pointer, pageX, pageY, wasMove);
      return;
    }
    const b = scale.canvasBounds;
    // l'angolo in alto a sinistra del gioco è in alto a destra sullo schermo:
    // andando verso il basso sullo schermo si va a destra nel gioco, andando a sinistra si va in basso
    const x = (pageY - b.y) * scale.displayScale.x;
    const y = (b.x + b.height - pageX) * scale.displayScale.y;
    const p0 = pointer.position;
    const p1 = pointer.prevPosition;
    p1.x = p0.x;
    p1.y = p0.y;
    const a = pointer.smoothFactor;
    if (!wasMove || a === 0) {
      p0.x = x;
      p0.y = y;
    } else {
      p0.x = x * a + p1.x * (1 - a);
      p0.y = y * a + p1.y * (1 - a);
    }
  };
}
