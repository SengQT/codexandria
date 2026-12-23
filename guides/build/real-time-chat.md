# How to build a chat app

In a chat, a message must appear on everyone's screen right away. A normal [web API](../how-apis-work.md) cannot do that, because the server only answers when asked. A WebSocket is a line that stays open, so both sides can send at any time.

## What you need

- Node.js LTS and a text editor. Free.
- Two packages: `express` for the pages and `ws` for the open line.
- To put it online: a host that supports WebSocket. See [How to put an app online](put-it-online.md).

## How the parts talk

1. The page sends the name and the room password to `POST /api/login`.
2. The server checks the password and sends back a token, a long random text that works like a ticket.
3. The page opens a WebSocket. Its first message is the token.
4. The server checks the token and sends the latest messages.
5. Someone sends a message. The server checks it and sends it to everyone who is logged in.
6. If the line breaks, the page waits a little and connects again.

Do not put the token in the address, such as `/chat?token=...`. Addresses end up in logs.

## Folders

**Hover over a name** to see what it is for. **Click it** to see the code.

- [`src/index.js`](#srcindexjs "Can contain: login, the open line, and the checks on every message. Not here: passwords.")
- [`public/index.html`](#publicindexhtml "Can contain: the form and the empty message list. Not here: messages.")
- [`public/chat.js`](#publicchatjs "Can contain: connecting, sending and showing messages. Not here: secrets. Everyone can read this file.")
- [`.env`](#env "Can contain: the room password. Not here: anything you put on GitHub.")
- [`package.json`](../files/package-json.md "Can contain: package names and commands. Not here: passwords.")
- [`.gitignore`](../files/gitignore.md "Can contain: .env and node_modules/. Not here: the secrets themselves.")

## The example

```sh
mkdir my-chat
cd my-chat
npm init -y
npm pkg set type=module
npm install express ws
mkdir src public
```

### `.env`

```text
ROOM_PASSWORD=change-this-to-a-long-random-text
```

### `src/index.js`

```js
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import { createServer } from 'node:http'
import express from 'express'
import { WebSocketServer } from 'ws'

const password = process.env.ROOM_PASSWORD
if (!password) throw new Error('Set ROOM_PASSWORD in .env')

const TOKEN_LIFE = 12 * 60 * 60 * 1000
const tokens = new Map()
const history = []

const hash = (text) => createHash('sha256').update(text).digest()

function findName(token) {
  const login = tokens.get(token)
  if (!login) return undefined
  if (login.expires > Date.now()) return login.name
  tokens.delete(token)
}

const app = express()
app.use(express.json())
app.use(express.static('public'))

app.post('/api/login', (request, response) => {
  const { name, password: typed } = request.body ?? {}
  if (typeof name !== 'string' || !name.trim() || name.length > 30) {
    return response.status(400).json({ error: 'Write a name of up to 30 letters' })
  }
  if (typeof typed !== 'string' || !timingSafeEqual(hash(typed), hash(password))) {
    return response.status(401).json({ error: 'Wrong password' })
  }
  const token = randomBytes(32).toString('hex')
  tokens.set(token, { name: name.trim(), expires: Date.now() + TOKEN_LIFE })
  response.json({ token })
})

const server = createServer(app)
const sockets = new WebSocketServer({ server, path: '/chat', maxPayload: 4096 })

sockets.on('connection', (socket) => {
  let name
  let sent = []
  socket.alive = true
  const loginTimer = setTimeout(() => socket.close(4401, 'Log in first'), 5000)

  socket.on('error', (error) => console.error(error.message))
  socket.on('pong', () => { socket.alive = true })
  socket.on('close', () => clearTimeout(loginTimer))

  socket.on('message', (data) => {
    let message
    try {
      message = JSON.parse(data)
    } catch {
      return socket.close(4400, 'Not JSON')
    }

    if (!name) {
      name = findName(message?.token)
      if (!name) return socket.close(4401, 'Log in first')
      clearTimeout(loginTimer)
      socket.loggedIn = true
      return socket.send(JSON.stringify({ type: 'history', messages: history }))
    }

    const text = message?.text
    if (typeof text !== 'string' || !text.trim() || text.length > 500) {
      return socket.send(JSON.stringify({ type: 'error', error: 'Write 1 to 500 letters' }))
    }

    const now = Date.now()
    sent = sent.filter((time) => now - time < 10_000)
    if (sent.length >= 5) {
      return socket.send(JSON.stringify({ type: 'error', error: 'Too fast. Wait a moment' }))
    }
    sent.push(now)

    const entry = { name, text: text.trim(), time: now }
    history.push(entry)
    if (history.length > 50) history.shift()
    for (const client of sockets.clients) {
      if (client.loggedIn) client.send(JSON.stringify({ type: 'message', message: entry }))
    }
  })
})

setInterval(() => {
  for (const socket of sockets.clients) {
    if (!socket.alive) {
      socket.terminate()
      continue
    }
    socket.alive = false
    socket.ping()
  }
}, 30_000)

const port = process.env.PORT ?? 3000
server.listen(port, () => console.log(`Open http://localhost:${port}`))
```

The name comes from the login, never from the message. If you trusted a name in the message, anyone could write as someone else.

### `public/index.html`

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Chat</title>
</head>
<body>
  <form id="login">
    <label>Name <input name="name" maxlength="30" autocomplete="nickname" required></label>
    <label>Room password <input name="password" type="password" required></label>
    <button>Join</button>
  </form>
  <p id="status" role="status"></p>
  <ol id="messages" aria-live="polite"></ol>
  <form id="send" hidden>
    <label>Message <input name="text" maxlength="500" autocomplete="off" required></label>
    <button>Send</button>
  </form>
  <script type="module" src="chat.js"></script>
</body>
</html>
```

### `public/chat.js`

```js
const login = document.getElementById('login')
const send = document.getElementById('send')
const status = document.getElementById('status')
const messages = document.getElementById('messages')

let socket
let wait = 1000

function show({ name, text }) {
  const item = document.createElement('li')
  item.textContent = `${name}: ${text}`
  messages.append(item)
}

function connect(token) {
  const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:'
  socket = new WebSocket(`${protocol}//${location.host}/chat`)

  socket.addEventListener('open', () => socket.send(JSON.stringify({ token })))

  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data)
    if (message.type === 'history') {
      wait = 1000
      status.textContent = 'Connected'
      messages.replaceChildren()
      message.messages.forEach(show)
    }
    if (message.type === 'message') show(message.message)
    if (message.type === 'error') status.textContent = message.error
  })

  socket.addEventListener('close', ({ code }) => {
    if (code === 4401) {
      login.hidden = false
      send.hidden = true
      status.textContent = 'Log in again'
      return
    }
    status.textContent = 'Connection lost. Trying again...'
    setTimeout(() => connect(token), wait + Math.random() * 500)
    wait = Math.min(wait * 2, 30_000)
  })
}

