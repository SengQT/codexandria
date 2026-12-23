# Learn JavaScript: types, functions, folders and imports

You will build one small program: it reads a list of expenses from a file and adds them up for each category. It starts as three lines and ends as a project with folders, a package and a test. Everything runs on your computer with Node.js.

## What JavaScript is for

JavaScript makes web pages react to people. With Node.js it also runs outside the browser: servers, terminal tools and small programs like this one. This page teaches the language in Node.js. The [second page](javascript-real-things.md) uses it in the browser, with the camera, files and more.

### What to install

1. **Node.js**, the LTS version, from nodejs.org. LTS means "long-term support", the version most people should use.
2. **VS Code**, to write the code.

Open a terminal in VS Code with **Terminal**, then **New Terminal**. A terminal is a place to type commands. Check that Node.js is there:

```sh
node --version
```

You should see a number such as `v26.15.1`. The examples here were run with that version.

### Your first file

Make a folder named `spending`. Open it in VS Code with **File**, then **Open Folder**. Make a folder named `practice` in it, and save this file in there:

**`spending/practice/first.js`**

```js
const item = 'Coffee'
const cents = 250
console.log(`${item} costs ${cents} cents`)
```

Run it in the terminal. Your terminal must be in the `spending` folder, not in `practice`:

```sh
node practice/first.js
```

You see:

```text
Coffee costs 250 cents
```

Change `250` to `300`, save the file and run it again. That is the whole routine: write, save, run, read.

## How to read a line

```js
const cents = 250
```

| Sign | What it says |
|---|---|
| `const` | Make a new name that will always point to this value |
| `cents` | The name. You choose it |
| `=` | Put the value on the right into the name on the left. It does not ask "is it equal?" |
| `250` | The value, here a number |

The last line has more signs:

```js
console.log(`${item} costs ${cents} cents`)
```

| Sign | What it says |
|---|---|
| `console` | An object that comes with JavaScript, for writing messages |
| `.` | Look inside the thing on the left |
| `log` | The function inside `console` that prints |
| `(` and `)` | Run the function. What is between them is given to it |
| `` ` `` | Start and end of a text that can have values in it. This sign is called a backtick |
| `${item}` | Put the value of `item` here |

JavaScript reads the file from top to bottom. A line does not need a `;` at the end. Many projects do write it. Both work, so follow the project you are in.

Capital letters matter: `item` and `Item` are two different names.

## Values and names

Every value has a type, which is what kind of thing it is.

**`spending/practice/values.js`**

```js
const item = 'Coffee'
const cents = 250
const isPaid = true
const categories = ['food', 'travel', 'home']
const expense = { item: 'Coffee', cents: 250, category: 'food' }
let total = 0
let note

total = total + cents

console.log(typeof item, typeof cents, typeof isPaid)
console.log(categories[0], categories.length)
console.log(expense.item, expense.category)
console.log(total, note)
```

Run `node practice/values.js`:

```text
string number boolean
food 3
Coffee food
250 undefined
```

| Type | Example | Use it for |
|---|---|---|
| Text, called `string` | `'Coffee'` | Names and messages. Always in quotes |
| Number | `250` or `2.5` | Counting and measuring |
| Yes or no, called `boolean` | `true`, `false` | Answers to a question |
| List, called an array | `['food', 'travel']` | Many things in an order |
| Object | `{ item: 'Coffee', cents: 250 }` | Facts that belong to one thing |

JavaScript works out the type by itself. You never write it down.

### Names

- `const` is for a name that keeps its value. Use it first.
- `let` is for a name that gets a new value later, such as `total`.
- You may see `var` in old code. Do not use it in new code.
- Names of two words are joined with a capital letter: `isPaid`, `totalCents`.

### Text

| Write | You get |
|---|---|
| `'Coffee'.length` | `6` |
| `'Coffee'.toUpperCase()` | `'COFFEE'` |
| `' food '.trim()` | `'food'` |
| `'Coffee and cake'.includes('cake')` | `true` |
| `'food,travel'.split(',')` | `['food', 'travel']` |
| `'2' + '3'` | `'23'`, because these are texts |

### Numbers

| Write | You get |
|---|---|
| `7 + 2`, `7 - 2`, `7 * 2`, `7 / 2` | `9`, `5`, `14`, `3.5` |
| `7 % 2` | `1`, what is left after dividing |
| `Number('2.50')` | `2.5` |
| `Number('two')` | `NaN`, which means "not a number" |
| `0.1 + 0.2` | `0.30000000000000004` |

The last row is not a bug in your code. Computers store most decimals as a very close number. That is why this program counts whole cents.

### Lists

The first place in a list is number `0`.

```js
const categories = ['food', 'travel']
categories.push('home')
console.log(categories[0], categories.at(-1), categories.includes('travel'))
```

This prints `food home true`. `push` adds to the end, and `at(-1)` reads the last one. `const` stops you from giving the name a new list. It does not stop the list from changing.

### Key and value data

An object keeps values under names you know when you write the code: `expense.item`. A `Map` is better when the names come from data, such as categories in a file:

```js
const totals = new Map()
totals.set('food', 250)
totals.set('food', totals.get('food') + 480)
console.log(totals.get('food'), totals.get('travel'))
```

This prints `730 undefined`. Nothing was saved for `travel`.

### Nothing

- `undefined` means nobody gave it a value.
- `null` means someone chose "nothing" on purpose.
- `a ?? b` gives `a`, or `b` when `a` is `undefined` or `null`. So `totals.get('travel') ?? 0` is `0`.

## Decide, repeat and name your work

**`spending/practice/steps.js`**

```js
const prices = [250, 1200, 480]

