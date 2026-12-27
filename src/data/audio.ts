// Numeri dell'audio e della vibrazione (volumi, distanze, durate).

export const AUDIO = {
  /** quanto suonano forte gli effetti (0-1) con la barra del volume al valore normale */
  sfxVolume: 0.55,
  /** quanto suona forte la musica (0-1) con la barra del volume al valore normale */
  musicVolume: 0.32,
  /** con il menu di pausa aperto la musica si abbassa a questa frazione */
  pausedMusic: 0.35,
  /** oltre questa distanza dal centro dello schermo (pixel) un suono della partita non si sente */
  hearDistance: 1100,
  /** lo stesso suono non si ripete più spesso di così (secondi): tanti colpi insieme non fanno un frastuono */
  minGapSeconds: 0.045,
  /** velocità della musica dei menu (battiti al minuto) */
  menuBpm: 96,
};

/** Barre del volume nelle Impostazioni (una per la musica, una per gli effetti). */
export const VOLUME = {
  /** tacche della barra (0 = spento) */
  steps: 10,
  /** tacca di partenza */
  normal: 7,
  /** come cresce il suono da una tacca all'altra: più di 1 = le prime tacche sono molto piano, come le sente l'orecchio */
  curve: 1.5,
};

/** Musica della partita: tre livelli (0 = calma, 1 = si scalda, 2 = finale) e quando si passa da uno all'altro. */
export const MATCH_MUSIC = {
  /** velocità di ogni livello (battiti al minuto) */
  bpm: [100, 108, 120],
  /** Solo: con così tanti giocatori rimasti (o meno) si passa al livello 1 e al 2 */
  soloLeft: [5, 3],
  /** Duo: lo stesso, con le squadre rimaste */
  duoLeft: [3, 2],
  /** Calcio: quando mancano questi secondi (il gol d'oro è sempre al livello 2) */
  soccerSecondsLeft: [75, 30],
};

/** Vibrazioni del telefono (millisecondi: vibra, pausa, vibra...). Su iPhone il browser non le permette. */
export const VIBRATION = {
  /** il tuo personaggio viene colpito */
  hurt: [25],
  /** lanci la super */
  super: [40],
  /** la super è carica */
  superReady: [20, 60, 20],
  /** sei sconfitto */
  defeated: [90, 50, 160],
  /** vittoria */
  victory: [60, 40, 60, 40, 180],
  /** gol (Calcio del Nilo) */
  goal: [50, 40, 120],
  /** apri un sarcofago */
  sarcophagus: [30, 30, 30, 30, 80],
  /** colpi al tuo personaggio: al massimo una vibrazione ogni tanti secondi */
  hurtGapSeconds: 0.25,
};
