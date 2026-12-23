# How to build a Telegram bot

A Telegram bot is an account that your program controls. This page builds one small bot, in JavaScript and in Python. It keeps notes: you send a text, it saves it, and `/list` shows your notes with a delete button for each. To show a full page inside Telegram, read [How to build a Telegram app (Mini App)](telegram-mini-app.md).

## What a bot can and cannot do

| It can | It cannot |
|---|---|
| Answer messages and commands | Write to someone who never started it |
| Show buttons and menus | Read your other chats |
| Send files up to 50 MB | Download files over 20 MB |
| Work in groups and channels | See messages from other bots, unless you turn that on |
| Take payments | Run by itself. Your program must be running somewhere |

Making a bot is free.

## Get a token

1. In Telegram, open [@BotFather](https://t.me/BotFather). Check the blue tick, because there are copies.
2. Send `/newbot`. Pick a name, then a username. You cannot change the username later.
3. BotFather sends you a **token**. It looks like `123456:ABC...`.

The token is the bot's password. Anyone who has it controls your bot.

- Put it in `.env`, and list `.env` in [`.gitignore`](../files/gitignore.md).
- Never put it in a chat, a screenshot or GitHub.
- If it leaks, send `/token` to BotFather to make a new one, then update `.env`.

## How the bot and Telegram talk

Your program never talks to the person's phone. Telegram is always in the middle.

1. A person sends a message to Telegram.
2. Your bot gets it as an **update**: a piece of JSON that says who wrote what.
3. Your bot answers by calling Telegram's web API, for example `sendMessage`.
4. Telegram shows the answer to the person.

There are two ways to get updates. You can use only one at a time.

| | Long polling | Webhook |
|---|---|---|
| How | Your bot asks "anything new?" again and again | Telegram sends each update to your address |
| Needs | Only internet | A public `https` address on port 443, 80, 88 or 8443 |
| Good for | Your own computer, or a server that is always on | Hosts that sleep until somebody calls |
| Start with this? | Yes | Later, if your host needs it |

## Folders

**Hover over a name** to see what it can contain. Click it for an example. This is the JavaScript bot.

- [`src/`](#src "Can contain: your own code. Not here: the token, or the notes people save.")
  - [`src/index.js`](#srcindexjs "Can contain: reading the token and starting the bot. Not here: the answers to commands.")
  - [`src/bot.js`](#srcbotjs "Can contain: what the bot does for each command, button and message. Not here: database code or the token.")
  - [`src/notes.js`](#srcnotesjs "Can contain: saving, listing and deleting notes. Not here: anything about Telegram.")
- [`test/bot.test.js`](#testbottestjs "Can contain: checks that run without Telegram. Not here: a real token.")
- [`package.json`](../files/package-json.md "Can contain: package names and commands. Not here: the token.")
- [`.env`](#env "Can contain: the token and your user id. Not here: anything you put on GitHub.")
- [`.gitignore`](../files/gitignore.md "Can contain: names git must skip, such as .env and notes.db. Not here: the token itself.")
- [`notes.db`](#notesdb "Can contain: the saved notes. The bot makes this file. Not here: anything you type by hand.")

## Build it in JavaScript

It uses [grammY](https://grammy.dev), a library that calls Telegram for you, and the SQLite database that comes with Node.js. Install the LTS version of Node.js first, then run:

```sh
mkdir notes-bot
cd notes-bot
mkdir src test
npm init -y
npm pkg set type=module scripts.start="node --env-file=.env src/index.js" scripts.test="node --test"
npm install grammy
```

### `.env`

```
BOT_TOKEN=paste-your-token-here
ADMIN_ID=0
```

`ADMIN_ID` is your own Telegram number. You find it in a moment with `/id`. List `.env` and `notes.db` in `.gitignore`, together with `node_modules/`.

### `src/`

All your code. Each file has one job, so you can change the database without touching the commands.

### `src/notes.js`

```js
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(process.env.DB_FILE ?? 'notes.db')

db.exec(`CREATE TABLE IF NOT EXISTS notes (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL,
  text TEXT NOT NULL
)`)

export function addNote(userId, text) {
  db.prepare('INSERT INTO notes (user_id, text) VALUES (?, ?)').run(userId, text)
}

export function listNotes(userId) {
  return db.prepare('SELECT id, text FROM notes WHERE user_id = ? ORDER BY id DESC LIMIT 10').all(userId)
}

export function removeNote(userId, id) {
  return db.prepare('DELETE FROM notes WHERE user_id = ? AND id = ?').run(userId, id).changes > 0
}

export function countUsers() {
  return db.prepare('SELECT COUNT(DISTINCT user_id) AS total FROM notes').get().total
}
```

The `?` marks keep what people type away from the database command. **Not like this:** `` `DELETE FROM notes WHERE id = ${id}` ``. Someone could type a command of their own there.

### `src/bot.js`

```js
import { Bot, InlineKeyboard } from 'grammy'
import { addNote, countUsers, listNotes, removeNote } from './notes.js'

const MAX_LENGTH = 200

export function createBot(token, adminId) {
  const bot = new Bot(token)
  const chat = bot.chatType('private')

  chat.command(['start', 'help'], (ctx) =>
    ctx.reply('Send me a text and I will keep it.\n/list shows your notes.\n/id shows your Telegram number.'))

  chat.command('id', (ctx) => ctx.reply(String(ctx.from.id)))

  chat.command('list', (ctx) => {
    const { text, keyboard } = showNotes(ctx.from.id)
    return ctx.reply(text, { reply_markup: keyboard })
  })

  chat.command('stats', (ctx) => {
    if (ctx.from.id !== adminId) return ctx.reply('Only the owner can use this.')
    return ctx.reply(`People with notes: ${countUsers()}`)
  })

  chat.callbackQuery(/^delete:(\d+)$/, async (ctx) => {
    const removed = removeNote(ctx.from.id, Number(ctx.match[1]))
    await ctx.answerCallbackQuery(removed ? 'Deleted' : 'That note is already gone')
    if (!removed) return
    const { text, keyboard } = showNotes(ctx.from.id)
    await ctx.editMessageText(text, { reply_markup: keyboard })
  })

  chat.on('message:text', (ctx) => {
    const text = ctx.message.text
    if (text.startsWith('/')) return ctx.reply('I do not know that command. Try /help.')
    if (text.length > MAX_LENGTH) return ctx.reply(`Keep it under ${MAX_LENGTH} letters.`)
    addNote(ctx.from.id, text)
    return ctx.reply('Saved. /list shows your notes.')
  })

  chat.on('message', (ctx) => ctx.reply('I can only keep text.'))

  bot.catch(({ ctx, error }) => console.error(`Update ${ctx.update.update_id} failed:`, error.stack))

  return bot
}

function showNotes(userId) {
  const notes = listNotes(userId)
  const keyboard = new InlineKeyboard()
  notes.forEach((note, index) => keyboard.text(`Delete ${index + 1}`, `delete:${note.id}`).row())
  const text = notes.map((note, index) => `${index + 1}. ${note.text}`).join('\n')
  return { text: text || 'You have no notes yet.', keyboard }
}
```

- The order matters. The first line that fits an update handles it, so commands come before `message:text`, and `message` comes last.
- `delete:12` is the button's data. Telegram sends it back when someone presses the button. It can hold 1 to 64 bytes, so put a number in it, not the whole note.
- Always call `answerCallbackQuery`. The button shows a loading sign until you do.
- `bot.catch` keeps the bot alive when one message fails. It logs `error.stack`, not the whole error, because the whole error also holds the text of the message.

**Not like this:** `new Bot('123456:ABC...')`. The token goes in `.env`.

### `src/index.js`

```js
import { createBot } from './bot.js'

const { BOT_TOKEN, ADMIN_ID } = process.env
if (!BOT_TOKEN) throw new Error('Put BOT_TOKEN in .env')

const bot = createBot(BOT_TOKEN, Number(ADMIN_ID))

await bot.api.setMyCommands([
  { command: 'list', description: 'Show your notes' },
  { command: 'help', description: 'How this works' },
])

process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())

console.log('The bot is running. Stop it with Ctrl+C.')
await bot.start()
```

`setMyCommands` fills the menu that people see when they type `/`.

### `notes.db`

The bot makes this file the first time it runs. Copy it somewhere safe now and then, because all notes are in it. **Not like this:** saving it in git. It holds other people's notes.

### Start it

```sh
npm start
```

Open your bot in Telegram and press **Start**. Send `/id`, put the number in `.env` as `ADMIN_ID`, then restart the bot. Now `/stats` works for you and for nobody else.

## Build it in Python

The same bot with [python-telegram-bot](https://docs.python-telegram-bot.org). It needs Python 3.10 or newer.

```sh
mkdir notes-bot
cd notes-bot
python -m venv .venv
source .venv/bin/activate
pip install python-telegram-bot python-dotenv
```

On Windows, use `.venv\Scripts\activate` for the fourth line. Use the same `.env` as above, and list `.venv/`, `.env` and `notes.db` in `.gitignore`.

`notes.py`:

```python
import os
import sqlite3

db = sqlite3.connect(os.environ.get("DB_FILE", "notes.db"), isolation_level=None)
db.execute(
    """CREATE TABLE IF NOT EXISTS notes (
        id INTEGER PRIMARY KEY,
        user_id INTEGER NOT NULL,
        text TEXT NOT NULL
    )"""
)


def add_note(user_id, text):
    db.execute("INSERT INTO notes (user_id, text) VALUES (?, ?)", (user_id, text))


def list_notes(user_id):
    query = "SELECT id, text FROM notes WHERE user_id = ? ORDER BY id DESC LIMIT 10"
    return db.execute(query, (user_id,)).fetchall()


def remove_note(user_id, note_id):
    query = "DELETE FROM notes WHERE user_id = ? AND id = ?"
    return db.execute(query, (user_id, note_id)).rowcount > 0


def count_users():
    return db.execute("SELECT COUNT(DISTINCT user_id) FROM notes").fetchone()[0]
```

`bot.py`:

```python
import logging
import os

from dotenv import load_dotenv
from telegram import InlineKeyboardButton, InlineKeyboardMarkup
from telegram.ext import (
    Application,
    CallbackQueryHandler,
    CommandHandler,
    MessageHandler,
    filters,
)

from notes import add_note, count_users, list_notes, remove_note

MAX_LENGTH = 200
PRIVATE = filters.ChatType.PRIVATE
log = logging.getLogger("notes-bot")


def show_notes(user_id):
    notes = list_notes(user_id)
    text = "\n".join(f"{i}. {note}" for i, (_, note) in enumerate(notes, 1))
    buttons = [
        [InlineKeyboardButton(f"Delete {i}", callback_data=f"delete:{note_id}")]
        for i, (note_id, _) in enumerate(notes, 1)
    ]
    return text or "You have no notes yet.", InlineKeyboardMarkup(buttons)


async def start(update, context):
    await update.message.reply_text(
        "Send me a text and I will keep it.\n"
        "/list shows your notes.\n"
        "/id shows your Telegram number."
    )


async def show_id(update, context):
    await update.message.reply_text(str(update.effective_user.id))


async def show_list(update, context):
    text, keyboard = show_notes(update.effective_user.id)
    await update.message.reply_text(text, reply_markup=keyboard)


async def stats(update, context):
    if str(update.effective_user.id) != os.environ.get("ADMIN_ID"):
        await update.message.reply_text("Only the owner can use this.")
        return
    await update.message.reply_text(f"People with notes: {count_users()}")


async def delete(update, context):
    query = update.callback_query
    removed = remove_note(query.from_user.id, int(context.match[1]))
    await query.answer("Deleted" if removed else "That note is already gone")
    if removed:
        text, keyboard = show_notes(query.from_user.id)
        await query.edit_message_text(text, reply_markup=keyboard)


async def save(update, context):
    text = update.message.text
    if len(text) > MAX_LENGTH:
        await update.message.reply_text(f"Keep it under {MAX_LENGTH} letters.")
        return
    add_note(update.effective_user.id, text)
    await update.message.reply_text("Saved. /list shows your notes.")


async def unknown_command(update, context):
    await update.message.reply_text("I do not know that command. Try /help.")


async def not_text(update, context):
    await update.message.reply_text("I can only keep text.")


async def failed(update, context):
    log.error("An update failed", exc_info=context.error)


def create_bot(token):
    bot = Application.builder().token(token).build()
    new = PRIVATE & filters.UpdateType.MESSAGE
    bot.add_handler(CommandHandler(["start", "help"], start, new))
    bot.add_handler(CommandHandler("id", show_id, new))
    bot.add_handler(CommandHandler("list", show_list, new))
    bot.add_handler(CommandHandler("stats", stats, new))
    bot.add_handler(CallbackQueryHandler(delete, r"^delete:(\d+)$"))
    bot.add_handler(MessageHandler(new & filters.COMMAND, unknown_command))
    bot.add_handler(MessageHandler(new & filters.TEXT, save))
    bot.add_handler(MessageHandler(new & ~filters.StatusUpdate.ALL, not_text))
    bot.add_error_handler(failed)
    return bot


if __name__ == "__main__":
    load_dotenv()
    logging.basicConfig(level=logging.INFO)
    logging.getLogger("httpx").setLevel(logging.WARNING)
    create_bot(os.environ["BOT_TOKEN"]).run_polling()
```

Start it with `python bot.py`. Keep the `httpx` line: without it, the log shows the address of every call, and your token is part of that address.

## Save data

| You have | Use |
|---|---|
| One bot on a computer or server that is yours | SQLite, as above. One file, nothing to install |
| A host that clears its files, such as Render's free plan | A PostgreSQL database that runs somewhere else |
| Data you can lose, such as "which step is this person on" | A variable. It is gone after a restart |

Save as little as you can about people, and give them a way to delete it.

## Groups

This bot only answers in private chats, because of `chatType('private')` in JavaScript and `ChatType.PRIVATE` in Python. Notes in a group would be shown to everyone.

To make a group bot, take that part out and know this rule. Bots start with **privacy mode** on. In a group they then get only:

- commands meant for them, such as `/list@your_bot`
- plain commands such as `/list`, if your bot was the last bot to write there
- replies to the bot's own messages
- messages about the group, such as "Sam joined"

To read every message, send `/setprivacy` to BotFather and turn it off, then remove the bot from the group and add it again. A bot that is a group admin always gets every message. Ask for this only when the bot needs it.

If your bot is not made for groups, turn them off with `/setjoingroups`.

## Sending limits

Checked December 2026:

| Where | Limit |
|---|---|
| One chat | About 1 message each second |
| One group | 20 messages each minute |
| All people together | About 30 messages each second |
| One message | 4096 letters |

Over the limit, Telegram answers with error `429` and says how many seconds to wait. For grammY, the package `@grammyjs/auto-retry` waits and tries again for you. To write to many people, send slowly, and stop writing to people who blocked the bot (error `403`).

## Test it

Make a second bot with BotFather for testing, with its own token. Then you can break things without bothering anyone.

### `test/bot.test.js`

This test runs without Telegram. It catches what the bot wants to send, so it needs no token and no internet.

```js
import assert from 'node:assert/strict'
import test from 'node:test'

process.env.DB_FILE = ':memory:'
const { createBot } = await import('../src/bot.js')

const ME = { id: 1, first_name: 'Me', is_bot: false }
const OTHER = { id: 2, first_name: 'Other', is_bot: false }

function start() {
  const sent = []
  const bot = createBot('1:test', ME.id)
  bot.botInfo = { id: 9, is_bot: true, first_name: 'Notes', username: 'notes_bot' }
  bot.api.config.use((call, method, payload) => {
    sent.push({ method, ...payload })
    return { ok: true, result: true }
  })
  const chat = (from) => ({ id: from.id, type: 'private', first_name: from.first_name })
  const write = (from, text) => {
    const length = text.split(' ')[0].length
    const entities = text.startsWith('/') ? [{ type: 'bot_command', offset: 0, length }] : []
    return bot.handleUpdate({ update_id: 1, message: { message_id: 1, date: 0, from, chat: chat(from), text, entities } })
  }
  const press = (from, data) =>
    bot.handleUpdate({ update_id: 1, callback_query: { id: '1', from, chat_instance: '1', data, message: { message_id: 1, date: 0, chat: chat(from) } } })
  return { sent, write, press }
}

test('nobody can delete the note of someone else', async () => {
  const { sent, write, press } = start()
  await write(ME, 'Buy milk')
  await write(ME, '/list')
  assert.equal(sent.at(-1).text, '1. Buy milk')
  const { callback_data: button } = sent.at(-1).reply_markup.inline_keyboard[0][0]

  await press(OTHER, button)
  assert.equal(sent.at(-1).text, 'That note is already gone')

  await press(ME, button)
  assert.equal(sent.at(-1).text, 'You have no notes yet.')
})

test('only the owner sees the stats', async () => {
  const { sent, write } = start()
  await write(OTHER, '/stats')
  assert.equal(sent.at(-1).text, 'Only the owner can use this.')
  await write(ME, '/stats')
  assert.match(sent.at(-1).text, /^People with notes/)
})
```

Run it with `npm test`.

## Run it all day

When you close your computer, the bot stops. These keep it running. Prices checked December 2026, so look again before you pay.

| Place | Cost | Way to get updates | Know this |
|---|---|---|---|
| Your own computer or a Raspberry Pi | Free, plus power | Long polling | Must stay on and online |
| Render, free web service | Free | Webhook | Sleeps after 15 minutes without visits and needs about a minute to wake. Files are cleared, so `notes.db` is lost |
| Render, background worker | From $7 a month | Long polling | Always on. Files are cleared at each new version, unless you add a disk |
| Railway | Hobby plan, $5 a month with $5 of use included | Long polling | You pay for use above that |
| A small Linux server (VPS) | Depends on the company | Either one | You do the updates and security yourself |

**Run only one copy.** Two copies with the same token fight over the updates, and Telegram answers `409`.

On a Linux server, let systemd start the bot and restart it after a crash. Put this in `/etc/systemd/system/notes-bot.service`, with your own user and folder:

```ini
[Unit]
Description=Notes bot
After=network-online.target
Wants=network-online.target

[Service]
User=bot
WorkingDirectory=/home/bot/notes-bot
ExecStart=/usr/bin/npm start
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

```sh
sudo systemctl enable --now notes-bot
journalctl -u notes-bot -f
```

### Use a webhook

For a host that gives you an `https` address, use this `src/index.js` instead. The rest of the bot stays the same.

```js
import { createServer } from 'node:http'
import { webhookCallback } from 'grammy'
import { createBot } from './bot.js'

const { BOT_TOKEN, ADMIN_ID, PUBLIC_URL, WEBHOOK_SECRET, PORT = 3000 } = process.env
if (!BOT_TOKEN || !PUBLIC_URL || !WEBHOOK_SECRET) {
  throw new Error('Set BOT_TOKEN, PUBLIC_URL and WEBHOOK_SECRET')
}

const bot = createBot(BOT_TOKEN, Number(ADMIN_ID))
const handle = webhookCallback(bot, 'http', { secretToken: WEBHOOK_SECRET })

createServer(async (request, response) => {
  if (request.method !== 'POST' || request.url !== '/telegram') {
    response.writeHead(404).end()
    return
  }
  try {
    await handle(request, response)
  } catch (error) {
    console.error('An update failed:', error.stack)
    if (!response.headersSent) response.writeHead(500).end()
  }
}).listen(PORT)

await bot.api.setWebhook(`${PUBLIC_URL}/telegram`, { secret_token: WEBHOOK_SECRET })
```

`PUBLIC_URL` is your address without `/` at the end, such as `https://my-bot.example.com`. Make the secret with `openssl rand -hex 32`. Set all of them in the host's settings page, not in the code. A host without a `.env` file needs the start command `node src/index.js`.

With an answer such as `500`, Telegram sends the same update again later. To go back to long polling, run `npm start` with the first `src/index.js`. grammY removes the webhook for you.

## Keep it safe

- **Check the webhook secret.** Your address is public, so anyone can send a fake update to it. Telegram adds your secret to every real one, and `secretToken` above refuses the rest.
- **Check who asks, every time.** Compare the user's number, `ctx.from.id`, not the name or username. Those can change.
- **Do not trust button data.** A changed Telegram app can send any data. That is why `removeNote` also checks `user_id`, so nobody can delete the note of someone else by guessing a number.
- **Check what people type:** length, form and meaning.
- **Send plain text by default.** With `parse_mode: 'HTML'`, a `<` in someone's text breaks the message or changes how it looks. Replace `&`, `<` and `>` first.
- **Do not log messages.** They are private. Log what failed, not what people wrote.
- **Never run what people send** as code or as a terminal command.

## If it does not work

| You see | Try |
|---|---|
| `401: Unauthorized` or `404: Not Found` when it starts | The token is wrong or old. Copy it again from BotFather |
| `409: Conflict` | Another copy is running, or a webhook is set. Stop the other copy |
| `400: message is not modified` | You edited a message to the same text. Edit only when something changed |
| `400: query is too old` | You answered a button too late. Call `answerCallbackQuery` first, then do slow work |
| `403: bot was blocked by the user` | Normal. Stop writing to that person |
| `429: Too Many Requests` | Wait the seconds in `retry_after`, then send more slowly |
| A button keeps loading | `answerCallbackQuery` is missing for that button |
| The bot ignores messages in a group | This one only answers in private chats. See [Groups](#groups) |
| No updates with a webhook | Open `https://api.telegram.org/bot<token>/getWebhookInfo` and read `last_error_message`. The token is in that address, so do not share it |
