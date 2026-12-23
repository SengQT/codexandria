# How to use Docker

Docker puts your app and everything it needs into one package, called an image. The image runs the same way on your computer, on a friend's computer and on a server. It ends "but it works on my computer".

## What you need

| System | Install | Cost |
|---|---|---|
| Linux | Docker Engine and the Compose plugin | Free |
| Windows or Mac | Docker Desktop | Free for personal use, learning, and companies with fewer than 250 people and less than US$10 million a year |

Larger companies and government offices pay for Docker Desktop. Checked December 2026.

You do not always need Docker. Many hosts run a Node.js or Python app straight from GitHub. Use Docker when your app needs a database or other programs next to it, or when the host asks for an image.

## The words

| Word | Meaning | Like |
|---|---|---|
| Dockerfile | The steps to make an image | A recipe |
| Image | The finished package. It does not change | A frozen meal |
| Container | An image that is running | The meal on the table |
| Volume | A place for data that must stay | The fridge |
| Port | A door from your computer into the container | A door |
| Compose | One file that starts several containers together | The whole menu |

**A container forgets.** Files written inside it are gone when it is removed. Only volumes stay.

## How the parts talk

1. `docker build` reads the `Dockerfile` and makes an image.
2. `docker run` starts a container from the image.
3. Your browser opens `localhost:3000`. Docker sends that to port 3000 in the container.
4. With Compose, the containers share a private network. The app finds the database by its name, `db`, not `localhost`. Inside a container, `localhost` means that container itself.

## Folders

**Hover over a name** to see what it is for. **Click it** to see the code.

