# Super Miti Egizi — Documento di Design

> Idea originale di mio cugino. Questo documento è la "bibbia" del gioco: se qualcosa cambia, si cambia qui.

## 1. Logo
Un **sarcofago cartoon che sogghigna**: sarcofago dorato e turchese, leggermente storto, con occhi
grandi tipo Occhio di Horus, sopracciglio alzato e un sorriso furbo con un dente d'oro.
Sotto, la scritta **SUPER MITI EGIZI** in lettere spesse color oro con contorno blu notte,
"SUPER" più piccolo sopra. Nella schermata iniziale il sarcofago socchiude il coperchio e fa l'occhiolino.

### Logo del team all'avvio
All'apertura del gioco, **prima della schermata del titolo**, si vede per circa 2 secondi il logo del nostro team
(`public/assets/logo-team.jpg`, immagine vera: non si ridisegna), con una dissolvenza in entrata e in uscita.
Un tocco lo salta. Si vede sempre intero e mai deformato, su **sfondo bianco** come quello dell'immagine, così i
bordi non si notano. Se il telefono è in verticale aspetta che venga girato. Funziona anche offline.

## 2. Modalità di gioco (offline, contro bot)
- **Solo:** 10 giocatori (tu + 9 bot). Vince l'ultimo rimasto.
- **Duo:** 5 squadre da 2. Il tuo compagno è un bot. Vince l'ultima squadra rimasta.
  (Serve per la super di Anubi sui compagni, di Iside, Hathor, ecc.)
- **Allenamento:** mappa piccola con bersagli fermi, per provare i personaggi ("Cortile del Tempio": colonne,
  un muretto con un bersaglio dietro, papiro per nascondersi, un laghetto). Niente bot, niente tempesta, niente coppe.
  I bersagli distrutti tornano su dopo 3 secondi. Pulsanti "Cambia dio" (passa al prossimo dio sbloccato) e
  "Super carica" (riempie subito la super per provarla). Si sceglie nella Lobby, sopra il Calcio.
- **Calcio del Nilo** (si sblocca a **220 coppe totali**): 3 contro 3 (tu + 2 compagni bot contro 3 bot).
  Una palla da portare o calciare nella porta avversaria; vince chi segna 2 gol (o di più allo scadere).
  **Gol d'oro:** se allo scadere è pari si riparte dal centro e chi segna vince. I bot vanno tutti all'attacco, così un gol
  arriva quasi sempre; se in 60 secondi non segna nessuno è pareggio.
  Il campo è diviso dal **Nilo che scorre** in mezzo: l'acqua trascina piano chi ci entra (e la palla),
  si attraversa sui ponti. Chi viene sconfitto riappare dopo qualche secondo nella sua metà campo.
  Prima di 220 coppe il pulsante della modalità ha il lucchetto.
  Chi tocca la palla la porta davanti ai piedi (e va un po' più piano); con il colpo la calcia (tocco veloce:
  tiro in porta da vicino, passaggio al compagno da lontano). Chi viene colpito perde la palla.
  Prima del calcio d'inizio ci sono 5 secondi per prepararsi. **Dopo un gol** si torna tutti al proprio posto **a vita piena**
  (chi era stato sconfitto riappare), con una tregua di 3 secondi: tutti fermi, nessuno si fa male. Batte chi ha subito il gol:
  il primo della sua squadra parte accanto alla palla.
  La palla portata gira piano attorno ai piedi quando si cambia direzione; una palla lenta lì vicino
  scivola verso i piedi ("calamita"); mentre si mira con la palla, una linea dorata mostra dove andrà il tiro.
  Partita di 2 minuti e mezzo. Coppe: vinta +8, pareggio +2, persa −2 (numeri in `src/data/soccer.ts`
  e `src/data/progression.ts`).

Durata partita: 2-4 minuti. Bot con 6 livelli di bravura che crescono con le coppe del giocatore (sezione 11).

**Pausa e uscita** (Battaglia e Calcio): pulsante in alto a destra (al computer: Esc). Da soli la partita si ferma
davvero, e si mette in pausa da sola se il telefono va in secondo piano. Con gli amici la partita non si può fermare:
dal menu si può solo uscire. "Esci" chiede sempre conferma e dice quante coppe si perdono: uscire conta come
**ultimo posto** (−4 in Solo e Duo, −2 nel Calcio; le coppe di un dio non vanno mai sotto zero).

**Dopo la sconfitta** (Solo e Duo): coppe e premi sono già salvati e si sceglie con calma tra **"Esci"** (si va ai Risultati e da lì alla
Lobby) e **"Guarda la partita"**. Chi guarda segue un dio ancora in gioco (prima un amico, poi chi l'ha colpito per ultimo), cambia con le
frecce ◀ ▶ e può uscire quando vuole. Se il dio che guarda viene sconfitto, si passa a chi l'ha battuto. Alla fine si legge chi ha vinto.
In Duo, finché il compagno è in piedi, si guarda lui.

## 3. Mappa: "Valle dei Due Egitti"
Mappa quadrata vista dall'alto. Una **tempesta di sabbia** si chiude dai bordi e chi ci resta dentro perde vita.
Si stringe a **cinque tappe**: un po' di calma, poi si muove fino al cerchio dopo, sempre più piccolo, finché **copre tutto** (dopo circa
3 minuti e mezzo). Il punto dove si chiude cambia a ogni partita. Quando non c'è più un posto sicuro la vita scende sempre più in fretta:
se si cade insieme, vince chi ne ha di più. Così ogni partita ha una fine. Numeri in `src/data/match.ts`.

Zone (ognuna con colori e ostacoli propri):
| Zona | Epoca | Cosa c'è |
|---|---|---|
| **Piana di Giza** | antica + oggi | le 3 Piramidi (enormi, non attraversabili), la Sfinge, blocchi di pietra |
| **Tempio di Karnak** | antica | colonne, obelischi, statue, cortili stretti |
| **Valle dei Re** | antica | tombe, **sarcofagi** decorativi, scale, torce |
| **Rive del Nilo** | antica + oggi | acqua (rallenta), canne di papiro (ci si nasconde dentro), feluche |
| **Bazar del Cairo** | oggi | bancarelle, tende colorate, lanterne, tappeti, carretti |
| **Cairo moderno** | oggi | palazzi, taxi, pali della luce, una torre alta al centro |
| **Oasi del deserto** | antica | palme, pozzo, dune, cammelli (ostacoli che si muovono piano) |

Oggetti nella mappa:
- **Canne di papiro / tende del bazar:** cespugli dove ci si nasconde.
- **Bauli del tesoro:** casse rompibili. Dentro ci sono **Gioielli = Cubi Energia** (vedi sotto).
- **Muri** di pietra, mattoni o cemento; alcuni si distruggono con le super.
- **Piramidi grandi in cui si entra** (idea del cugino): alcune piramidi sono cave e hanno una porta davanti.
  Da fuori sembrano normali e **non si vede chi c'è dentro** (né le barre della vita). Quando entri, la piramide
  diventa trasparente e si vede la sala: pavimento decorato, torce, un sarcofago. È un nascondiglio:
  i nemici fuori ti vedono solo se sono molto vicini. Chi passa **dietro** una piramide grande la vede semitrasparente.

