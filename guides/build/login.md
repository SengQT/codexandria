# How to add login to an app

Login answers two questions: **who are you**, and **what may you do**. Mistakes here let strangers into other people's accounts, so use tested code where you can.

## First, do you need it?

If your app has nothing private and nobody saves anything, skip login. If you need it, choose:

| Choice | Good when | Watch out for |
|---|---|---|
| A library, such as Better Auth for TypeScript, or the login built into Django, Rails 8 or Laravel | Most apps. The users stay in your own database | Keep it updated |
| A service, such as Auth0, Clerk or Supabase Auth | You want them to run it | The price can grow with your users, and moving away is work |
| Your own code | You want to learn how it works | You must get every part on this page right |

## How a session works

The server forgets you after each answer, so your browser must show something with every request.

1. You send your email and password once.
2. The server checks them and makes a long random code, the **session**.
3. The server saves the session and sends the code to your browser in a **cookie**.
4. Your browser sends the cookie with each request, by itself.
5. The server looks the code up, and knows who you are.
6. When you log out, the server deletes the session. The code no longer works.

## A small example

This is a complete login for JavaScript with Express. It shows how the parts fit together. For an app with real users, use a library.

Needs `npm install express express-rate-limit`, `"type": "module"` in `package.json`, and Node.js 24 or newer. Save it as `src/index.js`:

```js
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'
import { promisify } from 'node:util'
import express from 'express'
import { rateLimit } from 'express-rate-limit'

const SESSION_MS = 7 * 24 * 60 * 60 * 1000
const COOKIE = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
}

const db = new DatabaseSync(process.env.DATABASE_FILE ?? 'app.db')
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('member', 'admin'))
  );
  CREATE TABLE IF NOT EXISTS sessions (
    code_hash TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  );
`)

const scryptAsync = promisify(scrypt)

async function hashPassword(password, salt = randomBytes(16).toString('hex')) {
  const options = { N: 2 ** 17, r: 8, p: 1, maxmem: 256 * 1024 * 1024 }
  const hash = await scryptAsync(password, salt, 64, options)
  return `${salt}:${hash.toString('hex')}`
}

async function isPassword(password, saved) {
  const [salt] = saved.split(':')
  const hash = await hashPassword(password, salt)
  return timingSafeEqual(Buffer.from(hash), Buffer.from(saved))
}

const nobodysPassword = await hashPassword(randomBytes(32).toString('hex'))

function hashCode(code) {
  return createHash('sha256').update(code).digest('hex')
}

function readCode(request) {
  return request.headers.cookie?.match(/(?:^|; )session=([^;]+)/)?.[1] ?? ''
}

function checkForm(request, response, next) {
  const { email, password } = request.body ?? {}
  if (typeof email !== 'string' || !email.includes('@') || email.length > 254) {
    return response.status(400).json({ error: 'Write your email address' })
  }
  if (typeof password !== 'string' || password.length < 12 || password.length > 200) {
    return response.status(400).json({ error: 'Use a password of 12 to 200 characters' })
  }
  request.form = { email: email.trim().toLowerCase(), password }
  next()
}

function requireLogin(request, response, next) {
  request.user = db
    .prepare(
      `SELECT users.id, users.email, users.role
       FROM sessions JOIN users ON users.id = sessions.user_id
       WHERE sessions.code_hash = ? AND sessions.expires_at > ?`,
    )
    .get(hashCode(readCode(request)), Date.now())
  if (!request.user) return response.status(401).json({ error: 'Log in first' })
  next()
}

function requireAdmin(request, response, next) {
  if (request.user.role !== 'admin') return response.status(403).json({ error: 'Admins only' })
  next()
}

const tooMany = { error: 'Too many tries. Wait 15 minutes' }
const perComputer = rateLimit({ windowMs: 15 * 60 * 1000, limit: 50, message: tooMany })
const perAccount = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: tooMany,
  keyGenerator: (request) => request.form.email,
})

const app = express()
app.use(express.json())

app.post('/api/signup', perComputer, checkForm, async (request, response) => {
  const { email, password } = request.form
  db.prepare('INSERT INTO users (email, password) VALUES (?, ?) ON CONFLICT DO NOTHING').run(
    email,
    await hashPassword(password),
  )
  response.status(202).json({ message: 'If this address is new, you can log in now' })
})

