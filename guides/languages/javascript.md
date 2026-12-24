# JavaScript app structure, stack and publishing

How to build an app in JavaScript: what to use, how it is structured, and how to publish it. The main example is a web server made with Node.js and Express. [Which package to use for what](../packages/npm.md). [Pick another language](../structure-a-web-app.md#pick-a-language)

## What you can make

| You want to make | Recommended stack | What you need | Where to publish |
|---|---|---|---|
| A web server or API | Node.js, Express, PostgreSQL | Any computer, Node.js LTS, a GitHub account | Render |
| A browser extension | HTML, CSS, JavaScript | Chrome, a Google account with 2-Step Verification, a one-time fee (US$5) | Chrome Web Store |
| A package or terminal tool | Node.js and npm | Node.js, a free npm account with two-factor authentication | npm |
| A simple website | HTML, CSS, JavaScript | A browser and a GitHub account | GitHub Pages: see [HTML and CSS](html-css.md#publish-it) |
| A phone or desktop app | Expo or Electron | See the TypeScript page | See [TypeScript](typescript.md#publish-it) |

Fees checked December 2026.

## Recommended stack

- [Node.js](#start-it "Does: runs JavaScript on your computer or a server."): runs JavaScript outside the browser.
- [Express](#start-it "Write: which web address runs which code."): small, popular and quick to learn.
- [PostgreSQL](#get-it-ready "Stores: users, posts and other data. Skip it until you must save something."): keeps data after the server stops.
- [Render](#publish-it "Does: runs your server online from your GitHub project."): runs a normal Node.js server and has a free plan.

## Folders

**Hover over a name** to see what it can contain. **Click it** to see an example.

- [`src/`](#src "Can contain: your own code. Not here: installed packages or passwords.")
  - [`src/index.js`](#srcindexjs "Can contain: the code that starts the app. Not here: every feature in one long file.")
  - [`src/routes/`](#srcroutes "Can contain: which web address runs which code. Not here: long database code.")
  - [`src/services/`](#srcservices "Can contain: the real work, such as saving an order. Not here: web addresses or HTML.")
- [`public/`](#public "Can contain: images, CSS and browser JavaScript that anyone may download. Not here: passwords or server code.")
- [`test/`](#test "Can contain: code that checks your code. Not here: code the app needs to run.")
- [`node_modules/`](#node_modules "Can contain: packages that npm installed. Not here: your own code; npm can replace it.")
- [`package.json`](../files/package-json.md "Can contain: package names, versions and commands. Not here: code, comments or passwords.")
- [`.env`](#env "Can contain: passwords and keys for your computer. Not here: anything you put on GitHub.")
- [`.gitignore`](../files/gitignore.md "Can contain: names of files git must skip, such as node_modules and .env. Not here: the secrets themselves.")

## What goes where

| Name | Can contain | Does not belong |
|---|---|---|
| `src/` | Your own code | Installed packages or passwords |
| `src/index.js` | The code that starts the app | Every feature in one long file |
| `src/routes/` | Which web address runs which code | Long database code |
| `src/services/` | The real work, such as saving an order | Web addresses or HTML |
| `public/` | Images, CSS and browser JavaScript that anyone may download | Passwords or server code |
| `test/` | Code that checks your code | Code the app needs to run |
| `node_modules/` | Packages that npm installed | Your own code; npm can replace it |
| `package.json` | Package names, versions and commands | Code, comments or passwords |
| `.env` | Passwords and keys for your computer | Anything you put on GitHub |
| `.gitignore` | Names of files git must skip, such as node_modules and .env | The secrets themselves |

## Examples

### `src/`

Your own code.

- `src/index.js`: starts the app
- `src/app.js`: joins the parts together
- `src/routes/`: the web addresses
- `src/services/`: the real work

`src/app.js`:

```js
import express from 'express'
import { posts } from './routes/posts.js'

export const app = express()

app.use(express.json())
app.use(express.static('public'))
app.use('/api/posts', posts)
```

`import` needs `"type": "module"` in [`package.json`](../files/package-json.md). The starter app has it.

**Not like this:** `import { posts } from './routes/posts'`. Node.js needs the ending: `./routes/posts.js`.

### `src/index.js`

Starts the app. Keep it short.

`src/index.js`:

```js
import { app } from './app.js'

const port = process.env.PORT ?? 3000

app.listen(port, (error) => {
  if (error) throw error
  console.log(`Open http://localhost:${port}`)
})
```

**Not like this:** `app.listen(3000)` only. Many hosts choose the port for you, so read `process.env.PORT`.

### `src/routes/`

Which address runs which code. One file for each topic.

- `src/routes/posts.js`: everything under `/api/posts`
- `src/routes/users.js`: everything under `/api/users`

`src/routes/posts.js`:

```js
import { Router } from 'express'
import { addPost, getPosts } from '../services/posts.js'

export const posts = Router()

posts.get('/', (request, response) => {
  response.json(getPosts())
})

posts.post('/', (request, response) => {
  const title = String(request.body?.title ?? '').trim()
  if (!title) return response.status(400).json({ error: 'Write a title' })
  response.status(201).json(addPost(title))
})
```

This example lets anyone add a post. In a real app, check who is asking first.

**Not like this:** database code between these lines. Put it in `src/services/`, so you can test it without a server.

### `src/services/`

The real work, with no web addresses in it.

- `src/services/posts.js`: reads and saves posts
- `src/services/email.js`: sends email

`src/services/posts.js`:

```js
const posts = [{ id: 1, title: 'My first post' }]

export function getPosts() {
  return posts
}

export function addPost(title) {
  const post = { id: posts.length + 1, title }
  posts.push(post)
  return post
}
```

This list is lost when the app restarts. A real app saves to a database in these same functions.

**Not like this:** `response.json(...)` here. Return the value, and let the file in `src/routes/` answer.

### `public/`

Files the browser may download. Leave out the word `public` in the address.

- `public/index.html`: opens at `/`
- `public/style.css`: opens at `/style.css`
- `public/main.js`: runs in the browser

`public/main.js`:

```js
const response = await fetch('/api/posts')
const posts = await response.json()

for (const post of posts) {
  const item = document.createElement('li')
  item.textContent = post.title
  document.querySelector('ul').append(item)
}
```

Load it with `<script type="module" src="main.js"></script>` in a page that has a `<ul>`.

**Not like this:** `process.env.API_KEY` here. The browser has no `process`, and visitors can read this file. Keep keys in `src/`.

### `test/`

Checks for your code. File names end in `.test.js`.

- `test/posts.test.js`: checks `src/services/posts.js`

`test/posts.test.js`:

```js
import assert from 'node:assert/strict'
import test from 'node:test'
import { addPost, getPosts } from '../src/services/posts.js'

test('a new post is in the list', () => {
  addPost('Hello')
  assert.equal(getPosts().at(-1).title, 'Hello')
})
```

Run it with `npm test`.

**Not like this:** a test that uses your real database. It can change or delete real data.

### `node_modules/`

The packages your app uses. `npm install` makes this folder from `package.json` and `package-lock.json`.

- `node_modules/express/`: the Express package
- many more folders, because packages use other packages

You can delete it at any time and make it again:

```sh
npm install
```

**Not like this:** changing a file in here. Your change is lost at the next install. List this folder in [`.gitignore`](../files/gitignore.md), and do save `package-lock.json` in git.

### `.env`

Secrets for your computer. One `NAME=value` on each line, with no spaces around `=`.

`.env`:

```
DATABASE_URL=your-database-address
EMAIL_KEY=your-key-here
```

Tell Node.js to read it:

```sh
node --env-file=.env src/index.js
```

Then use it in your code:

```js
const key = process.env.EMAIL_KEY
if (!key) throw new Error('Add EMAIL_KEY to .env')
```

In the starter app, `npm run dev` already reads `.env`. [`.gitignore`](../files/gitignore.md) must list this file. On your host, type the same names in its settings page.

**Not like this:** `const key = 'abc123'` in your code. It ends up in git, where others can find it.

## Rules and habits

`package.json` and `node_modules/` are fixed names. The folders in `src/` are habits, and Express lets you choose your own.

## Start it

**Shortcut:** press **Create an app** in the Codexandria side bar to get a ready folder with starter files.

Install the LTS version of Node.js from nodejs.org, and Git. Then run:

```sh
mkdir my-app
cd my-app
npm init -y
npm pkg set type=module
npm install express
```

`type=module` lets you write `import`. Create `src/index.js`:

```js
import express from 'express'

const app = express()
const port = process.env.PORT || 3000

app.use(express.static('public'))
app.get('/api/hello', (request, response) => response.json({ message: 'Hello' }))

app.listen(port, '0.0.0.0', () => console.log(`Open http://localhost:${port}/api/hello`))
```

Start it:

```sh
node src/index.js
```

## Get it ready

This server needs no build step. Set these commands in `package.json`:

```json
"scripts": {
  "start": "node src/index.js",
  "test": "node --test"
}
```

Put tests in `test/`, in files such as `hello.test.js`, and run `npm test`.

Keep secrets in `.env` and start the app with `node --env-file=.env src/index.js`. Add `.env` and `node_modules/` to `.gitignore`.

- [ ] `npm test` passes.
- [ ] `npm start` works.
- [ ] The port comes from `process.env.PORT`.
- [ ] Git does not track `.env`.
- [ ] The server checks everything people send.

## Publish it

### Web server on Render

1. Push your project to GitHub.
2. Sign in at render.com and create a new web service from that project.
3. Set the build command to `npm install` and the start command to `npm start`.
4. Add your secrets as environment variables.
5. Choose a plan and deploy. Open the address you get and test it.
6. Push to GitHub again whenever you want to update it.

Render's free plan sleeps after 15 minutes without visitors, and the next visit takes about a minute. Files the app saves on the free plan are lost when it sleeps, and a free Postgres database expires after 30 days. Paid plans do not sleep. Checked December 2026; look at the current price before you pay.

### Browser extension

1. Put a `manifest.json` at the top of the folder.
2. Open `chrome://extensions`, turn on Developer mode and load the folder to test it.
3. Register at the Chrome Web Store developer dashboard and pay the one-time fee.
4. Zip the files with `manifest.json` at the top level, not inside another folder.
5. Add the zip as a new item, fill in the store page and privacy answers, and send it for review.

### Package or terminal tool

For a terminal tool, add `"bin": { "mytool": "src/index.js" }` to `package.json` and make `#!/usr/bin/env node` the first line of that file.

1. Make a free account at npmjs.com and turn on two-factor authentication. npm asks for it when you publish.
2. Choose a name nobody uses. Set `name`, `version` and `license` in `package.json`.
3. Run `npm pack --dry-run` and read the list of files. Make sure there are no secrets in it.
4. Run `npm login`, then `npm publish`. For a name like `@you/tool`, run `npm publish --access public`.
5. For each update, run `npm version patch`, then `npm publish` again.

Public packages are free.

## If it does not work

- **"Cannot find module".** Run `npm install`. If it is your own file, check the path starts with `./`.
- **"EADDRINUSE".** Another program uses that port. Stop it, or run `PORT=3001 npm start` on Linux or macOS.
- **Render says no open port was found.** Use `process.env.PORT` and `0.0.0.0`, as in the example.
- **A secret is `undefined`.** Start with `--env-file=.env` on your computer, or add it on Render.
