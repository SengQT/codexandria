# Learn TypeScript: types, functions, folders and imports

TypeScript is JavaScript with types. A type says what kind of value something is, such as text or a number. TypeScript uses it to find mistakes before you run the code. People use it for web pages, servers, phone apps and VS Code extensions.

This guide builds one small program, `photo-journal`, which reads a list of photos and shows it.

## Install and run the first file

Install the LTS version of Node.js from nodejs.org, and VS Code. Node.js runs TypeScript files directly. This is stable from version 24.12. See yours with `node --version`.

Make a folder named `photo-journal`, open it in VS Code, and make these files:

**`package.json`**

```json
{
  "name": "photo-journal",
  "private": true,
  "type": "module",
  "scripts": {
    "start": "node src/main.ts",
    "check": "tsc",
    "test": "node --test"
  },
  "dependencies": {
    "@sindresorhus/slugify": "^4.0.1"
  },
  "devDependencies": {
    "@types/node": "^26.6.12",
    "typescript": "^7.1.2"
  }
}
```

**`tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "esnext",
    "module": "nodenext",
    "types": ["node"],
    "strict": true,
    "noEmit": true,
    "allowImportingTsExtensions": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true
  },
  "include": ["src", "tests"]
}
```

**`src/first.ts`**

```ts
const owner = 'Ana'
const photoCount = 3
const message: string = `${owner} has ${photoCount} photos`
console.log(message)
```

Open the terminal in the `photo-journal` folder and run:

```sh
npm install
node src/first.ts
```

You see:

```
Ana has 3 photos
```

**Node runs, `tsc` checks.** Node removes the types and runs the rest. It does not tell you that a type is wrong. `npm run check` starts `tsc`, the TypeScript checker. VS Code also shows the same mistakes with a red line while you type.

`package.json` lists your packages and commands. `tsconfig.json` is for `tsc` and VS Code. Node ignores it.

| Setting | What it does |
|---|---|
| `"target": "esnext"` | You may use the newest JavaScript |
| `"module": "nodenext"` | Follow the import rules of Node |
| `"types": ["node"]` | Know the things Node has, such as `process` |
| `"strict": true` | Turn on the useful checks |
| `"noEmit": true` | Only check, make no files |
| `"allowImportingTsExtensions": true` | Allow `.ts` at the end of an import |
| `"erasableSyntaxOnly": true` | Warn about the few parts of TypeScript that Node cannot run, such as `enum` |
| `"verbatimModuleSyntax": true` | Warn when you forget `type` in an import of a type |

## How to read a line of code

```ts
const message: string = `${owner} has ${photoCount} photos`
```

| Part | Meaning |
|---|---|
| `const` | Make a name that always keeps this value |
| `message` | The name. You choose it |
| `: string` | The type. `string` means text |
| `=` | Put the value on the right into the name on the left |
| `` ` `` | Starts and ends a text that can hold values |
| `${owner}` | Put the value of `owner` here |

`console.log(message)` calls a function: it shows what is between `(` and `)`.

## Values and types

**`src/values.ts`**

```ts
const title: string = 'Beach day'
const sizeInMb: number = 4.2
const isFavorite: boolean = true
const tags: string[] = ['sea', 'summer']
const photo: { title: string; place?: string } = { title: 'Old bridge' }
const photosPerPlace = new Map<string, number>([
  ['Lisbon', 12],
  ['Hanoi', 7],
])

console.log(title.toUpperCase(), sizeInMb * 2, isFavorite)
console.log(tags[0], tags.length)
console.log(photo.title, photo.place)
console.log(photo.place ?? 'No place')
console.log(photosPerPlace.get('Hanoi'), photosPerPlace.get('Oslo'))
```

Run `node src/values.ts`:

```
BEACH DAY 8.4 true
sea 2
Old bridge undefined
No place
7 undefined
```

| Type | Holds | Example |
|---|---|---|
| `string` | Text, in quotes | `'Beach day'` |
| `number` | Whole numbers and decimals | `4.2` |
| `boolean` | Yes or no | `true` |
| `string[]` | A list of texts | `['sea', 'summer']` |
| `{ title: string }` | An object: values with names | `{ title: 'Old bridge' }` |
| `Map<string, number>` | Pairs: look up a number by a text | `photosPerPlace.get('Hanoi')` |
| `undefined` | Nothing is there | `photosPerPlace.get('Oslo')` |

- Counting starts at 0, so `tags[0]` is the first one.
- `place?` means the value may be missing. Then it is `undefined`.
- `??` means "if there is nothing, use this instead".
- Use `let` in place of `const` when the value must change.
- You may leave the type out when it is clear. `const photoCount = 3` is a number already.

## If, loops and functions

**`src/choices.ts`**

```ts
const sizes = [4.2, 0.35, 12]

