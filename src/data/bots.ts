// Numeri dei bot (vedi docs/GAME_DESIGN.md, sezione 11).

export interface BotLevel {
  name: string;
  /** Errore massimo di mira, in gradi (più basso = più preciso). */
  aimErrorDeg: number;
  /** Ogni quanti secondi il bot "ripensa" a cosa fare. */
  thinkSeconds: number;
  /** Pausa casuale (min, max) in secondi prima di ogni attacco: simula il tempo di reazione. */
  attackPause: [number, number];
  /** Fino a che distanza (pixel) il bot si accorge dei nemici. */
  sightRange: number;
  /** Livello (1-11) del personaggio del bot: più alto = più vita e più danno, come i tuoi potenziamenti. */
  characterLevel: number;
  /** Quanto anticipa chi si muove: 0 = mira dov'è adesso, 1 = mira dove sarà quando arriva il colpo. */
  lead: number;
  /** Quante volte prova a schivare un colpo che vede arrivare o a uscire da una zona pericolosa (0 = mai, 1 = sempre). */
  dodge: number;
  /** Secondi prima di accorgersi di un nemico o di un colpo in arrivo. */
  reactionSeconds: number;
  /** Quanto guarda la vita nemica per scegliere chi attaccare: 0 = sempre il più vicino. */
  focusWeak: number;
  /** Quanto tiene la distanza giusta per la sua arma: 0 = va sempre addosso, 1 = sta dove il nemico non arriva. */
  spacing: number;
  /** Quante volte tiene la super per il momento giusto: 0 = la usa appena può, 1 = sempre per il suo scopo. */
  superSense: number;
}

/**
 * Sei livelli di bravura: crescono con le coppe del giocatore (vedi BOT_LEVEL_BY_TROPHIES in progression.ts).
 * Anche i più bravi restano umani: un po' di errore di mira e un attimo prima di reagire.
 */
export const BOT_LEVELS: BotLevel[] = [
  { name: 'principiante', characterLevel: 1, aimErrorDeg: 30, thinkSeconds: 0.4, attackPause: [0.9, 1.6], sightRange: 520, lead: 0, dodge: 0, reactionSeconds: 0.5, focusWeak: 0, spacing: 0, superSense: 0.2 },
  { name: 'esperto', characterLevel: 3, aimErrorDeg: 16, thinkSeconds: 0.25, attackPause: [0.5, 1.0], sightRange: 700, lead: 0.35, dodge: 0.12, reactionSeconds: 0.4, focusWeak: 0.25, spacing: 0.4, superSense: 0.6 },
  { name: 'campione', characterLevel: 6, aimErrorDeg: 9, thinkSeconds: 0.2, attackPause: [0.3, 0.65], sightRange: 800, lead: 0.6, dodge: 0.25, reactionSeconds: 0.32, focusWeak: 0.45, spacing: 0.7, superSense: 0.85 },
  { name: 'maestro', characterLevel: 7, aimErrorDeg: 7, thinkSeconds: 0.17, attackPause: [0.23, 0.5], sightRange: 850, lead: 0.75, dodge: 0.35, reactionSeconds: 0.28, focusWeak: 0.55, spacing: 0.85, superSense: 0.95 },
  { name: 'eroe', characterLevel: 8, aimErrorDeg: 5.5, thinkSeconds: 0.15, attackPause: [0.16, 0.38], sightRange: 900, lead: 0.85, dodge: 0.45, reactionSeconds: 0.25, focusWeak: 0.6, spacing: 1, superSense: 1 },
  { name: 'leggenda', characterLevel: 9, aimErrorDeg: 4, thinkSeconds: 0.13, attackPause: [0.09, 0.26], sightRange: 950, lead: 0.95, dodge: 0.55, reactionSeconds: 0.22, focusWeak: 0.65, spacing: 1, superSense: 1 },
];

