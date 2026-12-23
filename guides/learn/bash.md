# Learn Bash: values, functions, folders and source

You will build one small tool: it keeps short notes in a file. It starts as three lines and ends as a project with folders, shared functions and a test.

## What Bash is for

Bash is the language of the terminal on Linux, and of many scripts on Mac. A script is a text file full of terminal commands that run in order. Bash is good at joining other programs together. For big programs, a lot of maths or windows with buttons, choose another language, such as Python.

### What to install

- **Linux:** most systems already have Bash.
- **Mac:** Bash is there, but it is the old version 3.2. That is enough for this page, except where it says "Bash 4". A newer one comes with Homebrew: `brew install bash`.
- **Windows:** install WSL, which gives you Linux in Windows. Use its terminal.
- **VS Code**, to write the code. The extension **ShellCheck** shows mistakes while you type.

Check the version:

```sh
bash --version
```

The examples here were run with Bash 5.3 on Linux, and the program and the practice files also with Bash 3.2.

### Your first file

Make a folder named `notes-app` and open it in VS Code. Make a folder named `practice` in it, and save this file in there:

**`notes-app/practice/first.sh`**

```bash
#!/usr/bin/env bash
item="Milk"
count=2
echo "Buy $count x $item"
```

Run it. Your terminal must be in the `notes-app` folder, not in `practice`:

```sh
bash practice/first.sh
```

You see:

```text
Buy 2 x Milk
```

Change `2` to `3`, save the file and run it again. That is the whole routine: write, save, run, read.

## How to read a line

```bash
echo "Buy $count x $item"
```

| Sign | What it says |
|---|---|
| `echo` | The command. The first word of a line is always the command |
| A space | Ends one word and starts the next. The words after the command are its arguments |
| `"` | Start and end of a text. The spaces inside do not split it, so `echo` gets one argument |
| `$count` | Put the value of `count` here |

The other lines:

| Line | What it says |
|---|---|
| `#!/usr/bin/env bash` | Must be the first line. It says which program runs the file |
| `item="Milk"` | Give the name `item` the value `Milk`. **No spaces around `=`** |

You write `item` to set a value and `$item` to use it. Capital letters matter: `item` and `Item` are two names. A line needs no `;` at the end.

## Values and names

Bash has one main type: text. `2` is also a text, until you do maths with it.

**`notes-app/practice/values.sh`**

```bash
#!/usr/bin/env bash
item="Milk"
count=2
shops=("market" "bakery" "corner shop")
year="$(date +%Y)"
note=""

total=$((count * 3))
shops+=("pharmacy")

echo "$item has ${#item} letters"
echo "Total: $total"
echo "First shop: ${shops[0]}, number of shops: ${#shops[@]}"
echo "Note: ${note:-nothing written}"
echo "The year is $year"
```

```text
Milk has 4 letters
Total: 6
First shop: market, number of shops: 4
Note: nothing written
The year is 2026
```

| Write | It means |
|---|---|
| `count=2` | A text, also for numbers |
| `$((count * 3))` | Do maths with whole numbers. `$((7 / 2))` is `3`. Bash has no decimals |
| `shops=("market" "bakery")` | A list, called an array. A space between the things, no comma |
| `${shops[0]}` | The first thing. Counting starts at 0 |
| `"${shops[@]}"` | All things, each one whole |
| `${#item}` and `${#shops[@]}` | How many letters, and how many things |
| `"$(date +%Y)"` | Run the command and use what it prints |
| `${note:-nothing written}` | The value, or this text when it is empty or was never set |
| `readonly limit=5` | A name that cannot change |

"Nothing" is the empty text, `""`. There is no yes or no type. Many scripts use the texts `true` and `false`.

Use small letters for your own names. Names in capitals, such as `HOME` and `PATH`, belong to the system. If you set `PATH` by accident, Bash finds no commands any more.

### Names with values

For facts with a name, there is the associative array. It needs Bash 4 or newer:

**`notes-app/practice/pairs.sh`**

```bash
#!/usr/bin/env bash
declare -A prices=([milk]=120 [bread]=250)
prices[tea]=300

for item in milk bread tea; do
  echo "$item costs ${prices[$item]} cents"
done
```

```text
milk costs 120 cents
bread costs 250 cents
tea costs 300 cents
```

### Quotes

This is the most common mistake in Bash. Without quotes, a value with a space becomes two words.

**`notes-app/practice/quotes.sh`**

```bash
#!/usr/bin/env bash
file="my notes.txt"

echo "Without quotes:"
printf '[%s]\n' $file

echo "With quotes:"
printf '[%s]\n' "$file"
```

