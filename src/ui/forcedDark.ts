import { SaveManager } from '../save/SaveManager';
import { showColorWarning } from './TextDialog';

// Certi browser hanno una "modalità scura" che ricolora i siti da sola: i disegni chiari diventano neri e le scritte grigie.
// Il gioco chiede di non farlo (color-scheme "only light" in index.html e nei disegni SVG), ma non tutti obbediscono.
// Qui si guarda se i colori escono giusti; se no, si spiega come spegnerla.

/** Di quanto può sbagliare un colore (0-255) prima di dire che è stato cambiato. */
const TOLERANCE = 40;

/** Il browser sta cambiando i colori dei disegni o delle scritte? */
export async function areColorsAltered(): Promise<boolean> {
  try {
    const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    if (!ctx) return false;
    const wrong = (x: number, rgb: number[]) => {
      const p = ctx.getImageData(x, 10, 1, 1).data;
      return rgb.some((v, i) => Math.abs(p[i] - v) > TOLERANCE);
    };
    // prima un pixel scritto a mano: se non si rilegge giusto è una protezione della privacy del browser, non la modalità scura
    const sample = ctx.createImageData(20, 20);
    for (let i = 0; i < sample.data.length; i += 4) sample.data.set([200, 120, 40, 255], i);
    ctx.putImageData(sample, 0, 0);
    if (wrong(10, [200, 120, 40])) return false;

    // un disegno SVG fatto come quelli del gioco: metà bianco, metà blu notte
    const img = new Image();
    img.src =
      'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="20" style="color-scheme:only light">' +
          '<rect width="20" height="20" fill="#FFFFFF"/><rect x="20" width="20" height="20" fill="#14213D"/></svg>',
      );
    await img.decode();
    ctx.drawImage(img, 40, 0);
    // una scritta bianca: un blocco pieno, così si sa quale pixel guardare
    ctx.font = '60px sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('█', 100, 10);
    const blockWidth = ctx.measureText('█').width;
    return wrong(50, [255, 255, 255]) || wrong(70, [20, 33, 61]) || wrong(100 + Math.round(blockWidth / 2), [255, 255, 255]);
  } catch {
    return false; // nel dubbio niente avviso
  }
}

/** All'avvio: se i colori sono sbagliati mostra come sistemarli (finché il giocatore non dice "Non dirlo più"). */
export async function warnIfColorsAltered(): Promise<void> {
  if (SaveManager.getSettings().colorWarningOff || !(await areColorsAltered())) return;
  const samsung = /SamsungBrowser/i.test(navigator.userAgent);
  showColorWarning({
    steps: samsung
      ? ['In Samsung Internet apri il menu ☰', 'Spegni la "Modalità scura"', 'Torna qui e tocca "Ricarica"']
      : ['Apri le Impostazioni del browser', 'Cerca "Tema" e scegli "Chiaro"', 'Torna qui e tocca "Ricarica"'],
    onNever: () => SaveManager.setSetting('colorWarningOff', true),
  });
}