/** Regole di combattimento uguali per tutti i bot (distanze in pixel, tempi in secondi). */
export const BOT_TACTICS = {
  /** oltre questi secondi nessuno può indovinare dove sarà un nemico */
  maxLeadSeconds: 0.9,
  /** la super si mira con più calma: l'errore di mira si moltiplica per questo */
  superAimError: 0.5,
  /** tempo per alzare il braccio prima che parta il colpo, e prima che parta la super */
  windupSeconds: 0.1,
  superWindupSeconds: 0.22,
  /** attacca chi è entro questa parte della sua portata */
  attackReach: 0.95,
  /** pausa tra un colpo e l'altro contro un baule */
  chestPause: 0.15,
  /** se un baule non perde vita per tanti secondi, lo lascia perdere */
  giveUpChest: 7,
  /** non cambia bersaglio per poco: quello che ha già sembra più vicino */
  keepTarget: 0.8,
  /** chi è dietro un muro sembra più lontano */
  behindWall: 1.4,
  /** se lo colpisce qualcuno troppo lontano per vederlo, per tanti secondi sa dov'è */
  rememberHit: 2.5,
  /** golem e obelischi interessano meno degli dèi */
  helperInterest: 1.6,
  /** distanza da tenere, come parte della portata: di solito; quando il nemico arriva meno lontano; armi più forti da lontano */
  nearSpacing: 0.55,
  farSpacing: 0.8,
  sniperSpacing: 0.88,
  /** di quanto stare fuori dalla portata del nemico, e di quanto si può sbagliare la distanza giusta */
  reachMargin: 60,
  spacingBand: 45,
  /** più vicino di così non sta nessuno, neanche i principianti */
  tooClose: 45,
  /** colpi finiti: fa un passo indietro, ma solo da chi arriva meno lontano di così */
  stepBackWithin: 340,
  /** avvicinandosi a chi tira da lontano cammina un po' a zig zag (0 = dritto) */
  zigzag: 0.55,
  /** ogni quanto cambia lato girando attorno al nemico (min, max) */
  strafeSeconds: [0.6, 1.4] as [number, number],
  /** schivata: quanto dura, da quanto lontano vede i colpi, quanto largo li considera */
  dodgeSeconds: 0.35,
  shotSight: 650,
  dodgeMargin: 16,
  /** da una zona pericolosa prova a uscire più spesso di quanto schiva (moltiplica `dodge`) */
  leaveDanger: 1.6,
  /** cura: sotto questa vita usa una super che cura; il compagno sotto quest'altra */
  healBelow: 0.62,
  healMateBelow: 0.5,
  /** scudo: sotto questa vita, se il nemico tira colpi che volano */
  shieldBelow: 0.85,
  /** super che portano addosso al nemico: solo con almeno questa vita, o più vita di lui */
  riskyAbove: 0.45,
  /** scambio di vita: solo se il nemico ne ha almeno questa parte in più */
  swapGain: 0.3,
  /** mentre scappa usa la super se chi lo insegue è entro questa distanza */
  escapeWithin: 420,
  /** non scappa se il nemico è così vicino e ha meno vita di lui */
  corneredWithin: 200,
  /** scappando gira al largo dal bordo della tempesta e della mappa */
  edgeMargin: 320,
};

/** Come si comportano con la tempesta (distanze in pixel). */
export const BOT_STORM = {
  /** rientrano quando sono così vicini al bordo, ma mai più di questa parte del raggio */
  margin: 80,
  marginPart: 0.25,
  /** cerchio più piccolo di così: non c'è più dove scappare, si combatte e basta */
  ignoreBelow: 60,
};

/** Come girano attorno agli ostacoli (distanze in pixel). */
export const BOT_STEERING = {
  /** quanto più avanti guardano, e quanto sono larghi */
  lookAhead: 46,
  bodyRadius: 21,
  /** di quanto girano per cercare la strada libera (radianti) */
  turnStep: Math.PI / 8,
  /** dopo quanti secondi di strada libera si dimenticano del muro */
  forgetWallSeconds: 0.35,
  /** se seguono un muro per più di così (min, max) provano dall'altra parte: ogni volta il doppio del tempo */
  turnBackSeconds: [2.5, 5] as [number, number],
  /** se in questi secondi si spostano meno di così, sono bloccati: scartano di lato per un attimo (min, max) */
  stuckSeconds: 0.4,
  stuckDistance: 20,
  detourSeconds: [0.4, 0.8] as [number, number],
};

/** Sotto questa frazione di vita il bot scappa; torna a combattere sopra RECOVER. */
export const BOT_FLEE_HEALTH = 0.3;
export const BOT_RECOVER_HEALTH = 0.6;

/** Nomi dei bot (mostrati sopra la testa). */
export const BOT_NAMES = ['Kha', 'Neb', 'Seti', 'Tiye', 'Meri', 'Huy', 'Ahmose', 'Nofret', 'Ipi'];

/** Partita Duo: 5 squadre da 2 (tu + un compagno bot, contro 4 squadre di bot). */
export const DUO_SETUP = {
  teams: 5,
  /** il compagno parte a questa distanza (pixel) */
  teammateGap: 90,
  /** quando non combatte, il bot resta entro questa distanza dal compagno (pixel) */
  stayClose: 320,
};

/** Partita Solo: quanti bot (tu + 9 = 10 giocatori) e di che livello. */
export const SOLO_SETUP = {
  botCount: 9,
  /** livello minimo (con poche coppe) */
  botLevel: 0,
};
