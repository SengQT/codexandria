# Cargo packages for Rust: clap, serde, axum and what else to use

A package is code someone else wrote that you can use in your app. In Rust it is called a **crate**. `cargo` installs crates, and it comes with Rust. This page says how to install them, which one is useful for what, and how the main ones look in code.

**Just starting?** You need `clap`, `serde` and `anyhow`. The rest of this page is for looking things up later.

The examples on this page were run on Linux in December 2026.

## Install a crate

Run these in the folder that has `Cargo.toml`. Installing needs internet.

| You want to | Command |
|---|---|
| Add a crate | `cargo add anyhow` |
| Add a crate with an extra part, called a **feature** | `cargo add serde --features derive` |
| Add a crate only for tests | `cargo add --dev tempfile` |
| Remove a crate | `cargo remove anyhow` |
| Update within the allowed versions. `"1.2"` allows 1.3 but not 2 | `cargo update` |
| See which crates bring which | `cargo tree` |
| Install a tool, not a crate for your code | `cargo install ripgrep` |

`cargo build` downloads what the project lists. `Cargo.toml` lists the crates, and `Cargo.lock` has the exact versions. Save both in git, but not the folder `target/`.

## Which crate for what

### Tools and errors

| Crate | Useful for | Skip it when |
|---|---|---|
| `clap` | Options and commands in a terminal tool | You read one value. `std::env::args` is enough |
| `anyhow` | Easy errors with a clear message, in an app | You write a crate for others. Use `thiserror` |
| `thiserror` | Your own error types, in a crate | You write an app. Use `anyhow` |
| `tracing` | Logs | `eprintln!` is enough |
| `dotenvy` | Reading a `.env` file. Keep that file out of git | You set the values in the terminal |

### Data

| Crate | Useful for | Skip it when |
|---|---|---|
| `serde` and `serde_json` | JSON to your own types and back | You have no JSON |
| `csv` | CSV files, also with commas inside quotes | You have no CSV files |
| `rusqlite` with the feature `bundled` | A database in one file | Many servers share the data |
| `sqlx` | PostgreSQL, MySQL or SQLite with `async` | A small tool. `rusqlite` is simpler |
| `chrono` | Dates and times | You only measure time. Use `std::time` |
| `regex` | Finding patterns in text | `contains` or `split` is enough |
| `argon2` | Storing passwords safely | People log in with Google or GitHub |
| `uuid` | Unique ids | The database can count 1, 2, 3 |
| `rand` | Random numbers | You need none. Rust has no simple one built in |

### Web

| Crate | Useful for | Skip it when |
|---|---|---|
| `reqwest` | Calling a web address | Your program does not use the internet |
| `axum` | A web server or an API | You only have plain pages |
| `tokio` | Waiting for many things at once. `axum` needs it | You do one thing after another |
| `askama` | HTML pages with gaps to fill in | You only send JSON |

### Speed, screens and games

| Crate | Useful for |
|---|---|
| `rayon` | Using all processor cores on a big list |
| `ratatui` | Screens inside the terminal |
| `tauri` | Desktop apps with a web page as the screen |
| `egui` with `eframe` | Simple windows, all in Rust |
| `bevy` | Games |

Rust already has files, threads, lists, maps and tests. It has no JSON, random numbers or web calls, so crates are normal for those.

## clap

```sh
cargo add clap --features derive
```

```rust
use clap::Parser;

#[derive(Parser)]
struct Options {
    name: String,
    #[arg(long, default_value_t = 2)]
    days: u32,
}

fn main() {
    let options = Options::parse();
    println!("Water {} every {} days", options.name, options.days);
}
```

Run `cargo run -- Basil --days 3`. What comes after the first `--` goes to your program. You also get `--help`.

## serde and anyhow

```sh
cargo add serde --features derive
cargo add serde_json anyhow
```

With this in `plants.json`:

```json
[{ "name": "Basil", "days": 2 }]
```

```rust
use std::fs;

use anyhow::{Context, Result};
use serde::Deserialize;

#[derive(Deserialize)]
struct Plant {
    name: String,
    days: u32,
}

fn main() -> Result<()> {
    let text = fs::read_to_string("plants.json").context("Could not open plants.json")?;
    let plants: Vec<Plant> = serde_json::from_str(&text).context("plants.json has a mistake")?;
    for plant in plants {
        println!("{}: every {} days", plant.name, plant.days);
    }
    Ok(())
}
```

`?` stops the function and gives the error back. If `days` is missing or is text, you get an error and not a wrong value.

## axum and Tokio

```sh
cargo add axum
cargo add tokio --features full
cargo add serde --features derive
```

```rust
use axum::{Json, Router, extract::Path, routing::get};
use serde::Serialize;

#[derive(Serialize)]
struct Plant {
    id: u32,
    name: String,
}

async fn show_plant(Path(id): Path<u32>) -> Json<Plant> {
    Json(Plant { id, name: "Basil".to_string() })
}

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let app = Router::new().route("/plants/{id}", get(show_plant));
    let listener = tokio::net::TcpListener::bind("127.0.0.1:3000").await?;
    axum::serve(listener, app).await
}
```

Open `http://localhost:3000/plants/1`. If the id is not a number, axum answers with an error for you.

**Not like this:** `/plants/:id`. Old examples use it. From axum 0.8 on, write `{id}`.

**Not like this:** `std::thread::sleep` in an `async` function. It blocks other work. Use `tokio::time::sleep(...).await`.

## reqwest

```sh
cargo add reqwest
cargo add tokio --features full
```

```rust
use std::time::Duration;

#[tokio::main]
async fn main() -> Result<(), reqwest::Error> {
    let client = reqwest::Client::builder().timeout(Duration::from_secs(10)).build()?;
    let text = client
        .get("https://example.com")
        .send()
        .await?
        .error_for_status()?
        .text()
        .await?;
    println!("{} characters", text.chars().count());
    Ok(())
}
```

`timeout` stops waiting after 10 seconds. `error_for_status` turns an answer such as 404 into an error.

## rayon

```sh
cargo add rayon
```

```rust
use rayon::prelude::*;

fn main() {
    let total: u64 = (1..=1_000_000_u64).into_par_iter().map(|n| n % 7).sum();
    println!("{total}");
}
```

`into_par_iter` does the same as `into_iter`, but on all cores. It only helps when there is a lot of work.

## Before you install

- Check the spelling on crates.io. Fake crates use names that look almost right.
- Building can run the package's code, so check the name before you press Enter.
- Read the instructions on docs.rs. They also list the features.
- Each crate can bring more crates, which makes the build slower.

## If it does not work

| You see | Try |
|---|---|
| `could not be found in registry index` | The name is wrong. Look it up on crates.io |
| `error[E0432]: unresolved import` | Run `cargo add serde` |

## Next

- [Build and publish a Rust app](../languages/rust.md).
