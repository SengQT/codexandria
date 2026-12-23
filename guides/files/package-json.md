# How to write a package.json file

`package.json` lists the packages your JavaScript or TypeScript app needs, and its commands. It sits in the main folder of your app. You can make one with `npm init -y`.

## A full example

```json
{
  "name": "my-app",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "node --watch src/index.js",
    "start": "node src/index.js",
    "test": "node --test"
  },
  "dependencies": {
    "express": "^5.3.0"
  },
  "devDependencies": {
    "prettier": "^3.10.3"
  }
}
```

## What each line means

| Line | Meaning |
|---|---|
| `name` | Small letters, numbers and dashes. No spaces |
| `version` | Three numbers: big change, new feature, small fix |
| `private` | `true` stops you from publishing the app to npm by accident |
| `type` | `"module"` lets you write `import` in `.js` files |
| `scripts` | Your commands. `"dev"` runs with `npm run dev`. `start` and `test` also work without `run` |
| `dependencies` | Packages the app needs when people use it |
| `devDependencies` | Packages only you need while you write it |

## How to type it

- Put every name and every text in double quotes: `"name"`, not `'name'` or `name`.
- Put `:` between a name and its value.
- Put a comma after every line except the last one before `}`.
- Do not write comments. JSON does not allow them.
- `true` and `false` have no quotes.

The order of the parts does not change how the app works. The habit is `name`, `version`, `private`, `type`, `scripts`, `dependencies`, `devDependencies`. npm sorts the packages by name for you.

Wrong, there is a comma after the last package:

```json
{
  "dependencies": {
    "express": "^5.3.0",
  }
}
```

Wrong, the comma between the two packages is missing:

```json
{
  "dependencies": {
    "express": "^5.3.0"
    "zod": "^4.6.7"
  }
}
```

## Add a package

Let npm type it for you. It picks the newest version and puts the commas in the right place.

```sh
npm install zod
npm install --save-dev prettier
npm uninstall zod
```

`--save-dev` puts it in `devDependencies`. If you type a package in by hand, run `npm install` after you save the file.

## What the version signs mean

| You write | You can get | You do not get |
|---|---|---|
| `"^5.3.0"` | 5.3.0 up to anything below 6 | 6.0.0 |
| `"^0.45.4"` | 0.45.4 up to anything below 0.46 | 0.46.0 |
| `"~5.3.0"` | 5.3.0 up to anything below 5.4 | 5.4.0 |
| `"5.3.0"` | Only 5.3.0 | Anything else |
| `"*"` | Any version. Avoid it, because an update can break your app | |

`^` is the normal choice. `package-lock.json` remembers the exact versions you got, so save that file in git.

## Recommended packages

Add one when you need it, not before.

| You need | Package | Install |
|---|---|---|
| Web pages and a server together | Next.js | `npm install next react react-dom` |
| A small server | Express | `npm install express` |
| To check what people type in | Zod | `npm install zod` |
| To talk to a PostgreSQL database | pg | `npm install pg` |
| To write database code with types | Drizzle | `npm install drizzle-orm` |
| To work with dates | date-fns | `npm install date-fns` |
| Ready-made CSS classes | Tailwind CSS | `npm install tailwindcss`, then follow its setup for your tool |
| Types | TypeScript | `npm install --save-dev typescript` |
| Tidy code | Prettier | `npm install --save-dev prettier` |
| To find mistakes in code | ESLint | `npm install --save-dev eslint` |
| Tests | Vitest | `npm install --save-dev vitest` |
| Tests that click through your site | Playwright | `npm install --save-dev @playwright/test` |

Node.js already has some things built in: `node --test` runs tests, `fetch` calls other servers, and `node --env-file=.env` reads a `.env` file.

Before you add a package, check its spelling, its last update and its number of downloads on npmjs.com. Some harmful packages use a name that is one letter different from a popular one.

## What does not belong

- **Passwords and keys.** Put them in `.env`, and list `.env` in [`.gitignore`](gitignore.md).
- **Your own code.** Put it in `src/`, `app/` or `lib/`.

## If it does not work

| You see | Try |
|---|---|
| `EJSONPARSE` | Look for a missing or extra comma, or a missing quote, near the line it names |
| `Missing script: "dev"` | Add `"dev"` to `scripts`, or check the spelling |
| `Cannot find module` | Run `npm install` |
| `ERESOLVE` | Two packages want different versions of a third one. Update them together |
