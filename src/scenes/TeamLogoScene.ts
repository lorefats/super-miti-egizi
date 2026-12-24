import Phaser from 'phaser';
import { TEX } from '../art';
import { TEAM_LOGO } from '../data/teamLogo';

/** Logo del nostro team, prima della schermata del titolo: circa 2 secondi con dissolvenze. Un tocco lo salta. */
export class TeamLogoScene extends Phaser.Scene {
  private logo!: Phaser.GameObjects.Image;
  private started = false;
  private leaving = false;

  constructor() {
    super('TeamLogo');
  }

  create(): void {
    this.started = false;
    this.leaving = false;
    // se l'immagine non si è caricata si va dritti al titolo
    if (!this.textures.exists(TEX.logoTeam)) {
      this.scene.start('Title');
      return;
    }
    this.cameras.main.setBackgroundColor(TEAM_LOGO.background);
    this.logo = this.add.image(0, 0, TEX.logoTeam).setAlpha(0);
    this.fit();
    this.scale.on(Phaser.Scale.Events.RESIZE, this.fit, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.scale.off(Phaser.Scale.Events.RESIZE, this.fit, this));
    this.input.once(Phaser.Input.Events.POINTER_DOWN, () => this.leave());
  }

  update(): void {
    // con il telefono in verticale c'è sopra l'avviso "Gira il telefono": si parte quando il logo si vede davvero
    if (this.started || this.leaving || this.isCovered()) return;
    this.started = true;
    this.tweens.add({ targets: this.logo, alpha: 1, duration: TEAM_LOGO.fadeInSeconds * 1000 });
    this.time.delayedCall((TEAM_LOGO.fadeInSeconds + TEAM_LOGO.holdSeconds) * 1000, () => this.leave());
  }

  private isCovered(): boolean {
    const notice = document.getElementById('ruota');
    return !!notice && getComputedStyle(notice).display !== 'none';
  }

  /** Tutto intero al centro dello schermo, con le sue proporzioni. */
  private fit(): void {
    const { width: W, height: H } = this.scale;
    const f = TEAM_LOGO.screenFraction;
    this.cameras.main.setSize(W, H);
    this.logo.setPosition(W / 2, H / 2).setScale(Math.min((W * f) / this.logo.width, (H * f) / this.logo.height));
  }

  private leave(): void {
    if (this.leaving) return;
    this.leaving = true;
    // si dissolve nel blu notte da cui comincia la schermata del titolo
    this.cameras.main.fadeOut(TEAM_LOGO.fadeOutSeconds * 1000, 20, 33, 61);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => this.scene.start('Title'));
  }
}
