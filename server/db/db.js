import sqlite3 from 'sqlite3';

//apre o crea il file database dedicato
const db = new sqlite3.Database('./db/database.sqlite', (err) => {
  if (err) {
    console.error('Errore apertura DB:', err);
    throw err;
  }
  console.log('Database connesso correttamente');
});

export default db;