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
