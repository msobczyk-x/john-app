import { openDatabaseSync, type SQLiteDatabase } from 'expo-sqlite';

/** Append-only migrations; the index + 1 is the schema version stored in user_version. */
const MIGRATIONS: string[] = [
  `CREATE TABLE monitor_events (
     id TEXT PRIMARY KEY NOT NULL,
     activity_name TEXT NOT NULL,
     event_type TEXT NOT NULL,
     event_name TEXT,
     ts INTEGER NOT NULL
   );
   CREATE INDEX monitor_events_ts ON monitor_events (ts);
   CREATE TABLE shield_interactions (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     button TEXT NOT NULL,
     target_handle TEXT,
     target_type TEXT,
     activity_name TEXT,
     ts INTEGER NOT NULL,
     handled INTEGER NOT NULL DEFAULT 0,
     UNIQUE (ts, button, target_handle)
   );
   CREATE INDEX shield_interactions_ts ON shield_interactions (ts);
   CREATE TABLE unlocks (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     group_id TEXT NOT NULL,
     mode TEXT NOT NULL,
     kind TEXT NOT NULL,
     intention TEXT,
     ts INTEGER NOT NULL
   );
   CREATE INDEX unlocks_ts ON unlocks (ts);`,
  `CREATE TABLE enforcement_gaps (
     from_ts INTEGER PRIMARY KEY NOT NULL,
     to_ts INTEGER,
     reason TEXT NOT NULL
   );`,
  `CREATE TABLE purchases (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     item_id TEXT NOT NULL,
     currency TEXT NOT NULL,
     price INTEGER NOT NULL,
     ts INTEGER NOT NULL
   );`,
  `CREATE TABLE app_sessions (
     start_ts INTEGER PRIMARY KEY NOT NULL,
     end_ts INTEGER NOT NULL
   );`,
];

let instance: SQLiteDatabase | null = null;

export function db(): SQLiteDatabase {
  if (instance) return instance;
  instance = openDatabaseSync('screen-time.db');
  instance.execSync('PRAGMA journal_mode = WAL;');
  migrate(instance);
  return instance;
}

function migrate(database: SQLiteDatabase) {
  const row = database.getFirstSync<{ user_version: number }>('PRAGMA user_version');
  const current = row?.user_version ?? 0;
  for (let v = current; v < MIGRATIONS.length; v++) {
    database.withTransactionSync(() => {
      database.execSync(MIGRATIONS[v]);
      database.execSync(`PRAGMA user_version = ${v + 1}`);
    });
  }
}
