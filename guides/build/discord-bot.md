# How to build a Discord bot

A Discord bot is a program with its own Discord account. People type a command, your code runs, and the bot answers. This page builds one small bot, first in JavaScript and then in Python. When it works, add more from the [Discord bot recipes](discord-bot-features.md).

## What a bot can and cannot do

| A bot can | A bot cannot |
|---|---|
| Answer slash commands such as `/roll` | Join a server by itself. Someone who manages the server must add it |
| Show buttons, menus and forms | See channels it has no permission for |
| Post messages, give roles, time people out, if the server allows it | Change people whose highest role is equal to or above the bot's |
| Know when someone joins, if you turn that on | Read every message, unless you turn that on and Discord allows it |

Use a bot account, never your own. [Automating a normal user account](https://support.discord.com/hc/en-us/articles/115002192352) is against Discord's rules, and the account can be closed.

## What you need

- A Discord account and a server of your own for testing. Making one is free: press **+** in the server list.
- Node.js 22 or newer, or Python 3.10 or newer.
- A code editor and a terminal.

## Make the bot in the Developer Portal

1. Open [discord.com/developers/applications](https://discord.com/developers/applications) and choose **New Application**. Give it a name.
2. On **General Information**, copy the **Application ID**. It is not secret.
3. On **Bot**, choose **Reset Token** and copy the token. Discord shows it once.
4. On the same page, leave the three **Privileged Gateway Intents** off. This bot does not need them.
5. On **Installation**, turn off **User Install** and keep **Guild Install**. "Guild" is Discord's word for a server.
6. Under **Default Install Settings**, add the scopes `applications.commands` and `bot`. Leave **Permissions** empty.
7. Copy the **Install Link**, open it in your browser and add the bot to your test server.

The bot is now in the member list, but offline. It comes online when your code runs.

### Keep the token safe

The token is the bot's password. Anyone who has it controls the bot.

- Keep it in `.env`, and list `.env` in [`.gitignore`](../files/gitignore.md) before your first commit.
- Never put it in code, a screenshot or a chat.
- If it leaks, choose **Reset Token** at once. The old one stops working.

### Ask for the fewest permissions

A bot needs no permission to answer its own slash commands. Add one only when a feature needs it:

| The bot must | Permission |
|---|---|
| Post in a channel by itself | View Channels, Send Messages |
| Post embeds by itself | Embed Links |
| Give and remove roles | Manage Roles |
| Time people out | Timeout Members |
| Delete other people's messages | Manage Messages, Read Message History |

Do not choose **Administrator**. If the token leaks, the thief can then do everything in every server the bot is in.

## How the bot and Discord talk

| Way | How it works | Use it for |
|---|---|---|
| Gateway | Your program opens a WebSocket to Discord and keeps it open. Discord sends events down that line | Most bots. It runs on your own computer, with no web address. This page uses it |
| HTTP interactions | Discord sends each command to a web address of yours. You must check the signature on every request | Bots with only commands and buttons, on a web server you already have |

With HTTP your bot cannot see events such as someone joining, and it does not show as online. To answer, both ways use Discord's normal [web API](../how-apis-work.md).

### Intents

An intent says which events you want. Ask only for what you use.

| Intent | You get | Privileged |
|---|---|---|
| `Guilds` | Servers, channels and roles. Almost every bot needs it | No |
| `GuildMessages` | That a message was sent, but not its text | No |
| `GuildMembers` | People joining, leaving and changing | Yes |
| `MessageContent` | The text of messages | Yes |
| `GuildPresences` | Who is online and what they are doing | Yes |

Privileged intents must be turned on in the code **and** on the **Bot** page. Slash commands need none of them, so use a command instead of reading messages.

## Folders

**Hover over a name** to see what it can contain. **Click it** to see an example.

- [`src/`](#src "Can contain: your own code. Not here: installed packages or the token.")
  - [`src/index.js`](#srcindexjs "Can contain: the code that starts the bot and connects. Not here: what each command does.")
  - [`src/handle.js`](#srchandlejs "Can contain: the code that finds the right command and catches errors. Not here: what each command does.")
  - [`src/register.js`](#srcregisterjs "Can contain: the code that tells Discord which commands exist. Not here: code that runs all day.")
  - [`src/commands/`](#srccommands "Can contain: one file for each command. Not here: the login.")
- [`test/`](#test "Can contain: code that checks your commands without Discord. Not here: a real token.")
- [`package.json`](#packagejson "Can contain: package names and commands. Not here: the token.")
- [`.env`](#env "Can contain: the token and IDs. Not here: anything you put on GitHub.")
- [`.gitignore`](../files/gitignore.md "Can contain: names of files git must skip, such as .env and node_modules. Not here: the secrets themselves.")

## The bot in JavaScript

It has three commands: `/ping` answers, `/roll` rolls a die, and `/repo` looks something up on GitHub, which can be slow.

```sh
mkdir my-bot
cd my-bot
npm init -y
npm pkg set type=module
npm install discord.js
mkdir -p src/commands test
```

### `package.json`

Add these scripts. npm writes the rest. [How to write a package.json file](../files/package-json.md)

```json
{
  "scripts": {
    "register": "node --env-file=.env src/register.js",
    "start": "node --env-file=.env src/index.js",
    "test": "node --test"
  }
}
```

### `.env`

```text
DISCORD_TOKEN=paste-your-token-here
APPLICATION_ID=paste-the-application-id-here
GUILD_ID=paste-your-test-server-id-here
```

For the server ID, turn on **Developer Mode** in Discord's settings, under **Advanced**. Then right-click your server and choose **Copy Server ID**.

Not like this: `const token = 'MTIz...'` in a `.js` file. The token ends up on GitHub.

### `src/`

Your own code.

- `src/index.js`: connects to Discord
- `src/handle.js`: sends each command to its file
- `src/register.js`: you run it once after you change a command
- `src/commands/`: one file for each command

### `src/commands/`

Each file has two parts: `data` says what the command looks like, and `execute` says what it does.

`src/commands/ping.js`:

```js
import { SlashCommandBuilder } from 'discord.js'

export const data = new SlashCommandBuilder()
  .setName('ping')
  .setDescription('Check that the bot answers')

export async function execute(interaction) {
  await interaction.reply('Pong')
}
```

`src/commands/roll.js`:

```js
import { SlashCommandBuilder } from 'discord.js'

export const data = new SlashCommandBuilder()
  .setName('roll')
  .setDescription('Roll a die')
  .addIntegerOption((option) =>
    option.setName('sides').setDescription('How many sides, 6 if empty').setMinValue(2).setMaxValue(100),
  )

export async function execute(interaction) {
  const sides = interaction.options.getInteger('sides') ?? 6
  const result = Math.floor(Math.random() * sides) + 1
  await interaction.reply(`You rolled ${result} out of ${sides}`)
}
```

`src/commands/repo.js`:

```js
import { SlashCommandBuilder } from 'discord.js'

export const data = new SlashCommandBuilder()
  .setName('repo')
  .setDescription('Look up a GitHub project')
  .addStringOption((option) =>
    option.setName('name').setDescription('For example nodejs/node').setRequired(true),
  )

export async function execute(interaction) {
  const name = interaction.options.getString('name')
  if (!/^[\w-]+\/[\w.-]+$/.test(name)) {
    await interaction.reply('Write it as owner/project, for example nodejs/node')
    return
  }
  await interaction.deferReply()
  const response = await fetch(`https://api.github.com/repos/${name}`)
  if (response.status === 404) {
    await interaction.editReply('GitHub has no public project with that name')
    return
  }
  if (!response.ok) throw new Error(`GitHub answered ${response.status}`)
  const repo = await response.json()
  await interaction.editReply(`${repo.full_name} has ${repo.stargazers_count} stars: ${repo.html_url}`)
}
```

`src/commands/index.js`:

```js
import * as ping from './ping.js'
import * as repo from './repo.js'
import * as roll from './roll.js'

export const commands = new Map([ping, repo, roll].map((command) => [command.data.name, command]))
```

Not like this: one long file with an `if` for every command. A new command is a new file and one more line in `index.js`.

### `src/handle.js`

One place catches the errors of every command, so a broken command does not stop the bot.

`src/handle.js`:

```js
import { MessageFlags } from 'discord.js'
import { commands } from './commands/index.js'

export async function handle(interaction) {
  if (!interaction.isChatInputCommand()) return
  const command = commands.get(interaction.commandName)
  try {
    if (!command) throw new Error(`No code for /${interaction.commandName}`)
    await command.execute(interaction)
  } catch (error) {
    console.error(error)
    const message = { content: 'Something went wrong. Try again later.', flags: MessageFlags.Ephemeral }
    if (interaction.deferred || interaction.replied) await interaction.followUp(message)
    else await interaction.reply(message)
  }
}
```

`Ephemeral` means only the person who used the command sees it. Write the real error in your terminal, not in the channel.

### `src/index.js`

`src/index.js`:

```js
import { Client, Events, GatewayIntentBits } from 'discord.js'
import { handle } from './handle.js'

const client = new Client({ intents: [GatewayIntentBits.Guilds] })

client.once(Events.ClientReady, (ready) => console.log(`Online as ${ready.user.tag}`))
client.on(Events.InteractionCreate, (interaction) => handle(interaction).catch(console.error))

await client.login(process.env.DISCORD_TOKEN)
```

### `src/register.js`

Discord must know a command before anyone can type it. Run this again after you change a name, a description or an option. You do not need it after you change `execute`.

`src/register.js`:

```js
import { REST, Routes } from 'discord.js'
import { commands } from './commands/index.js'

const { APPLICATION_ID, DISCORD_TOKEN, GUILD_ID } = process.env
const route = GUILD_ID
  ? Routes.applicationGuildCommands(APPLICATION_ID, GUILD_ID)
  : Routes.applicationCommands(APPLICATION_ID)
const body = [...commands.values()].map((command) => command.data.toJSON())

await new REST().setToken(DISCORD_TOKEN).put(route, { body })
console.log(`Registered ${body.length} commands ${GUILD_ID ? 'in one server' : 'everywhere'}`)
```

With `GUILD_ID` the commands change at once, but only in that server. Remove `GUILD_ID` from `.env` when the bot is ready for every server. If you then see each command twice in your test server, register once more with `GUILD_ID` set and `body` as `[]`.

Not like this: registering every time the bot starts. Discord allows 200 new commands a day for each server.

### Run it

```sh
npm run register
npm start
```

You see `Online as ...`. Type `/ping` in your test server. Stop the bot with `Ctrl+C`.

### `test/`

A test can use a pretend interaction, so it needs no token and no internet.

`test/roll.test.js`:

```js
import assert from 'node:assert/strict'
import test from 'node:test'
import { execute } from '../src/commands/roll.js'

test('a die without sides has 6', async () => {
  const replies = []
  await execute({
    options: { getInteger: () => null },
    reply: async (message) => replies.push(message),
  })
  assert.match(replies[0], /^You rolled [1-6] out of 6$/)
})
```

## The same bot in Python

```sh
mkdir my-bot
cd my-bot
python -m venv .venv
source .venv/bin/activate
pip install discord.py python-dotenv
```

On Windows, use `.venv\Scripts\activate` for the fourth line. Make the same `.env` as above; `APPLICATION_ID` is not needed. Add `.venv/` and `.env` to `.gitignore`.

`bot.py`:

```python
import logging
import os
import random
import re

import aiohttp
import discord
from discord import app_commands
from dotenv import load_dotenv


class Bot(discord.Client):
    def __init__(self):
        super().__init__(intents=discord.Intents(guilds=True))
        self.tree = app_commands.CommandTree(self)

    async def setup_hook(self):
        guild_id = os.getenv("GUILD_ID")
        if guild_id:
            guild = discord.Object(id=int(guild_id))
            self.tree.copy_global_to(guild=guild)
            await self.tree.sync(guild=guild)
        else:
            await self.tree.sync()

    async def on_ready(self):
        print(f"Online as {self.user}")


bot = Bot()


@bot.tree.command(description="Check that the bot answers")
async def ping(interaction: discord.Interaction):
    await interaction.response.send_message("Pong")


@bot.tree.command(description="Roll a die")
@app_commands.describe(sides="How many sides, 6 if empty")
async def roll(interaction: discord.Interaction, sides: app_commands.Range[int, 2, 100] = 6):
    await interaction.response.send_message(f"You rolled {random.randint(1, sides)} out of {sides}")


@bot.tree.command(description="Look up a GitHub project")
@app_commands.describe(name="For example nodejs/node")
async def repo(interaction: discord.Interaction, name: str):
    if not re.fullmatch(r"[\w-]+/[\w.-]+", name, re.ASCII):
        await interaction.response.send_message("Write it as owner/project, for example nodejs/node")
        return
    await interaction.response.defer()
    async with aiohttp.ClientSession() as session:
        async with session.get(f"https://api.github.com/repos/{name}") as response:
            if response.status == 404:
                await interaction.followup.send("GitHub has no public project with that name")
                return
            response.raise_for_status()
            data = await response.json()
    await interaction.followup.send(f"{data['full_name']} has {data['stargazers_count']} stars: {data['html_url']}")


@bot.tree.error
async def on_error(interaction: discord.Interaction, error: app_commands.AppCommandError):
    logging.error("Command failed", exc_info=error)
    message = "Something went wrong. Try again later."
    if interaction.response.is_done():
        await interaction.followup.send(message, ephemeral=True)
    else:
        await interaction.response.send_message(message, ephemeral=True)


if __name__ == "__main__":
    load_dotenv()
    bot.run(os.environ["DISCORD_TOKEN"], root_logger=True)
```

Start it with `python bot.py`. `sync` registers the commands. That is fine for a small bot; when it grows, sync only after a command changed.

`aiohttp` comes with discord.py. Do not use `requests` here: it stops the whole bot until the answer arrives.

## The 3 second rule

Discord waits 3 seconds for the first answer. After that, people see "The application did not respond", even if your code finishes later.

| Your command takes | Do this |
|---|---|
| Less than a second | `reply` |
| Longer, or you are not sure | `deferReply` first, then `editReply`. Discord shows "thinking" |

After a defer you have 15 minutes. Decide before the defer if the answer is only for one person: `deferReply({ flags: MessageFlags.Ephemeral })` in JavaScript, `defer(ephemeral=True)` in Python. Work that takes longer than 15 minutes should end with a normal message in the channel.

## Limits

| Limit | Number |
|---|---|
| Requests to Discord, for the whole bot | 50 a second. Answers to interactions do not count |
| One route, such as posting in one channel | Changes. Discord says it in each answer |
| Wrong requests (`401`, `403` and `429`) | 10,000 in 10 minutes, then Discord blocks your address for a while |
| Text in one message | 2,000 characters |
| Slash commands | 100 for all servers |

discord.js and discord.py wait for you when a limit is reached. You only need to avoid loops that send many messages, and to stop when you get `401` or `403` instead of trying again.

## Test it

1. Test on your own server with `GUILD_ID` set.
2. Try each command with odd values: empty, too long, the wrong kind.
3. Try it with a second account that has no special role.
4. Turn your internet off and on. The bot should connect again by itself.
5. Use a second application, with its own token, for testing once real people use the first one.

## Keep it running

The bot is online only while your program runs. It needs a computer that never sleeps, but not a strong one.

| Where | Cost | Good to know |
|---|---|---|
| A computer at home, such as a Raspberry Pi | Free, apart from power | Stops when your power or internet does |
| Oracle Cloud Always Free | Free | A small Linux server. Harder to set up, and Oracle may take back a server that does almost nothing for a week |
| Fly.io | The free plan covers US$5 of use a month and needs a card. A 512 MB machine that is always on costs US$3.69 | Needs a Dockerfile |
| Render background worker | Paid only, from about US$7 a month | Easy: it runs your GitHub project |
| Any small Linux server (VPS) | Paid, a fixed price each month | You look after it yourself |

Oracle, Fly.io and Render checked December 2026. Look at the current price before you choose.

Free **web** hosting is a bad fit. It sleeps when nobody opens the page, and then your bot goes offline.

On a Linux server, systemd starts the bot after a crash or a restart. Put this in `/etc/systemd/system/my-bot.service`, with your own user name and paths:

```ini
[Unit]
Description=My Discord bot
After=network-online.target
Wants=network-online.target

[Service]
User=bot
WorkingDirectory=/home/bot/my-bot
ExecStart=/usr/bin/node --env-file=.env src/index.js
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target
```

```sh
sudo systemctl enable --now my-bot
journalctl -u my-bot -f
```

The second command shows what the bot prints. Run only one copy: two copies with one token both get every command.

## When it grows

| When | What you must do |
|---|---|
| 100 servers | Verify the app in the Developer Portal. The owner proves who they are |
| 10,000 people can see the app, and it uses a privileged intent | Ask Discord for access, and explain why you need it |
| 2,500 servers | Split the gateway connection into parts, called shards. discord.js and discord.py can do it |

The first two were checked December 2026.

From the first server on, write down what you save about people, keep as little as you can, and delete it when they ask.

## If it does not work

| You see | Try |
|---|---|
| `An invalid token was provided` or `Improper token has been passed` | Reset the token and paste it into `.env` again, without spaces |
| `Used disallowed intents` or `PrivilegedIntentsRequired` | Turn the intent on on the **Bot** page, or remove it from your code |
| The command is not in the list | Run `npm run register`, check `GUILD_ID`, then restart Discord with `Ctrl+R` |
| `Missing Access` when you register | The bot is not in that server, or was added without the `applications.commands` scope |
| "The application did not respond" | The bot is off, it crashed, or it took more than 3 seconds |
| `Unknown interaction` | You answered after 3 seconds. Defer first |
| `Interaction has already been acknowledged` | You used `reply` twice. Use `followUp` or `editReply` |
| `Missing Permissions` | Give the bot the permission, and move its role above the role it must change |
| Message text is empty | You need the `MessageContent` intent. Better: use a slash command |
