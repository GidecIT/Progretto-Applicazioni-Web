// server/vacuum.js  (esegui con:  cd server ; node vacuum.js  ; poi puoi cancellarlo)
import sqlite3 from 'sqlite3';
const db = new sqlite3.Database('./db/database.sqlite');
db.run('VACUUM', (err) => {
  if (err) console.error(err);
  else console.log('VACUUM completato');
  db.close();
});