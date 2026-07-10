import express from "express";
import morgan from "morgan";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { check, validationResult } from "express-validator";
import session from "express-session";
import cors from "cors";
import {
  getAllStatistics,
  getUser,
  getShips,
  getShots,
  createShip,
  createGame,
  getGame,
  createShot,
  updateGameStatus,
  createTournament,
  getTournamentByCode,
  getFirstGameByTournamentId,
  getTournamentById,
  getUserGameInTournament,
  deleteGameCascade,
} from "./dao.js";
import {
  generateShipSizes,
  placeShips,
  DIFFICULTY_CONFIG,
  evaluateShot,
  allShipsSunk,
  getTorpedoesRemaining,
  generateTournamentCode,
} from "./gameLogic.js";

// init
const app = express();
const port = 3001;

// middleware base
app.use(express.json());
app.use(morgan("dev"));

// 1. CONFIGURAZIONE PASSPORT STRATEGY
passport.use(
  new LocalStrategy(async function verify(username, password, cb) {
    try {
      const utente = await getUser(username, password);
      if (!utente) return cb(null, false, "Username o password errati.");
      return cb(null, utente);
    } catch (err) {
      return cb(err);
    }
  }),
);

//salvo nella sessione dopo un login riuscito l'intero oggetto user (senza pass)
passport.serializeUser(function (user, cb) {
  cb(null, user);
});

//ad ogni richiesta successiva, Passport legge cosa avevo salvato in sessione (user) e lo "ricostruisce" per popolare req.user
passport.deserializeUser(function (user, cb) {
  return cb(null, user);
});

const isLoggedIn = (req, res, next) => {//middleware che posso agganciare
  if (req.isAuthenticated()) return next(); //req.isAuthenticated() è un metodo passport ed è true se l'utente ha sessione valida e nel caso next altrimetni 401
  return res.status(401).json({ error: "Non autorizzato" });
};

// 
app.use(
  session({
    secret: "giacomo_de_cesare_esame_battaglia_navale",//chiave per firmare il cookie
    resave: false, //evita di risalvare la sessione ad ogni richiesta se non è cambiata nulla
    saveUninitialized: false, //evita di creare sessione per persone senza login
  }),
);
app.use(passport.authenticate("session"));
//dice a Passport di controllare, ad ogni richiesta, se esiste un cookie di sessione valido, e in tal caso popolare req.user automaticamente

const corsOptions = {
  origin: "http://localhost:5173",
  optionsSuccessStatus: 200, 
  exposedHeaders: ["WWW-Authenticate"],
  credentials: true,
};
app.use(cors(corsOptions));


// POST /api/sessions
app.post("/api/sessions", passport.authenticate("local"), function (req, res) {
  return res.status(201).json(req.user);
});
//authetincate è middleware che intercetta la richiesta e prende username e passowrd da req.body e li passa a LocalStrategy (sopra)
//se autenticazione va a buon fine popola req.user altrimetni passport fa errore

// GET /api/sessions/current
app.get("/api/sessions/current", (req, res) => {
  if (req.isAuthenticated()) {
    res.json(req.user);
  } else res.status(401).json({ error: "Not authenticated" });
});

// DELETE /api/session/current
//req.logout distrugge la sesssione corrente
app.delete("/api/sessions/current", (req, res) => {
  req.logout(() => {
    res.end();
  });
});


