import { existsSync, readFileSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const currentDir = dirname(fileURLToPath(import.meta.url));
const dbPath = resolve(currentDir, 'app.db');
const schemaPath = resolve(currentDir, 'schema.sql');
const seedPath = resolve(currentDir, 'seed.sql');

const shouldReset = process.argv.includes('--reset');

if (shouldReset && existsSync(dbPath)) {
  rmSync(dbPath);
}

const db = new DatabaseSync(dbPath);

try {
  const schemaSql = readFileSync(schemaPath, 'utf8');
  const seedSql = readFileSync(seedPath, 'utf8');

  db.exec(schemaSql);
  db.exec(seedSql);

  const tables = db
    .prepare(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name"
    )
    .all();

  console.log(`Banco SQLite inicializado em: ${dbPath}`);
  for (const table of tables) {
    const row = db.prepare(`SELECT COUNT(*) AS total FROM "${table.name}"`).get();
    console.log(`- Tabela ${table.name}: ${row.total} registro(s)`);
  }
} finally {
  db.close();
}
