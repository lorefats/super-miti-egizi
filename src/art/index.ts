import Phaser from 'phaser';
import { loadSvgTextures, type SvgArt } from './svg';
import { COLOR_VARIANTS, type ColorVariant } from './palette';
import { anubiSvg, anubiScepterSvg, anubiLegSvg, ANUBI_HAND, ANUBI_HIPS } from './characters/anubi';
import { HIPS } from './characters/common';
import { horusSvg, horusBowSvg, horusLegSvg, HORUS_HAND, HORUS_BOW_SWING } from './characters/horus';
import { sobekSvg, sobekLegSvg } from './characters/sobek';
import { bastetSvg, bastetLegSvg } from './characters/bastet';
import { tefnutSvg, tefnutLegSvg } from './characters/tefnut';
import { shuSvg, shuLegSvg } from './characters/shu';
import { osirideSvg, osirideLegSvg } from './characters/osiride';
import { hathorSvg, hathorLegSvg } from './characters/hathor';
import { gebSvg, gebLegSvg } from './characters/geb';
import { khepriSvg, khepriLegSvg } from './characters/khepri';
import { khnumSvg, khnumLegSvg } from './characters/khnum';
import * as T from './godFxTurchese';
import * as LZ from './godFxLapis';
import * as GO from './godFxOro';
import { raSvg, raLegSvg } from './characters/ra';
import { ammitSvg, ammitLegSvg } from './characters/ammit';
import { amonSvg, amonLegSvg } from './characters/amon';
import { maatSvg, maatLegSvg } from './characters/maat';
import { kekSvg, kekLegSvg } from './characters/kek';
import { thothSvg, thothLegSvg } from './characters/thoth';
import { neftiSvg, neftiLegSvg } from './characters/nefti';
import { isideSvg, isideLegSvg } from './characters/iside';
import { sethSvg, sethLegSvg } from './characters/seth';
import { sekhmetSvg, sekhmetLegSvg } from './characters/sekhmet';
import { khonsuSvg, khonsuLegSvg } from './characters/khonsu';
import { nutSvg, nutLegSvg } from './characters/nut';
import { ptahSvg, ptahLegSvg } from './characters/ptah';
import { arrowSvg, jawSvg, dropSvg, rainCloudSvg, tornadoSvg, horusEyeSvg, smallFeatherSvg } from './godFx';
import {
  shadowSvg,
  sandTileSvg,
  stoneBlockSvg,
  pyramidSvg,
  joystickBaseSvg,
  joystickKnobSvg,
  aimKnobSvg,
  targetStatueSvg,
  crescentSvg,
  grainSvg,
  sandPileSvg,
  sparkSvg,
  impactSvg,
  standingSarcophagusSvg,
  bandageStripSvg,
  bandageRollSvg,
  ankhSvg,
  superButtonSvg,
  chestSvg,
  plankSvg,
  gemSvg,
  stormTileSvg,
  trophySvg,
} from './props';
import {
  bigPyramidRoofSvg,
  bigPyramidFloorSvg,
  bigPyramidFrontWallSvg,
  sarcophagusSvg,
  torchGlowSvg,
} from './bigPyramid';
import * as V from './valley';
import * as N from './nile';
import * as SC from './soccer';
import { GOAL_DEPTH, GOAL_MOUTH } from '../data/soccer';
import * as L from './lobby';
import { logoCaseSvg, logoLidSvg, logoWinkSvg, logoRaysSvg } from './logo';
import { prizeCaseSvg, prizeLidSvg, lightBeamSvg } from './sarcophagi';
import { godSilhouetteSvg, handSvg, pauseButtonSvg, prestigeBadgeSvg, roadStopSvg } from './menus';
import { burstSvg, crossedSwordsSvg, hitArrowSvg } from './hud';
import { createNumberFont } from './numberFont';
import * as XM from './christmas';
import { SKIN_ART, dressUp, skinExtraArts } from './skins';
import { passArts } from './pass';
import { SKINS, type Look } from '../data/skins';

/**
 * UNICO punto da cui passano tutte le immagini del gioco.
 * Quando arriveranno disegni veri in public/assets/, basterà caricarli qui con le stesse chiavi.
 */