app.post(
  "/api/games",
  [check("difficulty").notEmpty().isIn(["easy", "medium", "hard"])],//tramite passport validator verifichiamo se difficoltà nelle 3 valide
  async (req, res) => {
    const errors = validationResult(req);//raccoglie dati dal check se trova errori di validazione li mette in errors e restituisce 422 ovvero il codice di dati non validi
    if (!errors.isEmpty()) {
      return res.status(422).json({ errors: errors.array() });
    }

    const { difficulty } = req.body;//estra difficulty

    if (req.isAuthenticated()) { //blocco la route per utenti già loggati
      return res
        .status(403)
        .json({
          error:
            "Un utente autenticato non può giocare in modalità casual. Fai logout prima.",
        });
    }

    try {
      const config = DIFFICULTY_CONFIG[difficulty]; //recupera configurazione
      const shipSizes = generateShipSizes(difficulty); //genera dimensioni delle navi
      const ships = placeShips(config.gridSize, shipSizes); //piazza le navi
      const gameId = await createGame(difficulty, config.gridSize, null, null); //crea la partita

      for (const ship of ships) {//crea le navi della partita
        await createShip(
          gameId,
          ship.size,
          ship.orientation,
          ship.start_row,
          ship.start_col,
        );
      }

      res.status(201).json({//risponde con i dati essenziali (senza la posizione delle navi)
        id: gameId,
        difficulty,
        gridSize: config.gridSize,
        torpedoes: config.torpedoes,
        status: "ongoing",
        ships: ships.map((s) => ({ size: s.size })),
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Errore nella creazione della partita" });
    }
  },
);


//GET /api/games/:id
app.get("/api/games/:id", async (req, res) => {
  try {
    const gameId = req.params.id; //salvo id dal URL

    const game = await getGame(gameId);
    if (!game) return res.status(404).json({ error: "Partita non trovata" });//se partita non esiste 404

    if (
      game.user_id !== null &&
      (!req.isAuthenticated() || req.user.id !== game.user_id)
    ) {
      return res
        .status(403)
        .json({ error: "Non sei autorizzato ad accedere a questa partita." });
    }
    //se la partita è di un utente specifico allora chi fa la richiesta deve essere autenticato e proprio lui

    const shots = await getShots(gameId);
    const ships = await getShips(gameId, shots);//riusa shots per evitare duplicazioni
    const torpedoesRemaining = getTorpedoesRemaining(game.difficulty, shots);

    let tournamentCode = null;
    if (game.tournament_id) {//se la partita è di un torneo recupera il codice in modo da mostrarlo n
      const tournament = await getTournamentById(game.tournament_id);
      tournamentCode = tournament ? tournament.code : null;
    }

    /*per ogni nave decide cosa mostrare:
      se affondata: include anche posizione/orientamento
      altimenti solo dimensione e progresso */
    const shipsView = ships.map((s) => {
      const sunk = s.cells_hit === s.size;
      return sunk
        ? {
            id: s.id,
            size: s.size,
            cells_hit: s.cells_hit,
            sunk,
            orientation: s.orientation,
            start_row: s.start_row,
            start_col: s.start_col,
          }
        : { id: s.id, size: s.size, cells_hit: s.cells_hit, sunk };
    });

    //restituisco ciò che serve al client
    res.json({
      id: game.id,
      difficulty: game.difficulty,
      gridSize: game.grid_size,
      status: game.status,
      torpedoesRemaining,
      tournamentCode,
      shots,
      ships: shipsView,
    });
  } catch {
    res.status(500).end();
  }
});

app.post(
  "/api/games/:id/shots",
  [
    check("row").notEmpty().isInt({ min: 0 }), //valido row e col
    check("col").notEmpty().isInt({ min: 0 }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ errors: errors.array() });
    }

    const { row, col } = req.body;//estree coordinate dal bodt
    const gameId = req.params.id;//estrae id dal URL

    try {
      const game = await getGame(gameId);
      if (!game) return res.status(404).json({ error: "Partita non trovata" });
      if (
        game.user_id !== null &&
        (!req.isAuthenticated() || req.user.id !== game.user_id)
      ) {
        return res.status(403).json({ error: "Non autorizzato" });
      }

      if (game.status !== "ongoing") {
        return res.status(400).json({ error: "Partita già terminata" });
      }

      // verifica che le coordinate siano dentro la griglia
      if (row >= game.grid_size || col >= game.grid_size) {
        return res
          .status(400)
          .json({ error: "Coordinate fuori dalla griglia" });
      }

      // prendi i colpi già effettuati (un'unica lettura, riusata sotto)
      const shots = await getShots(gameId);

      // verifica che la cella non sia già stata colpita
      const alreadyShot = shots.some((s) => s.row === row && s.col === col);
      if (alreadyShot) {
        return res.status(400).json({ error: "Cella già colpita" });
      }

      // prendi le navi (riusa 'shots' già letto)
      const ships = await getShips(gameId, shots);

      const result = evaluateShot(ships, row, col);//valuta il colpo da game logic

      await createShot(gameId, row, col, result);//salva il colpo

      const updatedShots = [...shots, { row, col, result, game_id: gameId }];
      //aggiorna la memoria per essere più efficiente visto che rispetto a prima è cambiato solo 1
      const updatedShips = await getShips(gameId, updatedShots);

      const won = allShipsSunk(updatedShips);//controlla se tutte le navi sono state affondate (gameLogic) partita vinta
      const torpedoesRemaining = getTorpedoesRemaining(
        game.difficulty,
        updatedShots,
      ); //quanti siluri restano

      let newStatus = "ongoing";
      if (won) {
        newStatus = "won";//Se vinta aggiorna lo status a won
        await updateGameStatus(gameId, "won");
      } else if (torpedoesRemaining <= 0) {//se siuluri a 0 mette lost altrimenti rimane ongoing
        newStatus = "lost";
        await updateGameStatus(gameId, "lost");
      }

      res.status(201).json({ result, status: newStatus, torpedoesRemaining });//risponde con l'esito essenziale minimo del colpo
    } catch (err) {
      console.error(err);
      res.status(500).end();
    }
  },
);

