# ⚓ Battaglia Navale

Gioco della **battaglia navale** in versione web full-stack: il giocatore affonda le navi nascoste in una griglia generata casualmente, avendo a disposizione un numero limitato di siluri. Progetto realizzato per l'esame di *Applicazioni Web I* (Politecnico di Torino).

L'applicazione offre due modalità di gioco — **Casual** (per chiunque, senza registrazione) e **Torneo** (per utenti registrati, tramite codice condiviso) — con tre livelli di difficoltà, statistiche per giocatore ed effetti visivi animati.

---

## 🛠️ Stack tecnologico

**Front-end**
- **[React 19](https://react.dev/)** + **[Vite](https://vitejs.dev/)**
- **[React Router](https://reactrouter.com/)** per la navigazione
- **[React-Bootstrap](https://react-bootstrap.netlify.app/)** + **Bootstrap 5** + **Bootstrap Icons**
- **[Lottie](https://lottiefiles.com/)** per le animazioni (esplosioni, fuoco, fumo, spruzzi d'acqua)
- Navi disegnate in **SVG**

**Back-end**
- **[Node.js](https://nodejs.org/)** + **[Express 5](https://expressjs.com/)**
- **[Passport](https://www.passportjs.org/)** (strategia `passport-local`) + **express-session** per l'autenticazione
- **[express-validator](https://express-validator.github.io/)** per la validazione delle richieste
- **morgan** (logging) e **cors**
- Password memorizzate con hashing **scrypt + salt**

**Database**
- **[SQLite](https://www.sqlite.org/)** (`sqlite3`)

---

## 🎮 Come si gioca

Il giocatore spara colpi su una griglia dietro cui il server ha piazzato casualmente delle navi. Ogni colpo può essere **acqua**, **colpito** o **affondato**. I **siluri sono limitati** e si consumano solo quando si manca il bersaglio (colpo in acqua): l'obiettivo è affondare tutte le navi prima di esaurirli. Se le navi vengono tutte affondate si **vince**, se finiscono i siluri si **perde**.

### Livelli di difficoltà

| Livello | Griglia | Navi | Dimensione navi | Siluri |
|---------|---------|------|-----------------|--------|
| 🟢 Facile | 8×8 | 4 | 4–5 | 20 |
| 🟡 Intermedio | 10×10 | 6 | 3–5 | 24 |
| 🔴 Difficile | 13×13 | 12 | 2–4 | 38 |

I parametri sono stati bilanciati mantenendo simili i rapporti *celle occupate / celle totali* e *siluri / celle totali* tra i vari livelli.

### Modalità

- **Casual** — accessibile a chiunque, anche senza registrazione: si sceglie la difficoltà e si gioca una partita singola.
- **Torneo** — riservata agli utenti loggati: un giocatore crea un torneo e riceve un **codice a 6 caratteri**; altri utenti possono unirsi con quel codice e affrontano la stessa configurazione di gioco. Le partite di torneo confluiscono nelle statistiche.

---

## ✨ Caratteristiche principali

- **Autenticazione sicura** con Passport, sessioni tramite cookie e password hashate con scrypt + salt.
- **Logica di gioco lato server**: generazione casuale delle navi (con margine di rispetto tra una nave e l'altra), valutazione dei colpi e conteggio dei siluri sono gestiti dal back-end.
- **Protezione anti-cheat**: il server non rivela mai la posizione delle navi al client. Durante la partita vengono inviate solo la dimensione di ogni nave e il numero di celle già colpite; le posizioni complete vengono comunicate **solo a nave affondata** o a partita conclusa (endpoint dedicato `/result`).
- **Validazione** delle richieste sia lato client sia lato server.
- **Pagina statistiche** pubblica: partite giocate, vinte, perse e percentuale di vittorie per ogni giocatore e livello di difficoltà.
- **Effetti animati** con Lottie per rendere più vivo il feedback dei colpi.

---

## 📁 Struttura del progetto

```
├── client/                 # Front-end React + Vite
│   ├── src/
│   │   ├── components/      # Componenti React (pagine, griglia, effetti, ...)
│   │   ├── API/Api.js       # Chiamate al back-end
│   │   ├── difficulties.js  # Configurazione difficoltà (lato client)
│   │   └── App.jsx          # Componente radice e definizione delle route
│   └── package.json
│
└── server/                 # Back-end Node + Express
    ├── index.js            # Server, route e configurazione (auth, cors, sessioni)
    ├── dao.js              # Data Access Object: query al database
    ├── gameLogic.js        # Logica di gioco (navi, colpi, siluri, difficoltà)
    ├── seedFinal.js        # Popolamento del database con dati di esempio
    ├── db/database.sqlite  # Database SQLite
    └── package.json
```

---

## 🚀 Installazione e avvio in locale

Servono **due terminali** (uno per il server, uno per il client). Assicurati di avere **Node.js** installato.

**1. Avvia il back-end:**
```bash
cd server
npm install
node index.js
```
Il server parte su `http://localhost:3001`.

**2. Avvia il front-end** (in un secondo terminale):
```bash
cd client
npm install
npm run dev
```
Il client è raggiungibile su `http://localhost:5173`.

> (Opzionale) Per rigenerare il database con i dati di esempio: `cd server && node seedFinal.js`

---

## 🔑 Credenziali di test

Il database include già alcuni utenti registrati per provare la modalità Torneo:

| Username | Password |
|----------|----------|
| `mario` | `MarioPass1!` |
| `luigi` | `LuigiPass2!` |
| `giacomo` | `GiacomoPass3!` |

---

## 🗄️ Struttura del database

- **`users`** — utenti registrati: `id`, `username`, `password` (hash), `salt`, `name`, `surname`
- **`games`** — partite: `id`, `difficulty`, `grid_size`, `status` (`ongoing`/`won`/`lost`), `user_id` (null se Casual), `tournament_id` (null se non in torneo)
- **`ships`** — navi di ogni partita: `id`, `size`, `orientation`, `start_row`, `start_col`, `game_id`
- **`shots`** — colpi sparati: `id`, `row`, `col`, `result` (`acqua`/`colpito`/`affondato`), `game_id`
- **`tournaments`** — tornei: `id`, `code` (codice condiviso univoco), `created_by`, `difficulty`, `grid_size`

---

## 🌐 Route del client

- `/` — pagina iniziale: per gli anonimi mostra la selezione difficoltà e l'avvio di una partita Casual; per gli utenti loggati reindirizza a `/tournament`
- `/login` — form di autenticazione
- `/game/:id` — pagina di gioco (griglia, siluri rimanenti, elenco navi, invio dei colpi)
- `/tournament` — creazione o partecipazione a un torneo (solo utenti loggati)
- `/statistics` — statistiche di gioco (accessibile a tutti)
- `*` — pagina 404