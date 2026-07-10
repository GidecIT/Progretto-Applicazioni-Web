import crypto from "crypto";
import db from "./db/db.js";

import { calculateCellsHit } from "./gameLogic.js";

//UTENTEI

export const getUser = (username, password) => {
  //riceve username e password dal login
  return new Promise((resolve, reject) => {
    const sql = "SELECT * FROM users WHERE username = ?";
    db.get(sql, [username], (err, row) => {
      if (err) {
        reject(err);
      } else if (row === undefined) {
        resolve(false); //se non viene trovato un utente con quel nome risolve con false
      } else {
        const user = {
          //se l'utente esiste costruisce un oggetto con i campi dell'utente pubblici
          id: row.id,
          username: row.username,
          name: row.name,
          surname: row.surname,
        };

        crypto.scrypt(password, row.salt, 16, function (err, hashedPassword) {
          //hash
          if (err) reject(err);
          if (
            !crypto.timingSafeEqual(
              Buffer.from(row.password, "hex"),
              hashedPassword,
            )
          )
            resolve(false);
          else resolve(user);
        });
      }
    });
  });
};

//PARTITE

export const deleteGameCascade = (gameId) => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run("DELETE FROM shots WHERE game_id = ?", [gameId]);
      db.run("DELETE FROM ships WHERE game_id = ?", [gameId]);
      db.run("DELETE FROM games WHERE id = ?", [gameId], (err) => {
        if (err) reject(err); else resolve();
      });
    });
  });
};

//esegue una query che modifica il DB, status impostato direttamente ad ongoing (la partita nasce sempre in corso)
export const createGame = (difficulty, gridSize, userId, tournamentId) => {
  return new Promise((resolve, reject) => {
    const sql =
      "INSERT INTO games (difficulty, grid_size, status, user_id, tournament_id) VALUES (?, ?, ?, ?, ?)";
    db.run(
      sql,
      [difficulty, gridSize, "ongoing", userId, tournamentId],
      function (err) {
        if (err) reject(err);
        else resolve(this.lastID); //non usiamo arrow cosi da poter usare lastID in quanto le arrow non hanno il this  e restituiamo ID
      },
    );
  });
};

//restituisce la partita con quel id
export const getGame = (id) => {
  return new Promise((resolve, reject) => {
    db.get("SELECT * FROM games WHERE id = ?", [id], (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

//aggiorna lo status di una partita esistente
export const updateGameStatus = (id, status) => {
  return new Promise((resolve, reject) => {
    db.run("UPDATE games SET status = ? WHERE id = ?", [status, id], (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
};

//NAVI

export const createShip = (
  gameId,
  shipSize,
  orientation,
  rowStart,
  colStart,
) => {
  return new Promise((resolve, reject) => {
    const sql =
      "INSERT INTO ships (size, orientation, start_row, start_col, game_id) VALUES (?, ?, ?, ?, ?)";
    db.run(
      sql,
      [shipSize, orientation, rowStart, colStart, gameId],
      function (err) {
        if (err) reject(err);
        else resolve(this.lastID);
      },
    );
  });
};

export const createShot = (gameId, row, col, result) => {
  return new Promise((resolve, reject) => {
    db.run(
      "INSERT INTO shots (game_id, row, col, result) VALUES (?, ?, ?, ?)",
      [gameId, row, col, result],
      function (err) {
        if (err) reject(err);
        else resolve(this.lastID);
      },
    );
  });
};

export const getShots = (gameId) => {
  return new Promise((resolve, reject) => {
    db.all("SELECT * FROM shots WHERE game_id = ?", [gameId], (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

/*nella rotta dello sparo in index: 
cells_hit di ogni nave, senza fare nessuna query aggiuntiva */
export const getShips = (gameId, shotsOverride = null) => {
  return new Promise((resolve, reject) => {
    db.all("SELECT * FROM ships WHERE game_id = ?", [gameId], (err, ships) => {
      if (err) {
        reject(err);
        return;
      }
      //per evitare  query ridondante al database
      if (shotsOverride) {
        //ho già dei colpi?
        resolve(
          ships.map((ship) => ({
            //se si uso quei colpi per calcolare cells_hit di ogni nave, senza fare nessuna query aggiuntiva
            ...ship,
            cells_hit: calculateCellsHit(ship, shotsOverride),
          })),
        );
        return;
      }

      db.all(
        //Se nessuno mi ha passato i colpi, li recupero
        "SELECT * FROM shots WHERE game_id = ?",
        [gameId],
        (err, shots) => {
          if (err) {
            reject(err);
            return;
          }
          resolve(
            ships.map((ship) => ({
              ...ship,
              cells_hit: calculateCellsHit(ship, shots),
            })),
          );
        },
      );
    });
  });
};

//TORNEI

export const createTournament = (code, difficulty, gridSize, createdBy) => {
  return new Promise((resolve, reject) => {
    db.run(
      "INSERT INTO tournaments (code, difficulty, grid_size, created_by) VALUES (?, ?, ?, ?)",
      [code, difficulty, gridSize, createdBy],
      function (err) {
        if (err) reject(err);
        else resolve(this.lastID);
      },
    );
  });
};

export const getTournamentByCode = (code) => {
  return new Promise((resolve, reject) => {
    db.get("SELECT * FROM tournaments WHERE code = ?", [code], (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

export const getTournamentById = (id) => {
  return new Promise((resolve, reject) => {
    db.get("SELECT * FROM tournaments WHERE id = ?", [id], (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

export const getFirstGameByTournamentId = (tournamentId) => {
  return new Promise((resolve, reject) => {
    db.get(
      "SELECT * FROM games WHERE tournament_id = ? ORDER BY id ASC LIMIT 1",
      [tournamentId],
      (err, row) => {
        if (err) reject(err);
        else resolve(row);
      },
    );
  });
};

//recupera la prima partita del torneo, per sicurezza uso la prima
export const getUserGameInTournament = (userId, tournamentId) => {
  return new Promise((resolve, reject) => {
    db.get(
      "SELECT * FROM games WHERE user_id = ? AND tournament_id = ?",
      [userId, tournamentId],
      (err, row) => {
        if (err) reject(err);
        else resolve(row);
      },
    );
  });
};

//STATISTICHE

export const getAllStatistics = () => {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT 
        u.username,
        g.difficulty,
        COUNT(*) as total,
        SUM(CASE WHEN g.status = 'won' THEN 1 ELSE 0 END) as won,
        SUM(CASE WHEN g.status = 'lost' THEN 1 ELSE 0 END) as lost
      FROM games g
      JOIN users u ON g.user_id = u.id
      WHERE g.status != 'ongoing'
      GROUP BY u.id, g.difficulty
    `;
    db.all(sql, [], (err, rows) => {
      if (err) reject(err);
      else
        resolve(
          rows.map((r) => ({
            username: r.username,
            difficulty: r.difficulty,
            total: r.total,
            won: r.won,
            lost: r.lost,
            winPercentage: Math.round((r.won / r.total) * 100),
          })),
        );
    });
  });
};
