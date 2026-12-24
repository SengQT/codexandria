# Bash tools: jq, ripgrep, fzf and what else to use

Bash has no packages for your code. A script uses other programs, and your system's package manager installs them. This page says how to install them, which one is useful for what, and how the main ones look in a script.

**Just starting?** You need `curl`, `jq` and `shellcheck`. The rest of this page is for looking things up later.

The examples on this page were run on Linux in December 2026. The commands for Mac, Fedora and Arch were not.

## Install a tool

| You want to | Debian, Ubuntu | Mac, with Homebrew | Fedora | Arch |
|---|---|---|---|---|
| Install | `sudo apt install jq` | `brew install jq` | `sudo dnf install jq` | `sudo pacman -S jq` |
| Remove | `sudo apt remove jq` | `brew uninstall jq` | `sudo dnf remove jq` | `sudo pacman -R jq` |
| Search | `apt search json` | `brew search json` | `dnf search json` | `pacman -Ss json` |
| Update everything | `sudo apt update && sudo apt upgrade` | `brew upgrade` | `sudo dnf upgrade` | `sudo pacman -Syu` |

The name can differ from the command, so search first. `fd` is `fd-find` on Debian and Fedora, and `sqlite3` is `sqlite` on Arch.

On Windows, use these in WSL. Installing needs internet.

A script should say what is missing before it starts:

```bash
#!/usr/bin/env bash
set -euo pipefail

for tool in curl jq; do
  if ! command -v "$tool" > /dev/null; then
    echo "Install $tool first" >&2
    exit 1
  fi
done
echo "Ready"
```

## Which tool for what

### Data and web

| Tool | Useful for | Skip it when |
|---|---|---|
| `curl` | Calling a web address, or downloading a file | Never. Most systems have it |
| `jq` | Reading and changing JSON | The data is plain lines. Use `grep` or `awk` |
| `yq` | The same for YAML. Two different tools have this name | You have no YAML |
| `sqlite3` | A database in one file | A text file is enough |
| `pandoc` | Turning Markdown into HTML, Word and more | You have one format |

### Files

| Tool | Useful for | Skip it when |
|---|---|---|
| `ripgrep`, run as `rg` | Finding text in many files, fast | Other people run the script. `grep` is everywhere |
| `fd` | Finding files by name. On Debian it runs as `fdfind` | Other people run the script. Use `find` |
| `rsync` | Copying only what changed, also to another computer | You copy one file. Use `cp` |
| `ffmpeg` | Video, sound and the camera | You have no video or sound |
| `imagemagick`, run as `magick` | Changing images. Version 6 runs as `convert` | You never change images |

### Asking and showing

| Tool | Useful for | Skip it when |
|---|---|---|
| `fzf` | Picking from a long list by typing | There are three choices. Use `select` |
| `gum` | Nice questions and menus | `read -r -p` is enough |
| `bat` | Showing a file with colours. On Debian it runs as `batcat` | Your script reads the file. Use `cat` |

### Checking your script

| Tool | Useful for |
|---|---|
| `shellcheck` | Finding common mistakes, such as missing quotes |
| `shfmt` | Tidying how the script looks |
| `bats` | Tests. Homebrew calls it `bats-core` |

### Already on Linux and Mac

| You need | Use |
|---|---|
| To find lines | `grep` |
| To replace text | `sed` |
| To work with columns | `awk` and `cut` |
| To sort and count | `sort` and `uniq -c` |
| To do the same for many files | `find` and `xargs` |

`sed` and `date` take different options on Linux and Mac. Test on both if both must work.

## jq

```bash
#!/usr/bin/env bash
set -euo pipefail

plants='[{"name": "Basil", "days": 2}, {"name": "Mint", "days": 5}]'

jq -r '.[].name' <<< "$plants"
jq -r --argjson days 3 '.[] | select(.days < $days) | "\(.name) needs water soon"' <<< "$plants"
jq -n -c --arg name "Rosemary" '{name: $name, days: 7}'
```

You see:

```
Basil
Mint
Basil needs water soon
{"name":"Rosemary","days":7}
```

- `.[]` takes each item of the list.
- `-r` shows text without quotes.
- `--arg` puts a value in safely.

**Not like this:** `echo "{\"name\": \"$name\"}"`. A quote in the name breaks the JSON.

## curl with jq

```bash
#!/usr/bin/env bash
set -euo pipefail

answer=$(curl --fail --silent --show-error --max-time 10 https://api.github.com/repos/jqlang/jq)
jq -r '.description' <<< "$answer"
```

`--fail` makes `curl` give an error for an answer such as 404. `--max-time 10` stops after 10 seconds.

## ripgrep

```sh
rg "password" src/
rg --files-with-matches "import React"
rg --type py "def main"
```

The first shows each line with that text, the second shows only file names, and the third looks only in Python files. It skips files that `.gitignore` lists.

## fzf

```bash
#!/usr/bin/env bash
set -euo pipefail

if ! branch=$(git branch --format='%(refname:short)' | fzf --prompt="Branch: "); then
  echo "Nothing picked" >&2
  exit 1
fi
git switch "$branch"
```

Type some letters, and press `Enter` to go to that branch.

## ShellCheck and Bats

Put this in `greet.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail

echo "Hello ${1:-you}"
```

Put this in `greet.bats`:

```bash
@test "greets by name" {
  run bash greet.sh Ana
  [ "$status" -eq 0 ]
  [ "$output" = "Hello Ana" ]
}
```

```sh
shellcheck greet.sh
bats greet.bats
```

ShellCheck shows nothing when it finds no mistakes.

## Before you install

- Will other people run your script? Each tool is one more thing they must install.
- Do not paste `curl ... | sudo bash` from a page you do not trust. It runs whatever the page sends.

## Next

- [Build and publish a Bash script](../languages/bash.md).
