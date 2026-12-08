import fs from 'node:fs';
import { closeDb, getDbPath } from './connection.js';
import { ensureDatabaseReady } from './seed.js';

closeDb();

const dbPath = getDbPath();
for (const suffix of ['', '-wal', '-shm']) {
  const file = `${dbPath}${suffix}`;
  if (fs.existsSync(file)) {
    fs.unlinkSync(file);
  }
}

const counts = ensureDatabaseReady();
console.log('Database reset and seeded:', counts);
closeDb();
