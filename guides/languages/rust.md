# Rust app structure, stack and publishing

This is how to build an app in Rust, from the first file to a published app. It shows which tools to use, how the folders are structured and where to publish. The main example is a terminal tool. [Pick another language](../structure-a-web-app.md#pick-a-language)

## What you can make

| You want to make | Recommended stack | What you need | Where to publish |
|---|---|---|---|
| A terminal tool | Cargo and clap | Any computer, Rust, a free GitHub account | crates.io |
| A web server or API | Axum, Tokio and PostgreSQL | Any computer, Rust, a GitHub account and a host account | Render |
| A desktop app | Tauri with TypeScript for the screen | Rust, Node.js and the Tauri system packages; one computer or build service for each system you support | GitHub Releases |

## Recommended stack

This is for a terminal tool. **Hover over a name** to see what it does.

- [Cargo](#recommended-stack "Does: creates, builds, tests and publishes your project. It is installed with Rust."): one tool for the whole job.
- [clap](#recommended-stack "Does: reads the options people type after the command, and writes the help text."): you do not have to read the options by hand.
- [anyhow](#recommended-stack "Does: carries an error up to main with a clear message."): less code for errors in small tools.
- [rustfmt and Clippy](#recommended-stack "Does: rustfmt fixes the layout of your code. Clippy points out common mistakes."): free help while you learn.

## Folders

**Hover over a name** to see what it can contain and what does not belong there.

- [`src/`](#what-goes-where "Can contain: your Rust code. Not here: tests of the whole app, or passwords.")
  - [`src/main.rs`](#what-goes-where "Can contain: the main function that starts the app. Not here: every feature in one long file.")
  - [`src/lib.rs`](#what-goes-where "Can contain: code that main.rs and the tests can share. Not here: the main function.")
  - [`src/posts.rs`](#what-goes-where "Can contain: one module, here posts. Load it by writing mod posts; in main.rs. Not here: code for unrelated topics.")
- [`tests/`](#what-goes-where "Can contain: tests that use your app from the outside. Not here: code the app needs to run.")
- [`Cargo.toml`](#what-goes-where "Can contain: the app's name, version and packages. Not here: code or passwords.")
- [`Cargo.lock`](#what-goes-where "Can contain: the exact package versions; Cargo writes it. Not here: your own edits.")
- [`target/`](#what-goes-where "Can contain: what Cargo builds. Not here: your own files, or anything you save in git.")

## What goes where

| Name | Can contain | Does not belong |
|---|---|---|
| `src/` | Your Rust code | Tests of the whole app, or passwords |
| `src/main.rs` | The main function that starts the app | Every feature in one long file |
| `src/lib.rs` | Code that main.rs and the tests can share | The main function |
| `src/posts.rs` | One module, here posts. Load it by writing `mod posts;` in `main.rs` | Code for unrelated topics |
| `tests/` | Tests that use your app from the outside | Code the app needs to run |
| `Cargo.toml` | The app's name, version and packages | Code or passwords |
| `Cargo.lock` | The exact package versions; Cargo writes it | Your own edits |
| `target/` | What Cargo builds | Your own files, or anything you save in git |

## Rules and habits

Cargo looks for `src/main.rs`, `src/lib.rs`, `tests/` and `Cargo.toml`. Other file names in `src/` are up to you.

## Start it

**Shortcut:** press **Create an app** in the Codexandria side bar to get a ready folder with starter files.

Install Rust with `rustup` from rust-lang.org. On Windows it also asks for the Microsoft C++ Build Tools.

```sh
cargo new myapp
cd myapp
cargo add clap --features derive
cargo add anyhow
cargo run
```

## Get it ready

```sh
cargo fmt
cargo clippy
cargo test
cargo build --release
```

The finished program is in `target/release/`.

**Secrets:** read them from environment variables with `std::env::var`. Never write them in the code, because a published crate shows all of its code.

Before you publish, check that:

- [ ] all tests pass
- [ ] `myapp --help` explains the tool
- [ ] `Cargo.toml` has `description`, `license` and `repository`
- [ ] there is a `README.md`
- [ ] no password or key is in the project or in its git history

## Publish it

### A terminal tool on crates.io

This is free.

1. Search crates.io for your name. Each name can be used only once.
2. Sign in to crates.io with GitHub and confirm your email address.
3. Make an API token in your account settings.
4. Run `cargo login` and paste the token when it asks. Keep the token secret.
5. Run `cargo publish --dry-run` and fix any warning.
6. Run `cargo publish`.
7. Anyone with Rust can now run `cargo install myapp`.

**Publishing is generally permanent.** You cannot replace a version. To fix a mistake, raise the version number in `Cargo.toml` and publish again. `cargo yank` stops new projects from picking a bad version, but it does not delete the code.

For people without Rust, also attach the built program to a GitHub release.

### A web server on Render

1. Make the server listen on `0.0.0.0` and on the port in the `PORT` environment variable.
2. Put the code on GitHub.
3. In Render, create a **Web Service** from that project and choose Rust.
4. Build command: `cargo build --release`. Start command: `cargo run --release`.
5. Add secrets, such as the database address, in Render's environment settings.

There is a free plan. It sleeps after 15 minutes without visitors, takes about a minute to wake, and loses files saved on its disk (checked December 2026). Keep your data in a database. Check the current price before you choose a paid plan.

### A desktop app on GitHub Releases

Start with `npm create tauri-app@latest` and build with `npm run tauri build`.

1. Put the code on GitHub.
2. Build the app on each system you want to support. A Windows build does not run on a Mac.
3. On GitHub, open your project and choose **Releases**, then **Draft a new release**.
4. Add a version tag such as `v1.0.0`, write what is new, attach the built files and publish.

GitHub Releases is free for public projects. Windows and macOS may warn people about an app that is not signed. Signing for macOS needs the Apple Developer Program, 99 USD a year. Signing for Windows needs a certificate, which often costs money.

## If it does not work

- **`linker not found`:** install the C build tools: Microsoft C++ Build Tools on Windows, `xcode-select --install` on a Mac, or `gcc` on Linux.
- **`borrow of moved value`:** the value now belongs to other code. Pass a reference with `&` instead, or use `.clone()` when a copy is fine.
- **`crate name is already taken`:** change `name` in `Cargo.toml`.
- **The server works at home but not on Render:** check that it uses `0.0.0.0` and `PORT`, not `127.0.0.1` and a fixed port.