```text
Without quotes:
[my]
[notes.txt]
With quotes:
[my notes.txt]
```

`printf '[%s]\n'` prints each argument on its own line, between `[` and `]`. Think of `rm $file`: it tries to remove `my` and `notes.txt`, two other files.

| Quotes | What happens inside | Use them for |
|---|---|---|
| `"double"` | `$name` and `$(command)` are filled in | Almost everything |
| `'single'` | Nothing is changed | Text with `$` or `\` in it |
| None | Values are split at spaces, and `*` becomes file names | Plain words without a `$` |

**The rule: put `"` around every `$name`.**

## If and loops

**`notes-app/practice/decide.sh`**

```bash
#!/usr/bin/env bash
for count in 0 1 12; do
  if [[ "$count" -eq 0 ]]; then
    echo "$count: empty"
  elif [[ "$count" -lt 10 ]]; then
    echo "$count: a few"
  else
    echo "$count: many"
  fi
done

if [[ -d practice ]]; then
  echo "practice is a folder"
fi

while IFS= read -r line; do
  echo "Read: $line"
done < <(printf 'milk\ncorner shop\n')
```

```text
0: empty
1: a few
12: many
practice is a folder
Read: milk
Read: corner shop
```

- `if` ends with `fi`. `for` and `while` end with `done`.
- There is a space after `[[` and before `]]`, always.
- `while IFS= read -r line` reads one line at a time and changes nothing in it. To read a file, write `done < "$file"`.
- `< <(command)` reads what a command prints, as if it was a file.

| Test | True when |
|---|---|
| `"$a" == "$b"`, `"$a" != "$b"` | The texts are equal, or not |
| `-z "$a"`, `-n "$a"` | The text is empty, or not empty |
| `"$a" -eq 3` | The number is 3. Also `-ne`, `-lt`, `-le`, `-gt`, `-ge`: not equal, less, less or equal, greater, greater or equal |
| `-f "$a"`, `-d "$a"` | It is a file, or a folder |
| `!`, `&&`, `\|\|` | Not, and, or |

### Exit codes

Every command ends with a number from 0 to 255, its exit code. **0 means it worked. Every other number means it did not.** `$?` has the number of the last command:

```bash
grep -q milk list.txt
echo "$?"
```

With `grep`, 0 means found, 1 means not found, and 2 means an error such as a missing file. `if` looks at the same number, so you can write the command right after it:

```bash
if grep -q milk list.txt; then
  echo "Milk is on the list"
fi
```

Read `a && b` as "do b only if a worked", and `a || b` as "do b only if a failed".

## Functions

A function is a piece of code with a name. You call it like a command, with a space between the values and no brackets.

**`notes-app/practice/functions.sh`**

```bash
#!/usr/bin/env bash
price_text() {
  local item="$1"
  local cents="$2"
  echo "$item: $cents cents"
}

is_cheap() {
  local cents="$1"
  [[ "$cents" -lt 200 ]]
}

text="$(price_text "Corner shop milk" 120)"
echo "$text"

if is_cheap 120; then
  echo "That is cheap"
fi
```

```text
Corner shop milk: 120 cents
That is cheap
```

| Sign | What it says |
|---|---|
| `price_text() {` | Make a function. Nothing ever goes between `(` and `)` |
| `$1`, `$2` | The first and the second value that went in |
| `local` | This name exists only in this function. Without it, the function changes names in the rest of the script |
| `"$(price_text ...)"` | Run the function and catch the text it prints |

Two things can come out, and they are different:

- **Text**, with `echo` or `printf`. Catch it with `$( )`.
- **Yes or no**, as an exit code. The last command decides, or you write `return 1`. `return` takes only a number from 0 to 255, never a text.

Because the text goes to whoever catches it, messages about problems must go another way. `echo "message" >&2` sends it to the place for errors, which still shows in the terminal.

### Your own types

Bash has no classes and no types of your own. Keep facts that belong together in a file, one on each line, or use another language when the data gets big.

## Where things go

**Hover over a name** to see what it can contain. **Click it** to see the file.

