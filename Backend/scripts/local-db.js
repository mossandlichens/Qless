// Runs a local PostgreSQL 16 for development without Docker or a system install.
// Data lives in Backend/.pgdata. Stop with Ctrl+C.
import fs from 'node:fs';
import path from 'node:path';
import EmbeddedPostgres from 'embedded-postgres';

const databaseDir = path.resolve(import.meta.dirname, '../.pgdata');
const isNew = !fs.existsSync(path.join(databaseDir, 'PG_VERSION'));

const pg = new EmbeddedPostgres({
  databaseDir,
  user: 'qless',
  password: 'qless',
  port: 5432,
  persistent: true,
});

if (isNew) await pg.initialise();
await pg.start();
if (isNew) await pg.createDatabase('qless');
console.log('PostgreSQL ready on localhost:5432 (db: qless, user: qless)');

const stop = async () => {
  await pg.stop();
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
