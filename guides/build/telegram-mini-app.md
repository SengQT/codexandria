# How to build a Telegram app (Mini App)

A Mini App is a web page that opens inside Telegram. This page builds one: a counter that remembers each person. It has a page, a bot with a button that opens it, and a server that checks who is asking. If you have never made a bot, read [How to build a Telegram bot](telegram-bot.md) first.

## Mini App or bot

| | Bot | Mini App |
|---|---|---|
| Looks like | A chat with messages and buttons | A full page with your own design |
| Made with | Any language | HTML, CSS and JavaScript, plus a server |
| Good for | Reminders, quick answers, groups | Shops, games, forms, lists, settings |
| Needs a public `https` address | Only with a webhook | Yes |

A Mini App always belongs to a bot, so you make both. If a few buttons are enough, make only a bot.

## How the page, the bot and the server talk

1. A person presses the bot's button.
2. Telegram opens your page and gives it **`initData`**: a line of text that says who the person is, signed with your bot's token.
3. The page sends `initData` to your server with every request.
4. The server [checks the signature and the age](#srcinit-datajs). Only then does it know who is asking.
5. The server answers, and the page shows the result.

The page runs on the person's phone, so they can change anything in it. Only the server can decide what is true.

## What you need

- Node.js, the LTS version.
- A bot token from [@BotFather](https://t.me/BotFather). The bot guide shows [how to get one and keep it safe](telegram-bot.md#get-a-token).
- An `https` address for the page. While you build, a [tunnel](#try-it-on-your-phone) gives you one for free.

## Folders

**Hover over a name** to see what it can contain. Click it for an example.

- [`public/`](#public "Can contain: files that every visitor may download. Not here: the token, or anything secret.")
  - [`public/index.html`](#publicindexhtml "Can contain: the page and the Telegram script. Not here: the token.")
  - [`public/style.css`](#publicstylecss "Can contain: the look, in Telegram's own colours. Not here: fixed black or white text.")
  - [`public/app.js`](#publicappjs "Can contain: what happens on a press, and calls to your server. Not here: decisions about who may do what.")
- [`src/`](#src "Can contain: code that runs on your server. Not here: files for the page.")
  - [`src/index.js`](#srcindexjs "Can contain: starting the bot and the server. Not here: the signature check.")
  - [`src/server.js`](#srcserverjs "Can contain: the addresses the page can call. Not here: trust in a user id that the page sent.")
  - [`src/init-data.js`](#srcinit-datajs "Can contain: the check of who is asking. Not here: anything else.")
- [`test/init-data.test.js`](#testinit-datatestjs "Can contain: checks with good, changed and old data. Not here: a real token.")
- [`package.json`](../files/package-json.md "Can contain: package names and commands. Not here: the token.")
- [`.env`](#env "Can contain: the token and the address of the page. Not here: anything you put on GitHub.")
- [`.gitignore`](../files/gitignore.md "Can contain: names git must skip, such as .env and counter.db. Not here: the token itself.")

## Build it

```sh
mkdir counter-app
cd counter-app
mkdir public src test
npm init -y
npm pkg set type=module scripts.start="node --env-file=.env src/index.js" scripts.test="node --test"
npm install express grammy
```

### `.env`

```
BOT_TOKEN=paste-your-token-here
APP_URL=https://your-address.example.com
```

List `.env`, `counter.db` and `node_modules/` in `.gitignore`.

### `public/`

Everything here can be downloaded by anyone. **Not like this:** `public/config.js` with the bot token in it.

### `public/index.html`

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Counter</title>
    <link rel="stylesheet" href="style.css">
    <script src="https://telegram.org/js/telegram-web-app.js"></script>
    <script type="module" src="app.js"></script>
  </head>
  <body>
    <h1 id="hello">Counter</h1>
    <p>You pressed it <output id="count">0</output> times.</p>
    <button id="add" type="button">Add one</button>
    <p id="problem" role="alert"></p>
  </body>
</html>
```

The Telegram script must come before your own script. It makes `window.Telegram.WebApp`.

### `public/style.css`

```css
body {
  margin: 0;
  padding: 24px;
  font: 16px/1.5 system-ui, sans-serif;
  color: var(--tg-theme-text-color, #000);
  background: var(--tg-theme-bg-color, #fff);
}

button {
  min-height: 48px;
  padding: 0 24px;
  border: 0;
  border-radius: 8px;
  font: inherit;
  color: var(--tg-theme-button-text-color, #fff);
  background: var(--tg-theme-button-color, #2678b6);
}

button:disabled {
  opacity: 0.6;
}

#problem {
  color: var(--tg-theme-destructive-text-color, #c00);
}
```

Telegram fills in the `--tg-theme-...` colours, so the page matches the person's light or dark theme and follows when it changes. The colour after the comma is used when Telegram gives none, for example in a normal browser.

**Not like this:** `color: black`. In a dark theme, nobody can read it.

### `public/app.js`

```js
const telegram = window.Telegram.WebApp
const count = document.querySelector('#count')
const add = document.querySelector('#add')
const problem = document.querySelector('#problem')

async function call(method) {
  problem.textContent = ''
  add.disabled = true
  try {
    const response = await fetch('/api/count', {
      method,
      headers: { Authorization: `tma ${telegram.initData}` },
    })
    const data = await response.json()
    if (!response.ok) throw new Error(data.error)
    count.textContent = data.count
  } catch (error) {
    problem.textContent = `That did not work: ${error.message}`
  } finally {
    add.disabled = false
  }
}

const name = telegram.initDataUnsafe.user?.first_name
if (name) document.querySelector('#hello').textContent = `Hello, ${name}`

add.addEventListener('click', () => call('POST'))
telegram.ready()
call('GET')
```

- `telegram.ready()` tells Telegram to hide its loading screen.
- `initDataUnsafe` is fine for showing a name on the person's own screen, and for nothing else. Nobody has checked it.

**Not like this:** sending `initDataUnsafe.user.id` to the server and believing it. Anyone can write another number there and become that person.

### `src/`

Code that runs on your server. People cannot see or change it.

### `src/init-data.js`

This is the most important file. It answers one question: did Telegram make this text for my bot, a short time ago?

```js
import { createHmac, timingSafeEqual } from 'node:crypto'

const MAX_AGE = 60 * 60

export function readUser(initData, token, now = Date.now() / 1000) {
  const fields = new URLSearchParams(initData)
  const hash = Buffer.from(fields.get('hash') ?? '', 'hex')
  fields.delete('hash')
  fields.sort()

  const text = [...fields].map(([key, value]) => `${key}=${value}`).join('\n')
  const secret = createHmac('sha256', 'WebAppData').update(token).digest()
  const expected = createHmac('sha256', secret).update(text).digest()
  if (hash.length !== expected.length || !timingSafeEqual(hash, expected)) return null

  const age = now - Number(fields.get('auth_date'))
  if (!(age <= MAX_AGE)) return null

  return JSON.parse(fields.get('user') ?? 'null')
}
```

1. Take `hash` out. Everything else stays, also fields you do not know.
2. Sort the fields by name and write each as `name=value` on its own line.
3. Make a secret from the bot token, with the word `WebAppData` as the key.
4. Sign the lines with that secret. If the result is not the same as `hash`, somebody changed the text or it was made for another bot.
5. Look at `auth_date`, the time the page was opened. Without this step, someone who once copied an `initData` could use it for ever.

Here it is good for one hour. After that, the person closes the page and opens it again. Pick a shorter time for payments and a longer one for something harmless.

### `src/server.js`

```js
import { DatabaseSync } from 'node:sqlite'
import express from 'express'
import { readUser } from './init-data.js'

export function createServer(token, file = 'counter.db') {
  const db = new DatabaseSync(file)
  db.exec('CREATE TABLE IF NOT EXISTS counts (user_id INTEGER PRIMARY KEY, count INTEGER NOT NULL)')
  const read = db.prepare('SELECT count FROM counts WHERE user_id = ?')
  const addOne = db.prepare(`INSERT INTO counts VALUES (?, 1)
    ON CONFLICT (user_id) DO UPDATE SET count = count + 1`)

  const app = express()
  app.use(express.static('public'))

  app.use('/api', (request, response, next) => {
    const [kind, initData] = (request.get('Authorization') ?? '').split(' ')
    const user = kind === 'tma' && initData ? readUser(initData, token) : null
    if (!user) return response.status(401).json({ error: 'Close this page and open it again from the bot.' })
    response.locals.userId = user.id
    next()
  })

  const sendCount = (response) =>
    response.json({ count: read.get(response.locals.userId)?.count ?? 0 })

  app.get('/api/count', (request, response) => sendCount(response))

  app.post('/api/count', (request, response) => {
    addOne.run(response.locals.userId)
    sendCount(response)
  })

  return app
}
```

The check sits in front of every address that starts with `/api`, so you cannot forget it when you add one. The user id always comes from the checked data, never from the page.

### `src/index.js`

```js
import { Bot, InlineKeyboard } from 'grammy'
import { createServer } from './server.js'

const { BOT_TOKEN, APP_URL, PORT = 3000 } = process.env
if (!BOT_TOKEN || !APP_URL) throw new Error('Put BOT_TOKEN and APP_URL in .env')

createServer(BOT_TOKEN).listen(PORT, (error) => {
  if (error) throw error
  console.log(`The page is on port ${PORT}`)
})

const bot = new Bot(BOT_TOKEN)

bot.chatType('private').command('start', (ctx) =>
  ctx.reply('Open the counter:', {
    reply_markup: new InlineKeyboard().webApp('Open', APP_URL),
  }))

bot.catch(({ error }) => console.error('An update failed:', error.stack))

await bot.api.setChatMenuButton({
  menu_button: { type: 'web_app', text: 'Counter', web_app: { url: APP_URL } },
})

process.once('SIGINT', stop)
process.once('SIGTERM', stop)

await bot.start()

async function stop() {
  await bot.stop()
  process.exit()
}
```

This gives two ways in: the button under the `/start` answer, and the menu button next to the message box. A `webApp` button works only in a private chat with the bot. In a group, use a link, as shown in [Publish it](#publish-it).

## Try it on your phone

Telegram needs an `https` address, and your computer does not have one. A tunnel gives your computer a public address for a while. [cloudflared](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/downloads/) does this without an account. It is for testing only.

1. Run `cloudflared tunnel --url http://localhost:3000`. It prints an address that ends in `trycloudflare.com`.
2. Put that address in `.env` as `APP_URL`.
3. In a second terminal, run `npm start`.
4. Open your bot in Telegram, send `/start` and press **Open**.

The address changes each time you start the tunnel, so update `.env` and restart. While the tunnel runs, anyone with the address can reach the app on your computer. Stop it when you are done.

Opened in a normal browser, the page shows "Close this page and open it again from the bot." That is correct: there is no `initData` there.

### See errors inside Telegram

| Where | How |
|---|---|
| Android | In Telegram's settings, hold the version number down two times and choose **Enable WebView Debug**. Turn on USB debugging, connect the phone, and open `chrome://inspect/#devices` in Chrome |
| iPhone | Tap the Settings icon 10 times and turn on **Allow Web View Inspection**. Connect it to a Mac and use Safari's **Develop** menu |
| Windows and Linux | In the beta version of Telegram Desktop: **Settings > Advanced > Experimental settings > Enable webview inspection**. Then right-click the page and choose **Inspect** |

### `test/init-data.test.js`

This makes its own signed text with a made-up token, so it needs no Telegram.

```js
import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import test from 'node:test'
import { readUser } from '../src/init-data.js'

const TOKEN = '1:test'
const NOW = 1_800_000_000

function sign(authDate, token = TOKEN) {
  const user = JSON.stringify({ id: 7, first_name: 'Sam' })
  const text = `auth_date=${authDate}\nquery_id=abc\nuser=${user}`
  const secret = createHmac('sha256', 'WebAppData').update(token).digest()
  const hash = createHmac('sha256', secret).update(text).digest('hex')
  return new URLSearchParams({ query_id: 'abc', user, auth_date: authDate, hash }).toString()
}

test('good data gives the user', () => {
  assert.equal(readUser(sign(NOW - 60), TOKEN, NOW).id, 7)
})

test('changed data is refused', () => {
  const changed = sign(NOW - 60).replace('%3A7%2C', '%3A8%2C')
  assert.notEqual(changed, sign(NOW - 60))
  assert.equal(readUser(changed, TOKEN, NOW), null)
})

test('old data is refused', () => {
  assert.equal(readUser(sign(NOW - 3601), TOKEN, NOW), null)
})

test('data from another bot, or none, is refused', () => {
  assert.equal(readUser(sign(NOW - 60, '2:other'), TOKEN, NOW), null)
  assert.equal(readUser('', TOKEN, NOW), null)
  assert.equal(readUser('hash=zz', TOKEN, NOW), null)
})
```

Run it with `npm test`.

## Publish it

1. Put the app on a host that gives you an `https` address and stays on. This bot uses long polling, so a host that sleeps stops it. [Run it all day](telegram-bot.md#run-it-all-day) in the bot guide compares places and prices.
2. Set `BOT_TOKEN` and `APP_URL` in the host's settings page. Without a `.env` file, the start command is `node src/index.js`.
3. Check that `counter.db` survives a new version. On a host that clears its files, use a database that runs somewhere else.
4. In BotFather, open your bot's settings and set up its **Main Mini App** with the same address. The bot's profile then shows a **Launch app** button.
5. Share it with `https://t.me/your_bot?startapp`. This link also works in groups. Text after `startapp=` arrives in the page as `start_param`.

Telegram does not ask for a review before people can use your app. Hosting is the only part that can cost money.

If you sell digital things inside the app, Telegram wants you to use its own money, Telegram Stars. Read the [payment rules](https://core.telegram.org/bots/payments-stars) first.

## Keep it safe

- **Check `initData` on the server, for every request.** Hiding a button in the page protects nothing.
- **Check the age too.** A correct signature on old data is still old data.
- **Never put the token in `public/`.** With it, anyone can sign their own `initData` and be anybody.
- **Do not write `initData` to a log.** Until it is too old, it works like a password.
- **Treat `start_param` as text from a stranger.** Anyone can make a link with any value.
- **Show names with `textContent`,** not `innerHTML`. A name can contain HTML.

## If it does not work

| You see | Try |
|---|---|
| `Only HTTPS links are allowed` when the bot starts | `APP_URL` must start with `https://` |
| The button opens an empty page | Look at the errors inside Telegram, as shown above. Often the tunnel stopped or its address changed |
| `initData` is empty | The page was opened in a browser, not from the bot. Or your script runs before Telegram's script |
| Always `401` | The server uses the token of another bot, or the page has been open for more than an hour |
| `401` only on some computers | The server's clock is wrong |
| Works on the phone, but not in Telegram on the web | There the page sits in a frame. Remove an `X-Frame-Options` header if your host adds one |
| Old version of the page | Telegram kept a copy. Close the Mini App fully, or change the file name, such as `app.js?2` |
| `409: Conflict` | Two copies of the bot are running. Stop one |
