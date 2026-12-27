import Phaser from 'phaser';
import { playSfx } from '../audio/Sound';
import { TEX } from '../art';
import { DEPTH, PAUSE_BUTTON } from '../config';
import type { PauseData } from '../scenes/PauseScene';

export interface PauseOptions {
  /** partita con gli amici: non si ferma, dal menu si può solo uscire */
  online: boolean;
  /** cosa succede uscendo adesso (si legge nella conferma) */
  quitText: () => string;
  /** il menu si è aperto (true) o chiuso (false): la partita ferma e riaccende i comandi */
  onToggle: (open: boolean) => void;
  /** confermato: si esce dalla partita */
  onQuit: () => void;
}

/**
 * Pulsante di pausa in alto a destra. Da soli ferma davvero la partita (anche da solo, se il telefono va in
 * secondo piano: una telefonata non deve far perdere). Con gli amici la partita continua: si può solo uscire.
 * Al computer: tasto Esc.
 */
export class PauseButton {
  private readonly icon: Phaser.GameObjects.Image;
  private open = false;
  private enabled = true;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly opt: PauseOptions,
  ) {
    const hit = new Phaser.Geom.Circle(38, 40, PAUSE_BUTTON.touchRadius);
    this.icon = scene.add
      .image(0, 0, TEX.pausa)
      .setScrollFactor(0)
      .setDepth(DEPTH.ui + 160)
      .setAlpha(0.9)
      .setInteractive(hit, Phaser.Geom.Circle.Contains);
    this.icon.on('pointerup', () => {
      playSfx('click');
      this.show();
    });
    this.layout();

    const onHidden = () => {
      if (!opt.online) this.show();
    };
    const onEsc = () => this.show();
    scene.scale.on(Phaser.Scale.Events.RESIZE, this.layout, this);
    scene.game.events.on(Phaser.Core.Events.HIDDEN, onHidden);
    scene.input.keyboard?.on('keydown-ESC', onEsc);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      scene.scale.off(Phaser.Scale.Events.RESIZE, this.layout, this);
      scene.game.events.off(Phaser.Core.Events.HIDDEN, onHidden);
      scene.input.keyboard?.off('keydown-ESC', onEsc);
    });
  }

  /** Il punto (x, y) dello schermo è sul pulsante? (così gli stick lo ignorano) */
  covers(x: number, y: number): boolean {
    return this.enabled && Phaser.Math.Distance.Between(x, y, this.icon.x, this.icon.y) < PAUSE_BUTTON.touchRadius;
  }

  /** Acceso durante la partita, spento quando è finita. */
  setEnabled(on: boolean): void {
    this.enabled = on;
    this.icon.setVisible(on);
    if (this.icon.input) this.icon.input.enabled = on;
  }

  private show(): void {
    if (this.open || !this.enabled) return;
    this.open = true;
    this.opt.onToggle(true);
    const data: PauseData = {
      parent: this.scene,
      online: this.opt.online,
      quitText: this.opt.quitText,
      onClose: () => {
        // un attimo di pausa: lo stesso tasto Esc che chiude il menu non deve riaprirlo
        this.scene.time.delayedCall(150, () => (this.open = false));
        this.opt.onToggle(false);
      },
      onQuit: this.opt.onQuit,
    };
    this.scene.scene.launch('Pause', data);
    if (!this.opt.online) this.scene.scene.pause();
  }

  private layout(): void {
    this.icon.setPosition(this.scene.scale.width - PAUSE_BUTTON.right, PAUSE_BUTTON.top);
  }
}
