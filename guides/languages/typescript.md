# TypeScript app structure, stack and publishing

How to build an app in TypeScript: what to use, how it is structured, and how to publish it. The main example is a web app made with Next.js. [Which package to use for what](../packages/npm.md). [Pick another language](../structure-a-web-app.md#pick-a-language)

## What you can make

| You want to make | Recommended stack | What you need | Where to publish |
|---|---|---|---|
| A web app | Next.js, React, PostgreSQL | Any computer, Node.js 20.9 or newer, a GitHub account | Vercel |
| A phone app | React Native with Expo | Node.js LTS and a phone. Android: a Google Play account (US$25 once). iPhone: the Apple Developer Program (US$99 a year) | Google Play and the App Store |
| A desktop app | Electron with Electron Forge | Node.js, Git, and each system you want to support | GitHub Releases |
| A package for other coders | TypeScript and npm | Node.js, a free npm account with two-factor authentication | npm |
| A VS Code extension | TypeScript and the VS Code API | Node.js, VS Code, a Microsoft account | Visual Studio Marketplace |

Fees checked December 2026.

## Recommended stack

- [TypeScript](#start-it "Write: what the app does. Files: .ts and .tsx."): warns you about many mistakes before you run the app.
- [React](#start-it "Write: parts of the screen you can reuse. Files: .tsx."): builds the screen from small parts.
- [Next.js](#folders "Write: pages, web addresses and server code."): gives you the screen and the server in one project.
- [PostgreSQL](#get-it-ready "Stores: users, posts and other data. Skip it until you must save something."): keeps data after the app stops.
- [Vercel](#publish-it "Does: puts your app online each time you push to GitHub."): made by the team behind Next.js, so it needs little setup.

What each part looks like in code: [the stack](../structure-a-web-app.md#the-stack-what-an-app-is-made-of).

## Folders

**Hover over a name** to see what it can contain. **Click it** to see an example.

- [`app/`](#app "Can contain: pages, layouts, and folders that become web addresses. Not here: secrets, or images you want to link to directly.")
  - [`app/layout.tsx`](#applayouttsx "Can contain: the html and body tags, and the menu, header and footer shared by every page. Not here: content for only one page.")
  - [`app/page.tsx`](#apppagetsx "Can contain: what people see on the home page. Not here: database code, or parts you reuse on other pages.")
  - [`app/posts/page.tsx`](#apppostspagetsx "Can contain: the page people see at /posts. Not here: a route.ts file next to it. Next.js does not allow both in one folder.")
  - [`app/api/`](#appapi "Can contain: folders with a route.ts file, which answer requests with data. Not here: pages, buttons, styles or images.")
    - [`app/api/posts/route.ts`](#appapipostsroutets "Can contain: functions named GET, POST, PUT, PATCH or DELETE. Not here: anything people look at, or a page.tsx file next to it.")
- [`components/`](#components "Can contain: buttons, cards, forms and menus that you use in more than one place. Not here: whole pages, database code or passwords.")
- [`lib/`](#lib "Can contain: code with no screen, such as reading and saving data, dates and login checks. Not here: buttons, pages or images.")
- [`public/`](#public "Can contain: images, fonts and files that anyone may download. Not here: passwords, private files or code.")
- [`.env.local`](#envlocal "Can contain: passwords, keys and the database address for your computer. Not here: anything you would put on GitHub. Never share this file.")
- [`.gitignore`](../files/gitignore.md "Can contain: names of files git must skip, such as node_modules and .env files. Not here: the secrets themselves.")
- [`next.config.ts`](#nextconfigts "Can contain: settings for Next.js. Not here: page content or passwords.")
- [`package.json`](../files/package-json.md "Can contain: the packages your app needs and its commands, such as npm run dev. Not here: code, comments or passwords.")

## What goes where

| Name | Can contain | Does not belong |
|---|---|---|
| `app/` | Pages, layouts, and folders that become web addresses | Secrets, or images you want to link to directly |
| `app/layout.tsx` | The html and body tags, and the menu, header and footer shared by every page | Content for only one page |
| `app/page.tsx` | What people see on the home page | Database code, or parts you reuse on other pages |
| `app/posts/page.tsx` | The page people see at /posts | A route.ts file next to it. Next.js does not allow both in one folder |
| `app/api/` | Folders with a route.ts file, which answer requests with data | Pages, buttons, styles or images |
| `app/api/posts/route.ts` | Functions named GET, POST, PUT, PATCH or DELETE | Anything people look at, or a page.tsx file next to it |
| `components/` | Buttons, cards, forms and menus that you use in more than one place | Whole pages, database code or passwords |
| `lib/` | Code with no screen, such as reading and saving data, dates and login checks | Buttons, pages or images |
| `public/` | Images, fonts and files that anyone may download | Passwords, private files or code |
| `.env.local` | Passwords, keys and the database address for your computer | Anything you would put on GitHub. Never share this file |
| `.gitignore` | Names of files git must skip, such as node_modules and .env files | The secrets themselves |
| `next.config.ts` | Settings for Next.js | Page content or passwords |
| `package.json` | The packages your app needs and its commands, such as npm run dev | Code, comments or passwords |

## Examples

### `app/`

Your pages. A folder name becomes part of the web address.

- `app/page.tsx`: the page at `/`
- `app/posts/page.tsx`: the page at `/posts`
- `app/posts/[id]/page.tsx`: one page for each post, such as `/posts/7`
- `app/globals.css`: styles for every page

**Not like this:** `app/posts.tsx`. It makes no page. Use a folder with a `page.tsx` in it: `app/posts/page.tsx`.

### `app/layout.tsx`

The frame around every page. `{children}` is where the page goes.

`app/layout.tsx`:

```tsx
import type { ReactNode } from 'react'
import './globals.css'

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav>
          <a href="/">Home</a> <a href="/posts">Posts</a>
        </nav>
        {children}
      </body>
    </html>
  )
}
```

**Not like this:** a page title such as `<h1>All posts</h1>` here. It would show on every page. Put it in that page's `page.tsx`.

### `app/page.tsx`

The home page.

`app/page.tsx`:

```tsx
import { Counter } from '../components/counter'

export default function Page() {
  return (
    <main>
      <h1>Welcome</h1>
      <Counter />
    </main>
  )
}
```

**Not like this:** `export function Page()`. Next.js needs `export default` in a `page.tsx`.

### `app/posts/page.tsx`

The page at `/posts`. It runs on the server, so it can ask `lib/` for data directly.

`app/posts/page.tsx`:

```tsx
import { getPosts } from '../../lib/posts'

export default async function Page() {
  const posts = await getPosts()
  return (
    <main>
      <h1>Posts</h1>
      <ul>
        {posts.map((post) => (
          <li key={post.id}>{post.title}</li>
        ))}
      </ul>
    </main>
  )
}
```

`npm run build` saves a page like this once. If the list must be fresh on every visit, add this line under the `import`:

```tsx
export const dynamic = 'force-dynamic'
```

**Not like this:** `onClick` or `useState` in this file. They need the browser. Put that part in `components/`, in a file that starts with `'use client'`.

### `app/api/`

Addresses that answer with data, not a page.

- `app/api/posts/route.ts`: answers `/api/posts`
- `app/api/posts/[id]/route.ts`: answers `/api/posts/7`

**Not like this:** `app/api/posts.ts`. Next.js ignores it. The file must be called `route.ts`, inside a folder.

### `app/api/posts/route.ts`

Answers requests to `/api/posts`. The function name is the kind of request.

`app/api/posts/route.ts`:

```ts
import { addPost, getPosts } from '../../../lib/posts'

export async function GET() {
  return Response.json(await getPosts())
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const title = typeof body?.title === 'string' ? body.title.trim() : ''
  if (!title) {
    return Response.json({ error: 'Write a title' }, { status: 400 })
  }
  return Response.json(await addPost(title), { status: 201 })
}
```

This example lets anyone add a post. In a real app, check who is asking first.

**Not like this:** `export default function handler()`. That is the old way. Use a function named `GET` or `POST`.

### `components/`

Parts of the screen that you reuse.

- `components/counter.tsx`: a button that counts clicks
- `components/post-form.tsx`: a form
- `components/menu.tsx`: the menu

`components/counter.tsx`:

```tsx
'use client'

import { useState } from 'react'

export function Counter() {
  const [count, setCount] = useState(0)
  return <button onClick={() => setCount(count + 1)}>Clicked {count} times</button>
}
```

`'use client'` must be the first line. Only parts that react to clicks or typing need it.

**Not like this:** reading a password or the database in a `'use client'` file. Its code goes to the browser. Put that in `lib/`.

### `lib/`

Code that does work but shows nothing.

- `lib/posts.ts`: reads and saves posts
- `lib/dates.ts`: changes how dates look
- `lib/user.ts`: checks who is logged in

`lib/posts.ts`:

```ts
export type Post = { id: number; title: string }

const posts: Post[] = [{ id: 1, title: 'My first post' }]

export async function getPosts() {
  return posts
}

export async function addPost(title: string) {
  const post = { id: posts.length + 1, title }
  posts.push(post)
  return post
}
```

This list is lost when the app restarts. A real app saves to a database in these same functions.

**Not like this:** `return <p>{title}</p>` in `lib/`. Things people see go in `components/`.

### `public/`

Files anyone can open. Leave out the word `public` in the address.

- `public/logo.png`: opens at `/logo.png`
- `public/robots.txt`: opens at `/robots.txt`

```tsx
<img src="/logo.png" alt="Our logo" />
```

**Not like this:** `src="/public/logo.png"`. It is not found.

### `.env.local`

Secrets for your computer. One `NAME=value` on each line, with no spaces around `=`.

`.env.local`:

```
DATABASE_URL=your-database-address
EMAIL_KEY=your-key-here
```

Read it in code that runs on the server, such as `lib/database.ts`:

```ts
const url = process.env.DATABASE_URL
if (!url) throw new Error('Add DATABASE_URL to .env.local')
```

Restart `npm run dev` after a change. [`.gitignore`](../files/gitignore.md) must list this file. On your host, type the same names in its settings page.

**Not like this:** `NEXT_PUBLIC_EMAIL_KEY=...`. A name that starts with `NEXT_PUBLIC_` is sent to every visitor.

### `next.config.ts`

Settings for Next.js. An empty one is fine.

This one sends people from an old address to a new one. `next.config.ts`:

```ts
import type { NextConfig } from 'next'

const config: NextConfig = {
  async redirects() {
    return [{ source: '/blog', destination: '/posts', permanent: true }]
  },
}

export default config
```

Restart `npm run dev` after a change.

**Not like this:** a password in this file. It is saved in git. Use `.env.local`.

## Rules and habits

Next.js looks for `app`, `page.tsx`, `layout.tsx`, `route.ts`, `public`, `.env.local` and `next.config.ts`. The names `components`, `lib` and `api` are habits. See [each folder in detail](../structure-a-web-app.md#app).

## Start it

**Shortcut:** press **Create an app** in the Codexandria side bar to get a ready folder with starter files.

Install the LTS version of Node.js from nodejs.org, Git, and VS Code. Then run:

```sh
npx create-next-app@latest my-app --yes
cd my-app
npm run dev
```

Open `http://localhost:3000`. Change `app/page.tsx` and the page updates.

## Get it ready

```sh
npm run lint
npm run build
npm run start
```

`npm run build` makes the version you publish. It also stops on type errors, so fix those first.

Keep secrets in `.env.local` on your computer. Never start a secret's name with `NEXT_PUBLIC_`, because that sends it to the browser.

- [ ] The build finishes without errors.
- [ ] You tried every page with `npm run start`.
- [ ] Git does not track `.env.local`.
- [ ] The server checks who is asking before it shows or changes private data.
- [ ] It works on a narrow phone screen and with only the keyboard.

## Publish it

### Web app on Vercel

1. Push your project to GitHub.
2. Sign in at vercel.com with GitHub.
3. Import the project. Vercel finds Next.js by itself.
4. Add each secret from `.env.local` under environment variables.
5. Deploy, then open the address Vercel gives you and test it.
6. Push to GitHub again whenever you want to update it.

The Hobby plan is free, but only for personal, non-commercial use. If the app earns money, you need a paid plan. Your own web address costs extra each year. Checked December 2026; look at the current price first.

You need an online database too, because the one on your computer cannot be reached from Vercel.

### Phone app

Start one with `npx create-expo-app@latest`, then run `npx expo start` inside its folder.

1. Make the store accounts. Google and Apple check your identity, so start early.
2. Run `npm install --global eas-cli`, then `eas login`.
3. Run `eas build --platform android` or `eas build --platform ios`. Expo builds it online, so you can build for iPhone without a Mac.
4. Create the app in Play Console or App Store Connect. Add the description, screenshots and privacy answers.
5. Run `eas submit --platform android` or `eas submit --platform ios`. For Android you also need a Google Service Account key; Expo's guide shows how to make one.
6. Test it, then send it for review.

Google requires personal accounts made after 13 November 2023 to run a closed test first: at least 12 testers for 14 days in a row. Expo's online builds have a free allowance and paid plans. Checked December 2026, except Expo's prices.

### Desktop app

```sh
npx create-electron-app@latest my-app --template=vite-typescript
cd my-app
npm start
npm run make
```

1. Run `npm run make` on each system you support. Look for the installers in `out/`.
2. Create a release on GitHub and upload them. This is free.
3. Sign the app, or Windows and macOS will warn people. Signing for macOS needs the paid Apple Developer Program. Windows signing usually costs money too.

Electron apps are large. **Tauri** makes smaller ones, but you also need Rust.

### npm package

Build your `.ts` files to JavaScript with `npx tsc` first, and turn on `declaration` in `tsconfig.json` so others get your types.

1. Make a free account at npmjs.com and turn on two-factor authentication. npm asks for it when you publish.
2. Choose a name nobody uses. Set `name`, `version` and `license` in `package.json`.
3. Run `npm pack --dry-run` and read the list of files. Make sure there are no secrets in it.
4. Run `npm login`, then `npm publish`. For a name like `@you/tool`, run `npm publish --access public`.
5. For each update, run `npm version patch`, then `npm publish` again.

Public packages are free.

### VS Code extension

Make one with `npx --package yo --package generator-code -- yo code`, and press `F5` to try it.

1. Sign in at marketplace.visualstudio.com/manage and create a publisher. You cannot change its ID later.
2. Put the same ID in `publisher` in `package.json`.
3. Run `npx @vscode/vsce package`. It makes a `.vsix` file.
4. Upload that file on the same page with the option to add an extension.

It is free. Many older guides use `vsce publish` with a personal access token. Microsoft is ending the kind of token those guides use, so upload by hand or read the current guide. Checked December 2026.

## If it does not work

- **The build fails, but `npm run dev` worked.** Read the first error. It is often a type error in a file you did not open.
- **It works on your computer but not online.** An environment variable is often missing. Add it on Vercel, then deploy again.
- **"Module not found".** Run `npm install`, then check the spelling. Capital letters matter online.
- **`onClick` or `useState` gives an error.** Put `'use client'` on the first line of that file.
