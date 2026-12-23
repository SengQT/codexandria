# How to test your code

A test is code that runs your code and checks the answer. You write it once, and it tells you each time you change something whether the old things still work.

## What to test first

You do not need to test everything. Start where a mistake hurts most:

1. **What would be bad if it broke:** money, login, and deleting or saving data.
2. **Rules with choices in them:** prices, dates, anything with a lot of `if`.
3. **Every bug you fix.** Write a test that fails because of the bug, then fix it. It can't come back unseen.
4. **The main path:** one test that does what most people do.

Skip code that only passes something on, and code from packages.

For each rule, try a normal value, the values at the edge, an empty one, and a wrong one. If shipping is free from 50.00, test 49.99 and 50.00.

| Kind | Checks | Speed | How many |
|---|---|---|---|
| Unit test | One function | Very fast | Most |
| Integration test | Parts together, such as the API with a database | Slower | Some |
| End-to-end test | The whole app in a real browser | Slowest | A few |

## The shape of a test

All examples test the same rule: shipping costs 4.99, and is free from 50.00. Prices are in cents. A test has three steps: prepare, do one thing, check the result. Its name says the rule.

### JavaScript

Node.js has a test tool built in. With `"type": "module"` in `package.json`, make `src/shipping.js`:

```js
export function shippingCents(orderCents) {
  if (!Number.isInteger(orderCents) || orderCents < 0) throw new RangeError('Not a valid price')
  return orderCents >= 5000 ? 0 : 499
}
```

And `test/shipping.test.js`:

```js
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { shippingCents } from '../src/shipping.js'

test('shipping costs 4.99 below 50.00', () => {
  assert.equal(shippingCents(4999), 499)
})

test('shipping is free from 50.00', () => {
  assert.equal(shippingCents(5000), 0)
})

test('a price below zero is refused', () => {
  assert.throws(() => shippingCents(-1), RangeError)
})
```

Run it with `node --test`. Put `"test": "node --test"` under `scripts` in [`package.json`](../files/package-json.md), and `npm test` works too. Many TypeScript and React projects use Vitest, which looks much the same.

### Python

Turn on your environment and run `python -m pip install pytest`. Make `shipping.py`:

```python
def shipping_cents(order_cents):
    if order_cents < 0:
        raise ValueError("Not a valid price")
    return 0 if order_cents >= 5000 else 499
```

And `test_shipping.py`:

```python
import pytest

from shipping import shipping_cents


@pytest.mark.parametrize("order, expected", [(0, 499), (4999, 499), (5000, 0)])
def test_shipping_is_free_from_50(order, expected):
    assert shipping_cents(order) == expected


def test_price_below_zero_is_refused():
    with pytest.raises(ValueError):
        shipping_cents(-1)
```

Run it with `python -m pytest`.

### Go

The test tool comes with Go. Make `shipping.go`:

```go
package shop

func ShippingCents(orderCents int) int {
	if orderCents >= 5000 {
		return 0
	}
	return 499
}
```

And `shipping_test.go` next to it:

```go
package shop

import "testing"

func TestShippingCents(t *testing.T) {
	tests := []struct {
		name  string
		order int
		want  int
	}{
		{"just below the limit", 4999, 499},
		{"at the limit", 5000, 0},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			if got := ShippingCents(test.order); got != test.want {
				t.Errorf("ShippingCents(%d) = %d, want %d", test.order, got, test.want)
			}
		})
	}
}
```

Run it with `go test ./...`.

### Rust

Tests can live in the same file. This is `src/lib.rs`:

```rust
pub fn shipping_cents(order_cents: u32) -> u32 {
    if order_cents >= 5000 { 0 } else { 499 }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn shipping_is_free_from_50() {
        assert_eq!(shipping_cents(4999), 499);
        assert_eq!(shipping_cents(5000), 0);
    }
}
```

Run it with `cargo test`.

### Other languages

| Language | Common tool | Run it with |
|---|---|---|
| Java, Kotlin | JUnit | `./gradlew test` or `mvn test` |
| C# | xUnit | `dotnet test` |
| PHP | PHPUnit or Pest | `vendor/bin/phpunit` |
| Ruby | Minitest or RSpec | `rails test` or `bundle exec rspec` |
| Swift | Swift Testing | `swift test` |
| Dart, Flutter | The built-in one | `dart test` or `flutter test` |
| Bash | Bats | `bats test` |
| C++ | GoogleTest or Catch2 | `ctest` |

## Make sure the test can fail

A test that is always green is worth nothing. Break the code on purpose, such as `>` in place of `>=`, and run the tests. One must turn red:

```text
✖ shipping is free from 50.00
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:

  499 !== 0
```

It says what came out and what should have. Put the code back, and it is green again.

## Test an API with its database

