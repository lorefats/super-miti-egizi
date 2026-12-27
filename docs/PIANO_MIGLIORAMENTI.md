# Piano dei miglioramenti

Grande miglioramento del gioco dopo il confronto con i giochi più famosi del genere.
Questo file serve a **riprendere il lavoro da un'altra sessione**: dice cosa è fatto, cosa manca e quali scelte sono state prese.

## Come riprendere

1. Si lavora **solo** sul ramo `miglioramenti`. Niente push, niente modifiche a `main` (il gioco online è già usato).
2. Guarda la tabella "Stato": il primo punto senza ✅ è quello da fare.
3. Un commit per ogni punto, con `npm run build` senza errori. Non si passa al punto dopo se quello prima non funziona.
4. In questo lavoro si possono fare più passi di seguito (deroga alla regola "un passo alla volta" di CLAUDE.md, chiesta apposta).

Regole da non dimenticare:

- Chi gioca già non perde nulla: coppe, dèi, skin, scarabei, palle di neve. A ogni cambio del salvataggio si aumenta
  la versione in `SaveManager.ts` e si prova la migrazione con un salvataggio vecchio.
- Non rompere Solo, Duo, Calcio, evento di Natale e partite con amici.
- 60 fps su un telefono medio. Misurare prima e dopo.
- Numeri solo in `src/data/`. Testi in italiano semplice, adatti a un bambino.
- **Scelte del cugino da non cambiare:** Rà è l'unico dio nel Cammino delle Coppe, a 6000 coppe; c'è solo il Prestigio 1;
  la super di Anubi funziona come in GAME_DESIGN.md.
- Niente soldi veri, pubblicità, chat o meccaniche che puniscono chi non gioca ogni giorno.
- Se cambiano i messaggi tra telefoni si aumenta `NET.protocol` (`src/data/net.ts`): chi ha la versione vecchia viene avvisato.
- Nella cartella principale ci sono due file non nostri da lasciare stare: `GAME_DESIGN.md` (vecchia copia) e `super-miti-egizi.zip`.

## Stato