login.addEventListener('submit', async (event) => {
  event.preventDefault()
  try {
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(login))),
    })
    const data = await response.json()
    if (!response.ok) throw new Error(data.error)
    login.hidden = true
    send.hidden = false
    connect(data.token)
  } catch (error) {
    status.textContent = error.message
  }
})

send.addEventListener('submit', (event) => {
  event.preventDefault()
  if (socket.readyState !== WebSocket.OPEN) return
  socket.send(JSON.stringify({ text: send.elements.text.value }))
  send.reset()
})
```

Use `textContent`, not `innerHTML`. With `innerHTML`, someone could send a message that runs code in everyone else's browser.

### Start it

```sh
node --env-file=.env src/index.js
```

Open `http://localhost:3000` in two windows, join with two names, and write something.

## Why it reconnects this way

- It waits 1 second, then 2, then 4, up to 30. If the server restarts, a thousand pages do not all knock in the same second.
- The random extra part spreads them out even more.
- After a new connection the server sends the latest messages, so nothing recent is missing.
- Every 30 seconds the server sends a ping. A phone that lost its signal does not answer, so the server closes that line.

## The limits, and why

| Limit | In the example | Without it |
|---|---|---|
| Time to log in | 5 seconds | Strangers can hold lines open |
| Size of one message | 4096 bytes, and 500 letters | One huge message can fill the memory |
| Speed | 5 messages in 10 seconds | One person can flood the room |
| Saved messages | 50 | The memory fills up |
| Token life | 12 hours | A stolen token works forever |

## Publish it

1. Set `ROOM_PASSWORD` in your host's settings, not in the code.
2. Use a host that keeps the server running. Hosts that start your code for each request often cannot hold a line open.
3. Use `https`. The page then uses `wss`, which is the same line but encrypted.
4. Run one copy of the server. Two copies do not know each other's users. To run more, connect them with something like Redis.

Messages and logins are kept in memory, so a restart removes them. Save messages in a database to keep them.

## Keep it safe

- One shared password is fine for friends. For the public, give each person an account.
- Limit how often one address can try to log in, for example with the `express-rate-limit` package. The example does not do this.
- Check every message on the server, even if the page already checks it.
- Let people block and report others, and delete their own messages.
- Tell people that you, who run the server, can read the messages.

## If it does not work

| You see | Try |
|---|---|
| `Set ROOM_PASSWORD in .env` | Start with `node --env-file=.env src/index.js`, and check the file name |
| It works at home but not online | Use `wss` on an `https` page, and check that the host supports WebSocket |
| "Log in again" after a restart | Normal here. The server forgot its tokens |
| The line closes after a minute with nginx in front | Set the `Upgrade` and `Connection` headers in nginx, and raise `proxy_read_timeout` |
| Messages appear twice | You open a second connection without closing the first |
