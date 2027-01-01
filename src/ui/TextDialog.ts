import { PALETTE, css } from '../art/palette';
import { FONT_FAMILY } from '../config';
import { PROFILE } from '../data/progression';
import { cleanName } from '../save/SaveManager';

// Finestrelle HTML sopra il gioco: servono quando c'è da scrivere, incollare o copiare un testo
// (così sul telefono si apre la sua tastiera e funziona il suo "incolla").

const GOLD = css(PALETTE.oro);
const NIGHT = css(PALETTE.bluNotte);
/** Aspetto delle caselle di testo. */
const FIELD_CSS =
  `width:100%;box-sizing:border-box;font-family:${FONT_FAMILY};padding:10px 14px;border-radius:14px;` +
  `border:4px solid ${NIGHT};background:#FFF8E1;color:${NIGHT};outline:none;-webkit-user-select:text;user-select:text;`;

interface Dialog {
  /** aggiunge un pulsante nella riga in basso (`main` = d'oro) */
  button: (label: string, main: boolean, onClick: () => void) => HTMLButtonElement;
  close: () => void;
}

/** Il riquadro blu con il titolo, la spiegazione e la riga dei pulsanti. Quello che sta in mezzo lo mette chi la apre. */
function openDialog(titleText: string, hintText: string, content: HTMLElement[]): Dialog {
  const overlay = document.createElement('div');
  overlay.className = 'finestrella';
  overlay.style.cssText =
    'position:fixed;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;' +
    `background:rgba(20,33,61,0.75);font-family:${FONT_FAMILY};touch-action:auto;`;
  const box = document.createElement('div');
  box.style.cssText =
    `background:${css(PALETTE.lapislazzuli)};border:5px solid ${GOLD};border-radius:22px;padding:14px 24px;` +
    // misure in % (e non in vw/vh) perché con "Gira schermo" larghezza e altezza del gioco sono scambiate
    'display:flex;flex-direction:column;align-items:center;gap:10px;width:min(500px,86%);max-height:96%;overflow-y:auto;box-sizing:border-box;';
  const title = document.createElement('div');
  title.textContent = titleText;
  title.style.cssText = `color:${GOLD};font-size:30px;text-shadow:0 3px 0 ${NIGHT};text-align:center;`;
  const hint = document.createElement('div');
  hint.textContent = hintText;
  hint.style.cssText = 'color:#FFFFFF;font-size:17px;opacity:0.9;text-align:center;';
  const row = document.createElement('div');
  row.style.cssText = 'display:flex;gap:14px;flex-wrap:wrap;justify-content:center;';
  box.append(title, ...content, hint, row);
  overlay.append(box);
  // dentro il contenitore del gioco: così, se il gioco è ruotato ("Gira schermo"), la finestrella gira con lui
  (document.getElementById('gioco') ?? document.body).append(overlay);
  return {
    button: (label, main, onClick) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.style.cssText =
        `font-family:${FONT_FAMILY};font-size:24px;padding:8px 22px;border-radius:16px;border:4px solid ${NIGHT};` +
        `background:${main ? GOLD : css(PALETTE.sabbiaScura)};color:${NIGHT};cursor:pointer;`;
      b.addEventListener('click', onClick);
      row.append(b);
      return b;
    },
    close: () => overlay.remove(),
  };
}

interface TextDialogOptions {
  title: string;
  hint: string;
  value?: string;
  placeholder?: string;
  maxLength?: number;
  /** la tastiera del telefono scrive in maiuscolo */
  upperCase?: boolean;
  /** casella grande, per incollare un testo lungo */
  long?: boolean;
}

/** Finestrella "Come ti chiami?". Restituisce il nome scritto (già pulito), oppure null se si annulla. */
export async function askPlayerName(current: string): Promise<string | null> {
  const text = await askText({
    title: 'Come ti chiami?',
    hint: `Al massimo ${PROFILE.nameMaxLength} lettere. Lo vedono gli amici.`,
    value: current,
    placeholder: PROFILE.defaultName,
    maxLength: PROFILE.nameMaxLength,
  });
  return (text && cleanName(text)) || null;
}