| N. | Cosa | Stato |
|---|---|---|
| 0 | Fluidità: misura e forme più leggere da disegnare | ✅ |
| **A** | **Le basi** | |
| 1 | Pausa e uscita in Battaglia e Calcio | ✅ |
| 2 | Premi dal 2° al 4° posto, dio nuovo garantito | ✅ |
| 3 | Codice di backup | ✅ |
| 4 | Tutorial | ✅ |
| **B** | **Bot ed equilibrio** (in quest'ordine) | |
| 5 | Bot più furbi | ✅ |
| 6 | Comando che simula le partite (`npm run simula`) | ✅ |
| 7 | Equilibrio degli dèi (`docs/BILANCIAMENTO.md`) | ✅ |
| **C** | **La partita** | |
| 8 | Freccia dei colpi, numeri che non si coprono, "X ha sconfitto Y", eliminazioni | ✅ |
| 9 | Minimappa con la prossima zona e i bauli, tempesta che si chiude del tutto | ✅ |
| 10 | Dopo la sconfitta: guarda la partita o esci | ✅ |
| 11 | Calcio: vita piena dopo il gol, gol d'oro, gol troppo veloci | ✅ |
| 12 | Risultati con danni, eliminazioni e miglior dio | ✅ |
| 13 | Musica in partita, volumi separati, "meno lampi" | ✅ |
| **D** | **Voglia di tornare** | |
| 14 | Tre missioni al giorno | ✅ |
| 15 | Statistiche per dio e medaglie | ✅ |
| **Fine** | Rilettura, una partita per modalità, documenti aggiornati | ✅ |

## Fluidità

Telefono medio simulato: Chrome a misura di telefono (844×390) con il processore rallentato 6 volte. "ms" = lavoro per
fotogramma: per stare a 60 fps deve restare sotto 16,7. Tra parentesi il 5% di fotogrammi peggiori.

| Mappa | Partenza (`c7f4037`) | in ritardo | Dopo il punto 0 | in ritardo | Alla fine | in ritardo |
|---|---|---|---|---|---|---|
| Valle dei Due Egitti | 14,6 (17,3) | 2% | 3,4 (5,9) | 0% | 3,6 (5,7) | 0% |
| Valle Innevata (Natale) | 15,9 (19,0) | 6% | 3,9 (6,5) | 0% | 4,1 (6,4) | 0% |
| Il Grande Nilo | **18,2 (22,3)** | **34%** | 3,1 (5,4) | 0% | 3,4 (5,6) | 0% |
| Calcio del Nilo | 7,0 (9,3) | 0% | 1,8 (3,4) | 0% | 1,8 (3,3) | 0% |

Che cos'era: Phaser divide ogni arco in 100 trattini, anche gli angolini da 4 pixel dei riquadri, e li ricalcola a ogni
fotogramma (circa il 70% del lavoro). `src/art/lightArcs.ts` usa solo i trattini che servono: stesso disegno, molta meno fatica.

## Scelte prese (da mettere nel riepilogo finale)

- **Uscita dalla partita:** conta come ultimo posto: −4 coppe in Solo e Duo, −2 nel Calcio (mai sotto zero). Se in Duo sei già
  stato sconfitto e il compagno combatte ancora, prendi il posto che ha la squadra in quel momento: aspettare non è un obbligo.
- **Pausa automatica:** da soli, se il telefono va in secondo piano (una telefonata), la partita si mette in pausa da sola.
- **Con gli amici:** il menu si apre ma la partita continua; se esce il capo stanza la partita finisce per tutti e gli amici
  non perdono coppe.
- **Premi per il posto:** 1° sarcofago a sorpresa + 30 scarabei, 2° sarcofago di legno, 3° 20 scarabei, 4° 10 scarabei (Solo e Duo).
  Calcio: vinta come il 1°, pareggio 20 scarabei. I 30 scarabei in più a chi vince servono perché un sarcofago di legno fortunato
  del 2° non valga mai di più.
- **Dio garantito:** entro 10 sarcofagi, contando anche quelli di legno e del Cammino. In media ne servono circa 7 (prima 11,6,
  e nei casi sfortunati più di 100). Chi gioca già comincia a contare da adesso: il vecchio salvataggio non dice da quanto non ne trova.
- **Codice di backup:** contiene tutti i progressi ma non le impostazioni (sono del telefono). I codici regalo già usati su un telefono
  restano usati anche dopo un ripristino. Il codice non è segreto né "a prova di furbo": serve a non perdere i progressi.
- **Tutorial:** sempre con Anubi (è il primo dio di tutti e la sua super si capisce subito). Parte da solo solo a chi non ha mai
  finito una partita. Non dà premi: così chi lo salta non perde niente.
- **Palle di neve:** quelle raccolte prima di uscire dalla partita restano.
- **Bot, livelli:** da tre a sei: principiante 0, esperto 150, campione 500, maestro 1200, eroe 2500, leggenda 4500 coppe. Siccome sono
  più furbi, il loro dio è di un livello più basso di prima a 150 e 500 coppe (3 e 6 invece di 4 e 7): così chi gioca già non
  trova di colpo una partita più dura (misurato con un giocatore di prova: vince 34% contro 39%, e 7% contro 9%).
- **Bot, principianti:** non anticipano, non schivano e usano la super quasi a caso: vincono quanto i vecchi (50% testa a testa).
- **Bot, difetti vecchi corretti:** restavano a tirare a vuoto contro certi bauli (8% del loro tempo) e si incastravano in un angolo della Valle.
- **Simulazione:** gioca la partita vera (stesso codice, mappe Valle e Nilo) dentro Node, senza browser e senza pacchetti nuovi.
  Ogni partita ha 10 bot con dèi diversi e tutti dello stesso livello; il livello cambia da una partita all'altra, da principiante a
  leggenda, così i numeri valgono per tutti. Lo stesso seme dà sempre gli stessi risultati. I risultati grezzi (`simulazioni/`) non
  vanno su GitHub; le tabelle sono in `docs/BILANCIAMENTO.md`.
  Usa fino a 8 processi insieme (circa 1,4 GB di memoria per il minuto in cui lavora).
- **Trovato con la simulazione:** due bot potevano inseguirsi in tondo attorno a un ostacolo per sempre (1 partita su 3000): ora dopo
  qualche secondo provano dall'altra parte.
- **Equilibrio:** sei piccoli passi, ognuno controllato con 1000-1600 partite, e una verifica con 3000 rifatta dopo i punti 8 e 9 (bot e
  tempesta cambiano il risultato). 23 dèi su 24 sono tra il 5% e il 18% (prima 14). Anubi è stato frenato soprattutto rallentando la
  carica della super, non cambiando come funziona. Sobek resta appena fuori (19%): il perché è in `docs/BILANCIAMENTO.md`.
- **Numeri del danno:** i colpi ravvicinati sulla stessa persona diventano un numero solo che cresce; gli scontri tra altri hanno numeri
  più piccoli. Quando toglie vita la tempesta non c'è la freccia (non arriva da nessuno) e l'avviso dice "La tempesta ha sconfitto X".
- **Bot colpiti da lontano:** adesso per qualche secondo sanno chi è stato e reagiscono; se chi ha tirato è nascosto in un cespuglio no.
- **Partite con amici:** i messaggi tra telefoni sono cambiati (protocollo 5): serve la stessa versione del gioco su tutti i telefoni. Chi ha
  quella vecchia viene avvisato.
- **Tempesta:** cinque tappe (calma, poi si stringe), circa 3 minuti e mezzo in tutto. Il centro cambia a ogni partita, ma l'ultimo punto
  è sempre su terreno libero. Quando copre tutto toglie sempre più vita, e se due cadono insieme vince chi ne ha di più.
- **Dopo la sconfitta:** "Esci" passa dai Risultati (così si vedono coppe e premi) e da lì alla Lobby. La scelta vale anche in Duo e per gli
  amici che giocano in stanza; il capo stanza invece deve restare a guardare, altrimenti la partita degli altri si ferma.
- **Chi ha vinto non può più essere sconfitto:** prima la tempesta o un colpo ancora in volo potevano farlo sparire sotto la scritta VITTORIA.

- **Calcio, perché segnavano così presto.** Simulando 360 partite: gli avversari toccavano la palla per primi nel 99% dei calci d'inizio
  (partivano nell'istante del "VIA!"), e nel 24% dei casi segnavano entro 8 secondi se chi gioca non si muoveva subito. In più il compagno
  in difesa lasciava la porta: correva dove la palla *era* e non dove andava, si spostava per schivare, e a volte si credeva incastrato e
  scartava di lato. Adesso i bot partono dopo un attimo, chi difende para e rinvia, e dopo un gol batte chi l'ha subito.
  Gol subiti entro 8 secondi: dal 24% all'8% (giocatore fermo), dal 7% al 5% (lento), dal 6% al 3% (svelto); entro 6 secondi quasi mai.
- **Calcio, difficoltà:** con difese migliori segnare era diventato più difficile anche per chi gioca, così uno dei tre avversari è di un
  gradino meno bravo. Un giocatore di prova vince quanto prima, o un po' di più.
- **Gol d'oro:** al massimo 60 secondi, poi pareggio. Succede in circa una partita su cinque e quasi sempre si decide.
- **Miglior dio della partita:** conta quanto si combatte, non il posto: 1 punto per danno, 1500 per avversario sconfitto, 5000 per gol.
  Così anche chi arriva quinto può essere il migliore. Uscendo prima si vede il migliore "finora".
- **Conti con gli amici:** i danni li sa solo il capo stanza, che li manda a tutti ogni secondo (messaggio `conti`) e subito quando un amico finisce.
- **Musica in partita:** la stessa musica a tre livelli che si aggiungono, sempre a inizio battuta e con una rullata prima di salire.
- **Volumi:** al posto di "Suoni sì/no" e "Musica sì/no" ci sono due barre. Chi li aveva spenti li ritrova a zero. Si cambiano anche dal menu di pausa.
- **Meno lampi:** tutti i lampi e le scosse passano da `src/ui/screenFx.ts`. Anche con l'opzione spenta un lampo copre al massimo metà schermo.
- **Missioni:** scelte in base al giorno, una per gruppo (3 × 4 × 3 missioni). Il premio arriva da solo, così chi si dimentica non lo perde.
  In tutto 70-85 scarabei al giorno: un aiuto, ma vincere una partita resta il modo migliore.
- **Statistiche:** partono da zero, perché prima si salvava solo il totale. Le medaglie su partite, vittorie, coppe, dèi e livelli valgono invece da subito.
- **Medaglie:** senza premio in scarabei, sono solo da collezionare. Il record di danni vale in Solo e Duo: nel Calcio si riappare e sarebbe troppo facile.

## Come provare (per chi riprende il lavoro)

- `npm run dev -- --host` e nell'indirizzo: `?partita`, `?partita&duo`, `?calcio`, `&mappa=valle|nilo|neve`, `&eroe=horus`, `&debug`.
- Le partite con amici si possono provare in due finestre dello stesso computer. Per non usare internet: pacchetto `peer`
  (server PeerJS locale) e Chrome avviato con `--host-resolver-rules` che manda `0.peerjs.com` al server locale.