export const TEX = {
  ombra: 'ombra',
  sabbia: 'terreno-sabbia',
  blocco: 'blocco-pietra',
  bloccoLungo: 'blocco-pietra-lungo',
  piramide: 'piramide',
  joyBase: 'joystick-base',
  joyPomello: 'joystick-pomello',
  miraPomello: 'mira-pomello',
  bersaglio: 'bersaglio-statuetta',
  mezzaluna: 'colpo-mezzaluna',
  granello: 'granello-sabbia',
  mucchietto: 'mucchietto-sabbia',
  scintilla: 'scintilla',
  impatto: 'stella-impatto',
  piramideGrandeTetto: 'piramide-grande-tetto',
  piramideGrandeSala: 'piramide-grande-sala',
  piramideGrandeMuro: 'piramide-grande-muro',
  sarcofago: 'sarcofago-decorativo',
  bagliore: 'bagliore-torcia',
  sarcofagoInPiedi: 'sarcofago-in-piedi',
  benda: 'benda',
  rotoloBende: 'rotolo-bende',
  ankh: 'ankh',
  pulsanteSuper: 'pulsante-super',
  baule: 'baule',
  asse: 'asse-legno',
  gioiello: 'gioiello',
  tempesta: 'tempesta',
  coppa: 'coppa',
  // logo del team (immagine vera, caricata nella scena Preload)
  logoTeam: 'logo-team',
  // logo
  logoCassa: 'logo-cassa',
  logoCoperchio: 'logo-coperchio',
  logoOcchiolino: 'logo-occhiolino',
  logoRaggi: 'logo-raggi',
  // sarcofagi premio
  sarcLegnoCassa: 'sarcofago-legno-cassa',
  sarcLegnoCoperchio: 'sarcofago-legno-coperchio',
  sarcBronzoCassa: 'sarcofago-bronzo-cassa',
  sarcBronzoCoperchio: 'sarcofago-bronzo-coperchio',
  sarcOroCassa: 'sarcofago-oro-cassa',
  sarcOroCoperchio: 'sarcofago-oro-coperchio',
  raggioLuce: 'raggio-luce',
  // lobby
  lobbyPiramidi: 'lobby-piramidi',
  lobbyMuro: 'lobby-muro',
  lobbyColonna: 'lobby-colonna',
  lobbyArchitrave: 'lobby-architrave',
  lobbySoleAlato: 'lobby-sole-alato',
  lobbyPavimento: 'lobby-pavimento',
  piedistallo: 'piedistallo',
  pulsanteGioca: 'pulsante-gioca',
  scarabeo: 'scarabeo',
  polvereStelle: 'polvere-stelle',
  sarcofagoIcona: 'sarcofago-icona',
  camminoIcona: 'cammino-icona',
  iconaPersonaggi: 'icona-personaggi',
  iconaSarcofagi: 'icona-sarcofagi',
  iconaCoppe: 'icona-coppe',
  iconaClub: 'icona-club',
  iconaMissioni: 'icona-missioni',
  iconaImpostazioni: 'icona-impostazioni',
  iconaShop: 'icona-shop',
  lucchetto: 'lucchetto',
  stellaCielo: 'stella-cielo',
  discoCielo: 'disco-cielo',
  // terreni delle zone
  terrenoRoccia: 'terreno-roccia',
  terrenoLastre: 'terreno-lastre',
  terrenoAsfalto: 'terreno-asfalto',
  terrenoBazar: 'terreno-bazar',
  terrenoErba: 'terreno-erba',
  terrenoOasi: 'terreno-oasi',
  acqua: 'acqua',
  // oggetti del Grande Nilo
  casa0: 'casa-0',
  casa1: 'casa-1',
  casa2: 'casa-2',
  ponte: 'ponte',
  // Calcio del Nilo
  palla: 'palla',
  porta: 'porta',
  // oggetti della Valle dei Due Egitti
  sfinge: 'sfinge',
  colonna: 'colonna',
  obelisco: 'obelisco',
  statua: 'statua',
  muroTempio: 'muro-tempio',
  bloccoTempio: 'blocco-tempio',
  rupeTomba: 'rupe-tomba',
  masso: 'masso',
  torciaPalo: 'torcia-palo',
  papiro: 'papiro',
  feluca: 'feluca',
  bancarella0: 'bancarella-0',
  bancarella1: 'bancarella-1',
  bancarella2: 'bancarella-2',
  tenda: 'tenda-bazar',
  lanterna: 'lanterna',
  tappeto0: 'tappeto-0',
  tappeto1: 'tappeto-1',
  tappeto2: 'tappeto-2',
  carretto: 'carretto',
  palazzo0: 'palazzo-0',
  palazzo1: 'palazzo-1',
  palazzo2: 'palazzo-2',
  taxi: 'taxi',
  lampione: 'lampione',
  torre: 'torre',
  palma: 'palma',
  pozzo: 'pozzo',
  duna: 'duna',
  cammello: 'cammello',
  // personaggi e cammino delle coppe
  sagomaDio: 'sagoma-dio',
  stemmaPrestigio: 'stemma-prestigio',
  tappaCammino: 'tappa-cammino',
  pausa: 'pulsante-pausa',
  manina: 'manina-tutorial',
  // simboli sopra la partita
  frecciaColpo: 'freccia-colpo',
  spadeIncrociate: 'spade-incrociate',
  scoppio: 'scoppio',
  // armi e super degli dèi
  freccia: 'freccia-horus',
  fauce: 'fauce-sobek',
  goccia: 'goccia',
  nuvola: 'nuvola-pioggia',
  tornado: 'tornado',
  occhioHorus: 'occhio-horus',
  piumetta: 'piumetta',
  // effetti degli dèi Turchese
  spiga: 'spiga-grano',
  loto: 'fiore-loto',
  ondaSonora: 'onda-sonora',
  nota: 'nota-musicale',
  roccia: 'roccia-appuntita',
  pallaSabbia: 'palla-sabbia',
  mucchioTerra: 'mucchio-terra',
  vaso: 'vaso-argilla',
  coccio: 'coccio',
  golem: 'golem-argilla',
  // effetti degli dèi Lapislazzuli
  lancia: 'lancia-caos',
  fiamma: 'fiamma',
  falceLuna: 'falce-luna',
  eclissi: 'eclissi',
  stellaCadente: 'stella-cadente',
  meteora: 'meteora',
  martello: 'martello',
  obeliscoGuardiano: 'obelisco-guardiano',
  // effetti degli dèi d'Oro
  bollaOmbra: 'bolla-ombra',
  lamaOmbra: 'lama-ombra',
  geroglifico0: 'geroglifico-0',
  geroglifico1: 'geroglifico-1',
  geroglifico2: 'geroglifico-2',
  bilancia: 'bilancia',
  // Rà
  discoSolare: 'disco-solare',
  barcaSole: 'barca-sole',
  // Evento di Natale
  alberoNatale: 'albero-natale',
  lucina: 'lucina',
  fiocco: 'fiocco-neve',
  fioccoIcona: 'fiocco-icona',
  cappelloNatale: 'cappello-natale',
  corneRenna: 'corna-renna',
  sciarpa: 'sciarpa',
  terrenoNeve: 'terreno-neve',
  piramideNeve: 'piramide-neve',
  piramideGrandeTettoNeve: 'piramide-grande-tetto-neve',
  palmaLuci: 'palma-luci',
  pupazzo: 'pupazzo-neve',
  regalo: 'regalo',
  nastro: 'nastro',
  pallaNeve: 'palla-neve',
} as const;

