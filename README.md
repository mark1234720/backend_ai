# backend_ai — Task CRUD API (SQLite-backed)

A small Express API for managing a task list. Started as a two-endpoint
warm-up server (`/api/health`, `/api/greet`), then grew into a full CRUD API
for tasks — first backed by an in-memory array, now backed by a real
SQLite database so data survives a server restart.

## Why SQLite

SQLite needs no separate database server to install or run — the entire
database is one file (`tasks.db`) that gets created automatically the
first time the app runs. That makes it the right fit for a small project
like this: zero setup, zero config, and the API code barely changes
compared to reading/writing an in-memory array. When this project ever
needs to run against multiple servers at once, that's the point where
you'd reach for Postgres or MySQL instead.

## Where the database lives

`tasks.db` is created in the project root the first time you run the
server. It is git-ignored (see `.gitignore`), so every fresh clone starts
with an empty database and reseeds automatically — nothing to set up by
hand.

## How to run it

```bash
npm install
npm start
```

The server listens on `http://localhost:3000`. On first run it creates
`tasks.db`, creates the `tasks` table, and seeds three example tasks. On
every later run, it reuses the same file and does **not** duplicate the
seed data.

## Endpoints

| Method | Path          | Description                          |
|--------|---------------|---------------------------------------|
| GET    | `/tasks`      | List all tasks (supports `?search=`, `?done=true\|false`, `?sort=title`) |
| GET    | `/tasks/:id`  | Get one task, or `404` if unknown     |
| POST   | `/tasks`      | Create a task, `400` if title missing |
| PUT    | `/tasks/:id`  | Update a task, `404` if unknown       |
| DELETE | `/tasks/:id`  | Delete a task, `204` on success       |
| GET    | `/stats`      | `{ total, completed, pending }`, computed in SQL |
| GET    | `/api/health` | Warm-up health check                  |
| GET    | `/api/greet`  | Warm-up greeting endpoint              |

None of the task endpoints' request/response shapes changed when the
storage moved from memory to SQLite — that separation is the whole point
of this assignment.

## Exploring the database by hand (Stage 4)

Opened `tasks.db` in [DB Browser for SQLite](https://sqlitebrowser.org/)
and ran queries directly against it, for example:

```sql
SELECT * FROM tasks WHERE done = 1;
```

This returned only the seeded "Walk the dog" row (the one example task
marked done on seed). Calling `GET /tasks` from the running API
immediately reflected any change made this way — API and DB Browser read
the same file, so there's no syncing step, just one source of truth.

*(Screenshot of DB Browser open on `tasks.db` goes here.)*

## Notes

- All queries use parameterized placeholders (`?`) — no user input is ever
  glued into a SQL string.
- The three-row seed runs inside a transaction, so it's all-or-nothing.
- An index on `tasks(title)` backs the `?search=` and `?sort=title` extras.
