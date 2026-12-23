# Discord bot recipes

Ready pieces for the bot from [How to build a Discord bot](discord-bot.md). Build that one first. The files here fit into the same folders, in JavaScript. The most used ones in Python are [at the end](#the-same-in-python).

Put each command in `src/commands/`, add it to `src/commands/index.js`, and run `npm run register`.

## Pick a recipe

**Hover** to see what you need. **Click** for the code.

- [Embeds](#embeds "A message with a title, colour and fields. Needs no permission in a reply.")
- [Buttons](#buttons "Ask yes or no before something happens. Needs no permission.")
- [Menus and roles](#menus-and-roles "People pick their own role. Needs: Manage Roles, and the bot's role above the others.")
- [Forms](#forms "A window with text fields. Needs: Send Messages, if the result goes to a channel.")
- [Welcome messages](#welcome-messages "Greets new people. Needs: Send Messages, View Channels and the Server Members intent.")
- [Moderation](#moderation "Time someone out. Needs: Timeout Members.")
- [Reminders and saved data](#reminders-and-saved-data "Sends a message later, also after a restart. Needs: Send Messages.")
- [A message every day](#a-message-every-day "Posts at a fixed time. Needs: Send Messages.")

## First, let the bot hear clicks

Buttons, menus and forms are interactions too, but they have a `customId` that you choose instead of a command name. Change `src/handle.js` so it finds code for both.

`src/handle.js`:

```js
import { MessageFlags } from 'discord.js'
import { commands } from './commands/index.js'
import { components } from './components/index.js'

function findCode(interaction) {
  if (interaction.isChatInputCommand()) return commands.get(interaction.commandName)?.execute
  if (interaction.isMessageComponent() || interaction.isModalSubmit()) return components.get(interaction.customId)
}

export async function handle(interaction) {
  const run = findCode(interaction)
  if (!run) return
  try {
    await run(interaction)
  } catch (error) {
    console.error(error)
    const message = { content: 'Something went wrong. Try again later.', flags: MessageFlags.Ephemeral }
    if (interaction.deferred || interaction.replied) await interaction.followUp(message)
    else await interaction.reply(message)
  }
}
```

`src/components/index.js`:

```js
import { saveFeedback } from './feedback.js'
import { chooseRoles } from './roles.js'

export const components = new Map([
  ['choose-roles', chooseRoles],
  ['feedback', saveFeedback],
])
```

The 3 second rule counts for clicks as well.

## Embeds

An embed is a box with a title, a colour and fields.

`src/commands/server.js`:

```js
import { EmbedBuilder, InteractionContextType, SlashCommandBuilder } from 'discord.js'

export const data = new SlashCommandBuilder()
  .setName('server')
  .setDescription('Show facts about this server')
  .setContexts(InteractionContextType.Guild)

export async function execute(interaction) {
  const { guild } = interaction
  const embed = new EmbedBuilder()
    .setTitle(guild.name)
    .setColor(0x2f6f73)
    .addFields(
      { name: 'Members', value: String(guild.memberCount), inline: true },
      { name: 'Made on', value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:D>`, inline: true },
    )
  await interaction.reply({ embeds: [embed] })
}
```

`<t:...:D>` is a date that Discord shows in each person's own language and time zone. `setContexts` hides the command in private messages, where there is no server.

| Part | Most |
|---|---|
| Description | 4,096 characters |
| Fields | 25 |
| One field's value | 1,024 characters |
| All embeds in one message together | 6,000 characters |

Not like this: a number as a field value. It must be text, so use `String(...)`.

## Buttons

Ask before something that cannot be undone. This one deletes messages, and needs **Manage Messages** and **Read Message History**.

`src/commands/clear.js`:

```js
import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  InteractionContextType,
  MessageFlags,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from 'discord.js'

export const data = new SlashCommandBuilder()
  .setName('clear')
  .setDescription('Delete the newest messages in this channel')
  .setContexts(InteractionContextType.Guild)
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
  .addIntegerOption((option) =>
    option.setName('count').setDescription('How many').setMinValue(1).setMaxValue(100).setRequired(true),
  )

export async function execute(interaction) {
  const count = interaction.options.getInteger('count')
  const buttons = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('clear-yes').setLabel('Delete').setStyle(ButtonStyle.Danger),
    new ButtonBuilder().setCustomId('clear-no').setLabel('Cancel').setStyle(ButtonStyle.Secondary),
  )
  const { resource } = await interaction.reply({
    content: `Delete the newest ${count} messages?`,
    components: [buttons],
    flags: MessageFlags.Ephemeral,
    withResponse: true,
  })

  const click = await resource.message.awaitMessageComponent({ time: 30_000 }).catch(() => null)
  if (click?.customId !== 'clear-yes') {
    const answer = { content: 'Nothing was deleted.', components: [] }
    await (click ? click.update(answer) : interaction.editReply(answer))
    return
  }
  await click.deferUpdate()
  const deleted = await interaction.channel.bulkDelete(count, true)
  await interaction.editReply({ content: `Deleted ${deleted.size} messages.`, components: [] })
}
```

- `awaitMessageComponent` waits for one click, here for 30 seconds. After a restart the buttons no longer work, which is fine for a quick question.
- Only the person who used the command can see an ephemeral message, so nobody else can click.
- `true` in `bulkDelete` skips messages older than 14 days, because Discord refuses to delete those together.

For buttons that must work for days, give them a `customId` and add it to `src/components/index.js`, as the next recipe does. A row holds up to 5 buttons.

## Menus and roles

People pick their own roles from a list. The bot needs **Manage Roles**, and its own role must be **above** these roles in the server settings.

`src/roles.js`:

```js
export const roles = [
  { id: '111111111111111111', name: 'News' },
  { id: '222222222222222222', name: 'Events' },
]
```

Put your own role IDs there: right-click a role and choose **Copy Role ID**.

`src/commands/roles.js`:

```js
import {
  ActionRowBuilder,
  InteractionContextType,
  MessageFlags,
  SlashCommandBuilder,
  StringSelectMenuBuilder,
} from 'discord.js'
import { roles } from '../roles.js'

export const data = new SlashCommandBuilder()
  .setName('roles')
  .setDescription('Pick what you want to hear about')
  .setContexts(InteractionContextType.Guild)

export async function execute(interaction) {
  const menu = new StringSelectMenuBuilder()
    .setCustomId('choose-roles')
    .setPlaceholder('Pick your roles')
    .setMinValues(0)
    .setMaxValues(roles.length)
    .addOptions(
      roles.map(({ id, name }) => ({
        label: name,
        value: id,
        default: interaction.member.roles.cache.has(id),
      })),
    )
  await interaction.reply({
    content: 'You get a message only for what you pick.',
    components: [new ActionRowBuilder().addComponents(menu)],
    flags: MessageFlags.Ephemeral,
  })
}
```

`src/components/roles.js`:

```js
import { roles } from '../roles.js'

export async function chooseRoles(interaction) {
  await interaction.deferUpdate()
  const { member, values } = interaction
  const picked = roles.filter(({ id }) => values.includes(id))
  const others = roles.filter(({ id }) => !values.includes(id))
  if (picked.length) await member.roles.add(picked.map(({ id }) => id))
  if (others.length) await member.roles.remove(others.map(({ id }) => id))
  await interaction.editReply({
    content: `Your roles: ${picked.map(({ name }) => name).join(', ') || 'none'}`,
    components: [],
  })
}
```

Not like this: `member.roles.add(values)`. Only give roles from your own list, never one with special permissions.

A menu has up to 25 choices. There are also ready menus for people, roles and channels: `UserSelectMenuBuilder`, `RoleSelectMenuBuilder` and `ChannelSelectMenuBuilder`.

## Forms

Discord calls a form a modal. It opens as a window.

`src/commands/feedback.js`:

```js
import {
  InteractionContextType,
  LabelBuilder,
  ModalBuilder,
  SlashCommandBuilder,
  TextInputBuilder,
  TextInputStyle,
} from 'discord.js'

export const data = new SlashCommandBuilder()
  .setName('feedback')
  .setDescription('Tell the team what you think')
  .setContexts(InteractionContextType.Guild)

export async function execute(interaction) {
  const text = new TextInputBuilder()
    .setCustomId('text')
    .setStyle(TextInputStyle.Paragraph)
    .setMinLength(5)
    .setMaxLength(1000)
  const form = new ModalBuilder()
    .setCustomId('feedback')
    .setTitle('Feedback')
    .addLabelComponents(new LabelBuilder().setLabel('What should be better?').setTextInputComponent(text))
  await interaction.showModal(form)
}
```

`src/components/feedback.js`:

```js
import { MessageFlags } from 'discord.js'

export async function saveFeedback(interaction) {
  await interaction.deferReply({ flags: MessageFlags.Ephemeral })
  const text = interaction.fields.getTextInputValue('text')
  const channel = await interaction.client.channels.fetch(process.env.FEEDBACK_CHANNEL_ID)
  await channel.send({
    content: `Feedback from ${interaction.user}:\n${text}`,
    allowedMentions: { parse: [] },
  })
  await interaction.editReply('Thank you. The team can read it now.')
}
```

Add `FEEDBACK_CHANNEL_ID` to `.env`.

- `showModal` must be the first answer. You cannot defer before it.
- `allowedMentions: { parse: [] }` stops people from writing `@everyone` through your bot. Use it whenever the bot repeats someone's text.

## Welcome messages

Turn on **Server Members Intent** on the **Bot** page, and add the intent in `src/index.js`:

`src/index.js`:

```js
import { Client, Events, GatewayIntentBits } from 'discord.js'
import { handle } from './handle.js'
import { welcome } from './welcome.js'

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers] })

client.once(Events.ClientReady, (ready) => console.log(`Online as ${ready.user.tag}`))
client.on(Events.InteractionCreate, (interaction) => handle(interaction).catch(console.error))
client.on(Events.GuildMemberAdd, (member) => welcome(member).catch(console.error))

await client.login(process.env.DISCORD_TOKEN)
```

`src/welcome.js`:

```js
export async function welcome(member) {
  const channel = member.guild.systemChannel
  if (!channel || member.user.bot) return
  await channel.send(`Welcome ${member}. Type /roles to pick what you want to hear about.`)
}
```

`systemChannel` is the channel the server picked for system messages. It can be empty.

Not like this: a private message to everyone who joins. Many people have those closed, and it feels like spam.

## Moderation

The bot needs **Timeout Members**.

`src/commands/timeout.js`:

```js
import { InteractionContextType, MessageFlags, PermissionFlagsBits, SlashCommandBuilder } from 'discord.js'

export const data = new SlashCommandBuilder()
  .setName('timeout')
  .setDescription('Stop someone from writing for a while')
  .setContexts(InteractionContextType.Guild)
  .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
  .addUserOption((option) => option.setName('person').setDescription('Who').setRequired(true))
  .addIntegerOption((option) =>
    option.setName('minutes').setDescription('How long').setMinValue(1).setMaxValue(1440).setRequired(true),
  )
  .addStringOption((option) =>
    option.setName('reason').setDescription('Why').setMaxLength(400).setRequired(true),
  )

export async function execute(interaction) {
  const target = interaction.options.getMember('person')
  const minutes = interaction.options.getInteger('minutes')
  const reason = interaction.options.getString('reason')
  const { guild, member } = interaction

  const outranks = (other) =>
    member.id === guild.ownerId || member.roles.highest.comparePositionTo(other.roles.highest) > 0
  if (!target?.moderatable || !outranks(target)) {
    await interaction.reply({ content: 'You or I cannot time this person out.', flags: MessageFlags.Ephemeral })
    return
  }
  await target.timeout(minutes * 60_000, `${interaction.user.tag}: ${reason}`)
  await interaction.reply({
    content: `${target} cannot write for ${minutes} minutes. Reason: ${reason}`,
    allowedMentions: { parse: [] },
  })
}
```

- `setDefaultMemberPermissions` hides the command from people without that permission. A server's admins can change this in the server settings.
- `moderatable` says if the **bot** may do it. `outranks` checks that the **person who typed the command** stands above the target.
- The reason goes in the server's audit log. Discord allows a timeout of up to 28 days.

To block bad words or spam, use Discord's own **AutoMod** in the server settings. It stops a message before anyone sees it, and your bot does not have to read messages.

## Reminders and saved data

Values in your code are gone after a restart. This recipe saves them in SQLite, a database in one file. Node.js 22.13 or newer has it built in.

`src/reminders.js`:

```js
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(process.env.DATABASE_FILE ?? 'bot.db')
db.exec(`CREATE TABLE IF NOT EXISTS reminders (
  id INTEGER PRIMARY KEY,
  channel_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  text TEXT NOT NULL,
  due INTEGER NOT NULL
)`)

export function addReminder({ channelId, userId, text, due }) {
  db.prepare('INSERT INTO reminders (channel_id, user_id, text, due) VALUES (?, ?, ?, ?)')
    .run(channelId, userId, text, due)
}

export async function sendDueReminders(client, now = Date.now()) {
  for (const reminder of db.prepare('SELECT * FROM reminders WHERE due <= ?').all(now)) {
    db.prepare('DELETE FROM reminders WHERE id = ?').run(reminder.id)
    try {
      const channel = await client.channels.fetch(reminder.channel_id)
      await channel.send({
        content: `<@${reminder.user_id}> ${reminder.text}`,
        allowedMentions: { users: [reminder.user_id] },
      })
    } catch (error) {
      console.error(`Reminder ${reminder.id} was not sent`, error)
    }
  }
}
```

`src/commands/remind.js`:

```js
import { InteractionContextType, MessageFlags, SlashCommandBuilder } from 'discord.js'
import { addReminder } from '../reminders.js'

export const data = new SlashCommandBuilder()
  .setName('remind')
  .setDescription('Get a reminder in this channel')
  .setContexts(InteractionContextType.Guild)
  .addIntegerOption((option) =>
    option.setName('minutes').setDescription('In how many minutes').setMinValue(1).setMaxValue(10080).setRequired(true),
  )
  .addStringOption((option) =>
    option.setName('text').setDescription('What about').setMaxLength(500).setRequired(true),
  )

export async function execute(interaction) {
  const due = Date.now() + interaction.options.getInteger('minutes') * 60_000
  addReminder({
    channelId: interaction.channelId,
    userId: interaction.user.id,
    text: interaction.options.getString('text'),
    due,
  })
  await interaction.reply({ content: `I will remind you <t:${Math.floor(due / 1000)}:R>.`, flags: MessageFlags.Ephemeral })
}
```

Then look for due reminders twice a minute, in `src/index.js`:

```js
client.once(Events.ClientReady, (ready) => {
  setInterval(() => sendDueReminders(ready).catch(console.error), 30_000)
})
```

- Save IDs as text. They are too long for a JavaScript number, and the last digits would change.
- The `?` signs keep a value apart from the SQL. Never build SQL with `${text}`.
- Each reminder is deleted before it is sent, so a crash cannot send it twice. One could be lost instead.
- Add `bot.db` to `.gitignore`. Many hosts empty the disk at each new version, so pick one with a disk that stays, often called a volume.

Not like this: one `setTimeout` for each reminder. They are all lost when the bot restarts.

## A message every day

`src/daily.js`:

```js
export function timeUntil(hour, now = new Date()) {
  const next = new Date(now)
  next.setUTCHours(hour, 0, 0, 0)
  if (next <= now) next.setUTCDate(next.getUTCDate() + 1)
  return next - now
}

export function everyDayAt(hour, job) {
  setTimeout(() => {
    job().catch(console.error)
    everyDayAt(hour, job)
  }, timeUntil(hour))
}
```

Use it in `src/index.js`. The hour is in UTC, so 8 is 8:00 in London in winter and 15:00 in Vietnam:

```js
client.once(Events.ClientReady, (ready) => {
  everyDayAt(8, async () => {
    const channel = await ready.channels.fetch(process.env.DAILY_CHANNEL_ID)
    await channel.send('Good morning. What are you building today?')
  })
})
```

If the bot is off at that time, the message is skipped.

## The same in Python

These are a button, a form and a daily message for `bot.py` from [the first page](discord-bot.md#the-same-bot-in-python). Add two imports at the top:

```python
import datetime
from discord.ext import tasks
```

Add the rest above the `if __name__` line:

```python
class Confirm(discord.ui.View):
    def __init__(self):
        super().__init__(timeout=30)
        self.confirmed = False

    @discord.ui.button(label="Delete", style=discord.ButtonStyle.danger)
    async def yes(self, interaction: discord.Interaction, button: discord.ui.Button):
        self.confirmed = True
        await interaction.response.defer()
        self.stop()

    @discord.ui.button(label="Cancel", style=discord.ButtonStyle.secondary)
    async def no(self, interaction: discord.Interaction, button: discord.ui.Button):
        await interaction.response.defer()
        self.stop()


@bot.tree.command(description="Delete the newest messages in this channel")
@app_commands.guild_only()
@app_commands.default_permissions(manage_messages=True)
async def clear(interaction: discord.Interaction, count: app_commands.Range[int, 1, 100]):
    view = Confirm()
    await interaction.response.send_message(f"Delete the newest {count} messages?", view=view, ephemeral=True)
    await view.wait()
    if not view.confirmed:
        await interaction.edit_original_response(content="Nothing was deleted.", view=None)
        return
    deleted = await interaction.channel.purge(limit=count)
    await interaction.edit_original_response(content=f"Deleted {len(deleted)} messages.", view=None)


class Feedback(discord.ui.Modal, title="Feedback"):
    text = discord.ui.Label(
        text="What should be better?",
        component=discord.ui.TextInput(style=discord.TextStyle.paragraph, min_length=5, max_length=1000),
    )

    async def on_submit(self, interaction: discord.Interaction):
        await interaction.response.defer(ephemeral=True, thinking=True)
        channel = await interaction.client.fetch_channel(int(os.environ["FEEDBACK_CHANNEL_ID"]))
        await channel.send(
            f"Feedback from {interaction.user.mention}:\n{self.text.component.value}",
            allowed_mentions=discord.AllowedMentions.none(),
        )
        await interaction.followup.send("Thank you. The team can read it now.", ephemeral=True)


@bot.tree.command(description="Tell the team what you think")
@app_commands.guild_only()
async def feedback(interaction: discord.Interaction):
    await interaction.response.send_modal(Feedback())


@tasks.loop(time=datetime.time(hour=8, tzinfo=datetime.timezone.utc))
async def good_morning():
    channel = await bot.fetch_channel(int(os.environ["DAILY_CHANNEL_ID"]))
    await channel.send("Good morning. What are you building today?")
```

To start the daily message, call `good_morning.start()` at the end of `setup_hook`.

## If it does not work

| You see | Try |
|---|---|
| "This interaction failed" after a click | The `customId` is not in `src/components/index.js`, or the bot restarted |
| `Missing Permissions` for a role | Drag the bot's role above that role in the server settings |
| `Invalid Form Body` | A text is empty or too long. The error names the part |
| `Used disallowed intents` | Turn on **Server Members Intent** on the **Bot** page |
| No welcome message | Check the intent, then check that the server has a system messages channel |
| `The reply to this interaction has already been sent or deferred` | You used `reply` after `deferReply`. Use `editReply` |