/** Finestrella con una casella di testo. Restituisce quello che è stato scritto, oppure null se si annulla. */
export function askText(opt: TextDialogOptions): Promise<string | null> {
  return new Promise((resolve) => {
    const field = document.createElement(opt.long ? 'textarea' : 'input');
    field.value = opt.value ?? '';
    if (opt.maxLength) field.maxLength = opt.maxLength;
    field.autocomplete = 'off';
    field.spellcheck = false;
    field.placeholder = opt.placeholder ?? '';
    if (opt.upperCase) field.autocapitalize = 'characters';
    field.style.cssText = FIELD_CSS + (opt.long ? 'font-size:18px;height:110px;resize:none;' : 'font-size:30px;text-align:center;');

    const dialog = openDialog(opt.title, opt.hint, [field]);
    const close = (value: string | null) => {
      dialog.close();
      resolve(value);
    };
    const cancel = dialog.button('Annulla', false, () => close(null));
    const ok = dialog.button('Fatto', true, () => close(field.value));
    field.addEventListener('keydown', (ev) => {
      const e = ev as KeyboardEvent;
      if (e.key === 'Enter') ok.click();
      else if (e.key === 'Escape') cancel.click();
      e.stopPropagation(); // le lettere non arrivano ai comandi del gioco
    });
    setTimeout(() => field.focus(), 50);
  });
}

/**
 * Mostra un testo lungo da copiare, con i pulsanti "Copia" e (sui telefoni che lo permettono) "Condividi".
 * `onCopied` = il testo è stato copiato.
 */
export function showTextToCopy(opt: { title: string; hint: string; text: string; onCopied: () => void }): void {
  const field = document.createElement('textarea');
  field.value = opt.text;
  field.readOnly = true;
  field.spellcheck = false;
  field.style.cssText = FIELD_CSS + 'font-size:16px;height:110px;resize:none;word-break:break-all;';
  const dialog = openDialog(opt.title, opt.hint, [field]);
  dialog.button('Chiudi', false, () => dialog.close());
  if (typeof navigator.share === 'function') {
    dialog.button('Condividi', false, () => void navigator.share({ text: opt.text }).catch(() => undefined));
  }
  const copy = dialog.button('Copia', true, async () => {
    // sul Wi-Fi di casa (http) il modo nuovo di copiare non c'è: allora si usa quello vecchio
    const done = await navigator.clipboard?.writeText(opt.text).then(
      () => true,
      () => false,
    );
    if (!done) {
      field.select();
      if (!document.execCommand('copy')) return; // il testo resta selezionato: si copia a mano
    }
    copy.textContent = 'Copiato!';
    opt.onCopied();
  });
}

/** Una riga del confronto: nome, com'è adesso, come diventa. */
export type CompareRow = [label: string, now: number | string, then: number | string];

/** Chiede conferma prima di sostituire i progressi, mostrando quelli di adesso accanto a quelli nuovi. */
export function askReplace(opt: { title: string; hint: string; rows: CompareRow[]; confirm: string }): Promise<boolean> {
  return new Promise((resolve) => {
    const table = document.createElement('div');
    table.style.cssText =
      `display:grid;grid-template-columns:1fr auto auto;gap:3px 26px;width:100%;box-sizing:border-box;padding:8px 18px;` +
      `background:${NIGHT};border-radius:14px;color:#FFFFFF;font-size:19px;flex-shrink:0;`;
    const cell = (text: string, css = '') => {
      const c = document.createElement('div');
      c.textContent = text;
      c.style.cssText = css;
      table.append(c);
    };
    cell('');
    cell('Adesso', 'text-align:right;opacity:0.8;');
    cell('Nel codice', `text-align:right;color:${GOLD};`);
    for (const [label, now, then] of opt.rows) {
      cell(label);
      cell(String(now), 'text-align:right;opacity:0.8;');
      cell(String(then), `text-align:right;color:${GOLD};`);
    }
    const dialog = openDialog(opt.title, opt.hint, [table]);
    const close = (yes: boolean) => {
      dialog.close();
      resolve(yes);
    };
    dialog.button('Annulla', false, () => close(false));
    dialog.button(opt.confirm, true, () => close(true));
  });
}

/** Avviso: il browser sta cambiando i colori del gioco. Spiega i passi per spegnere la modalità scura. */
export function showColorWarning(opt: { steps: string[]; onNever: () => void }): void {
  const list = document.createElement('div');
  list.style.cssText =
    `width:100%;box-sizing:border-box;padding:10px 18px;background:${NIGHT};border-radius:14px;color:#FFFFFF;` +
    'font-size:19px;line-height:1.45;flex-shrink:0;';
  opt.steps.forEach((text, i) => {
    const row = document.createElement('div');
    row.textContent = `${i + 1}. ${text}`;
    list.append(row);
  });
  const dialog = openDialog('Colori strani?', 'La modalità scura del browser cambia i colori. Puoi giocare lo stesso!', [list]);
  dialog.button('Non dirlo più', false, () => {
    opt.onNever();
    dialog.close();
  });
  dialog.button('Dopo', false, () => dialog.close());
  dialog.button('Ricarica', true, () => location.reload());
}
