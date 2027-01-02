# Tabella di marcia

Ogni passo ha un **prompt da incollare in Claude Code**. Fate un passo alla volta, provatelo sul telefono,
e passate al successivo solo quando funziona. Claude Code spunta le caselle da solo.
Scorciatoia: scrivete `/prossimo-passo` e Claude Code fa il primo passo non ancora fatto.

---

## Fase 1 — Il cuore del gioco

- [x] **Passo 0 — Progetto vuoto che si apre sul telefono**
  > Leggi CLAUDE.md. Crea il progetto con Phaser 3, TypeScript e Vite seguendo la struttura delle cartelle.
  > Per ora mostra solo uno sfondo color sabbia con la scritta "Super Miti Egizi" al centro, in orizzontale
  > e a schermo intero sul telefono. Inizializza git. Dimmi come aprirlo dal telefono.

- [x] **Passo 1 — Anubi si muove**
  > Disegna Anubi in stile cartoon 2.5D (vedi docs/ART_STYLE.md e la sua scheda in GAME_DESIGN.md) con il codice.
  > Aggiungi un joystick virtuale a sinistra per muoverlo su una piccola mappa di sabbia con qualche blocco
  > di pietra (collisioni) e una piramide. La telecamera segue Anubi. Ordinamento per Y e ombre.

- [x] **Passo 2 — Anubi attacca**
  > Aggiungi l'arma di Anubi (Scettro Uas): stick di mira a destra (trascina per mirare, rilascia per colpire,
  > tocco veloce = colpo automatico verso il nemico più vicino). 3 colpi con ricarica, mostrati sotto la barra vita.
  > Aggiungi 3 bersagli fermi con vita, numeri di danno e animazione di sconfitta (diventano sabbia).

- [x] **Passo 3 — I bot**
  > Crea i bot seguendo la sezione 11 di GAME_DESIGN.md. Per ora i bot sono altri Anubi di colore diverso.
  > Partita Solo: tu + 5 bot su una mappa media. Quando resti solo tu appare "VITTORIA!", se vieni
  > sconfitto "Sconfitto — 4° posto" con il posto giusto.

- [x] **Passo 4 — La super di Anubi**
  > Aggiungi la barra della super (si carica colpendo) e il pulsante super. Implementa "Bende del Sarcofago"
  > esattamente come in GAME_DESIGN.md, con la vita extra e la resurrezione dal sarcofago, e una bella animazione.

- [x] **Passo 5 — Bauli, gioielli e tempesta**
  > Aggiungi i bauli del tesoro rompibili con dentro i Gioielli (Cubi Energia) come descritto nella sezione 4,
  > il contatore gioielli sopra ogni personaggio, e la tempesta di sabbia che si restringe con un timer.

## Fase 2 — La mappa vera

- [x] **Passo 6 — Valle dei Due Egitti**
  > Costruisci la mappa grande con tutte le zone della sezione 3: Piana di Giza, Karnak, Valle dei Re, Nilo,
  > Bazar, Cairo moderno, Oasi. Canne di papiro e tende come cespugli dove nascondersi. Oggetti alti
  > semitrasparenti quando ci passi dietro. Partita Solo con 9 bot. Mostra una minimappa.

## Fase 3 — Lobby e progressi

- [x] **Passo 7 — Salvataggio e coppe**
  > Crea il SaveManager. Dopo ogni partita assegna le coppe secondo la tabella della sezione 4 e salvale per
  > personaggio. Schermata Risultati con posizione, coppe guadagnate (animate) e pulsante per tornare.

- [x] **Passo 8 — Logo e Lobby**
  > Disegna il logo (sezione 1) e una schermata iniziale animata. Poi la Lobby come descritta nella sezione 8,
  > con sfondo che cambia con l'ora e il personaggio scelto sul piedistallo.

- [x] **Passo 9 — Sarcofagi**
  > Quando vinci, al ritorno in lobby ricevi un sarcofago (sezione 5). Schermata di apertura con animazione
  > (trema, coperchio scivola, luce, premi che volano fuori). Gestisci scarabei d'oro e polvere di stelle.