const suffix = (v: Look) => (v === 'base' ? '' : `-${v}`);

/** Chiave della texture di un personaggio (es. "personaggio-anubi" o "personaggio-anubi-rosso"). */
/** Larghezza del disegno del ponte: i ponti più larghi o stretti lo allargano. */
export const BRIDGE_TILE_WIDTH = 200;

export function characterTexture(characterId: string, variant: Look = 'base'): string {
  return `personaggio-${characterId}${suffix(variant)}`;
}

/** Chiave della texture della gamba di un personaggio (se le gambe sono disegnate a parte). */
export function legTexture(characterId: string, variant: Look = 'base'): string {
  return `gamba-${characterId}${suffix(variant)}`;
}

/** Chiave della texture dell'arma che il personaggio tiene in mano (se ne ha una separata). */
export function weaponTexture(characterId: string, variant: Look = 'base'): string {
  return `arma-${characterId}${suffix(variant)}`;
}

type Drawing = { width: number; height: number; body: string };

/** Arma tenuta in mano, disegnata a parte per poterla animare. */
export interface HeldWeaponArt {
  draw: (variant?: ColorVariant) => Drawing & { gripX: number; gripY: number };
  /** Posizione della mano rispetto ai piedi del personaggio (girato a destra). */
  hand: { x: number; y: number };
  /** Rotazioni quando attacca (alzata all'indietro e colpo in avanti). Se manca: un colpo ampio, come un bastone. */
  swing?: { windup: number; strike: number };
}