function sizeOf(cents) {
  if (cents >= 1000) {
    return 'big'
  } else if (cents >= 400) {
    return 'medium'
  } else {
    return 'small'
  }
}

for (const cents of prices) {
  console.log(cents, sizeOf(cents))
}
```

Run `node practice/steps.js`:

```text
250 small
1200 big
480 medium
```

### If

The code between `{` and `}` runs only when the part between `(` and `)` is true.

| Write | Question |
|---|---|
| `a === b` | Are they the same? Use three signs |
| `a !== b` | Are they different? |
| `a > b`, `a >= b` | Is it more? Is it more or the same? |
| `a && b` | Are both true? |
| `a \|\| b` | Is at least one true? |
| `!a` | Is it not true? |

Do not use `==`. It changes types before it compares, so `0 == ''` is `true`.

### Loops

`for (const cents of prices)` takes each value from the list, one after the other, and calls it `cents`. The lines between `{` and `}` run once for each value.

### Functions

A function is a piece of work with a name.

| Part | Here | What it says |
|---|---|---|
| `function` | | Here comes a function |
| Name | `sizeOf` | How you call it |
| Parameter | `(cents)` | What goes in. It gets a name for use inside |
| `return` | `return 'big'` | What comes out. The function ends here |

Writing a function does not run it. `sizeOf(1200)` runs it. Without `return`, what comes out is `undefined`.

A short function can be written with an arrow. What is after `=>` comes out:

```js
const prices = [250, 1200, 480]
const bigPrices = prices.filter((cents) => cents >= 1000)
const inDollars = prices.map((cents) => cents / 100)
console.log(bigPrices, inDollars)
```

This prints `[ 1200 ] [ 2.5, 12, 4.8 ]`. `filter` keeps the values where the answer is true. `map` makes a new list with one result for each value.

### Your own type

A class describes one kind of thing: what it knows and what it can do.

```js
class Expense {
  constructor(item, cents) {
    this.item = item
    this.cents = cents
  }

  isBig() {
    return this.cents >= 1000
  }
}

const lunch = new Expense('Lunch', 1200)
console.log(lunch.item, lunch.isBig())
```

This prints `Lunch true`.

- `new Expense(...)` makes one expense and runs `constructor`.
- `this` is the one expense you are working with.
- `isBig` is a function that belongs to every expense. It is called a method.

Use a class when data and work belong together. For data alone, a plain object is enough.

## Where things go

One file is fine for practice. A real program is easier to read when each file has one job. This is the project you build next.

**Hover over a name** to see what it can contain. **Click it** to see the file.

- [`src/`](#the-files "Can contain: your own code. Not here: installed packages or data.")
  - [`index.js`](#srcindexjs "Can contain: the code that starts the program. Not here: how to add up or read files.")
  - [`money.js`](#srcmoneyjs "Can contain: functions about prices. Not here: anything about files or categories.")
  - [`models/`](#srcmodelsexpensejs "Can contain: your own types, such as Expense. Not here: reading files or printing.")
  - [`services/`](#srcservicesexpensesjs "Can contain: the real work, such as reading and adding up. Not here: printing.")
- [`data/`](#datajunecsv "Can contain: files the program reads. Not here: code.")
- [`test/`](#write-a-test "Can contain: code that checks your code. Not here: code the program needs to run.")
- [`practice/`](#your-first-file "Can contain: the small files from the first half of this page. Not here: anything the program needs.")
- [`node_modules/`](#a-package-someone-else-made "Can contain: packages that npm installed. Not here: your own code; npm can replace it.")
- [`package.json`](../files/package-json.md "Can contain: package names, versions and commands. Not here: code, comments or passwords.")

Only `package.json` and `node_modules` are fixed names. The others are habits that many projects share.

### The files

Make the folders `src`, `src/models`, `src/services`, `data` and `test` inside `spending`. Then save these files.

**`spending/package.json`**

```json
{
  "name": "spending",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "start": "node src/index.js",
    "test": "node --test"
  },
  "dependencies": {
    "papaparse": "^5.7.2"
  }
}
```

`"type": "module"` tells Node.js that your files use `import` and `export`. [More about package.json](../files/package-json.md)

### `data/june.csv`

CSV is a text table: one row on each line, with commas between the columns. The first line has the column names.

**`spending/data/june.csv`**

```csv
date,item,price,category
2026-06-01,Coffee,2.50,food
2026-06-02,"Bread, milk and eggs",8.40,food
2026-06-03,Bus ticket,3.00,travel
2026-06-05,Lamp,24.99,home
```

### `src/money.js`

**`spending/src/money.js`**

```js
export function toCents(text) {
  if (!/^\d+(\.\d{1,2})?$/.test(text)) {
    throw new Error(`Not a price: "${text}"`)
  }
  return Math.round(Number(text) * 100)
}

