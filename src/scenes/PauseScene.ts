import Phaser from 'phaser';
import { PALETTE, css } from '../art/palette';
import { FONT_FAMILY } from '../config';
import { createGoldButton } from '../ui/GoldButton';
import { outlinedText } from '../ui/MenuKit';

/** Quello che serve al menu di pausa per parlare con la partita che sta sotto. */
export interface PauseData {
  /** la scena della partita */
  parent: Phaser.Scene;
  /** con gli amici la partita non si ferma */
  online: boolean;
  /** cosa succede uscendo adesso: si legge al momento della conferma */
  quitText: () => string;
  /** il menu si è chiuso (si torna a giocare o si esce) */
  onClose: () => void;
  onQuit: () => void;
}

const PANEL_W = 620;
const PANEL_H = 400;

/**
 * Menu di pausa, sopra la partita: "Continua" oppure "Esci", che chiede sempre conferma dicendo quante coppe
 * si perdono. È una scena a parte: così la partita sotto si può fermare del tutto.
 */
export class PauseScene extends Phaser.Scene {
  private info!: PauseData;
  private box?: Phaser.GameObjects.Container;
  private closing = false;

  constructor() {
    super('Pause');
  }

  init(data: PauseData): void {
    this.info = data;
  }

  create(): void {
    this.box = undefined;
    this.closing = false;
    const veil = this.add.rectangle(0, 0, 10, 10, PALETTE.bluNotte, 0.6).setOrigin(0).setInteractive();
    const layout = () => {
      veil.setSize(this.scale.width, this.scale.height);
      veil.input?.hitArea.setSize(this.scale.width, this.scale.height);
      this.box?.setPosition(this.scale.width / 2, this.scale.height / 2);
    };
    layout();
    this.showMenu();

    const parent = this.info.parent;
    // la partita con gli amici può finire mentre il menu è aperto: allora si chiude da solo
    const onParentGone = () => this.scene.stop();
    this.scale.on(Phaser.Scale.Events.RESIZE, layout);
    parent.events.once(Phaser.Scenes.Events.SHUTDOWN, onParentGone);
    this.input.keyboard?.on('keydown-ESC', () => this.close());
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, layout);
      parent.events.off(Phaser.Scenes.Events.SHUTDOWN, onParentGone);
    });
  }

  /** Il riquadro blu con il bordo d'oro e il titolo. */
  private newBox(title: string): Phaser.GameObjects.Container {
    this.box?.destroy();
    const box = this.add.container(this.scale.width / 2, this.scale.height / 2);
    this.box = box;
    const g = this.add.graphics();
    g.fillStyle(PALETTE.lapislazzuli, 1).fillRoundedRect(-PANEL_W / 2, -PANEL_H / 2, PANEL_W, PANEL_H, 28);
    g.lineStyle(6, PALETTE.oro, 1).strokeRoundedRect(-PANEL_W / 2, -PANEL_H / 2, PANEL_W, PANEL_H, 28);
    box.add([g, outlinedText(this, 0, -PANEL_H / 2 + 56, title, 50, css(PALETTE.oro))]);
    box.setScale(0.85);
    this.tweens.add({ targets: box, scale: 1, duration: 160, ease: 'Back.out' });
    return box;
  }

  private addText(box: Phaser.GameObjects.Container, y: number, text: string, size = 32): void {
    box.add(
      this.add
        .text(0, y, text, { fontFamily: FONT_FAMILY, fontSize: `${size}px`, color: '#FFFFFF', align: 'center', lineSpacing: 6, wordWrap: { width: PANEL_W - 70 } })
        .setOrigin(0.5),
    );
  }

  private showMenu(): void {
    const online = this.info.online;
    const box = this.newBox(online ? 'Menu' : 'Pausa');
    if (online) this.addText(box, -76, 'Con gli amici la partita non si ferma!', 26);
    box.add(createGoldButton(this, 0, online ? 6 : -24, 'Continua', () => this.close(), 360, 90, 44));
    box.add(createGoldButton(this, 0, online ? 122 : 104, 'Esci dalla partita', () => this.showConfirm(), 360, 76, 32, 'blu'));
  }

  /** "Esci" chiede sempre conferma e dice cosa succede. */
  private showConfirm(): void {
    const box = this.newBox('Vuoi uscire?');
    this.addText(box, -26, this.info.quitText());
    box.add(createGoldButton(this, -140, PANEL_H / 2 - 68, 'Resta', () => this.close(), 250, 82, 40));
    box.add(createGoldButton(this, 140, PANEL_H / 2 - 68, 'Esci', () => this.close(true), 250, 82, 40, 'blu'));
  }

  /** Chiude il menu: si torna a giocare oppure (`quit`) si esce dalla partita. */
  private close(quit = false): void {
    if (this.closing) return;
    this.closing = true;
    const { parent, onClose, onQuit } = this.info;
    if (parent.scene.isPaused()) parent.scene.resume();
    onClose();
    if (quit) onQuit();
    this.scene.stop();
  }
}
