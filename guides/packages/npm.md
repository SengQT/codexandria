# npm packages for JavaScript and TypeScript: React, Next.js and what else to use

A package is code someone else wrote that you can use in your app. `npm` installs them, and it comes with Node.js. This page says how to install packages, which one is useful for what, and how the main ones look in code.

**Just starting?** You need `express` for a server or `react` for a screen, and `zod`. The rest of this page is for looking things up later.

The examples on this page were run on Linux in December 2026.

## Install a package

Run these in the folder that has [`package.json`](../files/package-json.md). For a new folder, run `npm init -y` first. Installing needs internet.

`import` needs `"type": "module"` in `package.json`. `npm init -y` writes `commonjs` there, so change it.

| You want to | Command |
|---|---|
| Add a package the app needs | `npm install zod` |
| Add a tool you only need while you build | `npm install --save-dev vitest` |
| Install everything the project lists | `npm install` |
| Remove a package | `npm uninstall zod` |
| See which are old | `npm outdated` |
| Update within the allowed versions. `^4.1.0` allows 4.2 but not 5 | `npm update` |
| Look for known security problems | `npm audit` |
| Run a tool without adding it | `npx prettier --check .` |

Then use it in your code:

```js
import { z } from 'zod'
```

- `package.json` lists the packages. `package-lock.json` has the exact versions. Save both in git.
- `node_modules/` has the downloaded code. Do not save it in git.
- For TypeScript, some packages need their types too: `npm install --save-dev @types/express`.

## Which package for what

### Screens and pages

| Package | Useful for | Skip it when |
|---|---|---|
| `react`, `react-dom` | Screens that change when people click or type | The page only shows text and images |
| `next` | A React website with many pages, a server or a database | You need one screen and no server |
| `vite` | Running and packing browser code | You use Next.js, which does this itself |
| `react-router` | Several pages in a React app made with Vite | You use Next.js |
| `@tanstack/react-query` | Loading data from a server and keeping it fresh | Next.js loads it on the server for you |
| `zustand` | One value used by many React components | `useState` and props are enough |
| `react-hook-form` | Long forms in React | The form has two or three fields |
| `tailwindcss` | Styles as class names. See [CSS packages](css.md) | A few lines of CSS are enough |
| `vue`, `svelte` | The same job as React, in another style | You already use React |

### Servers and data

| Package | Useful for | Skip it when |
|---|---|---|
| `express` | A web server or an API | You use Next.js, which has its own |
| `zod` | Checking data that people or websites send | The data comes from your own code |
| `pg` | PostgreSQL, with your own SQL | SQLite is enough. Node.js has `node:sqlite` |
| `drizzle-orm`, `prisma` | A database with TypeScript types | You like to write SQL yourself |
| `better-auth` | Logins. See [login](../build/login.md) | Nobody needs an account |
| `express-rate-limit` | Stopping too many requests from one person | Your host already does it |
| `multer` | Files that people upload to Express | Nobody uploads files |
| `nodemailer` | Sending email | Your email service has its own package |
| `openai`, `@anthropic-ai/sdk` | Calling an AI service from your server | You need no AI. Most of these services cost money |
| `stripe` | Taking payments. See [payments](../build/payments.md) | You sell nothing |
| `ws` | Messages that arrive at once. See [real-time chat](../build/real-time-chat.md) | Asking again every minute is enough |

Never join text from people into SQL. Pass it as a separate value, as [add a database](../add-a-database.md) shows.

### Bots, phones and computers

| Package | Useful for |
|---|---|
| `grammy` | [Telegram bots](../build/telegram-bot.md) |
| `discord.js` | [Discord bots](../build/discord-bot.md) |
| `@slack/bolt` | [Slack bots](../build/slack-bot.md) |
| `expo` | Phone apps with React Native |
| `electron` | Desktop apps written like a web page |

### Small jobs

| Package | Useful for |
|---|---|
| `date-fns` | Adding days, comparing and showing dates |
| `papaparse` | Reading and writing CSV files |
| `sharp` | Making images smaller on a server |
| `@sindresorhus/slugify` | Turning a title into a web address, such as `my-first-post` |
| `chart.js` | Charts on a page |
| `three` | 3D in the browser |

### Checking your code

| Package | Useful for |
|---|---|
| `typescript` | Finding wrong types |
| `eslint` | Finding likely mistakes |
| `prettier` | Tidying how the code looks |
| `vitest` | Tests, above all in a Vite project |
| `@playwright/test` | Tests that click through your site in a real browser. Run `npx playwright install` once to get the browsers |

### Already in Node.js

| You need | Use |
|---|---|
| To call a web address | `fetch` |
| To read a `.env` file. Keep that file out of git | `node --env-file=.env app.js` |
| Tests | `node --test` |
| To restart after a change | `node --watch app.js` |
| A random id | `crypto.randomUUID()` |
| To add days to a date | `Temporal`, in Node.js 26. Some browsers do not have it yet |

## React or Next.js?

React makes the screen. Next.js uses React and adds pages, web addresses and code that runs on a server.

| You are making | Use |
|---|---|
| A page with text and one or two buttons | HTML and plain JavaScript |
| One tool or screen, with no server of its own | React with Vite |
| A site with many pages that Google must find | Next.js |
| An app with a database or secret keys | Next.js, or React with a separate server |

Not sure? Learn a little React first. All of it also works in Next.js.

