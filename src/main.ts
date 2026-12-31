import Phaser from 'phaser';
import '@fontsource/lilita-one';
import { unlockAudioOnFirstTouch } from './audio/engine';
import { listenForInstall } from './pwa/install';
import { getSession } from './net/Session';
import { GAME_WIDTH, GAME_HEIGHT } from './config';
import { setupScreenRotation } from './ui/screenRotation';
import { PALETTE } from './art/palette';
import { useLightArcs } from './art/lightArcs';
import { BootScene } from './scenes/BootScene';
import { PreloadScene } from './scenes/PreloadScene';
import { MatchScene } from './scenes/MatchScene';
import { SoccerScene } from './scenes/SoccerScene';
import { ResultsScene } from './scenes/ResultsScene';
import { SarcophagusScene } from './scenes/SarcophagusScene';
import { TeamLogoScene } from './scenes/TeamLogoScene';
import { TitleScene } from './scenes/TitleScene';
import { LobbyScene } from './scenes/LobbyScene';
import { CharactersScene } from './scenes/CharactersScene';
import { TrophyRoadScene } from './scenes/TrophyRoadScene';
import { TrainingScene } from './scenes/TrainingScene';
import { ShopScene } from './scenes/ShopScene';
import { PassScene } from './scenes/PassScene';
import { PauseScene } from './scenes/PauseScene';
import { TutorialScene } from './scenes/TutorialScene';
import { FriendsScene } from './scenes/FriendsScene';

// "?fisica" nell'indirizzo mostra i rettangoli delle collisioni (rallenta: solo per provare).
// "?debug" rende il gioco raggiungibile dalla console del browser per le prove automatiche.
// "?prova" fa scegliere tutti i personaggi giocabili (senza sbloccarli davvero), per provarli.
// "?partita&eroe=horus" parte subito con una partita usando quel personaggio.
// "?allenamento&eroe=horus" parte subito nell'Allenamento con quel personaggio.
// "?tutorial" parte subito con il tutorial.
// "?natale=1" accende l'Evento di Natale in qualsiasi giorno (Lobby natalizia, Valle Innevata, palle di neve).
const params = new URLSearchParams(location.search);
const debug = params.has('debug');
const showPhysics = params.has('fisica');

// i telefoni accendono l'audio solo dopo il primo tocco dello schermo
unlockAudioOnFirstTouch();
// tiene da parte la richiesta "installa" del browser per il pulsante "Metti sul telefono"
listenForInstall();
// cerchi e angoli tondi più leggeri da disegnare
useLightArcs();

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'gioco',
  backgroundColor: PALETTE.sabbia,
  scale: {
    // EXPAND: riempie tutto lo schermo del telefono senza bande nere, mantenendo le proporzioni.
    mode: Phaser.Scale.EXPAND,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    // a schermo intero va tutta la pagina: con il solo disegno del gioco, le finestrelle con la tastiera
    // ("Cambia nome", "Codice regalo") resterebbero invisibili
    fullscreenTarget: document.documentElement,
  },
  input: { activePointers: 3 }, // più dita insieme (joystick + mira)
  physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 0 }, debug: showPhysics } },
  scene: [BootScene, PreloadScene, TeamLogoScene, TitleScene, LobbyScene, MatchScene, SoccerScene, ResultsScene, SarcophagusScene, CharactersScene, TrophyRoadScene, TrainingScene, TutorialScene, FriendsScene, ShopScene, PassScene, PauseScene],
});

// "Gira schermo": col telefono bloccato in verticale il gioco si ruota da solo in orizzontale
setupScreenRotation(game);

// Solo in modalità debug: rende il gioco raggiungibile dalla console del browser per le prove.
if (debug) {
  const w = window as unknown as { game: Phaser.Game; getSession: typeof getSession };
  w.game = game;
  w.getSession = getSession;
}