export function formatMoney(cents) {
  return `$${(cents / 100).toFixed(2)}`
}
```

`/^\d+(\.\d{1,2})?$/` is a pattern. It says: digits, then maybe a point and one or two more digits, and nothing else. `toFixed(2)` writes a number with two decimals.

### `src/models/expense.js`

**`spending/src/models/expense.js`**

```js
import { formatMoney, toCents } from '../money.js'

export class Expense {
  constructor({ date, item, price, category }) {
    this.date = date
    this.item = item
    this.cents = toCents(price)
    this.category = category
  }

  describe() {
    return `${this.date} ${this.item}: ${formatMoney(this.cents)}`
  }
}
```

`{ date, item, price, category }` between the round brackets means: one object comes in, take these four values out of it.

### `src/services/expenses.js`

**`spending/src/services/expenses.js`**

```js
import { readFile } from 'node:fs/promises'
import Papa from 'papaparse'
import { Expense } from '../models/expense.js'

export async function readExpenses(file) {
  const text = await readFile(file, 'utf8')
  const { data, errors } = Papa.parse(text, { header: true, skipEmptyLines: true })
  if (errors.length > 0) throw new Error(errors[0].message)
  return data.map((row) => new Expense(row))
}

export function totalByCategory(expenses) {
  const totals = new Map()
  for (const { category, cents } of expenses) {
    totals.set(category, (totals.get(category) ?? 0) + cents)
  }
  return totals
}
```

### `src/index.js`

**`spending/src/index.js`**

```js
import { formatMoney } from './money.js'
import { readExpenses, totalByCategory } from './services/expenses.js'

const file = process.argv[2] ?? 'data/june.csv'