- [`notes-app/`](#your-first-file "Can contain: the whole project. Run the commands here. Not here: other projects.")
  - [`bin/`](#start-the-tool "Can contain: the commands people run. Not here: shared functions.")
    - [`note`](#start-the-tool "Can contain: reading what the person typed, and calling functions. Not here: long functions.")
  - [`lib/`](#use-a-function-from-another-folder "Can contain: .sh files with functions. Not here: files people run.")
    - [`messages.sh`](#the-same-folder "Can contain: how errors are shown. Not here: rules about notes.")
    - [`notes.sh`](#a-folder-below "Can contain: adding and listing notes. Not here: reading what the person typed.")
    - [`text/`](#a-folder-above "Can contain: functions that check text. Not here: functions that save.")
  - [`practice/`](#your-first-file "Can contain: small files to try things. Not here: code the tool needs.")
  - [`test/`](#one-test "Can contain: .bats files. Not here: code the tool needs.")

Files in `bin/` have no ending, so people type a plain name. Files in `lib/` end in `.sh`, and nobody runs them directly. A file has one job, and its name says which.

## Use a function from another folder

The command that connects two files is `source`. It runs the other file inside your script, so its functions are yours after that line.

`source` with a plain path, such as `source lib/messages.sh`, looks from **the folder your terminal is in**, not from the folder of the script. So it breaks when someone runs your tool from another place. Start from the script's own folder instead:

```bash
"$(dirname "${BASH_SOURCE[0]}")"
```

| Sign | What it says |
|---|---|
| `${BASH_SOURCE[0]}` | The path of the file that this line is in, also when it was loaded with `source` |
| `dirname` | A command that takes the last part off a path. `lib/notes.sh` becomes `lib` |
| `$( )` | Use what the command prints |
| The two pairs of `"` | Keep a path with spaces in one piece. Quotes inside `$( )` do not end the quotes outside |

Do not use `$0` for this in `lib/`. It is the script that was started, not this file.

### The same folder

First the file that others need:

**`notes-app/lib/messages.sh`**

```bash
#!/usr/bin/env bash

show_error() {
  echo "Error: $1" >&2
}
```

A file next to it in `lib/` loads it like this:

```bash
source "$(dirname "${BASH_SOURCE[0]}")/messages.sh"
```

After this line, `show_error "text"` works.

### A folder above

This file is one folder deeper, in `text`. It needs `messages.sh`, which is one folder up:

**`notes-app/lib/text/check.sh`**

```bash
#!/usr/bin/env bash
source "$(dirname "${BASH_SOURCE[0]}")/../messages.sh"

check_text() {
  local text="$1"
  if [[ -z "${text//[[:space:]]/}" ]]; then
    show_error "Write some text"
    return 1
  fi
  if [[ "$text" == *$'\n'* ]]; then
    show_error "Write one line only"
    return 1
  fi
}
```

- `/../` means one folder up, here from `text` to `lib`.
- `${text//[[:space:]]/}` is the text with all spaces taken out. So a note of only spaces counts as empty.
- `$'\n'` is a new line, and `*` means "anything".

### A folder below

`notes.sh` is in `lib`. It loads one file from the same folder, and one from the folder `text`:

**`notes-app/lib/notes.sh`**

```bash
#!/usr/bin/env bash
source "$(dirname "${BASH_SOURCE[0]}")/messages.sh"
source "$(dirname "${BASH_SOURCE[0]}")/text/check.sh"

notes_file="${NOTES_FILE:-$HOME/notes.txt}"

add_note() {
  local text="$1"
  check_text "$text" || return 1
  printf '%s\n' "$text" >> "$notes_file"
  echo "Added: $text"
}

list_notes() {
  if [[ ! -f "$notes_file" ]]; then
    show_error "There is no file $notes_file yet"
    return 1
  fi
  cat -n "$notes_file"
}
```

- `>>` adds at the end of a file. `>` replaces the whole file, so check which one you typed.
- `check_text "$text" || return 1` leaves the function when the check said no.
- `NOTES_FILE` is in capitals because it comes from outside. Set it to keep the notes in another file.

### Start the tool

**`notes-app/bin/note`**

```bash
#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
source "$root/lib/notes.sh"

case "${1:-}" in
  add) add_note "${2:-}" ;;
  list) list_notes ;;
  *)
    echo "Use: note add \"text\", or note list" >&2
    exit 2
    ;;
esac
```

- `root` goes from `bin` one folder up, and `pwd` prints the full path of that place. So `$root` is always `notes-app`.
- `$1` is the first word the person typed after the command. `${1:-}` is that word, or nothing.
- `case` compares it with each word before a `)`. `*` is for everything else. `;;` ends each one.

Allow the file to run, once. Then try it:

```sh
chmod +x bin/note
export NOTES_FILE="$PWD/my-notes.txt"
./bin/note add "Buy milk"
./bin/note add "Call the corner shop"
./bin/note list
```

```text
Added: Buy milk
Added: Call the corner shop
     1	Buy milk
     2	Call the corner shop
```

`export` gives the name to programs you start from this terminal. Leave that line out, and the notes go to `notes.txt` in your home folder.

Now go to another folder and run it with its full path. It still works, because of `BASH_SOURCE`.

### What must be public

Nothing. `source` brings in everything: all functions and all names. There is no word such as `export` for this (`export` is for other programs, not for other files). So two loaded files that both use the name `file` change each other's value. Use `local` in functions, and clear names outside them.

`source` also runs what is outside the functions. Only load files that you wrote or read.

### A program someone else made

Bash has no package system of its own. You use other programs, and install them with the package manager of the computer: `sudo apt install jq` on Ubuntu or Debian, `brew install jq` on a Mac. `jq` reads JSON. Check that a program is there before you use it:

**`notes-app/practice/needs_jq.sh`**

```bash
#!/usr/bin/env bash
if ! command -v jq > /dev/null; then
  echo "Install jq first" >&2
  exit 1
fi

echo '{"title":"Milk","cents":120}' | jq -r '.title'
```

```text
Milk
```

- `command -v jq` finds the program, and fails when it is not there. `> /dev/null` throws its text away.
- `|` is a pipe. It gives what the left command prints to the right command.
- `.title` is `jq`'s own language for "the value called title". `-r` leaves out the quotes.

### Errors with source

**The path starts from the wrong place.** With `source lib/notes.sh` in `bin/note`, run from the folder `practice`:

```text
../bin/note: line 5: lib/notes.sh: No such file or directory
```

Start the path with `$root` or `dirname`, as above.

**The function has another name**, or `source` is missing. With `add_notes` in place of `add_note`:

```text
./bin/note: line 8: add_notes: command not found
```

Compare the letters. A `source` line must also come before the line that uses the function.

**You ran the file in place of loading it.** `bash lib/notes.sh` prints nothing. The functions were made, and were gone when that program ended.

**The file may not run.** Before `chmod +x`:

```text
bash: ./bin/note: Permission denied
```

## Errors

By itself, Bash goes on after an error. That is dangerous: when `cd` fails, the next line runs in the wrong folder. So `bin/note` has this line at the top:

| Part of `set -euo pipefail` | What it does |
|---|---|
| `-e` | Stop when a command fails |
| `-u` | Stop when a name was never set, such as a typing mistake |
| `-o pipefail` | A pipe fails when any part of it fails, not only the last |

`-e` does not stop for a command in an `if`, or on the left of `&&` or `||`. There you handle the error yourself. Put this line in `bin/`, not in `lib/`, because it changes the whole script.

A message has the file, the line and the reason:

```text
practice/broken.sh: line 3: itme: unbound variable
```

Handle an error where you can say something useful:

```bash
if ! cp "$notes_file" "$backup"; then
  show_error "Could not make a copy"
  exit 1
fi
```

`exit` stops the whole script, and `return` leaves only the function. In `lib/`, use `return`, and let `bin/` decide.

To see each command before it runs, use `bash -x practice/first.sh`:

```text
+ item=Milk
+ count=2
+ echo 'Buy 2 x Milk'
Buy 2 x Milk
```

## Waiting for slow things

Bash waits for each command before it starts the next. `&` at the end starts a command and goes on. `wait` waits for everything you started that way. Here `sleep` plays a slow download:

**`notes-app/practice/wait.sh`**

```bash
#!/usr/bin/env bash
download() {
  sleep 1
  echo "$1 is ready"
}

SECONDS=0
for file in one two three; do
  download "$file"
done
echo "One by one: $SECONDS seconds"

SECONDS=0
for file in one two three; do
  download "$file" &
done
wait
echo "Together: $SECONDS seconds"
```

```text
one is ready
two is ready
three is ready
One by one: 3 seconds
two is ready
three is ready
one is ready
Together: 1 seconds
```

`SECONDS` is a name that Bash counts up by itself. With `&`, the three can finish in another order. `wait` alone does not tell you that one of them failed. For that, keep the number of the job and wait for that one:

```bash
download one &
job=$!
if ! wait "$job"; then
  echo "The download failed" >&2
fi
```

## One test

Bats runs tests for scripts. Install it with `sudo apt install bats` or `brew install bats-core`.

**`notes-app/test/note.bats`**

```bash
setup() {
  export NOTES_FILE="$BATS_TEST_TMPDIR/notes.txt"
  note="$BATS_TEST_DIRNAME/../bin/note"
}

@test "a note is saved" {
  "$note" add "Buy milk"
  run "$note" list
  [ "$status" -eq 0 ]
  [[ "$output" == *"Buy milk"* ]]
}

@test "an empty note is an error" {
  run "$note" add "  "
  [ "$status" -eq 1 ]
  [ "$output" = "Error: Write some text" ]
}
```

- `setup` runs before each test. Bats gives each test its own empty folder, `BATS_TEST_TMPDIR`, so your real notes are safe.
- `run` keeps the exit code in `$status` and the text in `$output`.
- Every line in a test must work. The first one that fails makes the test fail.

```sh
bats test
```

```text
1..2
ok 1 a note is saved
ok 2 an empty note is an error
```

In a terminal it may look different, with a tick for each test. Now break something on purpose: change `return 1` to `return 0` under "Write some text", and run it again. A test that never fails checks nothing.

```text
1..2
ok 1 a note is saved
not ok 2 an empty note is an error
# (in test file test/note.bats, line 15)
#   `[ "$status" -eq 1 ]' failed
```

Change it back.

### Find mistakes without running

ShellCheck reads a script and finds common mistakes. Install it with `sudo apt install shellcheck` or `brew install shellcheck`.

```sh
shellcheck practice/quotes.sh
```

```text

In practice/quotes.sh line 5:
printf '[%s]\n' $file
                ^---^ SC2086 (info): Double quote to prevent globbing and word splitting.

Did you mean:
printf '[%s]\n' "$file"

For more information:
  https://www.shellcheck.net/wiki/SC2086 -- Double quote to prevent globbing ...
```

For files that load others, use `shellcheck -x bin/note lib/*.sh lib/text/*.sh`. ShellCheck cannot work out paths that are made while the script runs. It then shows `SC1091` or `SC1090`, which here only means "I did not read that file".

## Try it yourself

1. **Fix the quotes.** Repair `practice/quotes.sh` so that both parts print one line. Check: `shellcheck practice/quotes.sh` prints nothing.
2. **Add a command.** `note count` prints how many notes there are. Check: after two notes, it prints `2`.
3. **Use another folder.** Make `lib/dates/today.sh` with a function `today` that prints the date like `2026-12-24`. Load it in `lib/notes.sh`, and save each note with the date in front. Check: `./bin/note add Tea` and then `./bin/note list` shows today's date before `Tea`.
4. **Search.** `note find milk` prints the notes with that word, also when it is written `Milk`. Without such a note it prints an error and the exit code is 1. Check with `./bin/note find zebra; echo "$?"`.

## If it does not work

| You see | Try |
|---|---|
| `item: command not found` | There is a space before `=`. Write `item="Milk"` |
| `Permission denied` | `chmod +x bin/note` |
| `No such file or directory` | Go to the `notes-app` folder with `cd`, or check the path after `source` |
| `[[1: command not found` | Put a space after `[[` and before `]]` |
| `unbound variable` | The name has no value. Look for a typing mistake, or use `${name:-}` |
| `syntax error: unexpected end of file` | A `fi`, `done`, `}` or `esac` is missing |
| `unexpected EOF while looking for matching` | A quote was opened and not closed |
| `$'\r': command not found` | The file has Windows line endings. Change `CRLF` to `LF` in the bottom bar of VS Code |
| `declare: -A: invalid option` | This is Bash 3.2, as on a Mac. Install a newer Bash |
| `source: not found` | You ran the file with `sh`. Use `bash` |

Next: [Bash with real things: camera, files and more](bash-real-things.md). To build and share a whole tool, see [Bash and scripting app structure, stack and publishing](../languages/bash.md).

## Answers

**1.** Put quotes around the first `$file` as well: `printf '[%s]\n' "$file"`.

**2.** In `lib/notes.sh`:

```bash
count_notes() {
  if [[ ! -f "$notes_file" ]]; then
    echo 0
    return
  fi
  grep -c '' "$notes_file" || true
}
```

`grep -c ''` counts all lines. It says 1, "not found", for an empty file, so `|| true` keeps the script going. In `bin/note`, add `count) count_notes ;;` under the line of `list`.

**3.** `lib/dates/today.sh`:

```bash
#!/usr/bin/env bash

today() {
  date +%Y-%m-%d
}
```

In `lib/notes.sh`, load it and change the line that saves:

```bash
source "$(dirname "${BASH_SOURCE[0]}")/dates/today.sh"
```

```bash
printf '%s %s\n' "$(today)" "$text" >> "$notes_file"
```

**4.** In `lib/notes.sh`:

```bash
find_notes() {
  local word="$1"
  check_text "$word" || return 1
  if ! grep -i -F -- "$word" "$notes_file"; then
    show_error "No note with $word"
    return 1
  fi
}
```

`-i` ignores capital letters, `-F` takes the word as plain text, and `--` lets the word start with a dash. In `bin/note`, add `find) find_notes "${2:-}" ;;`.