### Seconda mappa: "Il Grande Nilo"
Mappa per Solo e Duo con il **Nilo che scorre in mezzo** da un lato all'altro: la corrente trascina
chi nuota (e rallenta), ci sono ponti, feluche e isolotti di papiro dove nascondersi.
Sulle due rive villaggi, templi e palmeti. A ogni partita si gioca su una mappa a caso tra le due.

## 4. Valute e ricompense
| Nome | Dove si trova | A cosa serve |
|---|---|---|
| **Gioielli (Cubi Energia)** | dentro i bauli del tesoro, durante la partita | solo per quella partita: ogni gioiello dà +10% vita e +10% danno. Chi viene sconfitto lascia cadere i suoi |
| **Coppe** | vincendo / piazzandosi bene | salire nel cammino delle coppe e nei prestigi |
| **Scarabei d'oro** | nei sarcofagi, nel Cammino delle Coppe, con un codice regalo | potenziare i personaggi (livello 1 → 11) e comprare le skin (sezione 15) e il Pass (sezione 23) nello Shop |
| **Polvere di Stelle** | nei sarcofagi | insieme agli scarabei, per potenziare |

**Niente acquisti con soldi veri. Mai.**

### Coppe per partita (Solo)
| Posizione | 1° | 2° | 3° | 4° | 5° | 6° | 7° | 8° | 9° | 10° |
|---|---|---|---|---|---|---|---|---|---|---|
| Coppe | +10 | +8 | +6 | +4 | +2 | 0 | −1 | −2 | −3 | −4 |

In Duo: 1ª squadra +10, 2ª +6, 3ª +2, 4ª −2, 5ª −4.

**Premi per il posto** (Solo e Duo; ogni posto vale sempre meno di quello prima):

| Posto | 1° | 2° | 3° | 4° |
|---|---|---|---|---|
| Premio | sarcofago a sorpresa + 30 scarabei | sarcofago di legno | 20 scarabei | 10 scarabei |

Nel Calcio: partita vinta come il 1° posto, pareggio 20 scarabei, partita persa niente.
Le coppe si guadagnano **per personaggio**; il totale del giocatore è la somma.
Le coppe di un personaggio non scendono mai sotto zero. I bot diventano più bravi con le coppe totali:
sei livelli, da principiante a leggenda (vedi sezione 11).

## 5. Sarcofagi (premio vittoria)
Quando **vinci una partita** ricevi un sarcofago a sorpresa (al 2° posto uno di legno). Nella lobby si apre con
un'animazione: il sarcofago trema, il coperchio scivola via, esce luce dorata e i premi volano fuori uno alla volta.

| Sarcofago | Probabilità | Contiene |
|---|---|---|
| **Di legno** | 60% | scarabei d'oro, polvere di stelle |
| **Di bronzo** | 25% | di più + piccola possibilità di nuovo personaggio |
| **D'oro** | 12% | molto di più + buona possibilità di nuovo personaggio |
| **Del Faraone** | 3% | tantissimo + personaggio garantito (se ne mancano) |

Se un sarcofago è "Del Faraone", prima di aprirsi **sogghigna** come il logo.

**Dio nuovo garantito:** se in 10 sarcofagi di fila (di qualunque tipo) non esce nessun dio nuovo, il decimo lo contiene
di sicuro. Dopo ogni apertura si legge "Dio nuovo garantito entro N sarcofagi". Quando si sono trovati tutti gli dèi
dei sarcofagi la scritta sparisce. (Numero in `src/data/progression.ts`, `NEW_GOD_WITHIN`.)

