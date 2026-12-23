# Codexandria

Your own library of Alexandria for code. Search beginner guides on **how to build things**, plus your own docs, without internet.

## Use it
1. Click the lighthouse in the left bar, or press `Ctrl+Alt+D`.
2. Pick a language to open its full guide, from the recommended stack to publishing. The list then shows only what fits that language. Or use the list: every document is there, in the order you need them: start, write, check, put online. Type to narrow the list. Results appear as you type.
3. Click a result, or press `Enter` to open the first one. The up and down arrows move through the list.

Guides you have opened are marked **Read**.

## Create an app
Click **Create an app**, then pick a language, a name and a place. You get a new folder with starter files, a `.gitignore` and a README that says what goes where. VS Code then opens that folder with a terminal, and runs `npm install` if the app needs it. Making the files works offline. Installing packages needs internet.

From a terminal, with Node.js installed:

```sh
npx --allow-git=root github:SengQT/codexandria typescript my-app
```

npm 12 blocks downloads from GitHub unless you add `--allow-git=root`.

Starter apps: `bash`, `cpp`, `csharp`, `dart`, `go`, `html-css`, `java`, `javascript`, `kotlin`, `php`, `python`, `ruby`, `rust`, `swift` and `typescript`.

## Try an example
Click **Try an example** and pick one, such as the camera in your language. You get its code in a new folder, with the guide open beside a terminal.

## Explain an error
Select an error in the editor, right-click it and pick **Explain an Error**. For an error in the terminal, copy it, run **Codexandria: Explain an Error** from the Command Palette (`Ctrl+Shift+P`) with nothing selected in the editor, and paste it. You see the fixes that fit, and the guide each one comes from. If no guide knows the error, it says so. It works offline.

## Add your own docs
Open Settings (`Ctrl+,`), search for `codexandria`, and add a folder such as `~/docs`.
It reads `.md`, `.mdx`, `.asc`, `.adoc` and `.txt` files up to 1 MB. Nothing leaves your computer.

## Work on it
Open this folder in VS Code and press `F5`. Run the tests with `npm test`. There is nothing to install.

## How this was made
Codexandria is SengQT's project.

## Licence
[Apache 2.0](LICENSE). If you reuse this code, keep the licence and the [NOTICE](NOTICE) file.
