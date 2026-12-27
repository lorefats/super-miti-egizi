# Equilibrio degli dèi

Per sapere se un dio è troppo forte o troppo debole non basta provarlo: servono tante partite. Il comando `npm run simula` ne gioca
mille in circa un minuto, senza grafica, e scrive quante volte ha vinto ogni dio.

## Come funziona la simulazione
- È la partita Solo vera, con lo stesso codice del gioco, ma con 10 bot e nessun giocatore.
- Gli dèi sono estratti in modo uniforme: ognuno gioca lo stesso numero di partite, mai due uguali nella stessa partita.
- Nella stessa partita tutti hanno lo stesso livello e la stessa bravura. Da una partita all'altra la bravura cambia, da principiante a
  leggenda.
- Con 10 giocatori la media è il 10% di vittorie a testa. L'obiettivo è tenere ogni dio **tra il 5% e il 18%**.

## Come si usa
```
npm run simula                                                1000 partite
npm run simula -- --partite 3000 --nome prima                 salva in simulazioni/prima.json e prima.md
npm run simula -- --partite 3000 --nome dopo --confronta prima    mostra anche i numeri di "prima"
npm run simula -- --livello leggenda                          tutti bravissimi
```
Lo stesso `--seme` dà sempre le stesse partite. La colonna "Errore possibile" dice di quanto può sbagliare la percentuale: con 1000
partite circa ±3, con 3000 circa ±1,7.

## Attenzione
I bot non giocano come una persona: usano benissimo chi combatte da vicino e meno bene chi deve mirare da lontano. Per questo un dio al
17% non è per forza troppo forte, e uno al 6% non è per forza debole: contano i numeri *e* come ci si trova a giocarlo.

## Dicembre 2026: prima e dopo
3000 partite prima e 3000 dopo, con gli stessi bot (quelli nuovi, che anticipano e schivano). "Prima" sono i numeri che gli dèi avevano
all'inizio del Grande miglioramento.

| Dio | Prima | Dopo | Cosa è cambiato |
|---|---|---|---|
| Sobek | 26,9% | 19,8% | vita 5200 → 4600, danno 1400 → 1250 |
| Anubi | 34,2% | 18,7% | vita 4200 → 4000, danno 1000 → 850, danno per caricare la super 4000 → 5200 |
| Khepri | 15,8% | 15,2% | — |
| Geb | 16,9% | 14,8% | vita 5000 → 4800, danno 900 → 850 |
| Ammit | 12,2% | 14,4% | — |
| Thoth | 17,5% | 13,6% | danno 330 → 315 |
| Amon | 21,1% | 13,0% | danno 420 → 360, danno per caricare la super 3200 → 3500 |
| Bastet | 13,2% | 12,7% | — |
| Seth | 12,6% | 12,0% | — |
| Sekhmet | 5,1% | 9,0% | danno 300 → 315, portata 230 → 240 |
| Shu | 8,2% | 8,2% | — |
| Osiride | 5,5% | 7,8% | danno 780 → 820, portata 230 → 245 |
| Rà | 7,9% | 7,7% | — |
| Ptah | 6,9% | 7,5% | vita 3800 → 4000 |
| Kek | 0,6% | 7,5% | vita 3000 → 3200, danno 640 → 820, portata 540 → 580, ricarica (s) 1,3 → 1,2, velocità del colpo 460 → 520, grandezza del colpo 26 → 30 |
| Khonsu | 6,9% | 7,2% | — |
| Maat | 1,9% | 7,0% | vita 3000 → 3200, danno 620 → 740, ricarica (s) 1,6 → 1,5 |
| Tefnut | 5,3% | 6,9% | danno 640 → 670 |
| Khnum | 6,1% | 6,9% | danno 700 → 740 |
| Nefti | 3,4% | 6,8% | vita 3000 → 3300, danno 360 → 410 |
| Nut | 4,1% | 6,6% | danno 820 → 930, larghezza dello scoppio 140 → 150 |
| Hathor | 3,7% | 6,3% | vita 3200 → 3300, danno 620 → 720 |
| Iside | 2,4% | 5,8% | vita 3200 → 3300, danno 640 → 740, danno per caricare la super 3400 → 3000 |
| Horus | 1,7% | 4,5% | danno 560 → 710, ricarica (s) 1,6 → 1,5 |

Prima 14 dèi su 24 erano tra il 5% e il 18%, adesso 21. La distanza tra il più forte e il più debole è scesa da 34 punti a 15.

### Chi non rientra, e perché non ho forzato i numeri
- **Sobek (19,8%)** vince tanto solo tra i bot principianti: lì arriva al 53%, perché camminano vicino al nemico e sbagliano la mira, e
  il suo morso da vicino non sbaglia mai. Tra i bot bravi, che stanno alla larga, vince circa l'11%. Indebolirlo ancora lo renderebbe
  inutile proprio dove si gioca meglio.
- **Anubi (18,7%)** è al bordo, dentro l'errore possibile. La sua super regala una vita in più ed è una scelta che non si tocca: ho solo
  fatto in modo che si carichi più piano.
- **Horus (4,5%)** è al bordo dall'altra parte. La sua freccia fa più male da lontano, ma i bot tirano quasi sempre da vicino: una persona
  che tiene la distanza ne ricava molto di più. Tra i bot bravi è al 6,4%.

### Quanto conta la bravura
Lo stesso dio può essere forte tra i principianti e normale tra i campioni. Ecco i casi più grandi:

| Dio | Tra principianti ed esperti | Da campione a leggenda |
|---|---|---|
| Sobek | 38% | 11% |
| Ammit | 32% | 5% |
| Bastet | 27% | 6% |
| Khepri | 7% | 19% |
| Thoth | 5% | 18% |
| Seth | 6% | 15% |

Chi combatte da vicino va forte all'inizio; chi deve mirare o usare la super al momento giusto cresce con la bravura.
