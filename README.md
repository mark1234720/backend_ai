# tiny-server

The smallest possible backend: a Node.js server with two JSON endpoints, zero dependencies.

## Endpoints

- `GET /api/health` → `{"status":"ok"}`
- `GET /api/greet?name=YourName` → `{"message":"Hello, YourName!"}` (defaults to `world` if no name is given)

## Run it

Requires Node.js (no `npm install` needed — it uses only Node's built-in `http` module).

```bash
node server.js
```

You should see:

```
Server running at http://localhost:3000
```

## Test it

**From curl:**

```bash
curl http://localhost:3000/api/health
curl "http://localhost:3000/api/greet?name=Mark"
```

**From your browser:**

Open [http://localhost:3000/api/health](http://localhost:3000/api/health) and
[http://localhost:3000/api/greet?name=Mark](http://localhost:3000/api/greet?name=Mark).

## Publish to GitHub

1. Create a new empty repo on GitHub (no README/gitignore — you already have them):
   ```bash
   gh repo create tiny-server --public --source=. --remote=origin
   ```
   (No `gh` CLI? Create the repo manually at github.com/new, then use the `git remote add` step below instead.)

2. If you didn't use `gh repo create`, initialize and push manually:
   ```bash
   git init
   git add .
   git commit -m "Smallest possible backend: two JSON endpoints"
   git branch -M main
   git remote add origin https://github.com/<your-username>/tiny-server.git
   git push -u origin main
   ```

That's it — your repo is public and the server runs with a single command.
