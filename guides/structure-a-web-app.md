# App structure and stack: how to build an app, folder by folder

## Pick a language

Each language has its own structure. **Hover** to see what it is good for. **Click** to see the recommended stack, folders, requirements and how to publish.

- [TypeScript](languages/typescript.md "Good for: web apps, from the screen to the server.")
- [JavaScript](languages/javascript.md "Good for: websites, servers and small tools.")
- [Python](languages/python.md "Good for: websites, data, AI and small tools.")
- [Java](languages/java.md "Good for: large servers and company systems.")
- [C#](languages/csharp.md "Good for: Windows apps, web servers and Unity games.")
- [Go](languages/go.md "Good for: fast servers and terminal tools.")
- [Rust](languages/rust.md "Good for: fast tools, servers and desktop apps.")
- [PHP](languages/php.md "Good for: websites and online shops.")
- [Ruby](languages/ruby.md "Good for: websites you want to build quickly.")
- [Kotlin](languages/kotlin.md "Good for: Android phone apps.")
- [Swift](languages/swift.md "Good for: iPhone, iPad and Mac apps.")
- [Dart](languages/dart.md "Good for: one phone app for both iPhone and Android.")
- [C++](languages/cpp.md "Good for: games, engines and very fast programs.")
- [Bash and scripting](languages/bash.md "Good for: automating jobs and small terminal tools.")
- [HTML and CSS](languages/html-css.md "Good for: simple websites with no saved data.")

The rest of this page shows how a small web app made with TypeScript and Next.js is structured. **Hover over a name** to see what it can contain and what does not belong there. Click it to read more.

## The stack: what an app is made of

A **stack**, or tech stack, is the set of languages and tools an app is written with. This is a common one for a web app:

- [TypeScript](#typescript "Write: what the app does, such as clicks, checks and saving data. Files: .ts and .tsx. Not for: colours and spacing.")
- [HTML and JSX](#html-and-jsx "Write: what is on the page, such as headings, buttons, forms and images. Files: .tsx. Not for: colours or saving data.")
- [CSS](#css "Write: how it looks, such as colours, sizes, spacing and phone layouts. Files: .css. Not for: what happens after a click.")
- [React](#react "Write: parts of the screen you can reuse, called components. Files: .tsx. Not for: storing data for good.")
- [Next.js](#nextjs "Write: pages, web addresses and server code. Files: page.tsx, layout.tsx and route.ts. Not for: storing data for good.")
- [Node.js](#nodejs "Does: runs your TypeScript or JavaScript outside the browser, on your computer or a server. Not for: code that runs in the browser.")
- [SQL and a database](#sql-and-a-database "Write: how to save, find, change and delete data. Files: often .sql. Not for: images on the page or plain-text passwords.")
- [JSON](#json "Write: settings, and data sent between programs. Files: .json. Not for: code or comments.")

## The folders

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
- [`.gitignore`](#gitignore "Can contain: names of files git must skip, such as node_modules and .env files. Not here: the secrets themselves.")
- [`next.config.ts`](#nextconfigts "Can contain: settings for Next.js. Not here: page content or passwords.")
- [`package.json`](#packagejson "Can contain: the packages your app needs and its commands, such as npm run dev. Not here: code, comments or passwords.")

## TypeScript

JavaScript with types. A type says what kind of value something is, so your editor can warn you before you run the app.

```ts
function total(price: number, count: number) {
  return price * count
}
```

`total("5", 2)` gets a warning, because `"5"` is text. Use `.ts` for plain code and `.tsx` when the file also has JSX.

## HTML and JSX

HTML says what is on the page. JSX looks like HTML but goes inside TypeScript, so you can put values in it with `{ }`.

```tsx
<h1>Hello {name}</h1>
```

One difference: write `className` in JSX where HTML uses `class`.

## CSS

CSS says how the page looks.

```css
.card {
  padding: 16px;
  color: navy;
}
```

Tailwind is a popular extra. It gives you ready-made class names, such as `p-4`, to use in place of most of your own CSS.

## React

React builds the screen from components. A component is a function that returns JSX.

```tsx
export function Card({ title }: { title: string }) {
  return <div className="card">{title}</div>
}
```

## Next.js

React only makes the screen. Next.js adds pages, web addresses and code that runs on the server.

## Node.js

Browsers can run JavaScript by themselves. Node.js runs it everywhere else, and Next.js needs it. It comes with `npm`, which installs packages.

## SQL and a database

A database keeps data after the app closes. SQL is the language many databases use.

```sql
SELECT title FROM posts WHERE user_id = 1;
```

SQLite is one file and is easy to start with. PostgreSQL is a common choice for apps with many users.

## JSON

A simple way to write data as text.

```json
{ "title": "My first post", "likes": 3 }
```

## Other stacks

You do not need this exact stack. Pick by what you want to make:

| You want to make | You can write it with |
|---|---|
| A simple site with no saved data | HTML, CSS and a little JavaScript |
| A web app | TypeScript, React, Next.js and a database |
| A web app in Python | Python with Django or Flask, HTML, CSS and a database |
| A phone app for iPhone and Android | TypeScript with React Native, or Dart with Flutter |
| An iPhone app only | Swift |
| An Android app only | Kotlin |
| A desktop app | TypeScript with Electron, or Rust and TypeScript with Tauri |
| A small tool for the terminal | Python, Go or Rust |
| A VS Code extension | TypeScript or JavaScript |

Start with one stack and finish something small. You do not need to learn them all.

## Rules and habits

Some names are **rules**. Next.js looks for them, so a different name will not work: `app`, `page.tsx`, `layout.tsx`, `route.ts`, `public`, `.env.local` and `next.config.ts`.

Others are only **habits**: `components`, `lib` and `api`. You can rename them and the app can still work, but other people expect these names. If you rename `api`, the web address changes too.

You can also put `app`, `components` and `lib` inside a folder called `src`. Keep `public`, `.env.local`, `package.json` and `next.config.ts` outside it.

## `app/`

**What it is:** the pages of your app. Each folder inside it can become part of a web address.

**Can contain:** `page.tsx`, `layout.tsx`, `route.ts`, and more folders. Other files are allowed too. They do not become pages.

**Does not belong:** secrets, or images you want to link to directly. Those images go in `public/`.

| File | Web address |
|---|---|
| `app/page.tsx` | `/` |
| `app/posts/page.tsx` | `/posts` |
| `app/api/posts/route.ts` | `/api/posts` |

**Rule:** a folder has no web address of its own until it has a `page.tsx` or a `route.ts`.

**Example:**

```text
app/
  layout.tsx
  page.tsx
  about/
    page.tsx
  posts/
    page.tsx
    [id]/
      page.tsx
  api/
    posts/
      route.ts
```

A folder in square brackets stands for any value, so `app/posts/[id]/page.tsx` opens at `/posts/1` and `/posts/2`.

## `app/layout.tsx`

**What it is:** the frame around every page.

**Can contain:** the `<html>` and `<body>` tags, the menu, the header and the footer.

**Does not belong:** content for only one page.

**Rule:** the app needs a main layout, and it must have `<html>` and `<body>`.

```tsx
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
```

## `app/page.tsx`

**What it is:** the home page.

**Can contain:** what people see at `/`, built from your components.

**Does not belong:** long database code (put it in `lib/`) or parts you reuse (put them in `components/`). This is a habit, not a rule.

```tsx
export default function Page() {
  return <h1>Hello</h1>
}
```

## `app/posts/page.tsx`

**What it is:** the page at `/posts`. To add another page, make a new folder in `app/` and put a `page.tsx` in it.

**Can contain:** the same things as the home page.

**Does not belong:** a `route.ts` in the same folder.

**Rule:** one folder cannot have both `page.tsx` and `route.ts`.

**Example:**

```tsx
import { getPosts } from '../../lib/posts'

export default async function Posts() {
  const posts = await getPosts()
  return (
    <ul>
      {posts.map((post) => (
        <li key={post.id}>{post.title}</li>
      ))}
    </ul>
  )
}
```

## `app/api/`

**What it is:** addresses that send back data instead of a page. Other apps, phones and services can call them.

**Can contain:** folders with a `route.ts` inside.

**Does not belong:** pages, buttons, styles or images. Next.js does not block a page here, but it confuses people.

You may not need this folder. A form in your own app can save data without it, as shown in [From a click to saved data](#from-a-click-to-saved-data).

**Example:** `app/api/posts/route.ts` answers at `/api/posts`, and `app/api/users/route.ts` answers at `/api/users`.

## `app/api/posts/route.ts`

**What it is:** the code that answers requests to `/api/posts`.

**Can contain:** functions named after the kind of request: `GET` to read, `POST` to add, `PUT` or `PATCH` to change, `DELETE` to remove.

**Does not belong:** anything people look at.

```ts
import { getPosts } from '../../../lib/posts'

export async function GET() {
  return Response.json(await getPosts())
}
```

Anyone can call this address. Check who is asking before you send private data or change anything.

## `components/`

**What it is:** parts of the screen that you reuse.

**Can contain:** buttons, cards, forms and menus.

**Does not belong:** whole pages, database code or passwords.

A component that reacts to clicks with `onClick`, or remembers something with `useState`, needs `'use client'` as its first line. Its code is sent to the browser, so people can read it.

**Example:** `components/like-button.tsx`

```tsx
'use client'

import { useState } from 'react'

export function LikeButton() {
  const [likes, setLikes] = useState(0)
  return <button onClick={() => setLikes(likes + 1)}>Likes: {likes}</button>
}
```

Use it in a page with `<LikeButton />`.

## `lib/`

**What it is:** code that does work but shows nothing.

**Can contain:** reading and saving data, login checks, and small helpers for things like dates and prices.

**Does not belong:** buttons, pages or images.

**Example:** `lib/posts.ts`. It keeps the posts in a list, so they are gone after a restart. Swap the list for a database later, and the pages stay the same.

```ts
type Post = { id: number; title: string }

const posts: Post[] = [{ id: 1, title: 'My first post' }]

export async function getPosts() {
  return posts
}
```

## `public/`

**What it is:** files that anyone can open.

**Can contain:** images, fonts and downloads. `public/cat.png` opens at `/cat.png`, without the word `public`.

**Does not belong:** passwords, private files or code. Everything here is public.

**Example:** `public/cat.png` in a page:

```tsx
<img src="/cat.png" alt="A sleeping cat" />
```

## `.env.local`

**What it is:** private settings for your computer.

**Can contain:** passwords, keys and the database address.

**Does not belong:** anything you want to share. Check that `.gitignore` lists this file.

```
DATABASE_URL=your-database-address
```

**Rule:** a name that starts with `NEXT_PUBLIC_` is sent to the browser, where anyone can read it. Never start a secret's name that way.

Write one `NAME=value` on each line, with no spaces around `=`. Read it in server code with `process.env.DATABASE_URL`. Restart `npm run dev` after a change.

## `.gitignore`

**What it is:** a list of files git must skip.

**Can contain:** names such as `node_modules`, `.next` and `.env*`.

**Does not belong:** the secrets themselves. If git already saved a file, adding its name here does not remove it.

**Example:**

```gitignore
node_modules/
.next/
.env*
!.env.example
```

[How to write a .gitignore file](files/gitignore.md) explains `*`, `/` and `!`, the right order, and what to add for Windows, Mac and Linux.

## `next.config.ts`

**What it is:** settings for Next.js. Many small apps leave it almost empty.

**Does not belong:** page content or passwords.

**Example:** this sends people from an old address to a new one.

```ts
import type { NextConfig } from 'next'

const config: NextConfig = {
  async redirects() {
    return [{ source: '/blog', destination: '/posts', permanent: true }]
  },
}

export default config
```

## `package.json`

**What it is:** the list of packages your app needs, and its commands.

**Can contain:** package names, versions, and commands such as `npm run dev`.

**Does not belong:** code, passwords or comments. `npm install` reads this file and fills `node_modules/`. Do not edit files in `node_modules/`, because your changes will be lost.

**Example:**

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  }
}
```

[How to write a package.json file](files/package-json.md) explains every line, the commas, the version signs and which packages to pick.

## From a click to saved data

Someone writes a post and clicks **Save**:

1. The form in `components/` sends the text to the server.
2. A function in `lib/actions.ts` runs on the server. It checks who is asking and whether the text is allowed.
3. That function calls `lib/posts.ts`, which saves the post in the database.
4. The function tells Next.js that the page is out of date.
5. The page shows the new post.

The form:

```tsx
import { addPost } from '../lib/actions'

export function PostForm() {
  return (
    <form action={addPost}>
      <input name="title" aria-label="Title" required />
      <button type="submit">Save</button>
    </form>
  )
}
```

The function in `lib/actions.ts`. You write `getUser` and `savePost` yourself:

```ts
'use server'

import { revalidatePath } from 'next/cache'
import { getUser } from './user'
import { savePost } from './posts'

export async function addPost(form: FormData) {
  const user = await getUser()
  if (!user) throw new Error('Please log in')

  const title = String(form.get('title') ?? '').trim()
  if (!title) throw new Error('Write a title')

  await savePost(user.id, title)
  revalidatePath('/posts')
}
```

Always check on the server. People can skip your form and send anything they like.

## Where do I put it?

| You are making | Put it in |
|---|---|
| A new page | `app/name/page.tsx` |
| A button used on two pages | `components/` |
| Code that reads or saves data | `lib/` |
| An address another app can call | `app/api/name/route.ts` |
| A picture | `public/` |
| A password or key | `.env.local` |