app.post('/api/login', perComputer, checkForm, perAccount, async (request, response) => {
  const { email, password } = request.form
  const user = db.prepare('SELECT id, password FROM users WHERE email = ?').get(email)
  const correct = await isPassword(password, user?.password ?? nobodysPassword)
  if (!user || !correct) return response.status(401).json({ error: 'Wrong email or password' })

  const code = randomBytes(32).toString('hex')
  db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(Date.now())
  db.prepare('INSERT INTO sessions (code_hash, user_id, expires_at) VALUES (?, ?, ?)').run(
    hashCode(code),
    user.id,
    Date.now() + SESSION_MS,
  )
  response.cookie('session', code, { ...COOKIE, maxAge: SESSION_MS })
  response.json({ message: 'You are logged in' })
})

app.post('/api/logout', (request, response) => {
  db.prepare('DELETE FROM sessions WHERE code_hash = ?').run(hashCode(readCode(request)))
  response.clearCookie('session', COOKIE)
  response.status(204).end()
})

app.get('/api/me', requireLogin, (request, response) => {
  response.json(request.user)
})

app.get('/api/users', requireLogin, requireAdmin, (request, response) => {
  response.json(db.prepare('SELECT id, email, role FROM users').all())
})

app.listen(process.env.PORT ?? 3000)
```

Try it. `-c` saves the cookie in a file, and `-b` sends it:

```sh
curl -X POST -H "Content-Type: application/json" -d '{"email":"sam@example.com","password":"correct horse battery"}' http://localhost:3000/api/signup
curl -c cookies.txt -X POST -H "Content-Type: application/json" -d '{"email":"sam@example.com","password":"correct horse battery"}' http://localhost:3000/api/login
curl -b cookies.txt http://localhost:3000/api/me
```

## Passwords

- **Never save the password.** Save a hash: a scrambled form that can't be turned back. At login, scramble what was typed and compare.
- **Use a slow hash made for passwords:** Argon2id is the first choice, then scrypt or bcrypt. Slow for you is a fraction of a second. For someone trying billions of passwords, it is years. MD5, SHA-1 and SHA-256 are far too fast.
- **Salt** is random text added to each password, so two people with the same password get different hashes. Argon2 and bcrypt packages add it for you.
- **Ask for length, not for symbols.** At least 12 characters. Allow spaces and pasting, so password managers work.
- bcrypt only reads the first 72 bytes.

The session code may use the fast SHA-256, because it is long and random and can't be guessed. The database holds only its hash, so a stolen database does not contain working sessions.

## Cookies

| Setting | What it does |
|---|---|
| `httpOnly` | JavaScript in the page can't read the cookie. A bad script can't steal it |
| `secure` | The browser sends it only over `https` |
| `sameSite: 'lax'` | Other websites can't use it to send forms in your name |
| `maxAge` | The browser forgets it after this time. The server must check the time too |

Do not keep the session in `localStorage`. Any script in the page can read that.

`secure` is on when `NODE_ENV` is `production`. Set that on your server, and use `https`. Never let a `GET` address change anything, because `lax` still sends the cookie when someone follows a link.

## Do not help the attacker

- **Same answer for a wrong email and a wrong password.** Otherwise anyone can find out who has an account. The example also checks a password when there is no such user, so that both take equally long.
- **Limit the tries**, per account and per computer. The example keeps the counts in memory, so they start again when the server restarts. With more than one server, keep them in a shared place such as Redis. A limit per account also means that someone can lock another person out for a while.
- Behind a host's proxy, all visitors can look like one computer. Set `app.set('trust proxy', 1)`, with the number of proxies your host really has. A wrong number lets people fake their address.

## Check the email address

The example lets people sign up with an address that is not theirs. Before you trust it, send a link with a random code, and mark the address as checked when they open it. It works the same way as a password reset.

## Forgot password

1. They type their email. Always answer "If we know this address, we sent a link". Limit how often they can ask.
2. Make a random code with `randomBytes(32)`. Save **its hash**, the user and an end time of 30 minutes. Remove older codes of this user.
3. Send a link with the code. Take the start of the link from your settings, never from the request.
4. When they send the new password, find the hash and check the time.
5. In one transaction: save the new password hash, delete the code, and **delete all sessions of this user**. Someone who broke in is then out.
6. Send an email that the password was changed.

Do not ask questions such as "your first pet". Do not send passwords by email.

## Roles and ownership

A role says what someone may do. The server must check it on every request. Hiding a button is not enough, because anyone can send a request by hand.

Make the first admin yourself, in the database. Never take the role from a form:

```sql
UPDATE users SET role = 'admin' WHERE email = 'you@example.com';
```

Being logged in is not enough either. Check that the thing belongs to them, inside the query:

```js
app.get('/api/notes/:id', requireLogin, (request, response) => {
  const note = db
    .prepare('SELECT id, text FROM notes WHERE id = ? AND user_id = ?')
    .get(request.params.id, request.user.id)
  if (!note) return response.status(404).json({ error: 'No such note' })
  response.json(note)
})
```

`404` is better than `403` here. It does not tell a stranger that the note exists.

## Sign in with Google

Your app never sees the Google password. It sends the person to Google, Google asks them, and sends them back with a code. Your server swaps the code for facts about the person.

Use a library for this. This is Better Auth with Express. The settings go in `src/auth.js`:

```js
import { DatabaseSync } from 'node:sqlite'
import { betterAuth } from 'better-auth'