function formatSize(megabytes: number): string {
  if (megabytes < 1) {
    return `${Math.round(megabytes * 1000)} KB`
  }
  return `${megabytes.toFixed(1)} MB`
}

for (const size of sizes) {
  console.log(formatSize(size))
}
```

Run `node src/choices.ts`:

```
4.2 MB
350 KB
12.0 MB
```

- `if (megabytes < 1)` runs the part between `{` and `}` only when the size is under 1.
- `for (const size of sizes)` runs once for each size in the list.
- `function formatSize` makes a function: code with a name that you can use many times.
- `(megabytes: number)` is what goes in. `: string` after it is what comes out.
- `return` gives the answer back and ends the function.

## Where things go

The function is useful in other places too, so it gets its own file. This is the whole project. **Hover over a name** to see what it can contain, or click it.

- [`src/`](#where-things-go "Can contain: all the code of the program. Not here: tests, data or packages.")
  - [`main.ts`](#a-folder-below "Can contain: the start of the program, which connects the other files. Not here: long functions.")
  - [`photos/`](#your-own-types-and-classes "Can contain: everything about photos and albums. Not here: reading files or changing how numbers look.")
    - [`photo.ts`](#your-own-types-and-classes "Can contain: what a photo is, and functions for one photo. Not here: the list of photos.")
    - [`album.ts`](#the-same-folder "Can contain: a list of photos and what you can do with it. Not here: reading files.")
  - [`storage/`](#wait-for-slow-things "Can contain: code that reads and saves files. Not here: code that shows things.")
  - [`text/`](#a-folder-above "Can contain: functions that turn values into text. Not here: anything about files or albums.")
- [`data/`](#wait-for-slow-things "Can contain: the photo list as JSON. Not here: code or passwords.")
- [`tests/`](#write-a-test "Can contain: files that end in .test.ts. Not here: code the program needs.")
- [`package.json`](../files/package-json.md "Can contain: packages and commands. Not here: code or passwords.")
- [`tsconfig.json`](#install-and-run-the-first-file "Can contain: settings for TypeScript. Not here: code.")

The names `src`, `tests` and `data` are habits, not rules. Put code that belongs together in one folder, and name it after what it is about.

## Your own types and classes

**`src/text/format-size.ts`**

```ts
export function formatSize(megabytes: number): string {
  if (megabytes < 1) {
    return `${Math.round(megabytes * 1000)} KB`
  }
  return `${megabytes.toFixed(1)} MB`
}
```

**`src/photos/photo.ts`**

```ts
import { formatSize } from '../text/format-size.ts'

export type Photo = {
  title: string
  sizeInMb: number
  place?: string
}

export function describePhoto(photo: Photo): string {
  const place = photo.place ?? 'unknown place'
  return `${photo.title}, ${place}, ${formatSize(photo.sizeInMb)}`
}
```

- `type Photo = { ... }` gives a name to a kind of object. Now TypeScript knows what every photo must have.
- `photo.title` reads one value out of the object.

A class keeps data and the functions for that data together. This one holds the photos of an album:

**`src/photos/album.ts`**

```ts
import { describePhoto } from './photo.ts'
import type { Photo } from './photo.ts'

export class Album {
  name: string
  #photos: Photo[] = []

  constructor(name: string) {
    this.name = name
  }

  add(photo: Photo): void {
    this.#photos.push(photo)
  }

  describe(): string[] {
    return this.#photos.map((photo) => describePhoto(photo))
  }