//GET /api/games/:id/result
//restituisce tutto
app.get("/api/games/:id/result", async (req, res) => {
  try {
    const gameId = req.params.id;

    const game = await getGame(gameId);
    if (!game) return res.status(404).json({ error: "Partita non trovata" });

    if (
      game.user_id !== null &&
      (!req.isAuthenticated() || req.user.id !== game.user_id)
    ) {
      return res
        .status(403)
        .json({ error: "Non sei autorizzato ad accedere a questa partita." });
    }

    if (game.status === "ongoing") { //unica riga molto diversa da api/games/:id
      return res.status(403).json({ error: "Partita ancora in corso" });
    }

    const shots = await getShots(gameId);
    const ships = await getShips(gameId, shots);
    const torpedoesRemaining = getTorpedoesRemaining(game.difficulty, shots);

    const shipsView = ships.map((s) => ({ //posizione inclusa sempre
      id: s.id,
      size: s.size,
      cells_hit: s.cells_hit,
      sunk: s.cells_hit === s.size,
      orientation: s.orientation,
      start_row: s.start_row,
      start_col: s.start_col,
    }));

    // costruisco la risposta PRIMA di un'eventuale cancellazione
    const response = {
      id: game.id,
      difficulty: game.difficulty,
      gridSize: game.grid_size,
      status: game.status,
      torpedoesRemaining,
      shots,
      ships: shipsView,
    };

    // partita casual (anonima): niente risultato salvato -> la elimino ora che
    // ho già letto tutto e il client sta per ricevere la disposizione finale.
    // Le partite di torneo (user_id valorizzato) NON si toccano: servono alle statistiche.
    if (game.user_id === null) {
      await deleteGameCascade(gameId);
    }

    res.json(response);
  } catch {
    res.status(500).end();
  }
});

// POST /api/tournaments 
//Solo utenti loggati possono creare un torneo
app.post(
  "/api/tournaments",
  isLoggedIn, 
  [check("difficulty").notEmpty().isIn(["easy", "medium", "hard"])],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(422).json({ errors: errors.array() });

    const { difficulty } = req.body;
    const userId = req.user.id;

    try {
      // genera codice casuale
      let code;
      let attempts = 0;
      do {
        code = generateTournamentCode();
        attempts++;
      } while ((await getTournamentByCode(code)) && attempts < 100);//se il codice esiste già riprova per 100 volte

      // piazza le navi e crea la prima partita
      const config = DIFFICULTY_CONFIG[difficulty];

      const shipSizes = generateShipSizes(difficulty);
      const ships = placeShips(config.gridSize, shipSizes);
      const tournamentId = await createTournament(
        code,
        difficulty,
        config.gridSize,
        userId,
      );
      const gameId = await createGame(
        difficulty,
        config.gridSize,
        userId,
        tournamentId,
      );

      for (const ship of ships) {
        await createShip(
          gameId,
          ship.size,
          ship.orientation,
          ship.start_row,
          ship.start_col,
        );
      }

      res.status(201).json({
        code,
        tournamentId,
        gameId,
        difficulty,
        gridSize: config.gridSize,
        torpedoes: config.torpedoes,
        ships: ships.map((s) => ({ size: s.size })),
      });
    } catch (err) {
      console.error(err);
      res.status(500).end();
    }
  },
);

// POST /api/tournaments/:code/games — unisciti al torneo
app.post("/api/tournaments/:code/games", isLoggedIn, async (req, res) => {
  try {
    const tournament = await getTournamentByCode(req.params.code);//cerca il torneo dal codice
    if (!tournament)
      return res.status(404).json({ error: "Torneo non trovato" });

    // l'utente ha già una partita in questo torneo? riportalo lì invece di crearne una nuova
    const existingGame = await getUserGameInTournament(
      req.user.id,
      tournament.id,
    );
    if (existingGame) {
      const config = DIFFICULTY_CONFIG[existingGame.difficulty];
      return res.status(200).json({
        gameId: existingGame.id,
        difficulty: existingGame.difficulty,
        gridSize: existingGame.grid_size,
        torpedoes: config.torpedoes,
        alreadyJoined: true,
      });
    }

    // prendi la partita di riferimento per copiare navi e configurazione
    const refGame = await getFirstGameByTournamentId(tournament.id);//prendo la prima per sicurezza
    const refShips = await getShips(refGame.id, []);

    const gameId = await createGame( //crea una nuova partita con queste difficoltà
      refGame.difficulty,
      refGame.grid_size,
      req.user.id,
      tournament.id,
    );

    for (const ship of refShips) {
      await createShip(
        gameId,
        ship.size,
        ship.orientation,
        ship.start_row,
        ship.start_col,
      );
    }

    const config = DIFFICULTY_CONFIG[refGame.difficulty];

    res.status(201).json({
      gameId,
      difficulty: refGame.difficulty,
      gridSize: refGame.grid_size,
      torpedoes: config.torpedoes,
      ships: refShips.map((s) => ({ size: s.size })),
    });
  } catch (err) {
    console.error(err);
    res.status(500).end();
  }
});


app.get("/api/statistics", async (req, res) => {
  try {
    const stats = await getAllStatistics();
    res.json(stats);
  } catch (err) {
    console.error(err);
    res.status(500).end();
  }
});

app.listen(port, () => {
  console.log(`Server in ascolto su http://localhost:${port}`);
});