- [`src/index.js`](#srcindexjs "Can contain: your app. Not here: anything about Docker. It must also run without it.")
- [`Dockerfile`](#dockerfile "Can contain: the steps to make the image. Not here: passwords. Everyone with the image can read them.")
- [`.dockerignore`](#dockerignore "Can contain: files that must not go into the image, such as .env. Not here: files the app needs.")
- [`compose.yaml`](#composeyaml "Can contain: which containers run together. Not here: passwords. Read them from .env.")
- [`.env`](#env "Can contain: the database password. Not here: anything you put on GitHub.")
- [`package.json`](../files/package-json.md "Can contain: package names and commands. Not here: passwords.")

## The example

A page that counts visits and keeps the number in a PostgreSQL database.

```sh
mkdir my-counter
cd my-counter
npm init -y
npm pkg set type=module
npm install express pg
mkdir src
```

### `src/index.js`

```js
import express from 'express'
import pg from 'pg'

const pool = new pg.Pool({
  host: process.env.DB_HOST,
  user: 'postgres',
  password: process.env.DB_PASSWORD,
})
pool.on('error', (error) => console.error(error.message))

await pool.query('CREATE TABLE IF NOT EXISTS visits (time timestamptz DEFAULT now())')

const app = express()

app.get('/', async (request, response) => {
  await pool.query('INSERT INTO visits DEFAULT VALUES')
  const { rows } = await pool.query('SELECT count(*) FROM visits')
  response.send(`Visits: ${rows[0].count}`)
})

const server = app.listen(3000, () => console.log('Listening on port 3000'))

process.on('SIGTERM', () => server.close(() => pool.end()))
```

Docker sends `SIGTERM` when it wants the app to stop. The last line lets open requests finish first.

### `Dockerfile`

```dockerfile
FROM node:26-slim
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY src ./src
USER node
EXPOSE 3000
CMD ["node", "src/index.js"]
```

| Line | Meaning |
|---|---|
| `FROM` | Start from an image that already has Node.js 26 |
| `WORKDIR` | Work in this folder in the image |
| `COPY` and `RUN npm ci` | Copy the package files, then install exactly what is in the lock file |
| `COPY src` | Copy your code |
| `USER node` | Do not run as the all-powerful `root` user |
| `EXPOSE` | A note about the port. It does not open it |
| `CMD` | What to run when the container starts |

**The order matters.** Docker remembers each step and starts again from the first one that changed. Your code changes often and your packages do not, so install the packages before you copy the code. Then most builds take seconds.

### `.dockerignore`

```text
node_modules
.git
.env
```

Without this, your passwords and a copy of your own `node_modules` can end up in the image.

### `.env`

```text
DB_PASSWORD=change-this-to-a-long-random-text
```

### `compose.yaml`

```yaml
services:
  app:
    build: .
    ports:
      - "127.0.0.1:3000:3000"
    environment:
      DB_HOST: db
      DB_PASSWORD: ${DB_PASSWORD:?Set DB_PASSWORD in .env}
    depends_on:
      db:
        condition: service_healthy
    restart: unless-stopped

  db:
    image: postgres:18-alpine
    environment:
      POSTGRES_PASSWORD: ${DB_PASSWORD:?Set DB_PASSWORD in .env}
    volumes:
      - data:/var/lib/postgresql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 2s
      timeout: 5s
      retries: 15
    restart: unless-stopped

volumes:
  data:
```

- `ports` is `your computer:container`. `127.0.0.1` means only your own computer can open it.
- The database has no `ports`, so nothing outside can reach it. The app still can.
- `service_healthy` makes the app wait until the database is ready.
- From version 18, the PostgreSQL image keeps its data under `/var/lib/postgresql`. Older versions use `/var/lib/postgresql/data`.

### Start it

```sh
docker compose up --build --detach
```

Open `http://localhost:3000` and reload a few times. Then stop and start it. The number goes on, because the data is in a volume.

```sh
docker compose down
docker compose up --detach
```

## Commands you use often

| Command | Does |
|---|---|
| `docker compose up --build --detach` | Build and start everything in the background |
| `docker compose logs --follow app` | Show what the app writes |
| `docker compose ps` | Show what is running |
| `docker compose exec app sh` | Open a terminal in the container |
| `docker compose down` | Stop and remove the containers. The data stays |
| `docker compose down --volumes` | The same, and **delete the data for good** |
| `docker system df` | Show how much disk space Docker uses |

## Publish it

**On your own server:** copy the project there, make a new `.env`, and run `docker compose up --build --detach`. Put Caddy in front for `https`. See [How to put an app online](put-it-online.md#your-own-server).

**On a host that takes images:** send the image to a registry, which is a store for images. For Docker Hub:

```sh
docker login
docker build --tag your-name/my-counter:1.0.0 .
docker push your-name/my-counter:1.0.0
```

New images on Docker Hub can be public, so check the setting before you push. An image made on a Mac with an Apple chip may not run on a normal server. Build it with `--platform linux/amd64`.

## Keep it safe

- Never put a password in the `Dockerfile` or copy `.env` into the image. Deleting it in a later line does not help, because old layers keep it.
- Use a real version, such as `node:26-slim`, not `latest`. Build again often to get security fixes.
- Use images from the official list or from people you trust.
- On Linux, someone in the `docker` group can take over the whole computer. Add only people you would give full control.
- Do not give a container `/var/run/docker.sock` or `--privileged`.
- On Linux, ports that Docker opens can go around your firewall. Keep `127.0.0.1:` in `ports` unless the world should reach it.
- Back up the database: `docker compose exec -T db pg_dump -U postgres postgres > backup.sql`

## If it does not work

| You see | Try |
|---|---|
| `Cannot connect to the Docker daemon` | Start Docker Desktop. On Linux: `sudo systemctl start docker` |
| `permission denied` for `docker.sock` | On Linux, use `sudo`, or read Docker's "post-installation steps" first |
| `port is already allocated` | Something else uses the port. Change the first number: `127.0.0.1:3001:3000` |
| `ECONNREFUSED 127.0.0.1:5432` | The app looks for the database in its own container. Use the name `db` |
| `password authentication failed` | You changed the password after the first start. The volume still has the old one |
| `npm ci` stops with an error about the lock file | Run `npm install` on your computer, and keep `package-lock.json` |
| The container stops at once | `docker compose logs app` shows why |
