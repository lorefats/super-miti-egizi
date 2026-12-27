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
3000 partite prima e 3000 dopo. "Prima" sono i numeri che gli dèi avevano all'inizio del Grande miglioramento, già con i bot nuovi.
"Dopo" sono i numeri di adesso, con la tempesta a tappe e i bot che reagiscono a chi li colpisce da lontano.

| Dio | Prima | Dopo | Cosa è cambiato |
|---|---|---|---|
| Sobek | 26,9% | 19,2% | vita 5200 → 4600, danno 1400 → 1200 |
| Anubi | 34,2% | 17,0% | vita 4200 → 4000, danno 1000 → 850, danno per caricare la super 4000 → 5200 |
| Khepri | 15,8% | 15,1% | — |
| Ammit | 12,2% | 14,9% | — |
| Amon | 21,1% | 14,8% | danno 420 → 360, danno per caricare la super 3200 → 3500 |
| Thoth | 17,5% | 14,5% | danno 330 → 315 |
| Geb | 16,9% | 14,2% | vita 5000 → 4800, danno 900 → 850 |
| Bastet | 13,2% | 12,2% | — |
| Seth | 12,6% | 9,6% | — |
| Osiride | 5,5% | 9,2% | danno 780 → 820, portata 230 → 245 |
| Maat | 1,9% | 9,1% | vita 3000 → 3200, danno 620 → 740, ricarica (s) 1,6 → 1,5 |
| Shu | 8,2% | 9,0% | — |
| Ptah | 6,9% | 8,6% | vita 3800 → 4000 |
| Nefti | 3,4% | 8,1% | vita 3000 → 3300, danno 360 → 410 |
| Khnum | 6,1% | 7,5% | danno 700 → 740 |
| Rà | 7,9% | 7,4% | — |
| Khonsu | 6,9% | 7,0% | — |
| Sekhmet | 5,1% | 6,8% | danno 300 → 315, portata 230 → 240 |
| Iside | 2,4% | 6,6% | vita 3200 → 3300, danno 640 → 740, danno per caricare la super 3400 → 3000 |
| Nut | 4,1% | 6,6% | danno 820 → 930, larghezza dello scoppio 140 → 150 |
| Tefnut | 5,3% | 6,2% | danno 640 → 670 |
| Horus | 1,7% | 5,5% | danno 560 → 730, ricarica (s) 1,6 → 1,5 |
| Hathor | 3,7% | 5,5% | vita 3200 → 3300, danno 620 → 720 |
| Kek | 0,6% | 5,3% | vita 3000 → 3300, danno 640 → 850, portata 540 → 580, ricarica (s) 1,3 → 1,2, velocità del colpo 460 → 520, grandezza del colpo 26 → 30 |

Prima 14 dèi su 24 erano tra il 5% e il 18%, adesso **23**. La distanza tra il più forte e il più debole è scesa da 34 punti a 14.
Anubi è stato frenato soprattutto rallentando la carica della super: la super funziona come prima.

### Chi non rientra, e perché non ho forzato i numeri
**Sobek (19,2%)** vince tanto solo tra i bot principianti: lì arriva al 62%, perché camminano vicino al nemico e sbagliano la mira, mentre
il suo morso da vicino non sbaglia mai. Tra i bot bravi, che stanno alla larga, vince circa il 7%, meno della media. Indebolirlo ancora lo
renderebbe inutile proprio dove si gioca meglio.

### Quanto conta la bravura
Lo stesso dio può essere forte tra i principianti e normale tra i campioni. Ecco i casi più grandi:

| Dio | Tra principianti ed esperti | Da campione a leggenda |
|---|---|---|
| Sobek | 44% | 7% |
| Ammit | 31% | 7% |
| Bastet | 20% | 8% |
| Khepri | 6% | 20% |
| Thoth | 7% | 18% |
| Seth | 3% | 13% |

Chi combatte da vicino va forte all'inizio; chi deve mirare o usare la super al momento giusto cresce con la bravura.
