// Logo del team all'avvio (GAME_DESIGN.md, sezione 1).

export const TEAM_LOGO = {
  /** immagine vera, in public/ */
  file: 'assets/logo-team.jpg',
  /** secondi di dissolvenza in entrata, a logo pieno e in uscita (in tutto circa 2) */
  fadeInSeconds: 0.4,
  holdSeconds: 1.4,
  fadeOutSeconds: 0.4,
  /** lo stesso bianco dello sfondo dell'immagine: così i bordi non si vedono */
  background: 0xffffff,
  /** quanto dello schermo può occupare (il resto è margine, anche per la "tacca" dei telefoni) */
  screenFraction: 0.9,
};
