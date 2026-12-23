# Start a project

From nothing to an app that runs on your computer.

## 1. Decide on one small thing

Write one sentence: who uses it, and what can they do? "I can write down a book and see my list of books" is enough. Leave login, payments and design for later. If you can't show the first version to somebody in a week or two, make it smaller.

## 2. Pick a language

| You want to make | Start with |
|---|---|
| A page with text and pictures | [HTML and CSS](languages/html-css.md) |
| A web app | [TypeScript](languages/typescript.md) or [Python](languages/python.md) |
| A phone app for Android and iPhone | [Dart](languages/dart.md) |
| A tool for the terminal | [Python](languages/python.md), [Go](languages/go.md) or [Bash](languages/bash.md) |
| A game | [C#](languages/csharp.md) with Unity |

If you already know a bit of one that fits, use that one.

## 3. Install what you need

| Tool | Why | Check it with |
|---|---|---|
| VS Code | To write code | It opens |
| Git | To save versions and undo mistakes | `git --version` |
| The language | To run your code | `node --version`, `python --version` or `go version` |

Each language guide says what to install under **Start it**. Close and reopen the terminal after you install something. If the command is still not found, the program is not on your `PATH`, the list of folders the terminal looks in. Run the installer again and look for an option to add it.

## 4. Make the project

**The quick way:** press **Create an app** in the Codexandria side bar. You get a folder with starter files, a `.gitignore` and a README. It works for TypeScript, JavaScript, Python, HTML and CSS, Bash, Go, Rust and C++.

**By hand:** make a folder with a short name, small letters and no spaces, such as `book-list`. Open it in VS Code with **File > Open Folder**, then open a terminal with **Terminal > New Terminal**. Follow **Start it** in your language guide.

Always open the project folder itself, not the folder around it. Commands work on the folder the terminal is in. `pwd` shows which one that is.

## 5. Save the first version

```sh
git init
git status
git add .
git commit -m "Start the project"
```

Read what `git status` lists before `git add .`. If you see `.env` or `node_modules/`, fix your [`.gitignore`](files/gitignore.md) first. [Use git](use-git.md) explains the rest.

## 6. Know that it works

Running without an error is not the same as working. Check these:

- It starts with the command in the README.
- You see the result yourself: a page in the browser, or text in the terminal.
- Change one word in the code. The change shows up. If not, you are looking at an old copy or the wrong folder.
- Do the main thing once with normal input and once with empty input.
- Copy the project to a new folder. From the folder around it, run `git clone book-list book-list-test`, and follow only the README in the copy. This finds files you forgot to save in git. Delete the copy afterwards.

## 7. Build in small steps

1. Pick the smallest next piece, such as "show the list".
2. Write it and run it.
3. Commit when it works.
4. Repeat.

If something breaks, only the last small step can be the cause.

## What next

- [Where each file goes](structure-a-web-app.md)
- [Add a database](add-a-database.md)
- [Debug an error](debug-an-error.md)
- [How to test your code](build/tests.md)

## If it does not work

| You see | Try |
|---|---|
| `command not found` or "is not recognized" | Reopen the terminal. Then check that the program is installed and on your `PATH` |
| `No such file or directory` | You are in the wrong folder. Check with `pwd` and `ls` |
| `EADDRINUSE` or "address already in use" | The app is already running in another terminal. Stop it there with `Ctrl+C` |
| `Cannot find module` or `ModuleNotFoundError` | Install the packages: `npm install`, or turn on the Python environment and install again |
