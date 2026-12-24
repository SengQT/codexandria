# Bash and scripting app structure, stack and publishing

How to build an app in Bash: what to write, how it is structured, and how to share it. A script is a text file full of terminal commands that run in order. [Which tool to use for what](../packages/bash-tools.md). [Pick another language](../structure-a-web-app.md#pick-a-language)

## What you can make

| You want to make | Recommended stack | What you need | Where to publish |
|---|---|---|---|
| A script for yourself | Bash | Linux or macOS. Free | Your own `~/.local/bin` folder |
| A terminal tool for others | Bash, ShellCheck and Bats | Linux or macOS, git and a GitHub account. Free | GitHub Releases |
| A job that runs on a schedule | Bash with a systemd timer or cron | A computer that is on at that time | That computer |
| Checks that run when you push code | Bash with GitHub Actions | A GitHub account | The `.github/workflows/` folder of your project |
| A script for Windows | PowerShell | Windows, or PowerShell on Linux or macOS. Free | GitHub Releases or the PowerShell Gallery |

Choose Python instead when the script needs lists inside lists, a lot of maths, or grows past a few hundred lines.

## Recommended stack

For a terminal tool:

- [Bash](#start-it "Does: runs your script. Good for: joining other commands together. Not for: big programs or windows with buttons.") runs the script.
- [ShellCheck](#get-it-ready "Does: reads your script and finds common mistakes, such as missing quotes. Not for: checking that the result is right.") finds mistakes before you run it.
- [Bats](#get-it-ready "Does: runs tests for scripts. Not for: finding style mistakes.") checks that the tool does what you expect.
- [git and GitHub](#publish-it "Does: keeps every version and lets people download it. Not for: passwords.") keep and share it.

## Folders

**Hover over a name** to see what it can contain. **Click it** to see an example.

- [`bin/`](#bin "Can contain: the commands people run. Not here: helper code or tests.")
  - [`bin/mytool`](#binmytool "Can contain: the start of the tool, which reads the options and calls functions. Not here: passwords.")
- [`lib/`](#lib "Can contain: .sh files with functions that several commands share. Not here: commands people run directly.")
- [`test/`](#test "Can contain: .bats files that check your tool. Not here: code the tool needs to run.")
- [`.env`](#env "Can contain: passwords and keys for your computer. Not here: anything you put on GitHub.")
- [`.gitignore`](../files/gitignore.md "Can contain: names of files git must skip, such as .env. Not here: the secrets themselves.")
- [`README.md`](#readmemd "Can contain: what the tool does, how to install it and an example. Not here: code the tool needs.")
- [`LICENSE`](#license "Can contain: the rules for reusing your code. Not here: instructions.")

## What goes where

| Name | Can contain | Does not belong |
|---|---|---|
| `bin/` | The commands people run | Helper code or tests |
| `bin/mytool` | The start of the tool, which reads the options and calls functions | Passwords |
| `lib/` | `.sh` files with functions that several commands share | Commands people run directly |
| `test/` | `.bats` files that check your tool | Code the tool needs to run |
| `.env` | Passwords and keys for your computer | Anything you put on GitHub |
| `.gitignore` | Names of files git must skip, such as `.env` | The secrets themselves |
| `README.md` | What the tool does, how to install it and an example | Code the tool needs |
| `LICENSE` | The rules for reusing your code | Instructions |

## Examples

### `bin/`

The commands people run. They have no `.sh` at the end, so people type a plain name.

- `bin/mytool`: the main command

**Not like this:** a command you forgot to mark as runnable. Run `chmod +x bin/mytool` once.

### `bin/mytool`

The start of the tool. It finds its own folder, loads the helpers and calls one of them.

`bin/mytool`:

```bash
#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
source "$root/lib/files.sh"

if [[ "${1:-}" == "--help" ]]; then
  echo "Use: mytool [folder]"
  exit 0
fi

count_files "${1:-.}"
```

The order matters: first the `#!` line, then `set`, then `source`, then your own code. `$1` is the first word after the command.

**Not like this:** `source lib/files.sh`. It only works when you are in the project folder. Use `"$root/lib/files.sh"`.

### `lib/`

Functions that your commands share.

- `lib/files.sh`: counts files
- `lib/messages.sh`: shows errors

`lib/files.sh`:

```bash
#!/usr/bin/env bash

count_files() {
  local folder="$1"
  if [[ ! -d "$folder" ]]; then
    echo "Not a folder: $folder" >&2
    return 1
  fi
  find "$folder" -type f -exec printf '.' \; | wc -c
}
```

`local` keeps the name inside the function. `>&2` sends the message to the place for errors.

**Not like this:** `exit 1` in a helper. It closes the whole tool. Use `return 1`, and let `bin/mytool` decide.

### `test/`

Checks for your tool, run by Bats. File names end in `.bats`.

- `test/mytool.bats`: checks `bin/mytool`

`test/mytool.bats`:

```bash
@test "help says how to use it" {
  run ./bin/mytool --help
  [ "$status" -eq 0 ]
  [ "$output" = "Use: mytool [folder]" ]
}

@test "a missing folder is an error" {
  run ./bin/mytool /no/such/folder
  [ "$status" -eq 1 ]
}
```

Run it from the project folder with `bats test`.

**Not like this:** `["$status" -eq 0]`. Bash needs a space after `[` and before `]`.

### `.env`

Secrets for your computer. One `NAME=value` on each line, with no spaces around `=`. Put quotes around a value that has spaces.

`.env`:

```bash
API_KEY=your-key-here
FOLDER="My Documents"
```

Bash does not read this file by itself. The starter app does not either, so add this to `bin/mytool`, under the `source` line:

```bash
if [[ -f "$root/.env" ]]; then
  source "$root/.env"
fi

: "${API_KEY:?Add API_KEY to .env}"
```

The last line stops the tool with a message when the key is missing.

`source` runs the file as code, so only load a `.env` that you wrote. [`.gitignore`](../files/gitignore.md) must list it.

**Not like this:** `API_KEY = your-key-here`. With spaces, Bash thinks `API_KEY` is a command.

### `README.md`

The first thing people read. Say what it does, what it needs and how to run it.

`README.md`:

```markdown
# mytool

Counts the files in a folder.

Needs Linux or macOS with Bash.

1. Download the project.
2. Run `./bin/mytool ~/Documents`.

It prints one number, such as `42`.
```

`#` makes a title and `1.` makes a numbered list. Leave a space after both.

**Not like this:** "Easy to use!" with no example. Show the exact command and what it prints.

### `LICENSE`

Says what others may do with your code. Without one, people have no clear right to reuse it.

You do not write it yourself. Pick one on choosealicense.com and copy the whole text. The start of the MIT License looks like this:

```
MIT License

Copyright (c) 2026 Your Name
```

| Licence | In short |
|---|---|
| MIT | Do almost anything, but keep my name and this text |
| Apache 2.0 | Like MIT, with extra rules about patents |
| GPL 3.0 | If you share a changed version, share its code too |

**Not like this:** only the word "MIT" in the file. Paste the full text.

## Rules and habits

- **Rule:** the first line, `#!/usr/bin/env bash`, tells the computer to run the file with Bash.
- **Rule:** a file must be marked as runnable with `chmod +x` before you can run it by name.
- **Rule:** no spaces around `=`. Write `name="Sam"`, not `name = "Sam"`.
- **Habit:** the folders are up to you. A small tool can be one file.
- **Habit:** put quotes around variables, as in `"$name"`. Without them, a file name with a space becomes two names.

## Start it

**Shortcut:** press **Create an app** in the Codexandria side bar to get a ready folder with starter files.

Linux already has Bash on most systems. macOS has an old version (3.2), so install a newer one with Homebrew if a script needs it. On Windows, install WSL to get Linux with Bash.

```sh
mkdir -p mytool/bin mytool/test
cd mytool
git init
```

Put this in `bin/mytool`. It counts the files in a folder:

```bash
#!/usr/bin/env bash
set -euo pipefail

folder="${1:-.}"

if [[ ! -d "$folder" ]]; then
  echo "Not a folder: $folder" >&2
  exit 1
fi

find "$folder" -type f -printf '.' | wc -c
```

`set -euo pipefail` makes the script stop at most errors instead of carrying on. `${1:-.}` means "the first word after the command, or this folder". `-printf` works on Linux but not with the `find` that comes with macOS.

```sh
chmod +x bin/mytool
./bin/mytool .
```

## Get it ready

Install `shellcheck` and `bats` with your package manager. Put this in `test/mytool.bats`:

```bash
@test "a missing folder is an error" {
  run ./bin/mytool /no/such/folder
  [ "$status" -eq 1 ]
}
```

Then run both checks:

```sh
shellcheck bin/mytool
bats test
```

Before you share it:

- ShellCheck and the tests show no problems.
- It works in a folder with spaces in its name.
- There are no passwords in the script. Read them from the environment, for example `"$API_KEY"`.
- Be very careful with `rm -rf "$folder"`. Stop if the variable is empty: `rm -rf "${folder:?}"`.
- The README says what it needs, such as Linux or a newer Bash.

## Publish it

### A terminal tool on GitHub Releases

This is free for public projects.

1. Add a `README.md` and a `LICENSE`.
2. Save your work: `git add bin test README.md LICENSE`, then `git commit -m "First version"`.
3. Make a new, empty project on GitHub and follow its steps to push your code.
4. Name the version: `git tag v1.0.0`, then `git push origin v1.0.0`.
5. On GitHub, open **Releases**, choose **Draft a new release**, pick the tag and attach `bin/mytool`.
6. Test it like a stranger: download the file, run `chmod +x mytool`, then `./mytool`.

### A script for yourself

```sh
mkdir -p ~/.local/bin
cp bin/mytool ~/.local/bin/
mytool
```

If the command is not found, `~/.local/bin` is not in your `PATH`. Add `export PATH="$HOME/.local/bin:$PATH"` to `~/.bashrc` and open a new terminal.

### A job that runs on a schedule

With cron, run `crontab -e` and add a line. This one runs every day at 08:00:

```
0 8 * * * /home/you/.local/bin/mytool /home/you/Documents
```

Use full paths, because cron does not know your usual folders. Some systems, such as Arch Linux, do not come with cron. Use a systemd timer there.

### Checks that run when you push code

Put this in `.github/workflows/check.yml`:

```yaml
name: check
on: push
permissions:
  contents: read
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: shellcheck bin/mytool
```

It is free for public projects. Private projects get a limited number of free minutes, so check the current limit.

### A script for Windows

PowerShell files end in `.ps1`. Windows may block scripts by default. This allows your own scripts for your user only:

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

Share the file on GitHub Releases. For the PowerShell Gallery you also need a free account and an API key.

## If it does not work

| You see | Try |
|---|---|
| `Permission denied` | `chmod +x bin/mytool` |
| `command not found` | Run it with its path, `./bin/mytool`, or check your `PATH` |
| `$'\r': command not found` | The file has Windows line endings. Change them to LF in the bottom bar of VS Code |
| `unbound variable` | A variable has no value. Give it one, or use a default such as `"${name:-}"` |
