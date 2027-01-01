import Phaser from 'phaser';
import { FONT_FAMILY } from '../config';
import { PALETTE, css } from '../art/palette';
import { TEX, createAllTextures } from '../art';
import { TEAM_LOGO } from '../data/teamLogo';
import { hideSplash } from '../ui/splash';
import { warnIfColorsAltered } from '../ui/forcedDark';

/** Mostra il titolo mentre prepara tutte le immagini del gioco, poi passa al logo del team. */
export class PreloadScene extends Phaser.Scene {
  constructor() {
    super('Preload');
  }

  preload(): void {
    this.load.image(TEX.logoTeam, TEAM_LOGO.file);
  }

  async create(): Promise<void> {
    const { width, height } = this.scale;
    this.add
      .text(width / 2, height / 2, 'Super Miti Egizi', {
        fontFamily: FONT_FAMILY,
        fontSize: '96px',
        color: css(PALETTE.oro),
        stroke: css(PALETTE.bluNotte),
        strokeThickness: 12,
        shadow: { offsetX: 0, offsetY: 8, color: css(PALETTE.oroOmbra), fill: true, stroke: true },
      })
      .setOrigin(0.5);
    this.add
      .text(width / 2, height / 2 + 110, 'Caricamento...', {
        fontFamily: FONT_FAMILY,
        fontSize: '32px',
        color: css(PALETTE.bluNotte),
      })
      .setOrigin(0.5);

    await createAllTextures(this);
    // "?partita" (o "?calcio", "?allenamento", "?tutorial") nell'indirizzo salta i loghi e la Lobby (comodo per provare)
    hideSplash();
    void warnIfColorsAltered();
    const q = new URLSearchParams(location.search);
    this.scene.start(q.has('calcio') ? 'Soccer' : q.has('allenamento') ? 'Training' : q.has('tutorial') ? 'Tutorial' : q.has('partita') ? 'Match' : 'TeamLogo');
  }
}
