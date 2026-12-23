# Rust with real things: camera, files and more

Each section is one small project in its own folder. Read [Learn Rust](rust.md) first if modules and `use` are new to you.

| You want to | Use | Section |
|---|---|---|
| Take a photo | The free program ffmpeg | [Camera](#camera) |
| Read a folder and write a report | `std::fs` | [Files](#files) |
| Keep data after the program ends | `serde` and `serde_json` | [Saving data](#saving-data) |
| Get the weather from the internet | `reqwest` | [Calling a web API](#calling-a-web-api) |
| Read what the user typed | `clap` | [Arguments and input](#arguments-and-input) |
| Do something at a set time | `chrono` | [Time and schedules](#time-and-schedules) |
| Show a page in the browser | `axum`, `tokio` and `askama` | [A web page](#a-web-page) |

**To start any section:** make the folder, for example `camera`, put the files in it as shown, open a terminal in that folder and run the commands. The first run downloads and builds the packages, so it takes longer. Every project has the same shape:

- `Cargo.toml` names the project and its packages.
- `src/main.rs` is the program you start. It reads what the user typed and prints the answer.
- The other files in `src/` do the work, one file for each topic. `src/lib.rs` lists them, so the tests can use them too.
- `tests/` holds the tests. Run them with `cargo test`.

All projects use the package **anyhow** for errors. Its `Result` can hold any kind of error. `.context("...")` adds your own words to an error, and `bail!("...")` stops the function with a new one. When `main` gives back an error, Rust prints it after `Error:`.

## Camera

Rust has no camera code of its own. This project starts **ffmpeg**, a well-known program for video, and ffmpeg takes the photo. There are camera packages, such as `nokhwa`, but they need different system files on each system. ffmpeg is one install on all three, and it can also read a video file, so you can test without a camera.

### What happens

1. Your program chooses the right ffmpeg settings for the system.
2. ffmpeg opens the camera. If the camera has a light, it normally goes on.
3. The first second is skipped, because the first pictures are often too dark.
4. One picture is saved in `photos/`.
5. ffmpeg ends, and that turns the camera off.

### Who gives permission

| System | What you need | If the answer is no |
|---|---|---|
| Mac | macOS asks if the app you typed the command in, such as Terminal or VS Code, may use the camera | No photo is saved. Change it in **System Settings**, **Privacy & Security**, **Camera**, then restart that app |
| Windows | Camera access for desktop apps must be on in **Settings**, **Privacy & security**, **Camera** | No photo is saved. Turn it on and try again |
| Linux | Your user must be allowed to read `/dev/video0`. There is usually no question | You see "Permission denied". On many systems, members of the `video` group have access |

### Install ffmpeg

- Mac with Homebrew: `brew install ffmpeg`
- Windows: `winget install Gyan.FFmpeg`
- Ubuntu or Debian: `sudo apt install ffmpeg`

Open a new terminal and check it with `ffmpeg -version`.

### The files

- `src/main.rs` reads your choices and starts the work.
- `src/camera.rs` starts ffmpeg.
- `src/camera/source.rs` knows the settings for each system. Only the camera needs them, so the file is in the folder `camera`.
- `src/album.rs` knows where photos go and nothing about cameras.
- `photos/` is made by the program. Do not put your photos in git.

**`camera/Cargo.toml`**

```toml
[package]
name = "camera"
version = "0.1.0"
edition = "2024"

[dependencies]
anyhow = "1.0"
chrono = "0.4"
clap = { version = "4.6", features = ["derive"] }
```

**`camera/src/lib.rs`**

```rust
pub mod album;
pub mod camera;
```

**`camera/src/camera.rs`**

```rust
pub mod source;

use std::io::ErrorKind;
use std::path::Path;
use std::process::Command;

use anyhow::{Context, Result, bail};

pub fn take_photo(source: &[String], photo: &Path) -> Result<()> {
    let result = Command::new("ffmpeg")
        .args(["-nostdin", "-n", "-hide_banner", "-loglevel", "error"])
        .args(source)
        .args(["-ss", "1", "-frames:v", "1", "-update", "1"])
        .arg(photo)
        .status();

    let status = match result {
        Err(error) if error.kind() == ErrorKind::NotFound => {
            bail!("install ffmpeg first, then open a new terminal")
        }
        other => other.context("could not start ffmpeg")?,
    };
    if !status.success() {
        bail!("ffmpeg could not take the photo: {status}");
    }
    if !photo.exists() {
        bail!("ffmpeg got no picture from the camera");
    }
    Ok(())
}
```

**`camera/src/camera/source.rs`**

```rust
use anyhow::{Result, bail};

pub fn device(system: &str, name: Option<&str>) -> Result<Vec<String>> {
    match system {
        "linux" => Ok(words(&["-f", "v4l2", "-i", name.unwrap_or("/dev/video0")])),
        "macos" => Ok(words(&[
            "-f",
            "avfoundation",
            "-framerate",
            "30",
            "-i",
            name.unwrap_or("0"),
        ])),
        "windows" => match name {
            Some(name) => Ok(words(&["-f", "dshow", "-i", &format!("video={name}")])),
            None => bail!("write the name of your camera after --camera"),
        },
        _ => bail!("this program does not know the camera on {system}"),
    }
}

pub fn video(path: &str) -> Vec<String> {
    words(&["-i", path])
}

fn words(words: &[&str]) -> Vec<String> {
    words.iter().map(|word| word.to_string()).collect()
}
```

**`camera/src/album.rs`**

```rust
use std::fs;
use std::path::{Path, PathBuf};

use anyhow::{Context, Result};
use chrono::Local;

pub fn new_photo_path(folder: &Path) -> Result<PathBuf> {
    fs::create_dir_all(folder).context("could not make the photo folder")?;
    let name = Local::now().format("%Y-%m-%d_%H-%M-%S.jpg").to_string();
    Ok(folder.join(name))
}
```

**`camera/src/main.rs`**

```rust
use std::env::consts::OS;
use std::path::Path;

use anyhow::Result;
use camera::album;
use camera::camera::{source, take_photo};
use clap::Parser;

#[derive(Parser)]
struct Choices {
    #[arg(long, help = "Which camera to use")]
    camera: Option<String>,
    #[arg(long, help = "Use this video file and leave the camera off")]
    video: Option<String>,
}

fn main() -> Result<()> {
    let choices = Choices::parse();
    let source = match choices.video {
        Some(path) => source::video(&path),
        None => source::device(OS, choices.camera.as_deref())?,
    };
    let photo = album::new_photo_path(Path::new("photos"))?;
    take_photo(&source, &photo)?;
    println!("Saved {}", photo.display());
    Ok(())
}
```

**`camera/tests/source.rs`**

```rust
use camera::camera::source;

#[test]
fn camera_name_stays_one_argument() {
    let got = source::device("windows", Some("My Camera")).unwrap();
    assert_eq!(got, ["-f", "dshow", "-i", "video=My Camera"]);
}

#[test]
fn unknown_system_is_refused() {
    assert!(source::device("toaster", None).is_err());
}
```

### The important lines

| Code | What it does |
|---|---|
| `pub mod source;` in `camera.rs` | Loads `src/camera/source.rs`, the file in the folder below |
| `use camera::camera::{source, take_photo};` | The first `camera` is the project, the second is the file `src/camera.rs` |
| `OS` | The name of the system: `linux`, `macos` or `windows` |
| `Command::new("ffmpeg").args(...)` | Starts ffmpeg. Each argument is sent on its own and no shell reads them, so a space or `;` in a camera name cannot start another command |
| `"-ss", "1"` | Skips the first second |
| `"-frames:v", "1"` | Saves one picture and stops |
| `"-n"` | Never replaces a file that already exists |
| `.status()` | Waits until ffmpeg ends and says if it worked. Error messages from ffmpeg go to your terminal |
| `#[derive(Parser)]` | Lets clap fill `Choices` from what the user typed. `Option` means it may be left out |

### Try it without a camera

Make a three-second test video, then use it in place of the camera:

```sh
ffmpeg -f lavfi -i testsrc=duration=3:size=640x480:rate=10 -pix_fmt yuv420p test.mp4
cargo run -- --video test.mp4
```

```
Saved photos/2026-12-24_03-02-33.jpg
```

What comes after `--` goes to your program, not to Cargo. Open the file. You should see coloured bars and a number. Your file name has your own date and time.

### Use the real camera

On Mac and Linux, this uses the first camera:

```sh
cargo run
```

On Windows, first ask for the camera names, then use yours:

```sh
ffmpeg -list_devices true -f dshow -i dummy
cargo run -- --camera "Integrated Camera"
```

The first command ends with an error even when it works, because `dummy` is not a camera. Read the names above the error.

For another camera on a Mac, find its number with `ffmpeg -f avfoundation -list_devices true -i ""` and write it after `--camera`. On Linux, list them with `ls /dev/video*` and try `--camera /dev/video2`.

The camera is off when the program has ended. To stop early, press Ctrl+C.

**Checked on Linux:** the test video, the first and the third error below, and the tests. **Not checked:** a real camera, Mac and Windows. The camera settings for those come from the ffmpeg documentation.

### If the camera does not work

| You see | Try |
|---|---|
| `install ffmpeg first, then open a new terminal` | Do what it says, then run `ffmpeg -version` |
| `write the name of your camera after --camera` | On Windows, use the list command above |
| `Cannot open video device /dev/no-such-camera: No such file or directory` | That camera is not there. Run `ls /dev/video*` |
| `Device or resource busy` | Close other apps that use the camera |
| `ffmpeg could not take the photo` | Read the lines above it. They are from ffmpeg and say why |

## Files

This program opens every `.txt` file in a folder, counts the words and writes a list to `report.md`. Rust can open the files your user can open. There is normally no question, but macOS may ask before a terminal reads folders such as Documents. If you say no, the program shows an error.

The letters are data, so they have their own folder, apart from the code. This project has no tests, so `main.rs` can announce the module itself with `mod letters;` and needs no `lib.rs`.

**`files/Cargo.toml`**

```toml
[package]
name = "files"
version = "0.1.0"
edition = "2024"

[dependencies]
anyhow = "1.0"
```

**`files/letters/one.txt`**

```txt
Dear Sam,
See you on Friday.
```

**`files/letters/two.txt`**

```txt
Hello Kim,
Thank you for the cake.
It was very good.
```

**`files/src/letters.rs`**

```rust
use std::fs;
use std::path::Path;

use anyhow::{Context, Result};

pub struct Letter {
    pub name: String,
    pub words: usize,
}

pub fn read(folder: &Path) -> Result<Vec<Letter>> {
    let entries =
        fs::read_dir(folder).with_context(|| format!("could not open {}", folder.display()))?;

    let mut found = Vec::new();
    for entry in entries {
        let path = entry?.path();
        if !path.is_file() || path.extension().is_none_or(|end| end != "txt") {
            continue;
        }
        let text = fs::read_to_string(&path)
            .with_context(|| format!("could not read {}", path.display()))?;
        let name = path.file_name().unwrap_or_default();
        found.push(Letter {
            name: name.to_string_lossy().to_string(),
            words: text.split_whitespace().count(),
        });
    }
    found.sort_by(|a, b| a.name.cmp(&b.name));
    Ok(found)
}
```

**`files/src/main.rs`**

```rust
mod letters;

use std::env;
use std::fs;
use std::path::Path;

use anyhow::{Context, Result};

fn main() -> Result<()> {
    let folder = env::args()
        .nth(1)
        .context("write one folder, such as: letters")?;

    let mut text = String::new();
    for letter in letters::read(Path::new(&folder))? {
        text.push_str(&format!("- {}: {} words\n", letter.name, letter.words));
    }
    fs::write("report.md", text).context("could not write report.md")?;
    println!("Wrote report.md");
    Ok(())
}
```

- `Path` and `join` build paths with `/` or `\`, as the system needs.
- `fs::read_to_string` reads a whole text file and closes it. It gives an error if the file is not normal text (UTF-8).
- `split_whitespace` cuts text into words at spaces and new lines.
- The list is sorted, because the system can give the files in any order.
- `fs::write` **replaces an old file with the same name.**

Run it, then open `report.md`:

```sh
cargo run letters
```

```
- one.txt: 6 words
- two.txt: 11 words
```

With a folder that does not exist, you see:

```
Error: could not open nothing

Caused by:
    No such file or directory (os error 2)
```

Windows words the last line differently. A path such as `letters` starts from the folder your terminal is in, not from the folder of the code.

`Permission denied` means your user may not open that file or folder. Pick one of your own.

## Saving data

A variable is gone when the program ends. This program keeps notes in `notes.json`, in the folder where you run it. The code that knows about the file is in `src/store.rs`, so you could change to a database later without changing the rest.

**`notes/Cargo.toml`**

```toml
[package]
name = "notes"
version = "0.1.0"
edition = "2024"

[dependencies]
anyhow = "1.0"
serde = { version = "1.0", features = ["derive"] }
serde_json = "1.0"
```

**`notes/src/lib.rs`**

```rust
pub mod store;
```

**`notes/src/store.rs`**

```rust
use std::fs;
use std::io::ErrorKind;
use std::path::Path;

use anyhow::{Context, Result};
use serde::{Deserialize, Serialize};

#[derive(Debug, PartialEq, Serialize, Deserialize)]
pub struct Note {
    pub text: String,
}

pub fn load(path: &Path) -> Result<Vec<Note>> {
    let data = match fs::read_to_string(path) {
        Err(error) if error.kind() == ErrorKind::NotFound => return Ok(Vec::new()),
        other => other.context("could not read the notes")?,
    };
    serde_json::from_str(&data).with_context(|| format!("{} is not valid", path.display()))
}

pub fn save(path: &Path, notes: &[Note]) -> Result<()> {
    let data = serde_json::to_string_pretty(notes)?;
    let draft = path.with_extension("new");
    fs::write(&draft, data).context("could not write the notes")?;
    fs::rename(&draft, path).context("could not replace the old notes")
}
```

**`notes/src/main.rs`**

```rust
use std::env;
use std::path::Path;

use anyhow::Result;
use notes::store::{self, Note};

fn main() -> Result<()> {
    let file = Path::new("notes.json");
    let words: Vec<String> = env::args().skip(1).collect();

    let mut notes = store::load(file)?;
    if !words.is_empty() {
        notes.push(Note {
            text: words.join(" "),
        });
        store::save(file, &notes)?;
    }
    for (index, note) in notes.iter().enumerate() {
        println!("{} {}", index + 1, note.text);
    }
    Ok(())
}
```

**`notes/tests/store.rs`**

```rust
use std::fs;
use std::path::Path;

use notes::store::{self, Note};

#[test]
fn saved_notes_come_back() {
    let path = Path::new(env!("CARGO_TARGET_TMPDIR")).join("notes.json");
    let notes = [Note {
        text: String::from("Buy milk"),
    }];
    store::save(&path, &notes).unwrap();
    assert_eq!(store::load(&path).unwrap(), notes);
    fs::remove_file(&path).unwrap();
}
```

- `#[derive(Serialize, Deserialize)]` lets `serde` turn a `Note` into JSON and back. `Debug` and `PartialEq` are there for the test: to print and to compare notes.
- When there is no file yet, `load` gives an empty list. That is normal on the first run.
- When the file is broken, `load` gives an error, so the program does not write over your old notes.
- `save` writes a second file first, then renames it. If writing fails halfway, the old notes are still there.
- The test writes to a folder inside `target/`, so it never touches your real notes.

```sh
cargo run Buy milk
cargo run Call Kim
cargo run
```

The last command shows that both notes were kept:

```
1 Buy milk
2 Call Kim
```

To delete all notes, delete `notes.json`. If the file is damaged, you see:

```
Error: notes.json is not valid

Caused by:
    expected value at line 1 column 1
```

Two copies of the program at the same moment can lose a note. When many people save at once, use a database. Do not keep passwords in this file, because it is plain text.

## Calling a web API

This program asks Open-Meteo for the temperature at a place. It needs no key. It does not read your location: you type the place, and those numbers are sent to the service. There is no permission question, but a firewall can block the connection.

**`weather/Cargo.toml`**

```toml
[package]
name = "weather"
version = "0.1.0"
edition = "2024"

[dependencies]
anyhow = "1.0"
reqwest = { version = "0.13", features = ["blocking", "query"] }
serde = { version = "1.0", features = ["derive"] }
serde_json = "1.0"
```

**`weather/src/lib.rs`**

```rust
pub mod service;
```

**`weather/src/service.rs`**

```rust
use std::io::Read;
use std::time::Duration;

use anyhow::{Context, Result};
use reqwest::blocking::Client;
use serde::Deserialize;

pub const ADDRESS: &str = "https://api.open-meteo.com";

#[derive(Deserialize)]
struct Report {
    current: Current,
}

#[derive(Deserialize)]
struct Current {
    temperature_2m: f64,
}

pub fn temperature(address: &str, latitude: f64, longitude: f64) -> Result<f64> {
    let client = Client::builder().timeout(Duration::from_secs(10)).build()?;
    let response = client
        .get(format!("{address}/v1/forecast"))
        .query(&[("latitude", latitude), ("longitude", longitude)])
        .query(&[("current", "temperature_2m")])
        .send()?
        .error_for_status()?;

    let body = response.take(1_000_000);
    let report: Report =
        serde_json::from_reader(body).context("the answer is not the JSON we expect")?;
    Ok(report.current.temperature_2m)
}
```

**`weather/src/main.rs`**

```rust
use std::env;

use anyhow::{Context, Result, bail};
use weather::service;

fn main() -> Result<()> {
    let place: Vec<String> = env::args().skip(1).collect();
    let [latitude, longitude] = place.as_slice() else {
        bail!("write a latitude and a longitude, such as: 21.03 105.85");
    };
    let latitude = latitude.parse().context("the latitude is not a number")?;
    let longitude = longitude.parse().context("the longitude is not a number")?;

    let degrees = service::temperature(service::ADDRESS, latitude, longitude)?;
    println!("It is {degrees:.1} °C there now");
    Ok(())
}
```

**`weather/tests/service.rs`**

```rust
use std::io::{BufRead, BufReader, Write};
use std::net::TcpListener;
use std::thread;

use weather::service;

fn fake_service(answer: &'static str) -> String {
    let listener = TcpListener::bind("127.0.0.1:0").unwrap();
    let address = format!("http://{}", listener.local_addr().unwrap());
    thread::spawn(move || {
        let (mut connection, _) = listener.accept().unwrap();
        for line in BufReader::new(&connection).lines() {
            if line.unwrap().is_empty() {
                break;
            }
        }
        connection.write_all(answer.as_bytes()).unwrap();
    });
    address
}

#[test]
fn reads_the_temperature() {
    let address = fake_service(
        "HTTP/1.1 200 OK\r\nConnection: close\r\n\r\n{\"current\":{\"temperature_2m\":19.5}}",
    );
    assert_eq!(service::temperature(&address, 21.03, 105.85).unwrap(), 19.5);
}

#[test]
fn reports_a_bad_status() {
    let address = fake_service("HTTP/1.1 404 Not Found\r\nConnection: close\r\n\r\n");
    assert!(service::temperature(&address, 21.03, 105.85).is_err());
}
```

- `blocking` in `Cargo.toml` turns on the simple way to use reqwest: ask, then wait for the answer. `query` turns on `.query(...)`.
- `.query(...)` builds the part after `?` safely. Do not join user text into an address yourself.
- `timeout` stops waiting after 10 seconds.
- `error_for_status()` turns an answer such as `404` or `500` into an error. reqwest does not do that by itself.
- `take(1_000_000)` stops reading after about 1 MB.
- `Report` and `Current` have only the fields you need. serde skips the rest of the answer.
- The fake service in the test reads the request up to the empty line, then sends a fixed answer.
- `let [latitude, longitude] = ... else { ... }` takes exactly two words, or goes to `else`.

The two numbers are latitude and longitude. These are for Hanoi:

```sh
cargo run 21.03 105.85
```

```
It is 15.4 °C there now
```

Your number will be different. For a place with a minus sign, write `cargo run -- -33.87 151.21`. A place that cannot exist, such as `200 10`, gives:

```
Error: HTTP status client error (400 Bad Request) for url (https://api.open-meteo.com/v1/forecast?latitude=200.0&longitude=10.0&current=temperature_2m)
```

The tests start a small fake service on your own computer, so `cargo test` works without the internet once the packages are downloaded. If you see `error sending request`, check your connection. See [How an API works](../how-apis-work.md) for methods and status numbers.

## Arguments and input

Arguments are the words after the program name. This program divides a bill. When you leave out the amount, it asks for it. The sums are in `src/split.rs`, apart from the typing and printing, so they are easy to test.

**`bill/Cargo.toml`**

```toml
[package]
name = "bill"
version = "0.1.0"
edition = "2024"

[dependencies]
anyhow = "1.0"
clap = { version = "4.6", features = ["derive"] }
```

**`bill/src/lib.rs`**

```rust
pub mod split;
```

**`bill/src/split.rs`**

```rust
use anyhow::{Result, bail};

pub fn parse_money(text: &str) -> Result<u64> {
    match text.trim().parse::<f64>() {
        Ok(amount) if amount > 0.0 && amount <= 1_000_000.0 => Ok((amount * 100.0).round() as u64),
        _ => bail!("write an amount above 0, such as 48.50"),
    }
}

pub fn share(cents: u64, tip: u64, people: u64) -> u64 {
    let total = cents * (100 + tip);
    total.div_ceil(100 * people)
}
```

**`bill/src/main.rs`**

```rust
use std::io::{self, Write};

use anyhow::Result;
use bill::split;
use clap::{Parser, value_parser};

#[derive(Parser)]
struct Choices {
    #[arg(help = "The amount, such as 48.50")]
    amount: Option<String>,
    #[arg(long, help = "How many people pay", default_value_t = 2, value_parser = value_parser!(u64).range(1..=1000))]
    people: u64,
    #[arg(long, help = "Tip in percent", default_value_t = 0, value_parser = value_parser!(u64).range(0..=100))]
    tip: u64,
}

fn main() -> Result<()> {
    let choices = Choices::parse();
    let amount = match choices.amount {
        Some(amount) => amount,
        None => ask("How much is the bill? ")?,
    };
    let cents = split::parse_money(&amount)?;
    let share = split::share(cents, choices.tip, choices.people);
    println!("Each person pays {}.{:02}", share / 100, share % 100);
    Ok(())
}

fn ask(question: &str) -> Result<String> {
    print!("{question}");
    io::stdout().flush()?;
    let mut answer = String::new();
    io::stdin().read_line(&mut answer)?;
    Ok(answer)
}
```

**`bill/tests/split.rs`**

```rust
use bill::split::{parse_money, share};

#[test]
fn share_rounds_up() {
    assert_eq!(share(1000, 0, 3), 334);
}

#[test]
fn parse_money_refuses_text() {
    for text in ["", "ten", "-5", "NaN", "inf"] {
        assert!(parse_money(text).is_err(), "{text:?} was accepted");
    }
}
```

- A field without `long` is a plain word. A field with `long` is an option, such as `--people`.
- `default_value_t = 2` is used when the user leaves it out.
- `range(1..=1000)` refuses other numbers, so `share` never divides by 0.
- `io::stdout().flush()` shows the question before the program waits for an answer.
- Money is kept as whole cents, because numbers with a decimal point can be slightly off.
- `div_ceil` rounds up, so the group never pays too little.

```sh
cargo run -- --people 3 --tip 10 48.50
```

```
Each person pays 17.79
```

Run `cargo run` alone and type `20` when it asks. With two people, each pays 10.00. Text in place of a number gives:

```
error: invalid value 'two' for '--people <PEOPLE>': invalid digit found in string

For more information, try '--help'.
```

clap also writes the help. This is `cargo run -- --help`:

```
Usage: bill [OPTIONS] [AMOUNT]

Arguments:
  [AMOUNT]  The amount, such as 48.50

Options:
      --people <PEOPLE>  How many people pay [default: 2]
      --tip <TIP>        Tip in percent [default: 0]
  -h, --help             Print help
```

If you forget the first `--`, Cargo thinks the option is for itself:

```
error: unexpected argument '--people' found

  tip: a similar argument exists: '--profile'
  tip: to pass '--people' as a value, use '-- --people'
```

## Time and schedules

This program shows a message every day at the time you choose. It uses the clock and time zone of your computer and needs no permission.

**`reminder/Cargo.toml`**

```toml
[package]
name = "reminder"
version = "0.1.0"
edition = "2024"

[dependencies]
anyhow = "1.0"
chrono = "0.4"
```

**`reminder/src/lib.rs`**

```rust
pub mod schedule;
```

**`reminder/src/schedule.rs`**

```rust
use anyhow::{Context, Result};
use chrono::{Days, NaiveDateTime, NaiveTime};

pub fn next(now: NaiveDateTime, clock: &str) -> Result<NaiveDateTime> {
    let time = NaiveTime::parse_from_str(clock, "%H:%M")
        .with_context(|| format!("write the time as 08:30, not {clock:?}"))?;
    let today = now.date().and_time(time);
    if today > now {
        Ok(today)
    } else {
        Ok(today + Days::new(1))
    }
}
```

**`reminder/src/main.rs`**

```rust
use std::env;
use std::thread;
use std::time::Duration;

use anyhow::{Result, bail};
use chrono::Local;
use reminder::schedule;

fn main() -> Result<()> {
    let words: Vec<String> = env::args().skip(1).collect();
    let [clock, message] = words.as_slice() else {
        bail!("write a time and a message, such as: 08:30 \"Drink water\"");
    };

    loop {
        let next = schedule::next(Local::now().naive_local(), clock)?;
        println!("Waiting until {}", next.format("%A %-d %B %H:%M"));
        while Local::now().naive_local() < next {
            thread::sleep(Duration::from_secs(1));
        }
        println!("{message}");
    }
}
```

**`reminder/tests/schedule.rs`**

```rust
use chrono::{NaiveDate, NaiveDateTime};
use reminder::schedule::next;

fn at(year: i32, month: u32, day: u32, hour: u32, minute: u32) -> NaiveDateTime {
    NaiveDate::from_ymd_opt(year, month, day)
        .unwrap()
        .and_hms_opt(hour, minute, 0)
        .unwrap()
}

#[test]
fn later_today_or_tomorrow() {
    let now = at(2026, 12, 31, 9, 0);
    assert_eq!(next(now, "17:00").unwrap(), at(2026, 12, 31, 17, 0));
    assert_eq!(next(now, "08:30").unwrap(), at(2027, 1, 1, 8, 30));
}
```

- `"%H:%M"` means hours and minutes on a 24-hour clock.
- `today + Days::new(1)` is the next day, also at the end of a month or a year.
- "Naive" is chrono's word for a date and time without a time zone. `Local::now()` reads the clock of your computer first.
- The time is given to `next` as `now`, so the test can choose any date.
- The program looks at the clock once a second, so it is still right after the computer has been asleep.

To check it, write a time one minute from now in place of `03:03`:

```sh
cargo run 03:03 "Drink water"
```

```
Waiting until Thursday 24 December 03:03
Drink water
Waiting until Friday 25 December 03:03
```

Press Ctrl+C to stop. `8.30` gives:

```
Error: write the time as 08:30, not "8.30"

Caused by:
    input contains invalid characters
```

It only works while the program is running. To start a program at a set time without leaving it open, use Task Scheduler on Windows, `launchd` on a Mac or `cron` on Linux.

## A web page

This program is a small web server with a guest book. The messages are kept in memory, so they are gone when you stop it.

- `templates/page.html` is the page. The package askama looks for pages in `templates/`, next to `src/`.
- `src/book.rs` keeps the messages. It knows nothing about web addresses.
- `src/web.rs` connects each web address to some code.

**`page/Cargo.toml`**

```toml
[package]
name = "page"
version = "0.1.0"
edition = "2024"

[dependencies]
anyhow = "1.0"
askama = "0.16"
axum = "0.8"
serde = { version = "1.0", features = ["derive"] }
tokio = { version = "1", features = ["macros", "net", "rt-multi-thread"] }
```

**`page/templates/page.html`**

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Guest book</title>
</head>
<body>
<h1>Guest book</h1>
<form method="post" action="/messages">
<label for="message">Your message</label>
<input id="message" name="message" maxlength="200" required>
<button>Send</button>
</form>
<ul>
{% for message in messages %}<li>{{ message }}</li>
{% else %}<li>No messages yet</li>
{% endfor %}</ul>
</body>
</html>
```

**`page/src/lib.rs`**

```rust
pub mod book;
pub mod web;
```

**`page/src/book.rs`**

```rust
use std::sync::Mutex;

use anyhow::{Result, bail};
use askama::Template;

#[derive(Template)]
#[template(path = "page.html")]
struct Page {
    messages: Vec<String>,
}

#[derive(Default)]
pub struct Book {
    messages: Mutex<Vec<String>>,
}

impl Book {
    pub fn add(&self, message: &str) -> Result<()> {
        let message = message.trim();
        if message.is_empty() || message.chars().count() > 200 {
            bail!("Write a message of 1 to 200 characters");
        }
        let mut messages = self.messages.lock().expect("the list is broken");
        messages.push(message.to_string());
        Ok(())
    }

    pub fn page(&self) -> Result<String> {
        let messages = self.messages.lock().expect("the list is broken").clone();
        Ok(Page { messages }.render()?)
    }
}
```

**`page/src/web.rs`**

```rust
use std::sync::Arc;

use axum::extract::{DefaultBodyLimit, State};
use axum::http::StatusCode;
use axum::response::{Html, IntoResponse, Redirect, Response};
use axum::routing::{get, post};
use axum::{Form, Router};
use serde::Deserialize;

use crate::book::Book;

#[derive(Deserialize)]
struct NewMessage {
    message: String,
}

pub fn routes() -> Router {
    Router::new()
        .route("/", get(show))
        .route("/messages", post(add))
        .layer(DefaultBodyLimit::max(10_000))
        .with_state(Arc::new(Book::default()))
}

async fn show(State(book): State<Arc<Book>>) -> Response {
    match book.page() {
        Ok(page) => Html(page).into_response(),
        Err(error) => {
            eprintln!("{error}");
            StatusCode::INTERNAL_SERVER_ERROR.into_response()
        }
    }
}

async fn add(State(book): State<Arc<Book>>, Form(form): Form<NewMessage>) -> Response {
    match book.add(&form.message) {
        Ok(()) => Redirect::to("/").into_response(),
        Err(error) => (StatusCode::BAD_REQUEST, error.to_string()).into_response(),
    }
}
```

**`page/src/main.rs`**

```rust
use std::env;

use anyhow::{Context, Result};
use page::web;
use tokio::net::TcpListener;

#[tokio::main]
async fn main() -> Result<()> {
    let port = env::var("PORT").unwrap_or(String::from("8080"));
    let listener = TcpListener::bind(format!("127.0.0.1:{port}"))
        .await
        .with_context(|| format!("could not use port {port}"))?;
    println!("Open http://localhost:{port}");
    axum::serve(listener, web::routes()).await?;
    Ok(())
}
```

**`page/tests/book.rs`**

```rust
use page::book::Book;

#[test]
fn message_is_shown_as_text() {
    let book = Book::default();
    book.add("<b>Hello</b>").unwrap();
    let page = book.page().unwrap();
    assert!(page.contains("Hello"));
    assert!(!page.contains("<b>"));
}

#[test]
fn empty_message_is_refused() {
    assert!(Book::default().add("  ").is_err());
}
```

- `{% for %}` repeats a line for each message, and `{{ message }}` shows it. askama makes the text safe, so `<b>` is shown as text and does not become part of the page. The page is put inside the built program.
- `use crate::book::Book;` in `web.rs` gets `Book` from the file next to it.
- `Mutex` lets one request at a time use the list. `Arc` lets all requests share the same book.
- `DefaultBodyLimit::max(10_000)` refuses very large forms.
- `async` functions can wait without stopping the others. `.await` is the place where they wait, and `tokio` runs them.
- `127.0.0.1` means only your own computer can open the page.

```sh
cargo run
```

Open `http://localhost:8080`, write a message and press **Send**. It appears in the list. Try `<b>Hi</b>` too: you should see the signs. Press Ctrl+C to stop the server.

If another program has that port, here 41310, you see:

```
Error: could not use port 41310

Caused by:
    Address already in use (os error 98)
```

Use another one with `PORT=8081 cargo run` on Mac and Linux. In PowerShell, run `$env:PORT="8081"` first. The error number differs on each system.

There is no login. Add one before you let other people reach it.

## What was checked

All programs and tests here were run on Linux with Rust 1.100.1. The page was opened in a browser and the form was sent. Nothing was run on Mac or Windows.

To publish a Rust program, see [Rust app structure, stack and publishing](../languages/rust.md).
