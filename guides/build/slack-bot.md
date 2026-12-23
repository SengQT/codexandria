# How to build a Slack bot

A Slack bot is an app that people add to their Slack workspace. It answers commands, reacts when someone mentions it, and shows buttons and forms. This page uses Bolt, Slack's own library, in JavaScript.

## What a Slack bot can and cannot do

| It can | It cannot |
|---|---|
| Answer slash commands such as `/roll` | Do anything you did not ask a scope for |
| Answer when someone writes `@your-bot` | Read a private channel it was not invited to |
| Show buttons, menus and forms | Join a workspace by itself. A member installs it, and some workspaces need an admin's approval |

## What you need

- A Slack workspace where you may install apps. Make a new one for testing, not your company's.
- Node.js 22 or newer, a code editor and a terminal.

## Make the app

1. Open [api.slack.com/apps](https://api.slack.com/apps) and choose **Create New App**, then **From a manifest**. A manifest is a file with all the settings.
2. Pick your test workspace and paste this as JSON:

```json
{
  "display_information": { "name": "My bot" },
  "features": {
    "bot_user": { "display_name": "My bot", "always_online": false },
    "slash_commands": [
      { "command": "/roll", "description": "Roll a die", "usage_hint": "[sides]" },
      { "command": "/feedback", "description": "Tell the team what you think" }
    ]
  },
  "oauth_config": {
    "scopes": { "bot": ["app_mentions:read", "chat:write", "commands"] }
  },
  "settings": {
    "event_subscriptions": { "bot_events": ["app_mention"] },
    "interactivity": { "is_enabled": true },
    "socket_mode_enabled": true
  }
}
```

3. On **Basic Information**, under **App-Level Tokens**, make a token with the scope `connections:write`. It starts with `xapp-`.
4. On **Install App**, install it in your workspace and copy the **Bot User OAuth Token**. It starts with `xoxb-`.
5. In Slack, write `/invite @My bot` in the channel where it must work.

Both tokens are passwords. Keep them in `.env`, and list `.env` in [`.gitignore`](../files/gitignore.md). If one leaks, revoke it on the same site and make a new one.

### Scopes

A scope is one thing the bot may do. Ask for few. After you add one, install the app again.

| Scope | The bot may |
|---|---|
| `commands` | Have slash commands |
| `chat:write` | Post in channels it is in |
| `app_mentions:read` | See messages that mention it |
| `channels:history` | Read all messages in public channels it is in. Avoid it if you can |

## How the bot and Slack talk

| Way | How it works | Use it for |
|---|---|---|
| Socket Mode | Your program opens a WebSocket to Slack | Testing, and bots for your own workspace. No web address needed. This page uses it |
| HTTP | Slack sends each event to a web address of yours. Bolt checks the signature with your **Signing Secret** | Bots in the Slack Marketplace. Socket Mode is not allowed there |

The bot answers through Slack's web API. [How an API works](../how-apis-work.md)

## Folders

**Hover over a name** to see what it can contain. **Click it** to see an example.

- [`src/`](#src "Can contain: your own code. Not here: installed packages or tokens.")
  - [`src/index.js`](#srcindexjs "Can contain: the code that starts the bot and connects. Not here: what each command does.")
  - [`src/listeners.js`](#srclistenersjs "Can contain: what happens for each command, mention, button and form. Not here: tokens.")
- [`package.json`](#packagejson "Can contain: package names and commands. Not here: tokens.")
- [`.env`](#env "Can contain: the tokens. Not here: anything you put on GitHub.")
- [`.gitignore`](../files/gitignore.md "Can contain: names of files git must skip, such as .env and node_modules. Not here: the secrets themselves.")

## The bot

```sh
mkdir my-slack-bot
cd my-slack-bot
npm init -y
npm pkg set type=module
npm install @slack/bolt
mkdir src
```

### `package.json`

Add this script. npm writes the rest. [How to write a package.json file](../files/package-json.md)

```json
{
  "scripts": {
    "start": "node --env-file=.env src/index.js"
  }
}
```

### `.env`

```text
SLACK_BOT_TOKEN=paste-the-xoxb-token-here
SLACK_APP_TOKEN=paste-the-xapp-token-here
FEEDBACK_CHANNEL_ID=paste-a-channel-id-here
```

The channel ID is at the bottom of the channel's details in Slack.

Not like this: a token in a `.js` file. It ends up on GitHub.

### `src/`

Your own code.

- `src/index.js`: connects to Slack
- `src/listeners.js`: what the bot does. Split it into one file for each feature when it gets long

### `src/index.js`

`src/index.js`:

```js
import bolt from '@slack/bolt'
import { addListeners } from './listeners.js'

const app = new bolt.App({
  token: process.env.SLACK_BOT_TOKEN,
  appToken: process.env.SLACK_APP_TOKEN,
  socketMode: true,
})

addListeners(app)
app.error(async (error) => console.error(error))

await app.start()
console.log('The bot is running')
```

`app.error` gets every error from the listeners, so one broken command does not stop the bot.

### `src/listeners.js`

`src/listeners.js`:

```js
function escapeText(text) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

async function roll({ command, ack, respond }) {
  await ack()
  const sides = Number(command.text || 6)
  if (!Number.isInteger(sides) || sides < 2 || sides > 100) {
    await respond('Write a whole number from 2 to 100, for example /roll 20')
    return
  }
  const result = Math.floor(Math.random() * sides) + 1
  await respond({ response_type: 'in_channel', text: `<@${command.user_id}> rolled ${result} out of ${sides}` })
}

async function answerMention({ event, say }) {
  const text = `Hello <@${event.user}>. What do you need?`
  await say({
    text,
    thread_ts: event.thread_ts ?? event.ts,
    blocks: [
      { type: 'section', text: { type: 'mrkdwn', text } },
      {
        type: 'actions',
        elements: [
          { type: 'button', action_id: 'open_feedback', text: { type: 'plain_text', text: 'Give feedback' } },
        ],
      },
    ],
  })
}

async function openFeedback({ body, ack, client }) {
  await ack()
  await client.views.open({
    trigger_id: body.trigger_id,
    view: {
      type: 'modal',
      callback_id: 'feedback',
      title: { type: 'plain_text', text: 'Feedback' },
      submit: { type: 'plain_text', text: 'Send' },
      blocks: [
        {
          type: 'input',
          block_id: 'answer',
          label: { type: 'plain_text', text: 'What should be better?' },
          element: { type: 'plain_text_input', action_id: 'text', multiline: true, max_length: 1000 },
        },
      ],
    },
  })
}

async function saveFeedback({ body, view, ack, client }) {
  await ack()
  const text = view.state.values.answer.text.value
  await client.chat.postMessage({
    channel: process.env.FEEDBACK_CHANNEL_ID,
    text: `Feedback from <@${body.user.id}>:\n${escapeText(text)}`,
  })
}

export function addListeners(app) {
  app.command('/roll', roll)
  app.command('/feedback', openFeedback)
  app.event('app_mention', answerMention)
  app.action('open_feedback', openFeedback)
  app.view('feedback', saveFeedback)
}
```

- `ack()` tells Slack you got the message. Call it first.
- `respond` answers a command. Only the person who typed it sees the answer, unless you set `response_type: 'in_channel'`.
- `say` posts in the channel where the event happened.
- `escapeText` stops people from writing `<!channel>` through your bot, which would alert everyone.

Not like this: the slow work first and `ack()` after it. Slack shows an error after 3 seconds.

### Run it

```sh
npm start
```

Type `/roll 20` in Slack, then `/feedback`, then write `@My bot hello`. Stop the bot with `Ctrl+C`.

## Limits

| Limit | Number |
|---|---|
| Time to call `ack()` | 3 seconds |
| `respond` for one command or click | 5 times, within 30 minutes |
| Messages from the bot | About 1 a second in one channel |
| Other web API calls | Each has its own limit for each minute, from 1 to more than 100 |

When you go over a limit, Slack answers `429` and says how long to wait. Slack's library waits and tries again for you.

## Test it

1. Use a workspace with nobody else in it.
2. Try odd values: `/roll`, `/roll 0`, `/roll abc`.
3. Try the bot in a channel it is not in.
4. Make a second app, with its own tokens, once real people use the first one.

## Keep it running and publish it

The bot works only while your program runs. The same places as for a Discord bot are good: see [Keep it running](discord-bot.md#keep-it-running).

| Who will use it | What to do |
|---|---|
| Your own workspace | Nothing more. Keep Socket Mode |
| Other workspaces | Use HTTP, add Slack's install page (OAuth), and save one token for each workspace |
| Everyone, from the Slack Marketplace | The same, and then Slack reviews the app |

## If it does not work

| You see | Try |
|---|---|
| `invalid_auth` | Paste the tokens again. `xoxb-` is the bot token and `xapp-` the app token |
| `not_in_channel` or `channel_not_found` | Invite the bot to the channel, and check the channel ID |
| `missing_scope` | Add the scope that the error names, then install the app again |
| `dispatch_failed` or `operation_timeout` | The bot is off, or `ack()` came too late |
| `expired_trigger_id` | Open the form right after the click, before slow work |
| Mentions do nothing | Check that `app_mention` is under **Event Subscriptions**, and that the bot is in the channel |
