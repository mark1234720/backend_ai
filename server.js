const express = require('express');
const db = require('./db');

const app = express();
app.use(express.json());

const PORT = 3000;

// ---------------------------------------------------------------
// Original warm-up routes — kept as-is, no reason to remove them.
// ---------------------------------------------------------------
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.get('/api/greet', (req, res) => {
  const name = req.query.name || 'world';
  res.status(200).json({ message: `Hello, ${name}!` });
});

// ---------------------------------------------------------------
// Task CRUD API — backed by SQLite (tasks.db) via db.js.
// ---------------------------------------------------------------

// SQLite stores booleans as 0/1 — convert on the way out so clients
// always see true/false, same as they would from an in-memory array.
function serializeTask(row) {
  return { id: row.id, title: row.title, done: Boolean(row.done) };
}

// GET /tasks — with optional extras: ?search=, ?done=, ?sort=title
app.get('/tasks', (req, res) => {
  const { search, done, sort } = req.query;

  let query = 'SELECT * FROM tasks WHERE 1=1';
  const params = [];

  if (search) {
    query += ' AND title LIKE ?';
    params.push(`%${search}%`);
  }

  if (done === 'true' || done === 'false') {
    query += ' AND done = ?';
    params.push(done === 'true' ? 1 : 0);
  }

  query += sort === 'title' ? ' ORDER BY title ASC' : ' ORDER BY id ASC';

  const rows = db.prepare(query).all(...params);
  res.status(200).json(rows.map(serializeTask));
});

// GET /tasks/:id
app.get('/tasks/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Task not found' });
  res.status(200).json(serializeTask(row));
});

// POST /tasks
app.post('/tasks', (req, res) => {
  const { title } = req.body || {};

  if (!title || typeof title !== 'string' || !title.trim()) {
    return res.status(400).json({ error: 'Title is required' });
  }

  const info = db
    .prepare('INSERT INTO tasks (title, done) VALUES (?, ?)')
    .run(title.trim(), 0);

  const newTask = db.prepare('SELECT * FROM tasks WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json(serializeTask(newTask));
});

// PUT /tasks/:id
app.put('/tasks/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Task not found' });

  const { title, done } = req.body || {};

  if (title !== undefined && (typeof title !== 'string' || !title.trim())) {
    return res.status(400).json({ error: 'Title must be a non-empty string' });
  }
  if (done !== undefined && typeof done !== 'boolean') {
    return res.status(400).json({ error: 'Done must be a boolean' });
  }

  const newTitle = title !== undefined ? title.trim() : existing.title;
  const newDone = done !== undefined ? (done ? 1 : 0) : existing.done;

  db.prepare('UPDATE tasks SET title = ?, done = ? WHERE id = ?')
    .run(newTitle, newDone, req.params.id);

  const updated = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);
  res.status(200).json(serializeTask(updated));
});

// DELETE /tasks/:id
app.delete('/tasks/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Task not found' });

  db.prepare('DELETE FROM tasks WHERE id = ?').run(req.params.id);
  res.status(204).send();
});

// GET /stats — optional extra, computed in SQL rather than in JS
app.get('/stats', (req, res) => {
  const { total } = db.prepare('SELECT COUNT(*) AS total FROM tasks').get();
  const { completed } = db.prepare('SELECT COUNT(*) AS completed FROM tasks WHERE done = 1').get();
  res.status(200).json({ total, completed, pending: total - completed });
});

app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