- [x] **Passo 10 — Cammino delle Coppe e Prestigi**
  > Schermata Cammino delle Coppe (sezione 6) con i premi e Rà a 6000 coppe. Prestigio 1 a 1000 coppe per
  > personaggio (sezione 7). Schermata Personaggi con tutti e 24 (quelli bloccati in ombra) e potenziamento livelli.

## Fase 4 — Tutti gli dèi (3-4 alla volta)

Per ogni gruppo usate: `/nuovo-personaggio Nome`

- [x] Horus, Sobek, Bastet, Tefnut, Shu (Bronzo)
- [x] Osiride, Hathor, Geb, Khepri, Khnum (Turchese)
- [x] Iside, Seth, Sekhmet, Khonsu, Nut, Ptah (Lapislazzuli)
- [x] Ammit, Amon, Maat, Kek, Thoth, Nefti (Oro)
- [x] Rà (Sole)
- [x] Modalità Duo con compagno bot (necessaria per provare le super sui compagni)
- [x] I bot usano personaggi diversi a caso

## Fase 4½ — Calcio e Nilo (idee del cugino)

- [x] **Mappa "Il Grande Nilo"**
  > Costruisci la seconda mappa per Solo descritta in GAME_DESIGN.md (sezione 3, "Il Grande Nilo"): il Nilo
  > scorre in mezzo e la corrente trascina chi ci entra, ponti, feluche, isolotti di papiro. Ogni partita
  > sceglie a caso tra le due mappe. Minimappa e bot devono funzionare anche qui.

- [x] **Modalità Calcio del Nilo (si sblocca a 220 coppe)**
  > Aggiungi la modalità Calcio come in GAME_DESIGN.md (sezione 2): 3 contro 3 con compagni bot, palla,
  > porte, campo diviso dal Nilo che scorre, ricomparsa dopo la sconfitta, punteggio e coppe.
  > Nella Lobby un pulsante per sceglierla, con il lucchetto finché non si hanno 220 coppe totali.
  > I bot devono saper passare, tirare in porta e difendere.

