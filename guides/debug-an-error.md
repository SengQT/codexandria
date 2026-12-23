# Debug an error

Debugging is finding the one place where the code does something else than you think. Read, guess, test, repeat.

## Read the error first

Most errors tell you three things: **what** went wrong, **where**, and **how the code got there**. Read the first error before the others, because later ones are often caused by it.

All three examples add up the prices of a shopping basket. The word `bred` is a typing mistake for `bread`.

### JavaScript

```text
/home/you/shop/prices.js:6
    cents += prices[name].cents
                          ^

TypeError: Cannot read properties of undefined (reading 'cents')
    at total (/home/you/shop/prices.js:6:27)
    at Object.<anonymous> (/home/you/shop/prices.js:11:13)
    at Module._compile (node:internal/modules/cjs/loader:1968:14)
```

- **What:** `TypeError: Cannot read properties of undefined (reading 'cents')`. The thing before `.cents` was `undefined`, so `prices[name]` found nothing.
- **Where:** `prices.js:6:27` is the file, line 6, character 27.
- **How it got there:** read from the top down. Line 6 is in `total`, which was called on line 11. Skip lines with `node:internal` or `node_modules`. They are not your code.

### Python

```text
Traceback (most recent call last):
  File "/home/you/shop/prices.py", line 11, in <module>
    print(total(["apple", "bred"]))
          ~~~~~^^^^^^^^^^^^^^^^^^^
  File "/home/you/shop/prices.py", line 7, in total
    cents += prices[name]
             ~~~~~~^^^^^^
KeyError: 'bred'
```

Python is the other way round: **start at the bottom.** `KeyError: 'bred'` says there is no `bred` in `prices`. The line above it is where it broke. The lines further up are how it got there.

### Go

```text
./main.go:14:20: cannot use []string{…} (value of type []string) as []int value in argument to total
```

Go, Rust, Java, C# and C++ check the code before it runs. This is a compile error: nothing ran yet. Line 14 gives `total` a list of text, but it wants a list of whole numbers. Fix the first error, then build again. The rest may disappear.

## The line that breaks is often not the line that is wrong

Line 6 broke, but line 6 is fine. The wrong word came in on line 11. Follow the bad value back to where it was made.

## Test one guess at a time

1. **Make it happen again.** Find the smallest input that breaks it. If you can't repeat it, you can't know that you fixed it.
2. **Say your guess in one sentence.** "`name` is not in `prices`."
3. **Pick a test that can prove you wrong.** Print the value just before the line that breaks:

   ```js
   console.log({ name, price: prices[name] })
   ```

   ```text
   { name: 'apple', price: { cents: 50 } }
   { name: 'bred', price: undefined }
   ```

4. **Change one thing, then run it.** If it did not help, put it back before you try the next thing.
5. **Fix the cause.** Here, decide what the shop should do with a product it does not know. Hiding the error with an empty `catch` only moves the problem.
6. **Write a test** with the input that broke it, so it can't come back. See [How to test your code](build/tests.md).

Use `{ name }` with the brackets, or `print(f"{name=}")` in Python. Both show the name and the value, and make an empty text or a space easy to see.

## Cut the problem in half

When you have no guess, check a value in the middle of the code. Right there? The mistake comes later. Wrong there? It comes earlier. Repeat with the half that is left.

If it worked last week, let git find the commit that broke it:

```sh
git bisect start
git bisect bad
git bisect good <commit that worked>
```

Git opens a version in the middle. Test it, and type `git bisect good` or `git bisect bad` until git names the commit. Then run `git bisect reset`. Commit your work before you start.

## Stop the code and look inside

A breakpoint pauses the program on a line, so you can see every value without adding prints.

1. Open the file in VS Code and click left of the line number. A red dot appears.
2. Press `F5` and pick your language if VS Code asks. Python, Go and most others need their VS Code extension. JavaScript works without one.
3. The program stops **before** it runs that line. **Variables** on the left shows the values. Hovering a name in the code does too.

| Key | Does |
|---|---|
| `F10` | Run this line and stop at the next one |
| `F11` | Go into the function on this line |
| `Shift+F11` | Finish this function and go back to the caller |
| `F5` | Run on to the next breakpoint |
| `Shift+F5` | Stop |

- **Call Stack** shows how the code got here, like the error does.
- To stop only sometimes, right-click left of the line number, choose **Add Conditional Breakpoint**, and type `name === 'bred'`.
- In the browser, press `F12`. **Console** has the errors, **Network** has the requests, and **Sources** has breakpoints.

## No error, but the result is wrong

- Is your change running? Save the file, restart, and add a print at the top to be sure.
- Is it the type? `'2' + 2` is `'22'` in JavaScript. Form fields and web addresses always give text.
- Is it one off? Lists start at 0.
- Did you forget `await`? A value that prints as `Promise { <pending> }` needs it.
- Does it only fail with an empty list, an empty text, or a second click?

## Still stuck

Take a break, or explain the code out loud line by line. Then search for the error without your own names in it: `"Cannot read properties of undefined"`, plus the language and package.

When you ask a person or an AI, give them:

1. What you want to do.
2. The smallest code that shows the problem.
3. The full error, as text and not as a picture.
4. What you expected and what happened.
5. What you already tried.
6. Versions, such as from `node --version`.

Take out passwords, keys and names of real people first. Making the small example often shows you the mistake before you send it.

Before you run a command from an answer, know what it does. Be extra careful with `sudo`, `rm` and `git reset --hard`.
