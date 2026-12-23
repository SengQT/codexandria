# JavaScript app structure, stack and publishing

How to build an app in JavaScript: what to use, how it is structured, and how to publish it. The main example is a web server made with Node.js and Express. [Pick another language](../structure-a-web-app.md#pick-a-language)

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

**Hover over a name** to see what it can contain.

- [`src/`](#what-goes-where "Can contain: your own code. Not here: installed packages or passwords.")
  - [`src/index.js`](#what-goes-where "Can contain: the code that starts the app. Not here: every feature in one long file.")
  - [`src/routes/`](#what-goes-where "Can contain: which web address runs which code. Not here: long database code.")
  - [`src/services/`](#what-goes-where "Can contain: the real work, such as saving an order. Not here: web addresses or HTML.")
- [`public/`](#what-goes-where "Can contain: images, CSS and browser JavaScript that anyone may download. Not here: passwords or server code.")
- [`test/`](#what-goes-where "Can contain: code that checks your code. Not here: code the app needs to run.")
- [`node_modules/`](#what-goes-where "Can contain: packages that npm installed. Not here: your own code; npm can replace it.")
- [`package.json`](#what-goes-where "Can contain: package names, versions and commands. Not here: code, comments or passwords.")
- [`.env`](#what-goes-where "Can contain: passwords and keys for your computer. Not here: anything you put on GitHub.")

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

## Rules and habits

`package.json` and `node_modules/` are fixed names. The folders in `src/` are habits, and Express lets you choose your own.

## Start it

**Shortcut:** press **Create an app** in the Codexandria side bar to get a ready folder with starter files.

Install the LTS version of Node.js from nodejs.org, and Git. Then run:

```sh
mkdir my-app
cd my-app
npm init -y
npm install express
```

Create `src/index.js`:

```js
const express = require('express')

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