- [x] **Ritocchi chiesti dopo le prove**
  > Thoth: nuova super "Salto del Geroglifico" (si teletrasporta in un geroglifico d'oro che esplode),
  > al posto della copia della super nemica. 5 secondi di preparazione a inizio partita con gli avversari
  > in vista. Cammino delle Coppe più lungo: dopo Rà continua fino a 15000 coppe.

- [x] **Calcio: tregua e controllo della palla**
  > Prima di ogni calcio d'inizio (anche dopo un gol) 5 secondi di tregua con conto alla rovescia.
  > Palla più facile da controllare: gira piano attorno ai piedi, "calamita" per prenderla, linea dorata
  > che mostra dove va il tiro mentre si mira.

## Fase 5 — Rifinitura e pubblicazione

- [x] Suoni ed effetti (generati o file gratuiti), musica in lobby, vibrazione del telefono
- [x] Modalità Allenamento
- [ ] Bilanciamento: far giocare il cugino e annotare chi è troppo forte o troppo debole
- [x] PWA: icona, schermata di avvio, funziona offline, "Aggiungi a Home"
- [x] Pubblicazione gratuita (GitHub Pages o Netlify) — online su https://lorefats.github.io/super-miti-egizi/
- [x] **Profilo del giocatore** (richiesta del cugino): scheda in alto a sinistra nella Lobby con ritratto, nome,
  prestigi e dio più vicino al prestigio; pannello Profilo con "Cambia nome". Il nome si usa anche con gli amici.
- [x] **Ammit un po' più debole** (richiesta del cugino, `/bilancia`): morsi −10% (340 → 306), super più lenta
  da caricare (3600 → 4000 danni).
- [x] **Pulsante "Gira schermo"** (richiesta del cugino): col telefono bloccato in verticale il gioco si ruota da
  solo di 90°; tocchi, joystick e mira funzionano uguale. Anche nelle Impostazioni, scelta salvata.
- [x] **Evento di Natale** (richiesta del cugino, dal 1° dicembre al 6 gennaio; per provarlo `?natale=1`):
  Lobby con albero, lucine, neve e dèi con cappellino/sciarpa/corna; mappa "Valle Innevata" (piramidi con la
  neve, palme con le lucine, pupazzi di neve, regali al posto dei bauli) scelta dalla Lobby; palle di neve
  da raccogliere che sbloccano dèi a sorpresa, con contatore e schermata "Evento di Natale".
- [x] **Logo del team all'avvio** (richiesta del cugino): circa 2 secondi prima del titolo, su sfondo bianco,
  con dissolvenza; un tocco lo salta. Funziona anche offline.
- [x] **Shop delle skin** (richiesta del cugino): pulsante "Shop" nella Lobby, 10 skin (2 per rarità) che si comprano
  solo con gli scarabei d'oro e cambiano solo l'aspetto. Anteprima, conferma, "Equipaggia", avviso se il dio è
  bloccato. Per aggiungerne: una riga in `src/data/skins.ts` e il disegno in `src/art/skins.ts`.
- [x] **Codice regalo** (richiesta del cugino): nelle Impostazioni, 5000 scarabei d'oro una sola volta per telefono.
  Nel progetto c'è solo l'impronta del codice (`src/data/gifts.ts`), non il codice.

## Fase 6 — Multiplayer con gli amici (ognuno a casa sua)

Come funziona (dettagli in GAME_DESIGN.md, sezione 13): chi crea la stanza è il **capo stanza** e riceve un
codice di 4 cifre; gli amici lo scrivono per entrare (fino a 4 giocatori). I telefoni si parlano direttamente
(WebRTC, libreria PeerJS, con il suo servizio gratuito per trovarsi). Ogni telefono muove il proprio dio; il
capo stanza decide colpi, vita, bot, tempesta e palla e lo racconta agli altri. Solo amici con il codice:
niente sconosciuti, niente chat.

- [x] **M1 — Stanza e collegamento: ci si vede muovere**
  > Pulsante "Amici" nella Lobby (al posto di "Club"). Crea stanza (codice di 4 cifre) / Entra con il codice
  > (tastierino grande). Lista dei giocatori collegati, il capo stanza preme "Andiamo!" e tutti finiscono
  > nel campo di Allenamento: ognuno vede gli altri dèi camminare con il loro nome. Avvisi semplici se la
  > stanza non esiste, è piena, manca internet o qualcuno ha una versione vecchia del gioco; se qualcuno
  > esce, gli altri lo vedono sparire.
- [x] **M2 — Combattere insieme**
  > Attacchi e super si vedono su tutti i telefoni; il capo stanza decide chi viene colpito, vita,
  > sconfitte e ricomparse. Allenamento "uno contro uno" tra amici per provarlo.
- [x] **M3 — Battaglia con gli amici (Solo e Duo)**
  > Partita vera sulla mappa con amici + bot che riempiono i posti: tempesta, bauli, gioielli, bot gestiti
  > dal capo stanza. In Duo si sceglie con chi fare squadra. Risultati e coppe sul telefono di ognuno.
- [x] **M4 — Calcio del Nilo con gli amici**
  > Palla, gol, tregua e punteggio uguali per tutti; amici nella stessa squadra o contro.
- [ ] **M5 — Rifinitura del multiplayer**
  > Riprovare il collegamento se cade per un attimo, nomi scelti dal giocatore, prove con reti diverse
  > (Wi-Fi e dati del telefono) ed eventuale "server di riserva" se qualche amico non riesce a collegarsi.

## Fase 7 — Grande miglioramento (dopo il confronto con i giochi più famosi)

Il piano con le scelte prese e lo stato del lavoro è in `docs/PIANO_MIGLIORAMENTI.md`.

- [x] **Fluidità**: cerchi e angoli tondi più leggeri da disegnare (`src/art/lightArcs.ts`)

**A — Le basi**
- [x] **1. Pausa e uscita** in Battaglia e Calcio, con conferma; con gli amici solo uscita
- [x] **2. Premi dal 2° al 4° posto** e dio nuovo garantito dopo un po' di sarcofagi
- [x] **3. Codice di backup** nelle Impostazioni: salva e ripristina i progressi
- [x] **4. Tutorial** breve, saltabile e rigiocabile (parte da solo la prima volta)

**B — Bot ed equilibrio**
- [x] **5. Bot più furbi**, facili per chi inizia e in crescita fino a 4500 coppe
- [x] **6. Comando che simula le partite** tra bot: `npm run simula`
- [x] **7. Equilibrio degli dèi** (tabella in `docs/BILANCIAMENTO.md`)

**C — La partita**
- [x] **8. Freccia dei colpi**, numeri che non si coprono, "X ha sconfitto Y", contatore delle eliminazioni
- [x] **9. Minimappa** con la prossima zona e i bauli; la tempesta alla fine si chiude del tutto
- [x] **10. Dopo la sconfitta in Solo**: guarda la partita o torna alla Lobby
- [x] **11. Calcio**: vita piena dopo il gol, conto alla rovescia, gol d'oro
- [x] **12. Risultati** con danni, eliminazioni e miglior dio della partita
- [x] **13. Musica in partita**, volumi separati, "meno lampi"

**D — Voglia di tornare**
- [x] **14. Tre missioni al giorno**
- [x] **15. Statistiche per ogni dio e medaglie**

**E — Pass**
- [x] **16. Pass del Faraone** (richiesta del cugino): Shop diviso in skin e Pass, 30 livelli che avanzano giocando, 6.000 scarabei,
  premi estetici con 4 skin esclusive, non scade mai. Dettagli in GAME_DESIGN.md, sezione 23

**F — Correzioni**
- [x] **17. Colori scuri e Lobby tagliata** (telefono del cugino): il gioco rifiuta la modalità scura forzata e avvisa se il browser
  la usa lo stesso; i menu si riadattano quando lo schermo cambia grandezza. Da provare su un telefono vero

**G — Pass, seconda versione**
- [x] **18. Pass Normale e Pass Egizio** (scelta del cugino): 35 soglie con gli XP, premi doppi nell'Egizio, passaggio pagando la
  differenza, nuova skin Anubi d'Ossidiana. Sostituisce il punto 16; dettagli in GAME_DESIGN.md, sezione 23

**H — Pass, terza versione**
- [x] **19. Pass Gratis, Normale ed Egizio** (scelta del cugino): il Gratis è di tutti, il Normale dà il doppio e l'Egizio quattro volte tanto;
  tre file di premi allineate, 4 skin e 4 cornici nuove, Egizio a 12.000 scarabei. Cambia il punto 18; dettagli in GAME_DESIGN.md, sezione 23

## Fase 8 — Un giorno, forse
In ordine di utilità (dal confronto con i giochi più famosi):
- [ ] **Comandi spostabili e per mancini:** stick e pulsanti dove sono comodi per ognuno
- [ ] **Colori per daltonici:** amici, nemici e tempesta riconoscibili anche senza rosso e verde
- [ ] **Riconnessione con gli amici:** se cade la rete per un attimo si rientra nella partita
- [ ] **Nuove mappe e modalità**
- [ ] **Potenziamenti in partita:** oggetti da raccogliere (velocità, scudo, cura)
- [ ] **Dèi da comprare con gli scarabei**, oltre a quelli dei sarcofagi (Rà resta solo nel Cammino delle Coppe)
- [ ] **Cornici, titoli ed effetti del Pass** visibili anche sui telefoni degli amici
- [ ] **Cammino stagionale:** premi nuovi ogni stagione, senza perdere nulla se non si gioca
- [ ] **Abilità extra:** una seconda abilità da scegliere per ogni dio
- [ ] **Altre skin**
- [ ] **Faccine** da mandare agli amici in partita (niente chat)
- [ ] Prestigi oltre il primo