Start the real server for the test, with an empty database that goes away afterwards. Here `src/app.js` makes the app but does not start it, so that a test can:

```js
import { DatabaseSync } from 'node:sqlite'
import express from 'express'

export function createApp(databaseFile) {
  const db = new DatabaseSync(databaseFile)
  db.exec('CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY, text TEXT NOT NULL)')

  const app = express()
  app.use(express.json())

  app.post('/api/notes', (request, response) => {
    const text = request.body?.text
    if (typeof text !== 'string' || !text.trim()) {
      return response.status(400).json({ error: 'Write some text' })
    }
    const { lastInsertRowid } = db.prepare('INSERT INTO notes (text) VALUES (?)').run(text)
    response.status(201).json({ id: lastInsertRowid, text })
  })

  app.get('/api/notes', (request, response) => {
    response.json(db.prepare('SELECT id, text FROM notes').all())
  })

  return app
}
```

And `test/notes.test.js`. `:memory:` is a database that is never saved, and port `0` means any free port:

```js
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { test } from 'node:test'
import { createApp } from '../src/app.js'

async function startApp(t) {
  const server = createApp(':memory:').listen(0)
  await once(server, 'listening')
  t.after(() => server.close())
  return `http://localhost:${server.address().port}/api/notes`
}

function send(url, body) {
  return fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

test('a new note is saved', async (t) => {
  const url = await startApp(t)
  const response = await send(url, { text: 'Buy milk' })
  assert.equal(response.status, 201)

  const notes = await (await fetch(url)).json()
  assert.deepEqual(notes, [{ id: 1, text: 'Buy milk' }])
})

test('an empty note is refused and not saved', async (t) => {
  const url = await startApp(t)
  const response = await send(url, { text: ' ' })
  assert.equal(response.status, 400)

  const notes = await (await fetch(url)).json()
  assert.deepEqual(notes, [])
})
```

If people log in, add the most important test of all: one person tries to open another person's things and gets `404`. See [How to add login to an app](login.md).

## Test in a real browser

Playwright opens a browser and clicks like a person. `npm init playwright@latest` sets it up. A test looks like this:

```js
import { expect, test } from '@playwright/test'

test('someone can add a note', async ({ page }) => {
  await page.goto('http://localhost:3000')
  await page.getByLabel('Note').fill('Buy milk')
  await page.getByRole('button', { name: 'Add' }).click()
  await expect(page.getByText('Buy milk')).toBeVisible()
})
```

Find things by what people see, such as a label or the text on a button. Those change less often than the names in the code. Keep only a few of these, for the paths you can't afford to break.

## Tests you can trust

- **Each test stands alone.** It makes its own data and does not need another test to run first.
- **No real services.** Do not send real emails or payments. Use the service's test mode, or pass in a small fake.
- **No waiting with `sleep`.** Wait for the thing itself, as Playwright does.
- **Fix the time and the random numbers.** Pass the date in, so that the test also works next year.
- **Test what comes out, not how it is made.** Then you can rewrite the inside and the tests still help.
- **A test that sometimes fails is a bug.** Fix it or remove it. Otherwise people stop looking at red.

Tests show that the cases you thought of work. They can't show that there are no mistakes, so still try the app yourself.

## Run them on GitHub by themselves

GitHub can run your tests at each push and show the result on the pull request. Save this as `.github/workflows/test.yml`:

```yaml
name: Test

on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: npm test
```

`npm ci` needs `package-lock.json` in git. For another language, change the part after `checkout`:

| Language | Steps |
|---|---|
| Python | `actions/setup-python@v7` with `python-version: "3.14"`, then `python -m pip install -r requirements.txt` and `python -m pytest` |
| Go | `actions/setup-go@v7` with `go-version-file: go.mod`, then `go test ./...` |
| Rust | `cargo test`. Rust is already there |

Push it, then open the **Actions** tab. A green tick means that all tests passed. For a red cross, open it and read the step that failed.

To stop broken code from getting into `main`, go to **Settings > Rules** on GitHub, make a rule for `main`, and require this check to pass.

Do not put keys in this file. If a test needs one, save it under **Settings > Secrets and variables > Actions**.

## If it does not work

| You see | Try |
|---|---|
| No tests found, or `tests 0` | Check the file name. It must be `something.test.js`, `test_something.py` or `something_test.go` |
| `ModuleNotFoundError` in Python | Run `python -m pytest` from the main folder of the project |
| Passes alone, fails with the others | Two tests share something, such as a file or a database. Give each its own |
| Passes here, fails on GitHub | Look for a file that is not in git, a missing package, capital letters in a file name, or your time zone |
| The test never ends | Something is still open, such as a server. Close it at the end of the test |

When a test is red and you do not know why, see [Debug an error](../debug-an-error.md).
