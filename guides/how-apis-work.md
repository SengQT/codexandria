# How an API works: how apps communicate and how to write one

An API is a way for two programs to talk. One program asks, the other answers. A weather app on your phone asks a server for the weather, and the server sends it back as data. This page is about web APIs, which use HTTP, the same thing your browser uses to open pages.

## How they communicate

**Hover over a step** to see more. Click it for an example.

1. [The app sends a request](#the-request "The app is called the client. It says what it wants and where.")
2. [The server finds the code for that address](#good-addresses "This link between an address and some code is called a route.")
3. [The server checks the request](#keep-it-safe "Is this person allowed? Is the data correct? Never skip this step.")
4. [The server does the work](#write-one "It reads or saves data, often in a database.")
5. [The server sends a response](#the-response "A number that says how it went, and usually some data.")
6. [The app shows the result](#call-it-from-your-app "Or it shows an error, if the number says something went wrong.")

The server never starts the talk. It only answers. It also forgets you after each answer, so every request must carry everything the server needs, such as who you are.

## The request

```http
POST /api/posts HTTP/1.1
Host: localhost:3000
Content-Type: application/json

{"title":"Hello"}
```

| Part | Here | What it says |
|---|---|---|
| Method | `POST` | What to do |
| Path | `/api/posts` | Where |
| Headers | `Content-Type: application/json` | Facts about the request, such as "the data is JSON" |
| Empty line | | The headers end here |
| Body | `{"title":"Hello"}` | The data. `GET` normally has none |

## The response

```http
HTTP/1.1 201 Created
Content-Type: application/json; charset=utf-8

{"id":2,"title":"Hello"}
```

It has a status number, headers, an empty line and a body.

## Methods

| Method | Use it to | Sent twice by accident |
|---|---|---|
| `GET` | Read. It must not change anything | Safe |
| `POST` | Add something new | Can add it twice |
| `PUT` | Replace all of something | Same result |
| `PATCH` | Change a part of something | Depends on the change |
| `DELETE` | Remove something | It is still gone |

## Status numbers

| Number | Meaning | Whose problem |
|---|---|---|
| `200` | It worked | |
| `201` | It worked, and something new was made | |
| `204` | It worked, and there is nothing to send back | |
| `400` | The data you sent is wrong | The app's |
| `401` | We do not know who you are. Log in | The app's |
| `403` | We know you, but you may not do this | The app's |
| `404` | There is nothing at this address | The app's |
| `429` | Too many requests. Slow down | The app's |
| `500` | The server's code broke | The server's |

Numbers from 200 to 299 mean it worked, from 400 to 499 the request was wrong, and from 500 the server failed.

## Good addresses

Name the thing, not the action. The method already says the action.

| You want to | Good | Not like this |
|---|---|---|
| Get all posts | `GET /api/posts` | `GET /api/getAllPosts` |
| Get post 1 | `GET /api/posts/1` | `GET /api/post?get=1` |
| Add a post | `POST /api/posts` | `POST /api/createPost` |
| Remove post 1 | `DELETE /api/posts/1` | `GET /api/deletePost/1` |
| Get page 2 | `GET /api/posts?page=2` | `GET /api/posts/page/2` |

What comes after `?` is extra: which page, what order, what to search for.

## Write one

These three do the same: list posts, get one, add one and remove one. The posts are in a list, so they are gone after a restart. Use a database to keep them.

### JavaScript with Express

Needs `npm install express` and `"type": "module"` in `package.json`. Save it as `src/index.js`:

```js
import express from 'express'

const app = express()
const posts = [{ id: 1, title: 'My first post' }]
let nextId = 2

app.use(express.json())

app.get('/api/posts', (request, response) => {
  response.json(posts)
})

app.get('/api/posts/:id', (request, response) => {
  const post = posts.find((post) => post.id === Number(request.params.id))
  if (!post) return response.status(404).json({ error: 'No such post' })
  response.json(post)
})

app.post('/api/posts', (request, response) => {
  const title = request.body?.title
  if (typeof title !== 'string' || !title.trim()) {
    return response.status(400).json({ error: 'Write a title' })
  }
  const post = { id: nextId++, title: title.trim() }
  posts.push(post)
  response.status(201).json(post)
})

app.delete('/api/posts/:id', (request, response) => {
  const index = posts.findIndex((post) => post.id === Number(request.params.id))
  if (index === -1) return response.status(404).json({ error: 'No such post' })
  posts.splice(index, 1)
  response.status(204).end()
})

app.use((error, request, response, next) => {
  if (error.type === 'entity.parse.failed') {
    return response.status(400).json({ error: 'Send valid JSON' })
  }
  console.error(error)
  response.status(500).json({ error: 'Something went wrong' })
})

app.listen(process.env.PORT ?? 3000)
```

Start it with `node src/index.js`. `:id` in an address means "any value here". The last part catches errors. Without it, Express can send details of your code to the person asking. It must come after all the addresses.

### TypeScript with Next.js

The folder is the address, and the function name is the method. `lib/posts.ts` holds the data:

```ts
export type Post = { id: number; title: string }

const posts: Post[] = [{ id: 1, title: 'My first post' }]
let nextId = 2

export function listPosts() {
  return posts
}

export function findPost(id: number) {
  return posts.find((post) => post.id === id)
}

export function addPost(title: string) {
  const post = { id: nextId++, title }
  posts.push(post)
  return post
}

export function removePost(id: number) {
  const index = posts.findIndex((post) => post.id === id)
  if (index === -1) return false
  posts.splice(index, 1)
  return true
}
```

`app/api/posts/route.ts` answers at `/api/posts`:

```ts
import { addPost, listPosts } from '../../../lib/posts'

export const dynamic = 'force-dynamic'

export function GET() {
  return Response.json(listPosts())
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const title = body?.title
  if (typeof title !== 'string' || !title.trim()) {
    return Response.json({ error: 'Write a title' }, { status: 400 })
  }
  return Response.json(addPost(title.trim()), { status: 201 })
}
```

`app/api/posts/[id]/route.ts` answers at `/api/posts/1`:

```ts
import { findPost, removePost } from '../../../../lib/posts'

type Context = { params: Promise<{ id: string }> }

export async function GET(request: Request, { params }: Context) {
  const post = findPost(Number((await params).id))
  if (!post) return Response.json({ error: 'No such post' }, { status: 404 })
  return Response.json(post)
}

export async function DELETE(request: Request, { params }: Context) {
  if (!removePost(Number((await params).id))) {
    return Response.json({ error: 'No such post' }, { status: 404 })
  }
  return new Response(null, { status: 204 })
}
```

### Python with Flask

Needs `pip install flask`. Save it as `app.py` and start it with `flask run`. Flask uses port 5000, not 3000.

```python
from flask import Flask, jsonify, request

app = Flask(__name__)
posts = {1: {"id": 1, "title": "My first post"}}
next_id = 2


@app.get("/api/posts")
def list_posts():
    return jsonify(list(posts.values()))


@app.get("/api/posts/<int:post_id>")
def get_post(post_id):
    if post_id not in posts:
        return jsonify(error="No such post"), 404
    return jsonify(posts[post_id])


@app.post("/api/posts")
def add_post():
    global next_id
    body = request.get_json(silent=True)
    title = body.get("title") if isinstance(body, dict) else None
    if not isinstance(title, str) or not title.strip():
        return jsonify(error="Write a title"), 400
    post = {"id": next_id, "title": title.strip()}
    posts[next_id] = post
    next_id += 1
    return jsonify(post), 201


@app.delete("/api/posts/<int:post_id>")
def remove_post(post_id):
    if posts.pop(post_id, None) is None:
        return jsonify(error="No such post"), 404
    return "", 204
```

## Try it

`curl` sends requests from the terminal. `-i` also shows the status and headers.

```sh
curl -i http://localhost:3000/api/posts
curl -i -X POST -H "Content-Type: application/json" -d '{"title":"Hello"}' http://localhost:3000/api/posts
curl -i -X DELETE http://localhost:3000/api/posts/1
```

Now send something wrong on purpose, such as an empty title. You should get `400`, not `500`.

On Windows, use Git Bash for these. Quotes work differently in PowerShell.

## Call it from your app

```js
async function addPost(title) {
  const response = await fetch('/api/posts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title }),
  })
  const data = await response.json()
  if (!response.ok) throw new Error(data.error)
  return data
}
```

- `JSON.stringify` turns your data into text, because only text can travel. `response.json()` turns it back.
- `fetch` does not fail on `404` or `500`. Check `response.ok` yourself.
- `fetch` does fail when there is no connection, so put `try` and `catch` around the call and show a message.

## Use someone else's API

Read its docs for four things: the address, the method, the data it wants, and how to prove who you are. Many give you a key, which you send in a header:

```js
const response = await fetch('https://api.example.com/weather?city=Hanoi', {
  headers: { Authorization: `Bearer ${process.env.WEATHER_KEY}` },
})
```

Do this in server code only. Anyone can read a key that is in browser code or a phone app. Your page calls your server, and your server calls the other API.

## Keep it safe

- **Check who is asking** for everything private and every change. Hiding a button in the app does not protect the address behind it.
- **Check who owns it.** Someone who is logged in must not open `/api/orders/2` when order 2 is not theirs.
- **Check all data** on the server, even when the form already checks it.
- **Send back only what is needed.** Never send passwords, not even scrambled ones.
- **Keep error details to yourself.** Write them in the server's log and send a short message.
- **Limit how often** one person can ask, above all for login.
- **Use `https`** when it is online, so nobody can read the data on the way.

The examples above have no login, so anyone who can reach them can add and remove posts. Add one before you put them online.

## Other ways programs talk

| Way | How it works | Use it for |
|---|---|---|
| Web API, often called REST | You ask, it answers | Most apps. Start here |
| Webhook | The other service sends a request to your server when something happens | "This payment is done" |
| WebSocket | A line that stays open, and both sides can send | Chat and games |
| GraphQL | One address, and you list the fields you want | Big apps with many kinds of screens |

## If it does not work

| You see | Try |
|---|---|
| `ECONNREFUSED` or "Failed to fetch" | Is the server running? Is the port right? |
| `404` | Compare the address and the method with the route, letter by letter |
| `400`, but the data looks right | Send the `Content-Type: application/json` header |
| `500` | Read the error in the server's terminal, not in the browser |
| "blocked by CORS policy" | The page and the API are on different addresses. Let your server allow your page's address, or call the API from your server |
| `Unexpected token '<'` | You got an HTML page, not JSON. The address is probably wrong |
