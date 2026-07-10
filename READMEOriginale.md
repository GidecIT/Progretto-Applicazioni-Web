[![Review Assignment Due Date](https://classroom.github.com/assets/deadline-readme-button-22041afd0340ce965d47ae6ef1cefeee28c7c493a6346c4f15d667ab976d596c.svg)](https://classroom.github.com/a/W4bhbCo5)
# Exam #2: "Battaglia Navale"
## Student: s364151 De Cesare Giacomo 

## React Client Application Routes
- Route `/`: pagina iniziale. Per utenti anonimi mostra la selezione della difficoltà e l'avvio di una partita Casual; per utenti loggati reindirizza automaticamente a `/tournament`.
- Route `/login`: form di autenticazione (username/password). Se l'utente è già loggato, reindirizza automaticamente a `/`.
- Route `/game/:id`: pagina di gioco, mostra la griglia, i siluri rimanenti, l'elenco navi e gestisce l'invio dei colpi. `:id` è l'identificativo della partita. Accessibile sia da utenti anonimi (partite Casual) sia da utenti loggati (partite Torneo).
- Route `/tournament`: permette di creare un nuovo torneo o unirsi a uno esistente tramite codice. Accessibile solo a utenti loggati; se non autenticato, reindirizza a `/login`.
- Route `/statistics`: mostra le statistiche di gioco (partite giocate, vinte, perse, percentuale vittorie) per ogni giocatore e livello di difficoltà. Visibile a tutti, inclusi utenti anonimi.
- Route `*`: pagina di errore 404, mostrata per qualsiasi URL non corrispondente alle route precedenti.

## API Server

- POST `/api/sessions`
  - request body: `{ username, password }`
  - response body: oggetto utente `{ id, username, name, surname }` se le credenziali sono corrette
- GET `/api/sessions/current`
  - nessun parametro né body
  - response body: oggetto utente corrente se autenticato
- DELETE `/api/sessions/current`
  - nessun parametro né body
  - response body: vuoto
- POST `/api/games`
  - request body: `{ difficulty }`
  - crea una partita Casual (solo utenti anonimi); response body: `{ id, difficulty, gridSize, torpedoes, status, ships: [{ size }] }`
- GET `/api/games/:id`
  - parametro URL: `id` della partita
  - response body: `{ id, difficulty, gridSize, status, torpedoesRemaining, tournamentCode, shots, ships }`. Ogni nave mostra `size` e `cells_hit`; posizione e orientamento sono inclusi solo se la nave è affondata
- POST `/api/games/:id/shots`
  - parametro URL: `id` della partita; request body: `{ row, col }`
  - response body: `{ result, status, torpedoesRemaining }`
- GET `/api/games/:id/result`
  - parametro URL: `id` della partita; disponibile solo a partita conclusa
  - response body: `{ id, difficulty, gridSize, status, torpedoesRemaining, shots, ships }`. A differenza di `GET /api/games/:id`, ogni nave include sempre posizione e orientamento
- POST `/api/tournaments`
  - request body: `{ difficulty }`; richiede utente autenticato
  - crea un nuovo torneo e la partita del creatore; response body: `{ code, tournamentId, gameId, difficulty, gridSize, torpedoes, ships: [{ size }] }`
- POST `/api/tournaments/:code/games`
  - parametro URL: `code` del torneo; richiede utente autenticato
  - unisce l'utente al torneo (o restituisce la sua partita se già presente, con `alreadyJoined: true`); response body: `{ gameId, difficulty, gridSize, torpedoes, ships: [{ size }] }`
- GET `/api/statistics`
  - nessun parametro
  - response body: array di statistiche per ogni utente e difficoltà: `{ username, difficulty, total, won, lost, winPercentage }`



## Database Tables

- Table `users` - utenti registrati: `id`, `username`, `password` (hash), `salt`, `name`, `surname`
- Table `games` - partite: `id`, `difficulty`, `grid_size`, `status` (`ongoing`/`won`/`lost`), `user_id` (null se partita Casual), `tournament_id` (null se non appartiene a un torneo)
- Table `ships` - navi di ogni partita: `id`, `size`, `orientation`, `start_row`, `start_col`, `game_id` (collegata alla partita)
- Table `shots` - colpi sparati in ogni partita: `id`, `row`, `col`, `result` (`acqua`/`colpito`/`affondato`), `game_id` (collegata alla partita)
- Table `tournaments` - tornei: `id`, `code` (codice univoco condiviso), `created_by` (utente creatore), `difficulty`, `grid_size`

## Main React Components

- `App` (in `App.jsx`): componente radice, gestisce autenticazione, sessione e definisce tutte le route dell'applicazione
- `DefaultLayout` (in `DefaultLayout.jsx`): layout condiviso da tutte le pagine (navbar, sfondo, messaggi di notifica)
- `NavHeader` (in `NavHeader.jsx`): barra di navigazione, mostra logo (per tornare alla home), tasto per statistiche, e stato di login (utente/logout o link al login)
- `HomePage` (in `HomePage.jsx`): schermata per utenti anonimi, selezione difficoltà e avvio partita Casual
- `TournamentPage` (in `TournamentPage.jsx`): creazione o accesso a un torneo tramite codice, pagina per utenti loggati
- `GamePage` (in `GamePage.jsx`): schermata di gioco, gestisce lo stato della partita e l'invio dei colpi
- `GameBoard` (in `GameBoard.jsx`): griglia di gioco interattiva, gestisce click sulle celle e le animazioni di colpito/affondato
- `ShipList` (in `ShipList.jsx`): elenco delle navi presenti nella partita e del loro stato
- `StatisticsPage` (in `StatisticsPage.jsx`): tabella delle statistiche di gioco, ordinabile e filtrabile per difficoltà
- `LoginForm` (in `AuthComponents.jsx`): form di autenticazione utente


## Screenshot

![Screenshot](./img/screenshot.jpg)

## Users Credentials
- mario, MarioPass1! (utente con partite giocate)
- luigi, LuigiPass2! (utente con partite giocate)
- giacomo, GiacomoPass3! (utente senza partite giocate)

## Use of AI Tools
Ho utilizzato GitHub Copilot come assistente su Visual Studio Code, sfruttando le sue funzionalità di completamento automatico. Per la componente visiva mi sono servito di Gemini, sia per generare loghi e immagini, sia per arricchire e personalizzare le animazioni JSON inizialmente prelevate da LottieFiles. Gemini è stato utilizzato anche in fase di debugging e per generare test (ad esempio, uno stress test per verificare se il codice riuscisse a piazzare correttamente le navi sulla griglia). Inoltre, ho impiegato Gemini sia per velocizzare la stesura di codice ripetitivo, sia come strumento di code review per chiedere feedback e consigli di miglioramento. Ogni output generato dall'intelligenza artificiale è stato singolarmente analizzato e verificato, ad eccezione dei file JSON delle animazioni, per i quali è stato effettuato esclusivamente un test visivo e funzionale direttamente nell'applicazione



