# How to build a VS Code extension

A VS Code extension adds something to the editor, such as a command, a colour theme or a side bar. It is made with JavaScript or TypeScript. This one adds a command that counts the words in your file, or in the text you selected. Codexandria is a VS Code extension too.

## What you need

- VS Code and Node.js. Free. The packaging tool, `vsce`, needs Node.js 22 or newer.
- To share it in the store: a Microsoft account. To send a file to a friend, you need no account.

## How the parts talk

1. VS Code reads `package.json`. It learns which commands, keys and settings you add. Your code does not run yet.
2. The person picks your command.
3. VS Code loads your code and calls `activate`. This happens once.
4. Your code tells VS Code which function belongs to the command, and VS Code runs it.
5. Your function uses the `vscode` object to read the file and show a message.

The code runs in a separate process called the extension host. If it breaks, the editor keeps working.

## Folders

**Hover over a name** to see what it is for. **Click it** to see the code.

- [`package.json`](#packagejson "Can contain: the name, commands, keys and settings. Not here: code.")
- [`extension.js`](#extensionjs "Can contain: activate, which connects commands to functions. Not here: long logic. Give it its own file.")
- [`lib/count.js`](#libcountjs "Can contain: logic that does not need VS Code, so it is easy to test. Not here: messages or windows.")
- [`test/count.test.js`](#testcounttestjs "Can contain: tests for the logic. Not here: code the extension needs.")
- [`.vscode/launch.json`](#vscodelaunchjson "Can contain: what F5 does. Not here: passwords.")
- [`.vscodeignore`](#vscodeignore "Can contain: files to leave out of the package. Not here: files the extension needs.")
- `README.md`: the page people see in the store.
- `LICENSE`: the rules for reusing your code.

## The example

Make a folder with these files. There is nothing to install.

### `package.json`

```json
{
  "name": "word-counter",
  "displayName": "Word Counter",
  "description": "Counts the words in a file or in the selected text.",
  "version": "0.0.1",
  "publisher": "your-publisher-id",
  "license": "MIT",
  "engines": { "vscode": "^1.90.0" },
  "categories": ["Other"],
  "main": "./extension.js",
  "contributes": {
    "commands": [
      { "command": "wordCounter.count", "title": "Count Words" }
    ]
  },
  "scripts": { "test": "node --test" }
}
```

- `engines.vscode` is the oldest version of VS Code you support.
- `contributes` lists everything you add. The name in `command` must be the same in the code.
- To add a key, put `"keybindings": [{ "command": "wordCounter.count", "key": "ctrl+alt+w" }]` in `contributes`.

### `extension.js`

```js
const vscode = require('vscode')
const { countWords } = require('./lib/count')

function activate(context) {
  context.subscriptions.push(
    vscode.commands.registerCommand('wordCounter.count', () => {
      const editor = vscode.window.activeTextEditor
      if (!editor) {
        vscode.window.showInformationMessage('Open a file first.')
        return
      }
      const selected = editor.document.getText(editor.selection)
      const words = countWords(selected || editor.document.getText())
      vscode.window.showInformationMessage(`${words} words`)
    }),
  )
}

module.exports = { activate }
```

Everything in `context.subscriptions` is cleaned up when the extension stops.

### `lib/count.js`

```js
function countWords(text) {
  return text.split(/\s+/).filter(Boolean).length
}

module.exports = { countWords }
```

### `test/count.test.js`

```js
const test = require('node:test')
const assert = require('node:assert/strict')
const { countWords } = require('../lib/count')

test('counts words and ignores extra spaces', () => {
  assert.equal(countWords('  one two\n\nthree '), 3)
  assert.equal(countWords(''), 0)
})
```

### `.vscode/launch.json`

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Run Extension",
      "type": "extensionHost",
      "request": "launch",
      "args": ["--extensionDevelopmentPath=${workspaceFolder}"]
    }
  ]
}
```

### `.vscodeignore`

```text
.vscode/**
test/**
.gitignore
```

### Try it

1. Open the folder in VS Code and press `F5`. A second window opens with your extension in it.
2. In that window, open a file, press `Ctrl+Shift+P` and choose **Count Words**. On a Mac, press `Cmd+Shift+P`.
3. After a change, press `Ctrl+R` in the second window to load it again.

`console.log` shows up in the **Debug Console** of the first window.

## What else you can add

| You want | Look up |
|---|---|
| A key for a command | `contributes.keybindings` |
| A setting | `contributes.configuration` |
| Something in the bottom bar | `window.createStatusBarItem` |
| A list in the side bar | `TreeDataProvider` |
| Your own page | `Webview`. Use it last, because you must build everything yourself |
| Hover text in code | `languages.registerHoverProvider` |

Use VS Code's own lists and messages where you can. They already follow the person's theme and work with a keyboard.

## Publish it

Add a `README.md` and a `LICENSE`, then make one file with everything in it:

```sh
npx @vscode/vsce package
```

This makes `word-counter-0.0.1.vsix`. Anyone can install it with **Extensions**, the `...` menu, **Install from VSIX**.

To put it in the store:

1. Sign in at marketplace.visualstudio.com/manage with a Microsoft account.
2. Make a publisher. Put its ID in `package.json` as `publisher`, then package again.
3. Upload the `.vsix` file there.
4. For an update, raise `version`, package and upload again.

To publish from the terminal or GitHub instead, read VS Code's "Publishing Extensions" page first. The old way, a token for all organizations, is being retired, and the new way has different steps. Checked December 2026.

VSCodium and some other editors use a different store, Open VSX.

## Keep it safe

- An extension can do everything the person can do on their computer. Ask before you change or delete files.
- Save keys with `context.secrets`, not in settings. Settings can end up on GitHub.
- A folder can come from a stranger. Do not run its files or trust its settings before the person trusts the folder.
- In a webview, set a Content Security Policy, show text with `textContent`, and check every message that comes back.
- Use few packages. Each one runs with the same power as your own code.
- Say so in the README if you send anything over the internet.

## If it does not work

| You see | Try |
|---|---|
| `command 'wordCounter.count' not found` | The names differ, or `activate` failed. Look in the Debug Console |
| `Cannot find module 'vscode'` | You ran the file with `node`. Press `F5` instead |
| The command is not in the list | Check `contributes.commands`, then reload the second window |
| It works with F5 but not after installing | `.vscodeignore` leaves out a file the extension needs |
| `A 'repository' field is missing` | Add your GitHub address as `repository` in `package.json`, or add `--allow-missing-repository` |
| `vsce` stops at the publisher | Fill in `publisher` in `package.json` |