  totalSize(): number {
    let total = 0
    for (const photo of this.#photos) {
      total += photo.sizeInMb
    }
    return total
  }
}
```

- `new Album('Summer')` makes an album and runs `constructor`.
- `this` is the album you are working with.
- `#photos` is private: only code inside the class can use it.
- `void` means that nothing comes out.
- `map` makes a new list by doing the same to each photo.

## Use a function from another folder

Two things are always needed:

1. The file that **has** the function says `export` before it.
2. The file that **needs** it says `import` at the top.

A file without `export` keeps everything to itself.

### A folder above

`src/photos/photo.ts` needs `formatSize`, which is in `src/text/format-size.ts`.

In `src/text/format-size.ts`:

```ts
export function formatSize(megabytes: number): string {
```

In `src/photos/photo.ts`:

```ts
import { formatSize } from '../text/format-size.ts'
```

| Part | Meaning |
|---|---|
| `import` | Get something from another file |
| `{ }` | Pick it by its name |
| `formatSize` | The exact name after `export function` |
| `from` | Where it is |
| `'` and `'` | The path is text, so it is in quotes |
| `../` | Go up one folder, from `photos/` to `src/` |
| `text/` | Go into this folder |
| `format-size.ts` | The file. Write the `.ts` too |

The path starts at the file you are writing in, not at the project folder. Two folders up is `../../`.

### The same folder

`album.ts` and `photo.ts` are both in `src/photos/`, so the path starts with `./`, which means "this folder":

```ts
import { describePhoto } from './photo.ts'
```

### A folder below

`src/main.ts` goes down into `photos/`, `storage/` and `text/`:

**`src/main.ts`**

```ts
import slugify from '@sindresorhus/slugify'
import { Album } from './photos/album.ts'
import { readPhotos } from './storage/read-photos.ts'
import { formatSize } from './text/format-size.ts'

const path = process.argv[2] ?? 'data/photos.json'

try {
  const album = new Album('Summer in Lisbon')
  for (const photo of await readPhotos(path)) {
    album.add(photo)
  }
  console.log(album.name)
  for (const line of album.describe()) {
    console.log(`- ${line}`)
  }
  console.log(`Total: ${formatSize(album.totalSize())}`)
  console.log(`Folder name: ${slugify(album.name)}`)
} catch (error) {
  console.error('Could not show the album.', error instanceof Error ? error.message : error)
  process.exitCode = 1
}
```