/** Gambe disegnate a parte, per animare i passi. */
export interface LegsArt {
  draw: (variant?: ColorVariant) => Drawing & { hipX: number; hipY: number };
  /** Anche rispetto ai piedi del personaggio (girato a destra). */
  hips: { back: { x: number; y: number }; front: { x: number; y: number } };
}

/** Disegni dei personaggi: id del personaggio → corpo, (facoltativa) arma in mano e (facoltative) gambe. */
const CHARACTER_ART: Record<
  string,
  { body: (variant?: ColorVariant) => Drawing; weapon?: HeldWeaponArt; legs?: LegsArt }
> = {
  anubi: {
    body: anubiSvg,
    weapon: { draw: anubiScepterSvg, hand: ANUBI_HAND },
    legs: { draw: anubiLegSvg, hips: ANUBI_HIPS },
  },
  horus: {
    body: horusSvg,
    weapon: { draw: horusBowSvg, hand: HORUS_HAND, swing: HORUS_BOW_SWING },
    legs: { draw: horusLegSvg, hips: HIPS },
  },
  sobek: { body: sobekSvg, legs: { draw: sobekLegSvg, hips: HIPS } },
  bastet: { body: bastetSvg, legs: { draw: bastetLegSvg, hips: HIPS } },
  tefnut: { body: tefnutSvg, legs: { draw: tefnutLegSvg, hips: HIPS } },
  shu: { body: shuSvg, legs: { draw: shuLegSvg, hips: HIPS } },
  osiride: { body: osirideSvg, legs: { draw: osirideLegSvg, hips: HIPS } },
  hathor: { body: hathorSvg, legs: { draw: hathorLegSvg, hips: HIPS } },
  geb: { body: gebSvg, legs: { draw: gebLegSvg, hips: HIPS } },
  khepri: { body: khepriSvg, legs: { draw: khepriLegSvg, hips: HIPS } },
  khnum: { body: khnumSvg, legs: { draw: khnumLegSvg, hips: HIPS } },
  iside: { body: isideSvg, legs: { draw: isideLegSvg, hips: HIPS } },
  seth: { body: sethSvg, legs: { draw: sethLegSvg, hips: HIPS } },
  sekhmet: { body: sekhmetSvg, legs: { draw: sekhmetLegSvg, hips: HIPS } },
  khonsu: { body: khonsuSvg, legs: { draw: khonsuLegSvg, hips: HIPS } },
  nut: { body: nutSvg, legs: { draw: nutLegSvg, hips: HIPS } },
  ptah: { body: ptahSvg, legs: { draw: ptahLegSvg, hips: HIPS } },
  ammit: { body: ammitSvg, legs: { draw: ammitLegSvg, hips: HIPS } },
  amon: { body: amonSvg, legs: { draw: amonLegSvg, hips: HIPS } },
  maat: { body: maatSvg, legs: { draw: maatLegSvg, hips: HIPS } },
  kek: { body: kekSvg, legs: { draw: kekLegSvg, hips: HIPS } },
  thoth: { body: thothSvg, legs: { draw: thothLegSvg, hips: HIPS } },
  nefti: { body: neftiSvg, legs: { draw: neftiLegSvg, hips: HIPS } },
  ra: { body: raSvg, legs: { draw: raLegSvg, hips: HIPS } },
};

/** Esiste già il disegno vero di questo personaggio? (Gli altri usano la sagoma colorata.) */
export function hasCharacterArt(characterId: string): boolean {
  return characterId in CHARACTER_ART;
}

/** Dati delle gambe per l'animazione: posizione delle anche e punto di rotazione (0..1). */
export function getLegs(
  characterId: string,
): { hips: LegsArt['hips']; originX: number; originY: number } | null {
  const l = CHARACTER_ART[characterId]?.legs;
  if (!l) return null;
  const d = l.draw();
  return { hips: l.hips, originX: d.hipX / d.width, originY: d.hipY / d.height };
}

/** Dati dell'arma in mano per l'animazione: dove sta la mano e il punto di presa (0..1). */
export function getHeldWeapon(
  characterId: string,
): { hand: { x: number; y: number }; originX: number; originY: number; swing?: HeldWeaponArt['swing'] } | null {
  const w = CHARACTER_ART[characterId]?.weapon;
  if (!w) return null;
  const d = w.draw();
  return { hand: w.hand, originX: d.gripX / d.width, originY: d.gripY / d.height, swing: w.swing };
}

