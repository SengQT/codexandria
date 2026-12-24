# Codexandria

Your own library of Alexandria for code. Beginner guides on **how to write code and build apps**, inside VS Code and without internet.

![The Codexandria side bar: a language picker, a search box, and guides in steps](media/side-bar.png)

## Install
In VS Code, open **Extensions** (`Ctrl+Shift+X`), search for `Codexandria` and click **Install**. Then click the lighthouse in the left bar.

This is a preview, so expect rough edges. If something is wrong or missing, [open an issue](https://github.com/SengQT/codexandria/issues).

## What is inside
81 guides:

- **Steps:** start a project, write it, check it, put it online.
- **Things to build:** Telegram, Discord and Slack bots, a chat app, browser and VS Code extensions.
- **Packages:** how to install packages with npm, pip and the tools of the other languages, which package is useful for what, and code examples.
- **Learn a language:** two guides for each of 15 languages. The first teaches types, functions, folders and how to use a function from another folder. The second uses real things, such as the camera, files and web APIs.
- **Language guides:** the stack, folders, requirements and publishing for each language.

The languages are Bash, C#, C++, Dart, Go, HTML and CSS, Java, JavaScript, Kotlin, PHP, Python, Ruby, Rust, Swift and TypeScript.

## Use it
1. Click the lighthouse in the left bar, or press `Ctrl+Alt+D`.
2. Search, or go down the list. It is in the order you need things. Click a heading to open or close it.
3. Click a guide to open it. `Enter` opens the first result, and the up and down arrows move through the list.

**Pick a language** opens its guide and hides what belongs to other languages. In the guides, hover over a folder name to see what goes in it, and click it for an example.

## Create an app
Click **Create an app**, then pick a language, a name and a place. You get a new folder with starter files, a `.gitignore` and a README that says what goes where. VS Code opens the folder with a terminal, and runs `npm install` if the app needs it. Making the files works offline. Installing packages needs internet.

The Kotlin and Swift starters run in the terminal. Their README says how to go on to a phone app.

You can also do it from a terminal, with Node.js installed:

```sh
npx --allow-git=root github:SengQT/codexandria typescript my-app
```

npm 12 blocks downloads from GitHub unless you add `--allow-git=root`. In place of `typescript`, use `bash`, `cpp`, `csharp`, `dart`, `go`, `html-css`, `java`, `javascript`, `kotlin`, `php`, `python`, `ruby`, `rust` or `swift`.

## Try an example
Click **Try an example** and pick one, such as the camera in your language. You get its code in a new folder, with the guide open beside a terminal.

## Explain an error
Select an error in the editor, right-click it and pick **Explain an Error**. You see the fixes that fit and the guide each one comes from. If no guide knows the error, it says so.

For an error in the terminal, copy it, press `Ctrl+Shift+P`, run **Codexandria: Explain an Error** with nothing selected in the editor, and paste it.

## Add your own docs
Open Settings (`Ctrl+,`), search for `codexandria`, and add a folder such as `~/docs`. It reads `.md`, `.mdx`, `.asc`, `.adoc` and `.txt` files up to 1 MB. Nothing leaves your computer.

## What was tested
The code in the Learn guides was run on Linux, with fake cameras and stand-in services where a real one was needed. Code that needs an iPhone or Android phone was not run on one. Those guides say what else was not tested.

The code in the Packages guides was run on Linux too. Each guide says what was not. The other packages in the tables were not tried. Their names were looked up online, except for the Bash tools and a few C++ libraries.

## Work on it
Open this folder in VS Code and press `F5`. Run the tests with `npm test`. There is nothing to install.

To release a version, change `version` in `package.json` and merge it into `main`. GitHub then publishes it to both stores.

## How this was made
Codexandria is SengQT's project.

## Licence
[Apache 2.0](LICENSE). If you reuse this code, keep the licence and the [NOTICE](NOTICE) file.
