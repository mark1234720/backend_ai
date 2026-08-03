// db.js — the storage layer.
//
// This file is the only thing that knows tasks live in SQLite. server.js
// just calls these prepared statements and gets rows back — same shape
// of work it would have done against an in-memory array.

const Database = require('better-sqlite3');
const path = require('path');

// Opening a file that doesn't exist yet CREATES it — this line is Stage 0's
// "database is automatically created if missing" requirement.
const db = new Database(path.join(__dirname, 'tasks.db'));
db.pragma('journal_mode = WAL');

// Create the table if it doesn't already exist.
db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id    INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    done  INTEGER NOT NULL DEFAULT 0
  );
`);

// Index for the search/filter extras — cheap to have even if you never use them.
db.exec(`CREATE INDEX IF NOT EXISTS idx_tasks_title ON tasks(title);`);

// Seed three example tasks — but ONLY the first time the table is empty.
// Wrapped in a transaction (stretch goal: all 3 inserts succeed or none do).
const seedIfEmpty = db.transaction(() => {
  const { count } = db.prepare('SELECT COUNT(*) AS count FROM tasks').get();
  if (count === 0) {
    const insert = db.prepare('INSERT INTO tasks (title, done) VALUES (?, ?)');
    insert.run('Buy milk', 0);
    insert.run('Read a chapter of a book', 0);
    insert.run('Walk the dog', 1);
  }
});
seedIfEmpty();

module.exports = db;