## 6. Cammino delle Coppe
Una strada di sabbia illuminata da torce, con premi lungo il percorso (scarabei, polvere, sarcofagi).
Contiene **un solo personaggio**: **Rà, a 6000 coppe**, il premio più grande del gioco,
con un'animazione speciale del sole che sorge quando si sblocca.
Dopo Rà la strada continua fino a **15000 coppe** con altri premi (scarabei, polvere, sarcofagi d'Oro e del Faraone).

## 7. Prestigi
Ogni personaggio, arrivato a **1000 coppe**, raggiunge il **Prestigio 1** (il massimo per ora):
cornice dorata attorno all'icona, effetto luminoso sul personaggio in lobby e un titolo
(es. "Anubi — Guardiano Eterno"). Si possono aggiungere prestigi più alti in futuro.
> Da confermare con il cugino: "i prestigi fino al numero 1" — interpretato come "esiste solo il Prestigio 1".

## 8. Lobby (diversa da Brawl Stars)
- **Sfondo:** sala del trono di un tempio, colonne ai lati, e dietro un'apertura con le Piramidi al tramonto.
  Lo sfondo cambia con l'ora reale: alba, giorno, tramonto, notte stellata.
- **Centro:** il personaggio scelto su un piedistallo di pietra, con la sua animazione di attesa.
- **In alto a sinistra:** la scheda del giocatore: ritratto del dio scelto (cornice d'oro se ha il Prestigio),
  nome del giocatore, quanti prestigi ha e il dio più vicino al prossimo prestigio con la sua barra.
  Toccandola si apre il **Profilo**: "Cambia nome" (al massimo 14 lettere; è il nome che vedono gli amici nel
  multiplayer), coppe totali, partite e vittorie, dèi trovati, tutti i dèi con il Prestigio e i 3 più vicini.
- **In alto a destra:** coppe totali, scarabei d'oro, polvere di stelle.
- **A destra:** grande pulsante **GIOCA** a forma di cartiglio dorato; sopra, la scelta Solo / Duo.
- **A sinistra:** pila dei sarcofagi da aprire (con numerino), Cammino delle Coppe.
- **In basso:** barra con Personaggi, Shop, Sarcofagi, Coppe, Missioni, Amici, Impostazioni (icone a geroglifico).
  "Shop" apre il negozio: sopra le skin (sezione 15), sotto il Pass (sezione 23). Un numerino rosso dice quanti premi del Pass aspettano.
  "Amici" apre il multiplayer con gli amici (sezione 13).

## 9. Rarità dei personaggi
Sabbia (comune) → Bronzo → Turchese → Lapislazzuli → Oro → **Sole** (leggendario).

## 10. Personaggi
Ogni personaggio ha: **arma** (attacco base, 3 colpi che si ricaricano), **super** (si carica colpendo i nemici),
**animazione speciale** (quando vince o viene scelto). Valori base a livello 1; il bilanciamento si fa nei dati.
**Rigenerazione:** se per 3 secondi non colpisci e non vieni colpito, la vita risale piano piano
(serve ai bot che scappano sotto il 30% di vita). Numeri in `src/data/combat.ts`.

Legenda ruoli: 🛡️ Tank · ⚔️ Assalto · 🎯 Tiratore · 🗡️ Assassino · 💚 Supporto · 🌀 Controllo · 💣 Lanciatore

| # | Personaggio | Rarità | Ruolo | Vita | Velocità |
|---|---|---|---|---|---|
| 1 | Anubi | Sabbia (iniziale) | 🛡️💚 | 4000 | normale |
| 2 | Horus | Bronzo | 🎯 | 2800 | normale |
| 3 | Osiride | Turchese | 💚 | 3600 | lento |
| 4 | Iside | Lapislazzuli | 💚 | 3300 | normale |
| 5 | Rà | **Sole** (6000 coppe) | 💣 | 3400 | normale |
| 6 | Ammit | Oro | 🗡️ | 3600 | veloce |
| 7 | Amon | Oro | 🗡️ | 3000 | veloce |
| 8 | Seth | Lapislazzuli | 🌀 | 3600 | normale |
| 9 | Sobek | Bronzo | 🛡️ | 4600 | lento |
| 10 | Hathor | Turchese | 💚 | 3300 | normale |
| 11 | Maat | Oro | 🎯🌀 | 3200 | normale |
| 12 | Geb | Turchese | 🛡️🌀 | 4800 | lento |
| 13 | Bastet | Bronzo | 🗡️ | 3200 | molto veloce |
| 14 | Sekhmet | Lapislazzuli | ⚔️ | 3800 | normale |
| 15 | Kek | Oro | 🌀 | 3300 | normale |
| 16 | Khonsu | Lapislazzuli | ⚔️🌀 | 3200 | normale |
| 17 | Thoth | Oro | 🎯 | 2800 | normale |
| 18 | Tefnut | Bronzo | ⚔️💚 | 3400 | normale |
| 19 | Khepri | Turchese | 🗡️ | 3400 | veloce |
| 20 | Nut (Nout) | Lapislazzuli | 💣 | 2800 | normale |
| 21 | Shu | Bronzo | 🌀 | 3000 | veloce |
| 22 | Khnum | Turchese | 💣 | 3600 | normale |
| 23 | Ptah (Eptah) | Lapislazzuli | 🛡️💣 | 4000 | lento |
| 24 | Nefti | Oro | 🗡️ | 3300 | veloce |

### Schede personaggio

**1. Anubi** — dio dei morti, testa di sciacallo nero, gioielli d'oro.
- **Arma — Scettro Uas:** colpo a mezzaluna a corto raggio che colpisce tutti davanti a lui.
- **Super — Bende del Sarcofago:** lancia un fascio di bende.
  - Se colpisce un **nemico**: lo avvolge nelle bende e lo chiude in un sarcofago per 2 secondi (non può
    muoversi né attaccare) e **Anubi riceve +1 vita**: la prossima volta che viene sconfitto **resuscita**
    dal suo sarcofago con metà vita. (Massimo 1 vita extra alla volta.)
  - Se colpisce un **compagno**: il compagno si cura del 40% e **anche Anubi si cura** del 25%.
- **Animazione speciale:** un sarcofago si apre lentamente, escono bende che volano via a spirale e Anubi
  esce con gli occhi che brillano d'oro, poi fa roteare lo scettro.

**2. Horus** — dio del cielo, testa di falco, armatura bianca e blu.
- **Arma — Arco del Falco:** una freccia lunghissima e veloce. Più vola lontano, più fa danno.
- **Super — Occhio di Horus:** un enorme occhio appare nel cielo: per 5 secondi tutti i nemici sono visibili
  (anche nei cespugli) e le sue frecce attraversano più nemici.
- **Animazione speciale:** ali dorate gigantesche si aprono dietro di lui, piume che cadono, grido di falco.

**3. Osiride** — re dell'aldilà, pelle verde, corona bianca alta.
- **Arma — Flagello e Pastorale:** frustata a ventaglio che rallenta un po' i nemici.
- **Super — Rinascita del Nilo:** fa crescere un campo di grano dorato: per 6 secondi cura i compagni
  dentro e rallenta i nemici.
- **Animazione speciale:** spuntano spighe e fiori di loto tutto attorno a lui mentre alza le braccia incrociate.

**4. Iside** — grande maga, ali colorate sulle braccia, trono sulla testa.
- **Arma — Ankh Luminoso:** proiettile magico che, dopo aver colpito, rimbalza su un secondo bersaglio vicino.
- **Super — Ali Protettrici:** apre le ali e crea una cupola che blocca tutti i proiettili per 3 secondi
  (protegge anche i compagni dentro).
- **Animazione speciale:** le ali si aprono a ventaglio con un arcobaleno di piume, simboli ankh che girano attorno.

**5. Rà** — re degli dèi, testa di falco con il disco solare. **Premio a 6000 coppe.**
- **Arma — Disco Solare:** sfera di fuoco che esplode all'impatto con danno ad area.
- **Super — Barca del Sole:** un raggio di sole gigante attraversa tutta la mappa in linea retta,
  **passando attraverso i muri**.
- **Animazione speciale:** il sole sorge dietro di lui, il cielo passa da notte a giorno, Rà fluttua sulla sua barca dorata.

**6. Ammit** — divoratrice dei cuori: testa di coccodrillo, criniera di leone, corpo di ippopotamo. Buffa e paurosa.
- **Arma — Morsi Rapidi:** tre morsi velocissimi a distanza ravvicinata.
- **Super — Divora-Cuori:** scatta in avanti a bocca aperta. Se sconfigge un nemico con la super si cura
  completamente e diventa più grande per 5 secondi.
- **Animazione speciale:** fa un rutto enorme dopo aver mangiato un cuore di cartone, poi si batte la pancia.
- *Bilanciamento (dicembre 2026, richiesta del cugino):* un po' meno forte: i morsi fanno il 10% di danno in meno
  e la super ci mette un po' di più a caricarsi.

**7. Amon** — il dio nascosto, pelle blu, corona con due piume alte.
- **Arma — Piume del Vento:** lancia 2 piume che curvano verso il nemico più vicino.
- **Super — Il Nascosto:** diventa invisibile per 4 secondi; il primo colpo dopo fa doppio danno.
- **Animazione speciale:** svanisce in un luccichio blu e riappare all'improvviso facendo "bu!".

**8. Seth** — dio del caos e del deserto, testa di animale misterioso con orecchie squadrate, rosso.
- **Arma — Lancia del Caos:** lancia che vola dritta e alla fine si divide in 3 pezzi.
- **Super — Tempesta di Sabbia:** crea una tempesta in un'area per 5 secondi: chi è dentro prende danno
  e vede solo vicino a sé.
- **Animazione speciale:** un vortice di sabbia rossa lo avvolge, i suoi occhi brillano tra la sabbia, risata.

**9. Sobek** — dio coccodrillo del Nilo, muscoloso, armatura verde.
- **Arma — Fauci del Fiume:** morso a cono ravvicinato, danno alto.
- **Super — Ondata del Nilo:** si tuffa sotto terra come nell'acqua e riemerge dove vuole con un'onda che
  spinge via i nemici.
- **Animazione speciale:** emerge da una pozza d'acqua schizzando ovunque, con occhiali da sole sulla testa.

**10. Hathor** — dea della musica e della gioia, corna di mucca con disco del sole.
- **Arma — Sistro Sonoro:** onde sonore che rimbalzano sui muri.
- **Super — Danza della Gioia:** musica magica per 5 secondi: i compagni corrono più veloci e si curano,
  i nemici vicini sono confusi (si muovono a caso).
- **Animazione speciale:** balla con note musicali colorate che volano, i petali le cadono attorno.

**11. Maat** — dea della giustizia, piuma di struzzo sulla testa, bilancia d'oro.
- **Arma — Piuma della Verità:** colpo preciso a lunga distanza; fa più danno ai nemici che hanno più vita di lei.
- **Super — La Bilancia:** la bilancia appare sopra un nemico: se lui ha più vita (in percentuale) di Maat,
  le percentuali si scambiano (massimo 50% di differenza).
- **Animazione speciale:** la bilancia d'oro oscilla, una piuma scende lenta e si posa perfettamente in equilibrio.

**12. Geb** — dio della terra, pelle verde-marrone, un'oca sulla testa.
- **Arma — Pugno di Roccia:** colpisce il terreno e un'onda d'urto avanza in linea.
- **Super — Prigione di Pietra:** fa spuntare un anello di rocce che intrappola i nemici dentro per 3 secondi.
- **Animazione speciale:** la terra si spacca, Geb esce da sotto, l'oca starnazza sulla sua testa.

**13. Bastet** — dea gatta, elegante, orecchini d'oro.
- **Arma — Artigli Gemelli:** doppio graffio rapidissimo a corto raggio.
- **Super — Balzo Felino:** salta su un nemico da lontano, lo stordisce 1 secondo e fa 3 graffi veloci.
- **Animazione speciale:** si stiracchia, fa le fusa, si lecca la zampa e fa l'occhiolino.

**14. Sekhmet** — dea leonessa guerriera, rossa e oro.
- **Arma — Soffio Ardente:** lanciafiamme a corto raggio.
- **Super — Furia della Leonessa:** ruggito che fa scappare i nemici vicini per 1,5 secondi, poi per
  5 secondi attacca il doppio più veloce.
- **Animazione speciale:** ruggito gigante che fa tremare lo schermo, criniera di fuoco.

**15. Kek** — dio dell'oscurità primordiale, testa di rana, pelle nera e viola.
- **Arma — Bolle d'Ombra:** bolle lente che rallentano chi colpiscono.
- **Super — Notte Primordiale:** per 5 secondi tutta la mappa diventa buia per i nemici (vedono solo un
  piccolo cerchio attorno a sé), Kek vede tutto.
- **Animazione speciale:** gracida, le luci si spengono, si vedono solo i suoi occhi gialli che sbattono.

**16. Khonsu** — dio della luna, giovane, con disco e falce di luna sulla testa.
- **Arma — Falce Lunare:** boomerang a mezzaluna che va e torna, colpendo all'andata e al ritorno.
- **Super — Eclissi:** in un'area, il tempo rallenta per i nemici per 3 secondi (si muovono e sparano al rallentatore).
- **Animazione speciale:** la luna passa dietro di lui da falce a piena, stelle che brillano.

**17. Thoth** — dio della scrittura e della sapienza, testa di ibis, rotolo di papiro.
- **Arma — Raffica di Geroglifici:** scrive in aria 3 geroglifici che partono uno dopo l'altro.
- **Super — Salto del Geroglifico:** scrive un grande geroglifico d'oro per terra dove mira e ci si teletrasporta
  dentro. Il geroglifico esplode (danno + stordimento breve a chi è vicino) e altri geroglifici volano via tutto attorno.
- **Animazione speciale:** si dissolve in una pioggia di piccoli geroglifici dorati e ricompare dentro la lettera.

**18. Tefnut** — dea dell'acqua e della pioggia, testa di leonessa, colori azzurri.
- **Arma — Getto d'Acqua:** getto continuo che spinge indietro i nemici.
- **Super — Pioggia Sacra:** una nuvola fa piovere in un'area: i compagni si curano, i nemici scivolano
  (difficile fermarsi e girare).
- **Animazione speciale:** una nuvoletta piove solo su di lei, lei sorride e appare un arcobaleno.

**19. Khepri** — dio del sole del mattino, testa di scarabeo, corazza lucida.
- **Arma — Palla di Sabbia:** fa rotolare una palla che diventa più grande e fa più danno mentre avanza.
- **Super — Rinascita dell'Alba:** scava sotto terra (non può essere colpito, va veloce) per 3 secondi e
  riemerge con un'esplosione di sabbia dorata.
- **Animazione speciale:** rotola una palla enorme come un sole, ci sale sopra e fa una posa.

**20. Nut (Nout)** — dea del cielo, corpo blu pieno di stelle.
- **Arma — Stelle Cadenti:** lancia stelle a parabola che passano sopra i muri.
- **Super — Volta Celeste:** dopo 1 secondo di avviso, una pioggia di meteore cade su una grande area.
- **Animazione speciale:** si allunga ad arco formando il cielo, costellazioni che si accendono una a una.

**21. Shu** — dio dell'aria, una piuma sulla testa, vestiti bianchi svolazzanti.
- **Arma — Folata:** soffio di vento che spinge indietro i nemici.
- **Super — Tornado:** un tornado che si muove lento e risucchia i nemici vicini facendoli girare.
- **Animazione speciale:** fluttua in aria mentre foglie e piume gli girano attorno.

**22. Khnum** — dio vasaio, testa di ariete con corna ondulate.
- **Arma — Vasi d'Argilla:** lancia un vaso che si frantuma in schegge all'impatto.
- **Super — Golem d'Argilla:** modella un golem che combatte al suo fianco per 10 secondi.
- **Animazione speciale:** fa girare il tornio, crea un piccolo vaso perfetto... che poi gli cade. Ride.

**23. Ptah (Eptah)** — dio costruttore e artigiano, pelle verde, berretto blu, scettro.
- **Arma — Martello del Creatore:** martello lanciato che rimbalza una volta sui muri.
- **Super — Obelisco Guardiano:** costruisce un obelisco che spara raggi ai nemici vicini per 12 secondi.
- **Animazione speciale:** martella velocissimo e costruisce una piccola statua di se stesso.

**24. Nefti** — dea della notte e della protezione, ali scure, simbolo di casa sulla testa. (Non Nefertiti!)
- **Arma — Lame del Crepuscolo:** 3 lame d'ombra a ventaglio.
- **Super — Passo nell'Ombra:** si teletrasporta dietro il nemico più debole vicino e il colpo successivo fa più danno.
- **Animazione speciale:** si dissolve in fumo viola e riappare con le ali aperte, petali scuri che cadono.

## 11. Bot (intelligenza artificiale)
Cosa fa un bot in Battaglia, in ordine di priorità:
1. Se è nella tempesta (o la tempesta sta arrivando) → va verso la zona sicura, e intanto colpisce chi ha a tiro. Quando ha coperto
   tutto combatte e basta.
2. Se ha meno del 30% di vita → scappa e si nasconde nei cespugli finché non si riprende. Resta a combattere solo se il nemico
   è quasi sconfitto, o è vicinissimo e ha meno vita di lui.
3. Se vede un nemico, o qualcuno lo ha appena colpito da lontano → combatte (vedi sotto). Chi tira da un cespuglio resta un mistero.
4. In squadra → non si allontana dal compagno.
5. Altrimenti → gioielli e bauli più vicini, poi esplora. Se non riesce a colpire un baule, ne cerca un altro.

Cammina guardando avanti: segue i muri invece di sbatterci contro.

Nel Calcio: uno insegue la palla, uno difende la porta, uno si smarca. Chi difende resta sulla strada tra la palla e la porta, prova a
parare i tiri (dopo un attimo: da vicino e negli angoli si segna) e, se è pressato davanti alla sua porta, calcia la palla lontano.
Al "VIA!" anche i bot ci mettono un attimo a partire. In una squadra di soli bot uno dei tre è di un gradino meno bravo.

**Come combatte**
- **Bersaglio:** il più vicino, ma i bot bravi preferiscono chi ha poca vita. Nel Calcio, prima di tutto chi porta la palla.
- **Distanza:** chi tira più lontano del nemico resta dove i colpi nemici non arrivano; gli altri vanno vicino. Finiti i colpi fa
  un passo indietro mentre si ricaricano.
- **Mira:** anticipa chi si muove, ma con un errore a caso. Prima di attaccare chi ha appena visto aspetta un attimo.
- **Schivate:** a volte vede arrivare un colpo e si sposta di lato, o esce da una zona pericolosa.
- **Super:** la tiene per quello a cui serve: attacco, colpo finale, controllo, aiutante, cura, scudo, scambio di vita, fuga.
  Lo scopo di ogni super è scritto nei dati del personaggio (`tactic` in `src/data/characters.ts`): un dio nuovo non richiede di
  toccare il cervello dei bot.

**Sei livelli di bravura**, secondo le coppe totali del giocatore (numeri in `src/data/bots.ts` e `src/data/progression.ts`):

| Livello | Da quante coppe | Livello del dio | Come gioca |
|---|---|---|---|
| Principiante | 0 | 1 | Mira male, non anticipa, non schiva, usa la super a caso |
| Esperto | 150 | 3 | Comincia ad anticipare e a tenere la distanza |
| Campione | 500 | 6 | Sceglie i deboli e usa bene la super |
| Maestro | 1200 | 7 | Più preciso, schiva un colpo su tre |
| Eroe | 2500 | 8 | Quasi sempre alla distanza giusta |
| Leggenda | 4500 | 9 | Il più veloce e preciso, ma sempre con qualche errore |

## 12. Suoni, musica e vibrazione
- **Effetti** generati dal codice (niente file, funzionano offline): attacchi diversi per tipo di arma
  (fruscio, tiro, lancio), colpi, super, "super carica", sconfitta in sabbia, gioielli, bauli, conto alla rovescia,
  vittoria/sconfitta, gol e calci, sarcofagi e premi, pulsanti. I suoni lontani dallo schermo si sentono più piano.
- **Musica** originale con scala "egizia" (`src/audio/themes.ts`). Nei menu un motivetto con corde pizzicate, bordone e tamburo.
  **In partita** parte al "VIA!" e cresce in tre livelli: calma, si scalda (in Solo da 5 rimasti, in Duo da 3 squadre, nel Calcio a
  75 secondi dalla fine) e finale (3 rimasti, 2 squadre, tempesta che copre tutto, ultimi 30 secondi o gol d'oro). Si ferma quando la
  tua partita finisce e riparte se resti a guardare. In Allenamento e nel tutorial resta calma. Con il menu di pausa si abbassa.
- **Vibrazione** quando vieni colpito, lanci la super, la super è carica, vinci, vieni sconfitto, fai gol, apri un sarcofago
  (solo Android: il browser di iPhone non permette la vibrazione).
- **Lampi** a tutto schermo (gol, super, premi): mai del tutto coprenti. Con **"Meno lampi"** spariscono, insieme alle scosse dello
  schermo; è già acceso per chi sul telefono ha scelto "Riduci movimento".
- **Impostazioni** (Lobby, e senza la colonna dei pulsanti anche nel menu di pausa): volume della **Musica** e degli **Effetti**
  (10 tacche, 0 = spento), Vibrazione, **Meno lampi** e **Gira schermo**, salvati sul telefono,
  e i pulsanti **Codice regalo** (sezione 16), **Salva i progressi** e **Ripristina i progressi** (sezione 17),
  **Rifai il tutorial** (sezione 18).

### Colori e grandezza dello schermo
- Il gioco ha **solo i suoi colori**: chiede al browser di non scurirlo (`color-scheme: only light` in `index.html` e nei disegni SVG).
  Se un browser in modalità scura li cambia lo stesso, all'avvio un avviso spiega come spegnerla (`src/ui/forcedDark.ts`);
  con "Non dirlo più" non torna.
- Se lo schermo cambia grandezza (schermo intero, schermo diviso), i menu si rimpiccioliscono subito per farsi vedere interi e poi
  si ridisegnano su misura, mai con una finestra aperta (`src/ui/fitScreen.ts`). Ogni schermata di menu nuova deve chiamare `fitToScreen`.

### Gira schermo (telefono bloccato in verticale)
Il gioco si gioca in orizzontale. Se il telefono è in verticale appare l'avviso "Gira il telefono" con sotto il
pulsante **"Gira schermo"**: serve quando il blocco della rotazione (frequente su iPhone) impedisce di girarlo.
Premendolo il gioco si ruota da solo di 90°: si tiene il telefono di traverso e si gioca in orizzontale anche
con lo schermo bloccato. Joystick, mira, pulsanti e tocchi funzionano come sempre. La scelta resta salvata
(interruttore "Gira schermo" nelle Impostazioni); se poi il telefono viene girato davvero in orizzontale,
il gioco smette di ruotarsi da solo.

## 13. Multiplayer con gli amici
Si gioca con amici **lontani** (ognuno a casa sua), fino a **4 giocatori**, solo tramite codice: niente partite
con sconosciuti, niente chat, niente account.
- **Stanza:** chi la crea (il *capo stanza*) riceve un codice di **4 cifre** da dire agli amici; loro lo scrivono
  su un tastierino grande. Si vede la lista di chi è entrato; il capo stanza preme "Andiamo!".
- **Collegamento:** i telefoni si parlano direttamente (WebRTC) con la libreria **PeerJS**; il servizio gratuito
  di PeerJS serve solo a farli trovare all'inizio (e, se serve, a far passare i dati quando il collegamento
  diretto non riesce). Non si manda nessun dato personale: solo il codice stanza, il dio scelto e le posizioni.
  Senza internet il multiplayer non c'è (il resto del gioco funziona offline come prima).
- **Chi decide cosa:** ogni telefono muove il proprio dio e lo dice agli altri (così il movimento è sempre
  scattante); il **capo stanza** decide colpi, vita, sconfitte, bot, tempesta, bauli e palla, e manda a tutti
  com'è la partita circa 15 volte al secondo. Gli altri telefoni mostrano i movimenti in modo morbido
  (interpolazione), con un piccolo ritardo che non si nota.
- **Colpi:** chi attacca lo dice agli altri e ogni telefono rifà lo stesso colpo (stessa direzione e distanza), così
  tutti vedono proiettili e super. Se il colpo prende qualcuno lo decide il telefono del capo stanza, che poi manda
  vita, carica della super ed effetti (stordito, spinto, rallentato, confuso...) a tutti. Funziona per ogni dio
  senza toccare i moduli dei personaggi.
- **Allenamento con gli amici:** tutti contro tutti sul campo d'allenamento (più i bersagli); chi è sconfitto
  riappare dopo 3 secondi al suo posto. La super si carica solo colpendo (niente pulsante "Super carica").
- **Cosa si gioca:** nella stanza il capo stanza sceglie *Allenamento*, *Battaglia Solo* o *Battaglia Duo*.
  Nel Duo sceglie anche le squadre con "Cambia squadre" (es. con 2 amici: insieme, oppure uno contro l'altro);
  chi resta senza compagno ha un bot. I posti liberi della battaglia (fino a 10 personaggi) sono bot.
- **Battaglia con gli amici:** il capo stanza prepara la partita (mappa, posti di partenza, bot) e la manda a tutti.
  I bot "pensano" solo sul suo telefono; tempesta, bauli, gioielli e classifica li decide lui. Ognuno vede i
  Risultati e prende le coppe sul suo telefono come in una partita normale. Chi viene sconfitto prima può uscire o
  guardare gli altri; il capo stanza invece resta a guardarli finché finiscono (senza di lui la partita si ferma).
  Quando hanno finito tutti gli amici si va ai Risultati. Da lì si torna nella stanza; il capo stanza può
  ripartire quando tutti sono tornati.
- **Calcio del Nilo con gli amici:** il capo stanza lo può scegliere se ha sbloccato il Calcio (220 coppe). Con
  "Cambia squadre" gli amici giocano insieme o uno contro l'altro (3 posti per squadra, i liberi sono bot).
  Palla, gol, tregua, tempo e punteggio li decide il capo stanza; chi porta la palla la vede ai suoi piedi e quando
  la calcia parte subito sul suo telefono (poi si allinea a quella del capo stanza). Il punteggio si legge sempre
  "Noi – Loro" dal punto di vista di chi guarda.
- **Versione:** se un amico ha una versione vecchia del gioco, gli si dice di chiuderlo e riaprirlo per aggiornarlo.
- **Se qualcuno esce:** sparisce per gli altri; se esce il capo stanza, la stanza si chiude e si torna alla Lobby.
- **Progressi:** coppe e premi restano sul telefono di ognuno, come nelle partite contro i bot.
- Numeri (giocatori, codice, invii al secondo, ritardo) in `src/data/net.ts`.

## 14. Evento di Natale (dal 1° dicembre al 6 gennaio)
Si accende da solo in base alla **data del telefono**; il 7 gennaio tutto torna normale, ma i dèi sbloccati
restano per sempre. Per provarlo in un altro periodo si aggiunge `?natale=1` all'indirizzo.
Numeri (date, quante palle di neve, premi) in `src/data/natale.ts`.
- **Lobby natalizia:** un albero di Natale decorato con lucine che lampeggiano, la neve che cade nella sala del
  trono, e il dio sul piedistallo con una decorazione scelta per lui: **cappellino di Babbo Natale**,
  **sciarpa** (per chi ha già una corona o un copricapo alto) o **corna da renna**.
- **Mappa "Valle Innevata":** la Valle dei Due Egitti sotto la neve: terreno innevato, piramidi con la cima
  bianca, palme con le lucine colorate, **pupazzi di neve** come ostacoli e **regali** al posto dei bauli
  (dentro ci sono i soliti gioielli). Nella Lobby, sotto l'evento, c'è l'interruttore "Valle Innevata":
  se è acceso, le partite Solo e Duo contro i bot si giocano lì (Calcio, Allenamento e partite con gli
  amici restano come sempre).
- **Palle di neve:** nella Valle Innevata ci sono palle di neve sparse per terra e ogni regalo rotto ne fa
  uscire una. Le raccoglie solo il giocatore passandoci sopra (i bot no); un contatore in alto le mostra.
  A fine partita si aggiungono al totale dell'evento (anche se si perde) e chi vince ne prende qualcuna in più.
- **Quante:** 50 sparse per la mappa, 1 in ogni regalo, +5 a chi vince. Traguardi: 20, 50, 90, 140 e 200.
- **Premi:** a certi traguardi di palle di neve si sblocca **un dio ancora bloccato, scelto a sorpresa**
  (tra quelli dei sarcofagi, non Rà). Se si hanno già tutti, al posto del dio arrivano scarabei d'oro.
  Il dio sbloccato si vede nei Risultati.
- **Nella Lobby:** un pulsante con il fiocco di neve e il contatore delle palle di neve; toccandolo si apre
  la schermata **"Evento di Natale"** con i premi, quelli già presi, e quante palle di neve mancano al prossimo.
- Le palle di neve valgono per un solo Natale: l'anno dopo si riparte da zero (i dèi sbloccati restano).

## 15. Shop delle skin
Le skin cambiano **solo l'aspetto** di un dio: vita, danno e velocità restano uguali. Si comprano **solo con gli
scarabei d'oro**, mai con soldi veri. Prezzi ed elenco in `src/data/skins.ts`, disegni in `src/art/skins.ts`.

| Rarità | Prezzo | Cosa cambia | Vittorie che servono (circa) |
|---|---|---|---|
| **Bronzo** | 100 | i colori | 1-2 |
| **Turchese** | 250 | colori + accessori | 4 |
| **Lapislazzuli** | 500 | colori + accessori più ricchi | 8 |
| **Oro** | 1000 | anche effetti luminosi attorno al dio | 15 |
| **Sole** | 2500 | aspetto tutto nuovo, luce ed **effetti dei colpi** | 38 |

*Conto dei prezzi:* gli scarabei arrivano dai sarcofagi, uno per ogni vittoria, e in media un sarcofago ne contiene
circa 66 (chi perde non ne riceve). In più ci sono quelli del Cammino delle Coppe.

**Le 12 skin dello Shop** (quelle esclusive del Pass sono nella sezione 23):
| Rarità | Skin |
|---|---|
| Bronzo | Anubi di Rame · Sobek Corallo · Tefnut Tramonto |
| Turchese | Bastet Ninja (fascia e mascherina) · Shu Aviatore (casco, occhialoni e sciarpa) · Geb Giardiniere (grembiule e rastrello) |
| Lapislazzuli | Seth Pirata (cappello, benda e sciabola) · Sekhmet Rockstar (occhiali a stella e chitarra) |
| Oro | Ammit Regina (corona, mantello e luce d'oro) · Nefti Luna d'Argento (falce di luna e luce azzurra) |
| Sole | Horus Fenice (ali di fuoco, frecce infuocate) · Khepri Galattico (corazza di stelle, lancia un pianeta) |

- **Schermata Shop:** divisa in due. Sopra le skin con anteprima, rarità e prezzo, in una fila (con le frecce si cambia pagina);
  sotto, il riquadro grande del Pass (sezione 23). Toccandone una si apre la scheda grande con
  "Compra", che chiede sempre **conferma**. Se gli scarabei non bastano dice **quanti ne mancano**.
- **Personaggio bloccato:** la skin si può comprare lo stesso, ma prima un avviso dice che si potrà usare solo
  quando si sblocca quel dio.
- **Skin già comprate:** pulsante "Equipaggia" (o "Togli" per tornare all'aspetto normale). Una skin per dio.
- **Dove si vedono:** Lobby, Personaggi, Profilo, partite, Allenamento e Risultati. Con gli amici ognuno vede le skin
  degli altri; solo gli avversari a squadre (Duo e Calcio) restano del colore della loro squadra, per riconoscerli.
- **A Natale**, chi ha una skin con accessori non mette cappellino, corna o sciarpa (si coprirebbero).
- Acquisti e skin equipaggiate si salvano sul telefono insieme agli altri progressi.

## 16. Codice regalo
Nelle Impostazioni, "Codice regalo" apre una casella dove scrivere un codice. Quello giusto regala
**5000 scarabei d'oro**, **una sola volta per telefono**. Maiuscole, spazi e trattini non contano.
Il codice non è scritto né qui né nel progetto (che è pubblico): c'è solo la sua "impronta" in `src/data/gifts.ts`.

## 17. Codice di backup (salvare i progressi)
I progressi stanno solo sul telefono: se si cambia telefono o si cancella il gioco, andrebbero persi. Per questo nelle Impostazioni c'è:
- **Salva i progressi:** mostra un codice lungo da copiare (o condividere) e mettere al sicuro, per esempio in un messaggio a un genitore.
  Dentro c'è tutto: coppe, dèi, livelli, skin, scarabei, polvere, sarcofagi, cammino, evento di Natale, nome, missioni, statistiche, medaglie e Pass.
- **Ripristina i progressi:** si incolla il codice. Il gioco controlla che sia intero e giusto (basta una lettera diversa e non vale),
  poi mostra a confronto "Adesso" e "Nel codice" e **chiede conferma** prima di sostituire. Se nel codice c'è meno di adesso, avvisa.
- Restano sempre quelli del telefono: le impostazioni e i codici regalo già usati (un regalo non si prende due volte).
- Un codice vecchio funziona anche nelle versioni nuove del gioco; uno fatto con un gioco più nuovo chiede di aggiornare.
- Tutto offline: il codice non passa da nessun server (`src/save/backup.ts`).

## 18. Tutorial
Parte da solo la **prima volta** che si apre il gioco (chi ha già fatto delle partite non lo vede) e si può **rifare** da
Impostazioni → "Rifai il tutorial". Dura un paio di minuti, si **salta** in ogni momento e non dà né toglie niente.
Si impara facendo, con Anubi, su una strada dritta ("Viale degli Dèi"). Il sarcofago del logo dice cosa fare in due righe, una
**manina** mostra come trascinare il dito e una freccia d'oro indica dove andare. Cinque cose (cinque pallini in alto):
1. **Camminare:** raggiungere il cerchio d'oro.
2. **Mirare e attaccare:** rompere una statua.
3. **La super:** già carica; imprigionare Horus (sta fermo e non attacca) e poi sconfiggerlo. Se si sbaglia mira si ricarica subito.
4. **Bauli e gioielli:** rompere un baule e raccogliere il gioiello.
5. **La tempesta:** correre nel cerchio sicuro (qui si perde poca vita e non si può essere sconfitti).

Alla fine: "Sei pronto!" e si va nella Lobby. Numeri e mappa in `src/data/tutorial.ts`; per provarlo: `?tutorial` nell'indirizzo.

## 19. Cosa si vede durante la partita
- **In alto al centro:** quanti sono rimasti (o il punteggio nel Calcio) e, accanto alle due spade incrociate, quanti avversari
  hai sconfitto tu. In Allenamento le spade ci sono solo con gli amici.
- **Avvisi di sconfitta:** in alto a destra una riga con le teste dei due dèi: "Kha ha sconfitto Neb", "Hai sconfitto Neb!" (in oro),
  "La tempesta ha sconfitto Neb". Spariscono dopo 4 secondi.
- **Freccia dei colpi:** quando vieni colpito, una freccia rossa attorno al tuo dio indica da che parte è arrivato il colpo, anche
  se chi ha tirato è fuori dallo schermo. Vale anche per i pugni del golem e i raggi dell'obelisco.
- **Minimappa** (in alto a sinistra): tu (pallino bianco), il compagno (azzurro), i bauli ancora interi (quadratini d'oro), il bordo della
  tempesta (cerchio rosso) e la **prossima zona sicura** (cerchio bianco). Se ne sei fuori, una linea bianca mostra la strada più corta.
  Se il tuo dio finisce sotto la minimappa, lei diventa trasparente.
- **Freccia d'oro:** se sei nella tempesta indica da che parte uscire.
- **Numeri di danni e cure:** partono sopra il nome e non si coprono: i colpi ravvicinati sulla stessa persona si sommano in un numero solo
  che cresce, e quelli vecchi salgono per fare posto. I colpi tra altri sono più piccoli.
- Con gli amici tutto questo si vede uguale su ogni telefono (lo racconta il capo stanza).
- Misure e tempi in `src/config.ts`.

## 20. Schermata Risultati
A sinistra il dio sul piedistallo con il premio per il posto; a destra il pannello con:
- le **coppe** di questa partita e quelle del dio, con la tabellina dei posti;
- **cosa hai fatto tu**: danni agli avversari (i bauli non contano), avversari sconfitti e, nel Calcio, i gol;
- il **miglior dio della partita**: testa, nome e cosa ha fatto. Se sei tu il riquadro diventa d'oro con le scintille.

Il migliore è chi ha più punti: 1 punto per ogni danno, 1500 per ogni avversario sconfitto, 5000 per ogni gol (`BEST_GOD` in
`src/data/match.ts`). Può vincerlo anche chi non è arrivato primo. Chi esce prima della fine vede il **"Miglior dio finora"**.
Un gol è di chi ha avuto la palla per ultimo; gli autogol non contano per nessuno.
Con gli amici i numeri li tiene il capo stanza e li manda a tutti ogni secondo, così sono uguali su ogni telefono.

## 21. Missioni del giorno
Ogni giorno ci sono **tre missioni** (Lobby → Missioni), uguali per tutti: una facile, una per provare le varie modalità, una più
difficile. Due giorni di fila non sono mai le stesse. Esempi: "Gioca 3 partite", "Segna 2 gol nel Calcio", "Vinci una partita".
- **Premio:** da 20 a 35 scarabei d'oro l'una. Arriva **da solo** appena la missione è compiuta (si vede nei Risultati): niente da ritirare.
- **Chi non gioca non perde niente:** a mezzanotte (orologio del telefono) ne arrivano tre nuove, senza serie di giorni né penalità.
- Contano tutte le partite, anche con gli amici. Uscendo prima valgono danni, avversari sconfitti e gol, ma non "gioca una partita".
- Testi, traguardi e premi in `src/data/missions.ts`.

## 22. Statistiche e medaglie
- **Statistiche di ogni dio** (Personaggi → tocca un dio → "Statistiche"): partite, vittorie con la percentuale, avversari sconfitti,
  danni, record di danni in una partita (solo Solo e Duo: nel Calcio si riappare) e gol. Contano le partite giocate da quando ci sono.
- **Dieci medaglie** (Profilo → "Medaglie"): d'oro quelle vinte, grigie le altre con quanto manca; toccandone una si legge come si vince.
  Dalla più facile: Primo passo (1 vittoria), Pioggia di colpi (15.000 danni in una partita Solo o Duo), Bomber del Nilo (20 gol),
  Compagnia divina (10 dèi), Instancabile (100 partite), Tuttofare (vittorie con 5 dèi), Khopesh d'oro (100 avversari sconfitti),
  Massima potenza (un dio al livello 11), Che prestigio! (un dio a 1000 coppe), Gran Faraone (50 vittorie).
- Una medaglia vinta **resta per sempre**, anche se poi si perdono coppe. Si annuncia nei Risultati o nella Lobby.
- Chi giocava già riceve subito quelle che ha meritato (partite, vittorie, coppe, dèi e livelli erano già salvati).
- Nomi e traguardi in `src/data/medals.ts`. Tutto fa parte del codice di backup.

## 23. Pass
Un percorso di **35 soglie** con un premio ciascuna, in tre versioni (Shop → riquadro grande in basso, sotto le skin).

| | Pass Gratis | Pass Normale | Pass Egizio |
|---|---|---|---|
| Prezzo | niente: ce l'hanno **tutti** | **6.000** scarabei d'oro | **12.000** scarabei d'oro |
| Scarabei e polvere | quelli della tabella | il **doppio** | **4 volte** il Gratis |
| Sarcofago a sorpresa | 1 | 2 | 2 **più 1 d'Oro** (invece di 4: meno, ma più raro) |
| Soglia 35 | 1 Sarcofago del Faraone | 2 | 4 |
| Cornici e skin | semplice | più bella | la migliore |

- Le quantità sono **totali**: chi ha l'Egizio non prende anche quelle del Gratis e del Normale. Di cornici e skin riceve invece
  pure le versioni più semplici.
- Il Normale e l'Egizio **si comprano una volta sola**, mai con soldi veri. Si vedono sempre tutti i premi e i prezzi, e si chiede conferma.
  Se gli scarabei non bastano, una barra mostra quanti ne mancano.
- **Passando a un Pass superiore** si paga solo la differenza (dal Normale all'Egizio 6.000) e arriva subito, una volta sola, la parte
  che manca dei premi già ritirati. Alla fine si ha esattamente quello che ha chi lo compra subito.
- **XP** (uguali per i tre Pass): 10 per una partita finita (anche con gli amici, non in Allenamento), altri 10 se si vince, 15 per ogni
  missione del giorno. Uscendo prima si prendono solo gli XP delle missioni compiute. Una soglia ogni 100 XP: con 5 partite al giorno e le
  missioni si arriva in fondo in circa 5 settimane. Si vedono **solo nella schermata del Pass**, mai nella Lobby. Non scade mai.
- **Chi giocava prima del Pass** parte con 10 XP per ogni partita fatta, al massimo 1.200.

*Conto dei prezzi:* chi vince 1 partita su 4 guadagna circa 210 scarabei al giorno con 5 partite e le missioni. Gli scarabei in più di un
Pass (sarcofagi compresi) devono restare sempre meno del suo prezzo, anche con la massima fortuna:

| Cosa si compra | Prezzo | Scarabei in più, in media | Al massimo |
|---|---|---|---|
| Normale | 6.000 | 1.940 | 3.550 |
| Egizio, dal Gratis | 12.000 | 5.930 | 7.850 |
| Dal Normale all'Egizio | 6.000 | 3.990 | 4.300 |

Il Gratis dà circa 1.940 scarabei in tutto (sarcofagi compresi), una volta sola: comprare tutte le skin dello Shop (9.050) richiede circa 34 giorni invece di 43.

| Soglie | Premi del Gratis |
|---|---|
| 1-10 | 40 scarabei · 30 polvere · **Cornice** · 50 scarabei · 40 polvere · Sarcofago a sorpresa · 60 scarabei · 50 polvere · 70 scarabei · **Skin** |
| 11-20 | 60 polvere · 80 scarabei · **Cornice** · Sarcofago a sorpresa · 80 polvere · 100 scarabei · 90 polvere · 110 scarabei · **Cornice** · Sarcofago a sorpresa |
| 21-30 | 110 polvere · **Skin** · 120 scarabei · 120 polvere · 130 scarabei · 140 polvere · Sarcofago a sorpresa · 150 scarabei · **Cornice** · 160 polvere |
| 31-35 | 180 scarabei · 180 polvere · 210 scarabei · **Skin** · **Sarcofago del Faraone** |

| Soglia | Gratis | Normale | Egizio |
|---|---|---|---|
| 3 | Cornice Papiro | Papiro Reale | Papiro Divino |
| 10 | Thoth Inventore | Thoth Maestro Inventore | Thoth Maestro delle Stelle |
| 13 | Cornice Scarabeo | Scarabeo Reale | Scarabeo Divino |
| 19 | Cornice Occhio di Horus | Occhio Reale | Occhio Divino |
| 22 | Anubi dell'Alba | Anubi Re del Sole | Anubi Imperatore del Sole |
| 29 | Cornice del Faraone | Gran Faraone | Faraone Eterno |
| 34 | Iside Farfalla | Iside Regina Farfalla | **Anubi d'Ossidiana** e **Anubi d'Ossidiana Reale** |

- **Schermata:** una tabella da scorrere col dito, tre file (verde Gratis, blu Normale, oro Egizio) allineate per soglia; i nomi delle file
  restano fermi a sinistra. La fila del proprio Pass è accesa e dice "Ritira!", "Ritirato" o "Alla soglia N"; quelle da comprare sono
  spente con il lucchetto. Toccando una casella si confrontano i tre premi. "Elenco premi" li mostra tutti.
- **Skin esclusive:** nello Shop non si comprano. **Rà non c'è:** resta solo nel Cammino delle Coppe.
- **"I miei oggetti"** (nella schermata del Pass): cornici, titoli ed effetti già presi, da usare o togliere. Se ne usa uno per tipo.
- **Chi aveva già il Normale o l'Egizio** quando i premi sono raddoppiati li tiene, con XP, premi, skin e cornici, e la prima volta che
  apre il Pass riceve la differenza delle soglie già ritirate.
- **Il primo Pass** ("del Faraone", 30 livelli, una versione sola): chi l'aveva comprato ha il Normale, tiene tutto quello che aveva
  ritirato (anche titoli, effetti dei colpi e le cornici Loto e Piramide, che non si vincono più) e può ritirare anche i premi nuovi.
  Le sue skin Tefnut Tramonto e Geb Giardiniere ora si comprano nello Shop.
- Con gli amici le skin si vedono su tutti i telefoni; cornici, titoli ed effetti per ora solo sul proprio.
- Fa parte del salvataggio (versione 12) e del codice di backup; i codici fatti prima funzionano ancora.
- Prezzi, XP e premi in `src/data/pass.ts`; disegni in `src/art/pass.ts` (cornici), `src/art/skins.ts` e `src/art/shotFx.ts` (effetti).

