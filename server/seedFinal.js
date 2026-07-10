// Cancella TUTTI i dati del database e crea 3 utenti registrati,
// ciascuno con una password diversa, hashata con scrypt + salt
// (stesso identico meccanismo di dao.js -> getUser).
//
// USO (una tantum, con il server spento, dalla cartella server/):
//   cd server
//   node seedFinal.js
//
// ATTENZIONE: questo script CANCELLA irreversibilmente tutti i dati esistenti nel database.

import crypto from 'crypto';
import db from './db/db.js';

const run = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve(this.lastID);
    });
  });

const clearDatabase = async () => {
  await run('DELETE FROM shots');
  await run('DELETE FROM ships');
  await run('DELETE FROM games');
  await run('DELETE FROM tournaments');
  await run('DELETE FROM users');
  await run("DELETE FROM sqlite_sequence WHERE name IN ('shots','ships','games','tournaments','users')");
  console.log('Database ripulito.');
};

const createUser = async (username, password, name, surname) => {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 16).toString('hex');
  const id = await run(
    'INSERT INTO users (username, password, salt, name, surname) VALUES (?, ?, ?, ?, ?)',
    [username, hash, salt, name, surname]
  );
  console.log(`Creato utente '${username}' (id ${id}), password: '${password}'`);
  return id;
};

const main = async () => {
  await clearDatabase();

  await createUser('mario', 'MarioPass1!', 'Mario', 'Rossi');
  await createUser('luigi', 'LuigiPass2!', 'Luigi', 'Verdi');
  await createUser('giacomo', 'GiacomoPass3!', 'Giacomo', 'Bianchi');

  console.log('\nSeed completato con successo.');
  db.close();
};

main().catch(err => {
  console.error('Errore nel seed:', err);
  db.close();
});