## React

```sh
npm create vite@latest my-app -- --template react-ts
cd my-app
npm install
npm run dev
```

For JavaScript, use `--template react`. A **component** is a function that returns what to show. Put this in `src/App.tsx`:

```tsx
import { useState } from 'react'

const plants = [
  { id: 1, name: 'Basil' },
  { id: 2, name: 'Mint' },
]

function PlantRow({ name }: { name: string }) {
  const [watered, setWatered] = useState(false)
  return (
    <li>
      {name}{' '}
      <button type="button" onClick={() => setWatered(true)}>
        {watered ? 'Watered' : 'Water it'}
      </button>
    </li>
  )
}

export default function App() {
  return (
    <ul>
      {plants.map((plant) => (
        <PlantRow key={plant.id} name={plant.name} />
      ))}
    </ul>
  )
}
```

| Part | Meaning |
|---|---|
| `{ name }` | A **prop**: a value another component gives to this one |
| `useState(false)` | **State**: a value React remembers. It starts as `false` |
| `setWatered(true)` | Changes the state, and React updates the screen |
| `key={plant.id}` | Tells React which item is which |

**Not like this:** `watered = true`. React does not see the change. Use `setWatered(true)`.

## Next.js

```sh
npx create-next-app@latest my-app --yes
cd my-app
npm run dev
```

**Create an app** in Codexandria makes a Next.js app too, when you pick TypeScript.

A folder in `app/` becomes a web address. A folder in `[ ]` matches any value, so `app/plants/[id]/page.tsx` opens at `/plants/1`:

```tsx
import { notFound } from 'next/navigation'

const plants = [
  { id: '1', name: 'Basil' },
  { id: '2', name: 'Mint' },
]

export function generateStaticParams() {
  return plants.map((plant) => ({ id: plant.id }))
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const plant = plants.find((plant) => plant.id === id)
  if (!plant) notFound()
  return <h1>{plant.name}</h1>
}
```

`generateStaticParams` lists the pages to make when you build the app. Without it, `npm run build` can stop with an error.

Pages run on the server, so they can read a database here. A part that uses `useState` or `onClick` needs the browser. Put it in its own file, with `'use client'` as the first line.

**Not like this:** a secret key in a file with `'use client'`, or in a variable that starts with `NEXT_PUBLIC_`. Everyone can read those.

[Structure a web app](../structure-a-web-app.md) shows every folder of a Next.js app.

## Express

```sh
npm install express
```

Put this in `server.js` and run `node server.js`:

```js
import express from 'express'

const app = express()
const plants = ['Basil']

app.use(express.json())

app.get('/plants', (request, response) => {
  response.json(plants)
})

app.post('/plants', (request, response) => {
  const name = request.body?.name
  if (typeof name !== 'string' || !name.trim()) {
    response.status(400).json({ error: 'Write a name' })
    return
  }
  plants.push(name.trim())
  response.status(201).json(plants)
})

app.listen(3000, 'localhost')
```

Open `http://localhost:3000/plants`. With `'localhost'`, only your computer can open it. [The JavaScript guide](../languages/javascript.md#publish-it) shows how to put it online. `express.json()` reads the JSON that people send. The list is lost when the server stops, so a real app uses [a database](../add-a-database.md).

## Zod

TypeScript types are gone when the app runs, so they cannot check what a person sends. Zod can.

```js
import { z } from 'zod'

const Plant = z.object({
  name: z.string().min(1),
  days: z.number().int().positive(),
})

for (const input of [{ name: 'Basil', days: 2 }, { name: 'Mint', days: 'two' }]) {
  const result = Plant.safeParse(input)
  if (result.success) console.log(`${result.data.name} is fine`)
  else console.log(`Wrong: ${result.error.issues[0].path}`)
}
```

You see:

```
Basil is fine
Wrong: days
```

Do this check on the server. Anyone can go around a check in the browser.

## date-fns

```js
import { addDays, format } from 'date-fns'

console.log(format(addDays(new Date(2026, 0, 30), 3), 'yyyy-MM-dd'))
```

You see `2026-02-02`. Months count from 0 in JavaScript, so `0` is January.

## Vitest

```sh
npm install --save-dev vitest
```

Put this in `total.test.js` and run `npx vitest run`:

```js
import { expect, test } from 'vitest'

const total = (prices) => prices.reduce((sum, price) => sum + price, 0)

test('adds the prices', () => {
  expect(total([2, 3])).toBe(5)
})
```

In a real test, import your own function in place of writing `total` here.

## Before you install

- Can Node.js, the browser or a few lines of your own do it? Then skip the package.
- Check the spelling on npmjs.com. Fake packages use names that look almost right.
- Installing can run the package's code, so check the name before you press Enter.
- Look at when it was last updated, and read its instructions.

## If it does not work

| You see | Try |
|---|---|
| `Cannot use import statement outside a module` | Put `"type": "module"` in `package.json` |
| `Cannot find package 'zod' imported from /my-app/app.js` | Run `npm install zod` in the folder that has `package.json` |
| `npm error code E404` | The name is wrong. Look it up on npmjs.com |
| `npm error ERESOLVE unable to resolve dependency tree` | Two packages need different versions of a third one. Read which ones below the message, and update the older one |

## Next

- [Build and publish a TypeScript app](../languages/typescript.md) or [a JavaScript app](../languages/javascript.md).