export const auth = betterAuth({
  database: new DatabaseSync('auth.db'),
  emailAndPassword: { enabled: true, minPasswordLength: 12 },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    },
  },
})
```

The server goes in `src/index.js`:

```js
import { fromNodeHeaders, toNodeHandler } from 'better-auth/node'
import express from 'express'
import { auth } from './auth.js'

const app = express()
app.all('/api/auth/*path', toNodeHandler(auth))
app.use(express.json())

app.get('/api/me', async (request, response) => {
  const session = await auth.api.getSession({ headers: fromNodeHeaders(request.headers) })
  if (!session) return response.status(401).json({ error: 'Log in first' })
  response.json({ name: session.user.name, email: session.user.email })
})

app.listen(process.env.PORT ?? 3000)
```

1. In the Google Cloud console, make a project, fill in the consent screen, and create an **OAuth client ID** of the type **Web application**.
2. Add this exact redirect address: `http://localhost:3000/api/auth/callback/google`. Add the one with your real domain and `https` later.
3. Put the values in `.env`, and list `.env` in [`.gitignore`](../files/gitignore.md). Make the secret with `openssl rand -hex 32`:

   ```
   BETTER_AUTH_SECRET=your-long-random-text
   BETTER_AUTH_URL=http://localhost:3000
   GOOGLE_CLIENT_ID=your-client-id
   GOOGLE_CLIENT_SECRET=your-client-secret
   ```

4. Make the tables, then start it:

   ```sh
   npm install express better-auth
   npx auth@latest migrate --config src/auth.js
   node --env-file=.env src/index.js
   ```

In the page, `authClient.signIn.social({ provider: 'google' })` from `better-auth/client` starts the sign-in.

If you ever write this part yourself: check a random `state` value when they come back, check that the token is signed by Google and meant for your client ID, and remember people by Google's `sub` number, not by email. Join it to an existing account only if Google says the email is verified.

## Before you go live

- [ ] `https` everywhere, and `NODE_ENV=production`
- [ ] No secrets in git
- [ ] A new session code at each login, and logout deletes it on the server
- [ ] Every private address checks the login, and every item checks its owner
- [ ] A test logs in as one person and tries to open another person's things
- [ ] Changing or resetting the password ends all sessions
- [ ] Admins use a second step, such as an app with codes or a passkey

[How an API works](../how-apis-work.md) explains the requests, and [How to test your code](tests.md) shows how to test them.

## If it does not work

| You see | Try |
|---|---|
| Login works, but the next request says `401` | Look at the cookie in the browser with `F12`, under **Application**. `secure` cookies need `https` |
| The cookie is there but is not sent | The page and the API are on different addresses. Serve both from one address, which is the simplest |
| `redirect_uri_mismatch` from Google | The address must be the same to the letter, with `http` or `https`, the port and no extra `/` |
| Everyone gets "Too many tries" | All visitors look like one computer. See `trust proxy` above |