You can run it after you add the two files in [the next part](#wait-for-slow-things).

### Types need import type

```ts
import type { Photo } from './photo.ts'
```

Node removes all types before it runs the file, so there is no `Photo` left to import. `import type` tells Node to remove this line too. To get both kinds in one line, write `import { describePhoto, type Photo } from './photo.ts'`.

### A package someone else made

`npm install` puts packages in `node_modules/`. To add one, run `npm install` and its name, such as `npm install @sindresorhus/slugify`. This one is in your `package.json` already, and turns "Summer in Lisbon" into `summer-in-lisbon`.

```ts
import slugify from '@sindresorhus/slugify'
```

There is no `./` at the start, so Node looks in `node_modules/`. Parts of Node itself start with `node:`, such as `node:fs/promises`, and need no install.

### Export and export default

That line also has no `{ }`. The package uses `export default`.

| In the file | In the other file | How many in a file |
|---|---|---|
| `export function formatSize()` | `import { formatSize } from './format-size.ts'` | As many as you like |
| `export default function formatSize()` | `import formatSize from './format-size.ts'` | One |

Use plain `export` in your own code. The name stays the same everywhere, and a wrong name gives an error. Use `export default` when a tool asks for it, as Next.js does for pages.

### When the import does not work

Run `npm run check` first. Its messages say the file, the line and the reason.

| Mistake | What `npm run check` says | Fix |
|---|---|---|
| No `export` | `Module '"../text/format-size.ts"' declares 'formatSize' locally, but it is not exported.` | Write `export` before `function` |
| `'./text/format-size.ts'` in `photo.ts` | `Cannot find module './text/format-size.ts' or its corresponding type declarations.` | Go up first: `'../text/format-size.ts'` |
| `'photos/album.ts'` without `./` | `Cannot find module 'photos/album.ts' or its corresponding type declarations.` | Start with `./` |
| `'./photos/Album.ts'` with a capital A | `Cannot find module './photos/Album.ts' or its corresponding type declarations.` | Write the name exactly as the file |
| `'./photos/album'` without `.ts` | `Relative import paths need explicit file extensions in ECMAScript imports when '--moduleResolution' is 'node16' or 'nodenext'. Did you mean './photos/album.js'?` | Add `.ts`, not the `.js` it suggests |
| `import { Photo }` without `type` | `'Photo' is a type and must be imported using a type-only import when 'verbatimModuleSyntax' is enabled.` | `import type { Photo }` |
| `import Album` without `{ }` | `Module '"src/photos/album"' has no default export.` | `import { Album }` |
| `import { slugify }` with `{ }` | `Module '"@sindresorhus/slugify"' has no exported member 'slugify'.` | `import slugify` |
| The package is not installed | `Cannot find module 'date-fns' or its corresponding type declarations.` | `npm install date-fns` |

If you run the file without checking, Node uses other words. A missing `export`, or a missing `type`, looks like this:

```
SyntaxError: The requested module '../text/format-size.ts' does not provide an export named 'formatSize'
```

A wrong path looks like this. The first path is where Node looked, so compare it with your folders:

```
Error [ERR_MODULE_NOT_FOUND]: Cannot find module '/photo-journal/src/photos/text/format-size.ts' imported from /photo-journal/src/photos/photo.ts
```

## Wait for slow things

Reading a file takes time. A function that must wait is marked `async`, and gives back a `Promise`: a value that comes later. `await` waits for it.

**`data/photos.json`**

```json
[
  { "title": "Beach day", "sizeInMb": 4.2, "place": "Cascais" },
  { "title": "Old bridge", "sizeInMb": 0.35 },
  { "title": "City at night", "sizeInMb": 12, "place": "Lisbon" }
]
```

**`src/storage/read-photos.ts`**

```ts
import { readFile } from 'node:fs/promises'
import type { Photo } from '../photos/photo.ts'

export async function readPhotos(path: string): Promise<Photo[]> {
  const text = await readFile(path, 'utf8')
  const data: unknown = JSON.parse(text)
  if (!Array.isArray(data) || !data.every(isPhoto)) {
    throw new Error(`${path} must be a list of photos, each with a title and sizeInMb`)
  }
  return data
}

function isPhoto(value: unknown): value is Photo {
  if (typeof value !== 'object' || value === null) return false
  if (!('title' in value) || typeof value.title !== 'string') return false
  if (!('sizeInMb' in value) || typeof value.sizeInMb !== 'number') return false
  return !('place' in value) || typeof value.place === 'string'
}
```

- `Promise<Photo[]>` means "a list of photos, later".
- `unknown` means "we do not know what this is yet". Data from a file can be anything, so `isPhoto` checks it first.
- `value is Photo` tells TypeScript that the value is a photo when the answer is `true`.
- `!` means "not", `||` means "or", `&&` means "and".

Run `npm start`. The last lines are:

```
Summer in Lisbon
- Beach day, Cascais, 4.2 MB
- Old bridge, unknown place, 350 KB
- City at night, Lisbon, 12.0 MB
Total: 16.6 MB
Folder name: summer-in-lisbon
```

If you forget `await` before `readPhotos(path)`, `npm run check` says:

```
Type 'Promise<Photo[]>' must have a '[Symbol.iterator]()' method that returns an iterator.
```

When you see `Promise` in an error, look for a missing `await`.

## When something goes wrong

`throw new Error('...')` stops the function and reports a problem. In `src/main.ts`, `try` runs the code, and `catch` runs only if something failed. Try a file that does not exist:

```sh
node src/main.ts nope.json
```

```
Could not show the album. ENOENT: no such file or directory, open 'nope.json'
```

`ENOENT` means that the file was not found. `process.exitCode = 1` tells the terminal that the program failed.

Use `catch` to tell the person what went wrong. An empty `catch` hides the problem from you too.

## Write a test

A test runs your code and compares the answer with what you expect.

**`tests/format-size.test.ts`**

```ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { formatSize } from '../src/text/format-size.ts'

test('shows big sizes in MB', () => {
  assert.equal(formatSize(4.2), '4.2 MB')
})

test('shows sizes under 1 MB in KB', () => {
  assert.equal(formatSize(0.35), '350 KB')
})
```

Run `npm test`. Passing looks like this:

```
✔ shows big sizes in MB (0.934ms)
✔ shows sizes under 1 MB in KB (0.144504ms)
ℹ tests 2
ℹ pass 2
ℹ fail 0
```

If you change `1000` to `100` in `format-size.ts`, the test fails and shows your answer, then the expected one:

```
'35 KB' !== '350 KB'
```

Some lines are left out here.

## Try it yourself

Run `npm run check` and `npm start` after each one. The answers are [at the end](#answers).

1. **Bigger sizes.** Make `formatSize` show 1000 MB or more in GB, with one decimal. Check: add a test that expects `formatSize(2500)` to be `'2.5 GB'`.
2. **Favourites.** Let a photo have `isFavorite`, which may be missing. Show `, favourite` at the end of its line. Check: add `"isFavorite": true` to Beach day. The line is `- Beach day, Cascais, 4.2 MB, favourite`.
3. **A function in a new file.** Make `src/text/count-label.ts` with `countLabel(count: number, word: string)`. It gives `1 photo` or `3 photos`. Use it in `src/main.ts`. Check: `npm start` also shows `3 photos`.
4. **Break it on purpose.** Remove `"title": "Old bridge",` from `data/photos.json`. Check: you see a message that starts with `Could not show the album.` Then put it back.

## If it does not work

| You see | Try |
|---|---|
| `Cannot find package '@sindresorhus/slugify'` | Run `npm install` in the folder that has `package.json` |
| `tsc: command not found` | The same: `npm install` |
| `Cannot find module '/photo-journal/src/nofile.ts'` | Check the file name, and that the terminal is in the project folder |
| `Argument of type 'string' is not assignable to parameter of type 'number'.` | You gave text to a function that wants a number. Remove the quotes |
| `'photo.place' is possibly 'undefined'.` | It may be missing. Use `??` or check it with `if` |
| `Property 'sizeInMb' is missing in type '{ title: string; }' but required in type 'Photo'.` | Add the missing value |
| `Cannot assign to 'owner' because it is a constant.` | Use `let`, not `const`, if it must change |
| `Cannot find name 'formatSize'.` | The `import` line is missing, or the name is misspelled |
| `TypeScript enum is not supported in strip-only mode` | Node cannot run `enum`. Use `type Color = 'red' \| 'blue'` |

More help: [debug an error](../debug-an-error.md).

## Next

- [Camera, files and more](typescript-real-things.md): the same ideas with real devices.
- [Build and publish a TypeScript app](../languages/typescript.md).

## Answers

**1.** Add this at the start of `formatSize`:

```ts
  if (megabytes >= 1000) {
    return `${(megabytes / 1000).toFixed(1)} GB`
  }
```

And this at the end of the test file:

```ts
test('shows 1000 MB and more in GB', () => {
  assert.equal(formatSize(2500), '2.5 GB')
})
```

**2.** In `photo.ts`, add `isFavorite?: boolean` to the type, and change the end of `describePhoto`:

```ts
  const favorite = photo.isFavorite ? ', favourite' : ''
  return `${photo.title}, ${place}, ${formatSize(photo.sizeInMb)}${favorite}`
```

`a ? b : c` means "if a, then b, else c". In `read-photos.ts`, check the new value too. Put this line before the last `return` in `isPhoto`:

```ts
  if ('isFavorite' in value && typeof value.isFavorite !== 'boolean') return false
```

**3.** The new file `src/text/count-label.ts`:

```ts
export function countLabel(count: number, word: string): string {
  return count === 1 ? `1 ${word}` : `${count} ${word}s`
}
```

In `src/main.ts`, add the import, and show the text after the list. `describe()` gives one line for each photo, so its `length` is the number of photos:

```ts
import { countLabel } from './text/count-label.ts'
```

```ts
  console.log(countLabel(album.describe().length, 'photo'))
```

**4.** The whole message is:

```
Could not show the album. data/photos.json must be a list of photos, each with a title and sizeInMb
```