try {
  const expenses = await readExpenses(file)

  for (const expense of expenses) {
    console.log(expense.describe())
  }

  console.log('Total')
  for (const [category, cents] of totalByCategory(expenses)) {
    console.log(`${category}: ${formatMoney(cents)}`)
  }
} catch (error) {
  console.error(`Could not add up ${file}. ${error.message}`)
  process.exitCode = 1
}
```

`process.argv[2]` is the first word you type after the file name in the terminal. If there is none, the program uses `data/june.csv`.

### Run it

In the `spending` folder, install the package once, then start the program:

```sh
npm install
npm start
```

First npm says what it runs. Then you see:

```text
2026-06-01 Coffee: $2.50
2026-06-02 Bread, milk and eggs: $8.40
2026-06-03 Bus ticket: $3.00
2026-06-05 Lamp: $24.99
Total
food: $10.90
travel: $3.00
home: $24.99
```

## Use a function from another folder

Each file keeps its names to itself. To share one, two things must happen:

1. The file that has it says `export`.
2. The file that wants it says `import`, with the path to the first file.

In `src/money.js`:

```js
export function formatMoney(cents) {
```

In `src/index.js`:

```js
import { formatMoney } from './money.js'
```

| Sign | What it says |
|---|---|
| `import` | I want something from another file |
| `{ formatMoney }` | The name, exactly as in the other file. For two, write `{ formatMoney, toCents }` |
| `from` | Here comes the place |
| `'./money.js'` | The path to the file, in quotes |
| `./` | Start in the folder of the file I am writing in |
| `.js` | The ending. Node.js and browsers need it |

After this line, `formatMoney(250)` works as if you wrote the function here.

### Find the path

Always start from the file that has the `import` line. It does not matter where your terminal is.

| Where is the other file? | You are in | You want | Write |
|---|---|---|---|
| Same folder | `src/index.js` | `src/money.js` | `'./money.js'` |
| A folder below | `src/index.js` | `src/services/expenses.js` | `'./services/expenses.js'` |
| A folder above | `src/models/expense.js` | `src/money.js` | `'../money.js'` |
| A folder next to yours | `src/services/expenses.js` | `src/models/expense.js` | `'../models/expense.js'` |
| Up two folders | `src/services/expenses.js` | `data/june.js` | `'../../data/june.js'` |

`../` means "go up one folder". Take the fourth row: from `src/services/`, `../` brings you to `src/`, then `models/expense.js` goes down into the other folder. Use `/` on Windows too. The file in the last row is only an example, it is not in this project.

### A package someone else made

A package is code from another person. `npm install papaparse` downloads it to `node_modules` and writes its name in `package.json`. This project already lists it, so `npm install` alone was enough.

```js
import Papa from 'papaparse'
```

There is no `./`, so Node.js looks in `node_modules`. There is no `{ }`, because this package has one main thing, its default export. You choose the name for that one. The package's page on npmjs.com tells you which form to write.

Why a package here? `"Bread, milk and eggs"` has a comma inside quotes, so `split(',')` would cut it in the wrong place.

```js
import { readFile } from 'node:fs/promises'
```

`node:` means it comes with Node.js. There is nothing to install.

### When the import fails

These are real messages, with the long paths shortened.

**You forgot `export`.**

```text
.../src/models/expense.js:1
import { formatMoney, toCents } from '../money.js'
         ^^^^^^^^^^^
SyntaxError: The requested module '../money.js' does not provide an export named 'formatMoney'
```

Write `export` in front of `function` in `money.js`. The message names the first file that asked for it, here `expense.js`.

**You forgot `.js`.**

```text
Error [ERR_MODULE_NOT_FOUND]: Cannot find module '.../src/money' imported from .../src/index.js
```

Write the whole name, `'./money.js'`.

**You forgot `./`.**

```text
Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'money.js' imported from .../src/index.js
```

Without `./` it looks for a package. Write `'./money.js'`.

**You forgot `{ }`.**

```text
.../src/index.js:1
import formatMoney from './money.js'
       ^^^^^^^^^^^
SyntaxError: The requested module './money.js' does not provide an export named 'default'
```

`import formatMoney from` asks for the default export, and `money.js` has none. Write `import { formatMoney } from`.

**You did not install the package.**

```text
Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'papaparse' imported from .../src/services/expenses.js
```

Run `npm install` in the folder with `package.json`.

**Node.js was told that your files are the old kind.**

```text
SyntaxError: Cannot use import statement outside a module
```

`package.json` has `"type": "commonjs"`. Change it to `"type": "module"`.

## Errors

When something cannot be done, code throws an error. It stops there and jumps to the nearest `catch`. Without a `catch`, the program ends and prints the error.

To see one, make a file with a word where the price should be:

**`spending/data/broken.csv`**

```csv
date,item,price,category
2026-07-01,Coffee,free,food
```

Run the program with it:

```sh
node src/index.js data/broken.csv
```

```text
Could not add up data/broken.csv. Not a price: "free"
```

What happened:

1. `toCents('free')` ran `throw new Error('Not a price: "free"')`.
2. Nothing in `expense.js` or `expenses.js` catches it, so it went on to `index.js`.
3. `catch (error)` in `index.js` got it and printed a message for a person. `error.message` is the text of the error.
4. `process.exitCode = 1` tells the terminal that the program failed.

Catch an error only where you can do something useful, such as telling the person. Never write an empty `catch {}`. It hides the problem.

An error that nobody catches looks like this. The file had `const expense = undefined` on line 1 and `console.log(expense.item)` on line 2:

```text
.../crash.js:2
console.log(expense.item)
                    ^

TypeError: Cannot read properties of undefined (reading 'item')
    at .../crash.js:2:21
```

Read three things: **what** went wrong (`Cannot read properties of undefined`), **where** (`crash.js`, line 2), and the sign `^` under the exact place. [More about reading errors](../debug-an-error.md)

## Wait for slow things

Reading a file or asking a server takes time. JavaScript does not stop for it. It gives you a promise, which means "the value comes later". `await` waits for it:

```js
const text = await readFile(file, 'utf8')
```

- A function that uses `await` inside must start with `async`, as in `async function readExpenses(file)`.
- An `async` function always gives a promise back. So whoever calls it writes `await` too: `await readExpenses(file)`.
- `await` also works outside functions, in files that use `import` and `export`.
- If the slow work fails, `await` throws an error, and `try` and `catch` work as usual.

If you forget `await` in `index.js`, you get the promise and not the list:

```text
Could not add up data/june.csv. expenses is not iterable
```

A promise is not a list, so `for` cannot go through it. When something you expect to be a list, a text or an object behaves strangely, look for a missing `await`.

## Write a test

A test is code that runs your code and compares the answer with what you expect. Node.js has this built in.

**`spending/test/money.test.js`**

```js
import assert from 'node:assert/strict'
import test from 'node:test'
import { formatMoney, toCents } from '../src/money.js'

test('text becomes whole cents', () => {
  assert.equal(toCents('8.40'), 840)
})

test('cents become a price', () => {
  assert.equal(formatMoney(840), '$8.40')
})
```

`test` gets a name and a function to run. `assert.equal` compares what you got with what you expect. The file name must end in `.test.js`.

```sh
npm test
```

```text
✔ text becomes whole cents (0.78349ms)
✔ cents become a price (0.112446ms)
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
```

The times are different on your computer, and a few more lines follow. `pass 2` and `fail 0` is what you want. Now change `840` to `841` in the first test and run it again:

```text
✖ text becomes whole cents (3.083323ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:

  840 !== 841
```

On the left of `!==` is what your code gave. On the right is what the test expected. Change it back.

## Try it yourself

The answers are [at the end](#answers).

1. **Change the data.** Add a line to `data/june.csv`: a train ticket for 12.50 in the category `travel`. Check: `npm start` shows `travel: $15.50`. Take the line out again before you go on.
2. **Write a function.** In `src/services/expenses.js`, write `totalOf(expenses)`, which adds up all the cents. Print it at the end of `src/index.js`. Check: the last line is `all: $38.89`.
3. **Use `filter`.** Print only the expenses of 5 dollars or more. Check: you see the bread and the lamp.
4. **Test an error.** Add a test that says `toCents('free')` must throw an error. Check: `npm test` shows `pass 3`.

## If it does not work

| You see | Try |
|---|---|
| `Cannot find module '/.../practice/first.js'` | The terminal is in the wrong folder, or the file is not saved there. `cd` goes to a folder |
| `ReferenceError: totl is not defined` | Typing mistake in a name, or a missing `import` |
| `TypeError: Assignment to constant variable.` | You gave a `const` a new value. Use `let` |
| `TypeError: Cannot read properties of undefined (reading 'item')` | The thing before the point is empty. Print it on the line above |
| `TypeError: toCent is not a function` | The name exists, but it is not a function. Check the spelling after the point or in the `import` |
| `SyntaxError: Unexpected end of input` | A `}` or `)` is missing |
| `SyntaxError: Invalid or unexpected token` | Often a quote is missing at the end of a text |
| `ENOENT: no such file or directory, open 'data/june.csv'` | Paths for `readFile` start where your terminal is. Run it in the `spending` folder |
| `node: command not found`, or on Windows `'node' is not recognized` | Install Node.js, then open a new terminal |

## Next

- [JavaScript with real things](javascript-real-things.md): camera, microphone, location, files, saving, web API and clipboard.
- [JavaScript app structure, stack and publishing](../languages/javascript.md): make a server and put it online.

## Answers

**1.** Add this line at the end of `data/june.csv`:

```csv
2026-06-06,Train ticket,12.50,travel
```

**2.** In `src/services/expenses.js`:

```js
export function totalOf(expenses) {
  let total = 0
  for (const { cents } of expenses) {
    total += cents
  }
  return total
}
```

`total += cents` is short for `total = total + cents`. In `src/index.js`, change the import, and add the second line after the last loop, inside `try`:

```js
import { readExpenses, totalByCategory, totalOf } from './services/expenses.js'
```

```js
  console.log(`all: ${formatMoney(totalOf(expenses))}`)
```

**3.** In `src/index.js`, change the first loop:

```js
  for (const expense of expenses.filter((expense) => expense.cents >= 500)) {
    console.log(expense.describe())
  }
```

**4.** At the end of `test/money.test.js`:

```js
test('a word is not a price', () => {
  assert.throws(() => toCents('free'), /Not a price/)
})
```

`assert.throws` needs a function, so it can run it and wait for the error. That is why `() =>` comes first.
