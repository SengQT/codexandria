# Bash and scripting app structure, stack and publishing

How to build an app in Bash: what to write, how it is structured, and how to share it. A script is a text file full of terminal commands that run in order. [Pick another language](../structure-a-web-app.md#pick-a-language)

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

**Hover over a name** to see what it can contain.

- [`bin/`](#what-goes-where "Can contain: the commands people run. Not here: helper code or tests.")
  - [`bin/mytool`](#what-goes-where "Can contain: the start of the tool, which reads the options and calls functions. Not here: passwords.")
- [`lib/`](#what-goes-where "Can contain: .sh files with functions that several commands share. Not here: commands people run directly.")
- [`test/`](#what-goes-where "Can contain: .bats files that check your tool. Not here: code the tool needs to run.")
- [`.env`](#what-goes-where "Can contain: passwords and keys for your computer. Not here: anything you put on GitHub.")
- [`.gitignore`](#what-goes-where "Can contain: names of files git must skip, such as .env. Not here: the secrets themselves.")
- [`README.md`](#what-goes-where "Can contain: what the tool does, how to install it and an example. Not here: code the tool needs.")
- [`LICENSE`](#what-goes-where "Can contain: the rules for reusing your code. Not here: instructions.")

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
