// Creates a consistent SQLite snapshot of the live database (safe while the app is running).
// Usage: node scripts/backup-db.mjs [destination-dir]
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const source = path.resolve(process.env.DATABASE_PATH || "./data/clinic.db");
const destDir = path.resolve(process.argv[2] || "./backups");

if (!fs.existsSync(source)) {
  console.error(`Database not found: ${source}`);
  process.exit(1);
}

fs.mkdirSync(destDir, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const target = path.join(destDir, `clinic-${stamp}.db`);

const db = new DatabaseSync(source, { readOnly: true });
db.exec(`VACUUM INTO '${target.replace(/'/g, "''")}'`);
db.close();

console.log(`Backup written: ${target}`);