/** Crea tutte le texture del gioco. Da chiamare una volta nella scena Preload. */
export async function createAllTextures(scene: Phaser.Scene): Promise<void> {
  const arts: SvgArt[] = [
    { key: TEX.ombra, ...shadowSvg() },
    { key: TEX.sabbia, ...sandTileSvg() },
    { key: TEX.blocco, ...stoneBlockSvg(100) },
    { key: TEX.bloccoLungo, ...stoneBlockSvg(200) },
    { key: TEX.piramide, ...pyramidSvg() },
    { key: TEX.joyBase, ...joystickBaseSvg() },
    { key: TEX.joyPomello, ...joystickKnobSvg() },
    { key: TEX.miraPomello, ...aimKnobSvg() },
    { key: TEX.bersaglio, ...targetStatueSvg() },
    { key: TEX.mezzaluna, ...crescentSvg() },
    { key: TEX.granello, ...grainSvg() },
    { key: TEX.mucchietto, ...sandPileSvg() },
    ...Object.entries(CHARACTER_ART).flatMap(([id, art]) =>
      COLOR_VARIANTS.flatMap((v) => {
        const list: SvgArt[] = [{ key: characterTexture(id, v), ...art.body(v) }];
        if (art.weapon) list.push({ key: weaponTexture(id, v), ...art.weapon.draw(v) });
        if (art.legs) list.push({ key: legTexture(id, v), ...art.legs.draw(v) });
        return list;
      }),
    ),
    // skin dello Shop: il disegno normale "vestito" con colori e accessori nuovi
    ...SKINS.flatMap(({ id: skin, characterId: id }) => {
      const art = CHARACTER_ART[id];
      const look = SKIN_ART[skin];
      const list: SvgArt[] = [{ key: characterTexture(id, skin), ...dressUp(art.body(), look, true) }];
      if (art.weapon) list.push({ key: weaponTexture(id, skin), ...dressUp(art.weapon.draw(), look, false) });
      if (art.legs) list.push({ key: legTexture(id, skin), ...dressUp(art.legs.draw(), look, false) });
      return list;
    }),
    ...skinExtraArts(),
    ...passArts(),
    { key: TEX.scintilla, ...sparkSvg() },
    { key: TEX.impatto, ...impactSvg() },
    { key: TEX.piramideGrandeTetto, ...bigPyramidRoofSvg() },
    { key: TEX.piramideGrandeSala, ...bigPyramidFloorSvg() },
    { key: TEX.piramideGrandeMuro, ...bigPyramidFrontWallSvg() },
    { key: TEX.sarcofago, ...sarcophagusSvg() },
    { key: TEX.bagliore, ...torchGlowSvg() },
    { key: TEX.sarcofagoInPiedi, ...standingSarcophagusSvg() },
    { key: TEX.benda, ...bandageStripSvg() },
    { key: TEX.rotoloBende, ...bandageRollSvg() },
    { key: TEX.ankh, ...ankhSvg() },
    { key: TEX.pulsanteSuper, ...superButtonSvg() },
    { key: TEX.baule, ...chestSvg() },
    { key: TEX.asse, ...plankSvg() },
    { key: TEX.gioiello, ...gemSvg() },
    { key: TEX.tempesta, ...stormTileSvg() },
    { key: TEX.coppa, ...trophySvg() },
    { key: TEX.logoCassa, ...logoCaseSvg() },
    { key: TEX.sarcLegnoCassa, ...prizeCaseSvg('legno') },
    { key: TEX.sarcLegnoCoperchio, ...prizeLidSvg('legno') },
    { key: TEX.sarcBronzoCassa, ...prizeCaseSvg('bronzo') },
    { key: TEX.sarcBronzoCoperchio, ...prizeLidSvg('bronzo') },
    { key: TEX.sarcOroCassa, ...prizeCaseSvg('oro') },
    { key: TEX.sarcOroCoperchio, ...prizeLidSvg('oro') },
    { key: TEX.raggioLuce, ...lightBeamSvg() },
    { key: TEX.logoCoperchio, ...logoLidSvg() },
    { key: TEX.logoOcchiolino, ...logoWinkSvg() },
    { key: TEX.logoRaggi, ...logoRaysSvg() },
    { key: TEX.lobbyPiramidi, ...L.lobbyPyramidsSvg() },
    { key: TEX.lobbyMuro, ...L.lobbyWallSvg() },
    { key: TEX.lobbyColonna, ...L.lobbyColumnSvg() },
    { key: TEX.lobbyArchitrave, ...L.lobbyLintelSvg() },
    { key: TEX.lobbySoleAlato, ...L.wingedSunSvg() },
    { key: TEX.lobbyPavimento, ...L.lobbyFloorSvg() },
    { key: TEX.piedistallo, ...L.pedestalSvg() },
    { key: TEX.pulsanteGioca, ...L.playCartoucheSvg() },
    { key: TEX.scarabeo, ...L.scarabSvg() },
    { key: TEX.polvereStelle, ...L.stardustSvg() },
    { key: TEX.sarcofagoIcona, ...L.sarcophagusIconSvg() },
    { key: TEX.camminoIcona, ...L.trophyRoadIconSvg() },
    { key: TEX.iconaPersonaggi, ...L.navIconSvg('personaggi') },
    { key: TEX.iconaSarcofagi, ...L.navIconSvg('sarcofagi') },
    { key: TEX.iconaCoppe, ...L.navIconSvg('coppe') },
    { key: TEX.iconaClub, ...L.navIconSvg('club') },
    { key: TEX.iconaMissioni, ...L.navIconSvg('missioni') },
    { key: TEX.iconaImpostazioni, ...L.navIconSvg('impostazioni') },
    { key: TEX.iconaShop, ...L.navIconSvg('shop') },
    { key: TEX.lucchetto, ...L.lockSvg() },
    { key: TEX.stellaCielo, ...L.skyStarSvg() },
    { key: TEX.discoCielo, ...L.skyDiscSvg() },
    { key: TEX.terrenoRoccia, ...V.rockGroundSvg() },
    { key: TEX.terrenoLastre, ...V.pavedGroundSvg() },
    { key: TEX.terrenoAsfalto, ...V.asphaltGroundSvg() },
    { key: TEX.terrenoBazar, ...V.bazaarGroundSvg() },
    { key: TEX.terrenoErba, ...V.grassGroundSvg() },
    { key: TEX.terrenoOasi, ...V.oasisGroundSvg() },
    { key: TEX.acqua, ...V.waterSvg() },
    { key: TEX.casa0, ...N.houseSvg(0) },
    { key: TEX.casa1, ...N.houseSvg(1) },
    { key: TEX.casa2, ...N.houseSvg(2) },
    { key: TEX.ponte, ...N.bridgeSvg(BRIDGE_TILE_WIDTH) },
    { key: TEX.palla, ...SC.ballSvg() },
    { key: TEX.porta, ...SC.goalSvg(GOAL_DEPTH, GOAL_MOUTH) },
    { key: TEX.sfinge, ...V.sphinxSvg() },
    { key: TEX.colonna, ...V.columnSvg() },
    { key: TEX.obelisco, ...V.obeliskSvg() },
    { key: TEX.statua, ...V.statueSvg() },
    { key: TEX.muroTempio, ...V.templeWallSvg() },
    { key: TEX.bloccoTempio, ...V.templeBlockSvg() },
    { key: TEX.rupeTomba, ...V.cliffTombSvg() },
    { key: TEX.masso, ...V.boulderSvg() },
    { key: TEX.torciaPalo, ...V.torchStandSvg() },
    { key: TEX.papiro, ...V.papyrusSvg() },
    { key: TEX.feluca, ...V.feluccaSvg() },
    { key: TEX.bancarella0, ...V.stallSvg(0) },
    { key: TEX.bancarella1, ...V.stallSvg(1) },
    { key: TEX.bancarella2, ...V.stallSvg(2) },
    { key: TEX.tenda, ...V.tentSvg() },
    { key: TEX.lanterna, ...V.lanternPostSvg() },
    { key: TEX.tappeto0, ...V.carpetSvg(0) },
    { key: TEX.tappeto1, ...V.carpetSvg(1) },
    { key: TEX.tappeto2, ...V.carpetSvg(2) },
    { key: TEX.carretto, ...V.cartSvg() },
    { key: TEX.palazzo0, ...V.buildingSvg(0) },
    { key: TEX.palazzo1, ...V.buildingSvg(1) },
    { key: TEX.palazzo2, ...V.buildingSvg(2) },
    { key: TEX.taxi, ...V.taxiSvg() },
    { key: TEX.lampione, ...V.streetLampSvg() },
    { key: TEX.torre, ...V.towerSvg() },
    { key: TEX.palma, ...V.palmSvg() },
    { key: TEX.pozzo, ...V.wellSvg() },
    { key: TEX.duna, ...V.duneSvg() },
    { key: TEX.cammello, ...V.camelSvg() },
    { key: TEX.sagomaDio, ...godSilhouetteSvg() },
    { key: TEX.stemmaPrestigio, ...prestigeBadgeSvg() },
    { key: TEX.tappaCammino, ...roadStopSvg() },
    { key: TEX.pausa, ...pauseButtonSvg() },
    { key: TEX.manina, ...handSvg() },
    { key: TEX.frecciaColpo, ...hitArrowSvg() },
    { key: TEX.spadeIncrociate, ...crossedSwordsSvg() },
    { key: TEX.scoppio, ...burstSvg() },
    { key: TEX.freccia, ...arrowSvg() },
    { key: TEX.fauce, ...jawSvg() },
    { key: TEX.goccia, ...dropSvg() },
    { key: TEX.nuvola, ...rainCloudSvg() },
    { key: TEX.tornado, ...tornadoSvg() },
    { key: TEX.occhioHorus, ...horusEyeSvg() },
    { key: TEX.piumetta, ...smallFeatherSvg() },
    { key: TEX.spiga, ...T.wheatSvg() },
    { key: TEX.loto, ...T.lotusSvg() },
    { key: TEX.ondaSonora, ...T.soundWaveSvg() },
    { key: TEX.nota, ...T.musicNoteSvg() },
    { key: TEX.roccia, ...T.rockSpikeSvg() },
    { key: TEX.pallaSabbia, ...T.sandBallSvg() },
    { key: TEX.mucchioTerra, ...T.dirtMoundSvg() },
    { key: TEX.vaso, ...T.clayPotSvg() },
    { key: TEX.coccio, ...T.shardSvg() },
    { key: TEX.golem, ...T.golemSvg() },
    { key: TEX.lancia, ...LZ.spearSvg() },
    { key: TEX.fiamma, ...LZ.flameSvg() },
    { key: TEX.falceLuna, ...LZ.moonSickleSvg() },
    { key: TEX.eclissi, ...LZ.eclipseSvg() },
    { key: TEX.stellaCadente, ...LZ.fallingStarSvg() },
    { key: TEX.meteora, ...LZ.meteorSvg() },
    { key: TEX.martello, ...LZ.hammerSvg() },
    { key: TEX.obeliscoGuardiano, ...LZ.guardianObeliskSvg() },
    { key: TEX.bollaOmbra, ...GO.shadowBubbleSvg() },
    { key: TEX.lamaOmbra, ...GO.shadowBladeSvg() },
    { key: TEX.geroglifico0, ...GO.glyphSvg(0) },
    { key: TEX.geroglifico1, ...GO.glyphSvg(1) },
    { key: TEX.geroglifico2, ...GO.glyphSvg(2) },
    { key: TEX.bilancia, ...GO.bigScaleSvg() },
    { key: TEX.discoSolare, ...LZ.sunOrbSvg() },
    { key: TEX.barcaSole, ...LZ.sunBoatSvg() },
    { key: TEX.alberoNatale, ...XM.christmasTreeSvg() },
    { key: TEX.lucina, ...XM.bulbSvg() },
    { key: TEX.fiocco, ...XM.snowflakeSvg() },
    { key: TEX.fioccoIcona, ...XM.snowflakeIconSvg() },
    { key: TEX.cappelloNatale, ...XM.santaHatSvg() },
    { key: TEX.corneRenna, ...XM.antlersSvg() },
    { key: TEX.sciarpa, ...XM.scarfSvg() },
    { key: TEX.terrenoNeve, ...XM.snowGroundSvg() },
    { key: TEX.piramideNeve, ...XM.snowPyramidSvg() },
    { key: TEX.piramideGrandeTettoNeve, ...bigPyramidRoofSvg(true) },
    { key: TEX.palmaLuci, ...XM.lightPalmSvg() },
    { key: TEX.pupazzo, ...XM.snowmanSvg() },
    { key: TEX.regalo, ...XM.giftSvg() },
    { key: TEX.nastro, ...XM.ribbonBitSvg() },
    { key: TEX.pallaNeve, ...XM.snowballSvg() },
  ];
  await loadSvgTextures(scene, arts);
  createNumberFont(scene);
}
