# How to write a .gitignore file

`.gitignore` is a list of files git must skip, so they never reach GitHub. It is a plain text file in the main folder of your app. The name starts with a dot and has no ending such as `.txt`.

## Copy this to start

This works on Windows, Mac and Linux. Keep the parts you need.

```gitignore
# Secrets
.env*
!.env.example

# Packages and build output
node_modules/
dist/
build/

# Logs
*.log

# Mac
.DS_Store

# Windows
Thumbs.db
desktop.ini

# Linux
*~
.directory
```

## What each sign means

| Sign | Meaning | Example | Skips | Does not skip |
|---|---|---|---|---|
| a name | That file or folder, anywhere | `build` | `build/`, `src/build/` | `build.txt` |
| `/` at the end | Folders only | `build/` | everything in `build/` | a file named `build` |
| `/` at the start | Only next to `.gitignore` | `/build/` | `build/` | `src/build/` |
| `/` in the middle | That exact path | `a/*.log` | `a/debug.log` | `a/b/c.log` |
| `*` | Any letters, but not `/` | `*.log` | `debug.log`, `a/debug.log` | `log.txt` |
| `**` | Any number of folders | `a/**/*.log` | `a/debug.log`, `a/b/c.log` | `debug.log` |
| `?` | Exactly one letter or number | `file?.txt` | `file1.txt`, `fileA.txt` | `file10.txt` |
| `[0-9]` | One from this group | `file[0-9].txt` | `file1.txt` | `fileA.txt` |
| `!` at the start | Keep this one after all | `!keep.log` | | `keep.log` |
| `#` at the start | A note for people | `# Logs` | | |

Always use `/`, also on Windows. `\` does not separate folders here.

## What comes after what

Git reads from top to bottom, and **the last line that matches wins**. So write the wide rule first and the exception after it.

Right, `keep.log` is saved:

```gitignore
*.log
!keep.log
```

Wrong, `keep.log` is still skipped, because `*.log` comes last:

```gitignore
!keep.log
*.log
```

You cannot keep one file from a folder that is skipped as a whole, because git never looks inside it. Skip what is in the folder instead, with `/*`:

```gitignore
logs/*
!logs/keep.txt
```

For everything else, the order does not matter. A common habit is secrets first, then packages, then build output, then files made by Windows, Mac or Linux.

## Files made by each system

| System | File | What it is |
|---|---|---|
| Mac | `.DS_Store` | How a folder looks in Finder |
| Mac | `._*` | Extra file details, made on some USB sticks and shared drives |
| Windows | `Thumbs.db` | Small pictures of your images |
| Windows | `desktop.ini` | How a folder looks in Explorer |
| Linux | `*~` | Backup copies from some editors |
| Linux | `.directory` | How a folder looks in KDE's Dolphin |

Add all of them even if you use one system. Other people on the project may use another.

## What to add for each language

| Language | Add |
|---|---|
| JavaScript and TypeScript | `node_modules/`, `dist/`, `.next/` |
| Python | `.venv/`, `__pycache__/`, `*.egg-info/` |
| Java with Maven | `target/` |
| Kotlin and Android | `.gradle/`, `build/`, `local.properties` |
| C# | `bin/`, `obj/` |
| Go | the name of the program you build, such as `/myapp` |
| Rust | `/target` |
| PHP | `/vendor/` |
| Ruby on Rails | `/log/*`, `/tmp/*`, `/config/master.key` |
| Swift | `xcuserdata/`, `.build/` |
| Dart and Flutter | `.dart_tool/`, `build/` |
| C++ | `/build/` |

In C#, `bin/` is build output. In Bash or Ruby projects, `bin/` can hold your own code, so do not skip it there.

## Common mistakes

| Mistake | What to do |
|---|---|
| A note on the same line, such as `*.log # logs` | Put the note on its own line. Git reads the whole line as a name |
| The file is called `.gitignore.txt` | Rename it to `.gitignore` |
| Skipping `package-lock.json` | Save it. It gives everyone the same package versions |
| The file was already saved in git | `git rm --cached name`, then commit. The file stays on your computer |
| A password was already pushed | Change the password first. Old versions still hold it |

To see which line skips a file:

```sh
git check-ignore -v debug.log
```
