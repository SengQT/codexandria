# Learn Rust: types, functions, folders and imports

Rust is a language for fast programs, such as terminal tools, web servers and parts of other apps. It checks a lot before your program runs, so you will see more error messages than in most languages. They are long, but they often tell you the fix. This page teaches Rust with one project, a shop that prints a receipt. It starts with one line and ends with several folders and a test.

## Install it and run the first file

1. Install Rust with `rustup` from rust-lang.org. On Windows it also asks for the Microsoft C++ Build Tools. Open a new terminal and check it with `cargo --version`.
2. Make the project:

```sh
cargo new shop
cd shop
cargo run
```

`cargo` is the tool that builds and starts Rust projects. It made `src/main.rs`, and you should see `Hello, world!`.

3. Make a folder `examples` next to `src`, and in it a file `first.rs`. Cargo knows that folder: every file in it is a small program of its own. The name above each block on this page is the place of the file, so `shop/examples/first.rs` is in `examples`, which is in `shop`. Type this:

**`shop/examples/first.rs`**

```rust
fn main() {
    println!("Welcome to the shop");
}
```

4. In the terminal, still in `shop`, run it:

```sh
cargo run --example first
```

```
Welcome to the shop
```

Cargo prints a few lines of its own first, such as `Compiling` and `Finished`. This page leaves them out. Run every command here from `shop`.

| Part | Meaning |
|---|---|
| `fn main() {` | The start of the program. Rust runs what is between `{` and `}` |
| `println!` | Prints one line. The `!` says that this is a **macro**, code that writes code. You use it like a function |
| `"Welcome to the shop"` | Text, always between double quotes |
| `;` | The end of the instruction |

`cargo fmt` fixes the layout of all your files.

## Read a line of code

```rust
let mut total: u32 = delivery("Hanoi", 3);
```

| Sign | Name | What it says |
|---|---|---|
| `let` | make a variable | Here comes a new name for a value |
| `mut` | mutable | The value may change later. Without it, it may not |
| `total` | variable | The name |
| `: u32` | type | What kind of value it is, here a whole number from 0 up. You can often leave this out |
| `=` | put in | Put the value from the right into the name on the left |
| `delivery` | function | Code with a name. Here it runs |
| `( )` | round brackets | What you give to the function goes in here |
| `"Hanoi"`, `3` | text and number | Text has quotes, numbers do not. A comma separates them |
| `;` | semicolon | The end of the instruction |

## Values and types

Every value has a **type**, which says what kind of thing it is. Rust often finds it by itself.

**`shop/examples/values.rs`**

```rust
use std::collections::HashMap;

fn main() {
    let name = "apple";
    let price = 120;
    let weight = 0.25;
    let fresh = true;
    println!("{name} {price} {weight} {fresh}");

    let mut basket = vec!["apple", "bread"];
    basket.push("milk");
    println!("First: {}", basket[0]);
    println!("How many: {}", basket.len());

    let mut prices = HashMap::from([("apple", 120), ("bread", 250)]);
    prices.insert("milk", 99);
    println!("Milk costs {}", prices["milk"]);

    let cheese = prices.get("cheese");
    println!("Cheese: {cheese:?}");
}
```

Run `cargo run --example values`:

```
apple 120 0.25 true
First: apple
How many: 3
Milk costs 99
Cheese: None
```

| You write | Type | Good for |
|---|---|---|
| `"apple"` | `&str` | Text written in the code |
| `String::from("apple")` | `String` | Text that your program owns and can change |
| `120` | `i32`, or `u32` for numbers from 0 up | Whole numbers. Use cents for money |
| `0.25` | `f64` | Numbers with a decimal point |
| `true`, `false` | `bool` | Yes or no |
| `vec!["apple", "bread"]` | `Vec<&str>` | A list in order. Counting starts at 0, so `basket[0]` is the first |
| `HashMap::from([("apple", 120)])` | `HashMap<&str, i32>` | Find a value by its name |

- `{name}` inside the text of `println!` shows the value of `name`. `{}` shows the next value after the comma. `{cheese:?}` shows a value the way a programmer wants to see it.
- `use std::collections::HashMap;` makes `HashMap` available. `std` is Rust's own library.

### "Nothing" in Rust

Rust has no empty value that can hide in any variable. When something may be missing, its type is `Option`. It is either `Some(value)` or `None`. `prices.get("cheese")` gives `None` above, because there is no cheese. You must handle `None` before you can use the value, for example with `match` or `if let`.

## If, loops, functions and your own types

**`shop/examples/choices.rs`**

```rust
struct Item {
    name: String,
    price: u32,
    quantity: u32,
}

impl Item {
    fn total(&self) -> u32 {
        self.price * self.quantity
    }
}

enum Delivery {
    PickUp,
    Post { kilometres: u32 },
}

fn delivery_price(delivery: Delivery) -> u32 {
    match delivery {
        Delivery::PickUp => 0,
        Delivery::Post { kilometres } => {
            if kilometres > 100 {
                999
            } else {
                499
            }
        }
    }
}

fn main() {
    let items = vec![
        Item {
            name: String::from("apple"),
            price: 120,
            quantity: 3,
        },
        Item {
            name: String::from("bread"),
            price: 250,
            quantity: 1,
        },
    ];

    let mut total = 0;
    for item in &items {
        println!("{} {}", item.name, item.total());
        total += item.total();
    }
    println!("Total: {total}");
    println!("Pick up: {}", delivery_price(Delivery::PickUp));
    println!(
        "Post: {}",
        delivery_price(Delivery::Post { kilometres: 20 })
    );

    let mut left = 3;
    while left > 0 {
        println!("Closing in {left}");
        left -= 1;
    }
}
```

Run `cargo run --example choices`:

```
apple 360
bread 250
Total: 610
Pick up: 0
Post: 499
Closing in 3
Closing in 2
Closing in 1
```

**Your own types.** A `struct` keeps values that belong together, and `item.name` reads one field. An `enum` is one of several choices: a delivery is `PickUp` or `Post`, never both.

**Functions.** Take the first line of `delivery_price` apart:

| Part | Meaning |
|---|---|
| `fn` | Here comes a function |
| `delivery_price` | Its name, with small letters and `_` |
| `(delivery: Delivery)` | What goes in: the name, then its type |
| `-> u32` | What comes out: a whole number |

**The last line without `;` is the answer.** `self.price * self.quantity` has no `;`, so the function gives it back. With a `;` it would give back nothing. `return 0;` also works, and stops the function early.

`impl Item` holds the functions that belong to `Item`, called **methods**. `&self` means the item itself. You call it with a dot: `item.total()`.

**Choices.** `if` needs no round brackets. `match` looks at a value and picks the line that fits. You must cover every case, or Rust stops you.

| You write | It is true when |
|---|---|
| `a == b` | They are the same. One `=` stores, two compare |
| `a != b` | They are different |
| `a >= b` | a is the same or bigger |
| `a && b` | Both are true |
| `a \|\| b` | At least one is true |
| `!a` | a is false |

**Loops.** `for item in &items` runs once for each thing in the list. `while left > 0` runs as long as the condition is true. `total += 5` is short for `total = total + 5`.

## Ownership: who has the value

This idea is special to Rust. Three rules:

1. Every value has one **owner**. When the owner is gone, Rust cleans the value up.
2. When you give a value to a function, the function becomes the owner. The value has **moved**, and you cannot use it any more.
3. You can **lend** it instead, with `&`. Then you get it back.

Think of a book. You can give it away, lend it to someone who reads it, or lend it to someone who may write in it.

**`shop/examples/ownership.rs`**

```rust
fn count(basket: &[String]) -> usize {
    basket.len()
}

fn add_bag(basket: &mut Vec<String>) {
    basket.push(String::from("bag"));
}

fn pack(basket: Vec<String>) -> String {
    basket.join(" + ")
}

fn main() {
    let mut basket = vec![String::from("apple"), String::from("bread")];
    println!("Things: {}", count(&basket));
    add_bag(&mut basket);
    println!("Things: {}", count(&basket));
    let parcel = pack(basket);
    println!("Parcel: {parcel}");
}
```

```
Things: 2
Things: 3
Parcel: apple + bread + bag
```

| You write | Meaning | Afterwards |
|---|---|---|
| `count(&basket)` | Lend it for reading | You still have it |
| `add_bag(&mut basket)` | Lend it for changing | You still have it, with the change |
| `pack(basket)` | Give it away | It is gone |

`&[String]` means "a borrowed list of texts". Small values such as numbers and `bool` are copied, so they never move.

**Used after it was given away.** Add `println!("{}", basket.len());` after `pack(basket)`:

```
error[E0382]: borrow of moved value: `basket`
  --> examples/ownership.rs:19:20
   |
14 |     let mut basket = vec![String::from("apple"), String::from("bread")];
   |         ---------- move occurs because `basket` has type `Vec<String>`, which does not implement the `Copy` trait
...
18 |     let parcel = pack(basket);
   |                       ------ value moved here
19 |     println!("{}", basket.len());
   |                    ^^^^^^ value borrowed here after move
```

Read it like this: line 18 gave `basket` away, line 19 wants to use it. Lend it with `&` if the function only reads, or do your work before you give it away. `pack(basket.clone())` gives away a copy, which is fine for small things.

**Changed while someone reads it.** Here `first` still looks at the list when `add_bag` wants to change it:

```
error[E0502]: cannot borrow `basket` as mutable because it is also borrowed as immutable
  --> examples/ownership.rs:17:13
   |
16 |     let first = &basket[0];
   |                  ------ immutable borrow occurs here
17 |     add_bag(&mut basket);
   |             ^^^^^^^^^^^ mutable borrow occurs here
18 |     println!("{first}");
   |                ----- immutable borrow later used here
```

Either many may read, or one may change, never both at once. Print `first` before you call `add_bag`.

## Where things go

The files in `examples/` are for practice. You can delete them later. The real shop looks like this. **Hover over a name** to see what it can contain. **Click it** to see the code.

- [`Cargo.toml`](#a-package-someone-else-made "Can contain: the name, version and packages. Not here: code or passwords.")
- [`src/`](#use-a-function-from-another-folder "Can contain: your Rust code. Not here: tests of the whole app, or passwords.")
  - [`src/main.rs`](#a-package-someone-else-made "Can contain: the main function that starts the app. Not here: every feature in one long file.")
  - [`src/lib.rs`](#one-file-one-module "Can contain: the list of modules that main.rs and the tests can use. Not here: the main function.")
  - [`src/money.rs`](#one-file-one-module "Can contain: how money is written. Not here: what the shop sells.")
  - [`src/basket.rs`](#a-folder-below "Can contain: items and the total, and the list of modules in the folder basket. Not here: printing or reading what the user typed.")
  - [`src/basket/`](#files-and-folders "Can contain: the modules inside basket. Not here: a module that has nothing to do with the basket.")
    - [`src/basket/prices.rs`](#a-folder-below "Can contain: what the shop sells and for how much. Not here: the discount.")
    - [`src/basket/discount.rs`](#a-folder-above "Can contain: the discount rule. Not here: the delivery price.")
- [`tests/basket.rs`](#write-a-test "Can contain: tests that use the shop from the outside. Not here: code the app needs.")
- [`examples/`](#install-it-and-run-the-first-file "Can contain: small programs to try things. Not here: code the app needs.")

Cargo also makes `Cargo.lock` and `target/`. Do not edit them.

## Use a function from another folder

Four rules explain almost everything:

1. **One file is one module.** A module is a named group of code.
2. **A module must be announced.** Rust does not read a file only because it exists. Another file must say `mod money;`.
3. **`pub` means public.** Without `pub`, code can be used only inside its own module and the modules below it.
4. **`::` goes one step deeper**, like `/` in a folder path.

### One file, one module

This turns 859 cents into `$8.59`:

**`shop/src/money.rs`**

```rust
pub fn format(cents: u32) -> String {
    format!("${}.{:02}", cents / 100, cents % 100)
}
```

`cents / 100` gives the whole dollars. `cents % 100` gives what is left. `{:02}` writes that with two digits.

`src/lib.rs` announces the modules of the project:

**`shop/src/lib.rs`**

```rust
pub mod basket;
pub mod money;
```

Now other code can use it:

```rust
use crate::money;

println!("{}", money::format(859));
```

| Part | Meaning |
|---|---|
| `use` | Make a name available in this file |
| `crate` | The top of this project, which is `src/lib.rs`. A **crate** is one Rust project or package |
| `::money` | The module `money`, announced there |
| `money::format` | The function `format` in it. It needs `pub` |

`mod` and `use` are not the same. `mod money;` says once that the file is part of the project. `use` makes a name shorter, in every file that needs it.

### A folder below

`basket.rs` announces two modules in the folder `src/basket/`, then uses them.

**`shop/src/basket.rs`**

```rust
pub mod discount;
mod prices;

pub struct Item {
    pub name: String,
    pub price: u32,
    pub quantity: u32,
}

pub fn parse(text: &str) -> Result<Item, String> {
    let (name, amount) = text
        .split_once(':')
        .ok_or(format!("write {text:?} as name:quantity, such as apple:3"))?;
    let price = prices::find(name).ok_or(format!("we do not sell {name:?}"))?;
    let quantity: u32 = amount
        .parse()
        .map_err(|error| format!("quantity of {name}: {error}"))?;
    if !(1..=1000).contains(&quantity) {
        return Err(format!("quantity of {name} must be from 1 to 1000"));
    }
    Ok(Item {
        name: name.to_string(),
        price,
        quantity,
    })
}

pub fn total(items: &[Item]) -> u32 {
    let mut total = 0;
    for item in items {
        total += item.price * item.quantity;
    }
    total -= discount::amount(items);
    if total >= 2000 { total } else { total + 499 }
}
```

**`shop/src/basket/prices.rs`**

```rust
pub fn find(name: &str) -> Option<u32> {
    match name {
        "apple" => Some(120),
        "bread" => Some(250),
        "milk" => Some(99),
        _ => None,
    }
}
```

- `mod prices;` in `src/basket.rs` loads `src/basket/prices.rs`. It is not `pub`, so only `basket` and the modules below it can use it.
- `pub mod discount;` is public, so `main.rs` can use it too.
- `prices::find(name)` needs no `use`, because `prices` was announced in the same file.
- The fields of `Item` have their own `pub`. Without it, `main.rs` could not read `item.price`.
- `"apple:3".split_once(':')` cuts the text in two at the first `:`.

### A folder above

`discount.rs` needs `Item` from the file above it, and `money` from the top.

**`shop/src/basket/discount.rs`**

```rust
use super::Item;
use crate::money;

const FOR_EACH_BREAD: u32 = 25;

pub fn amount(items: &[Item]) -> u32 {
    let mut breads = 0;
    for item in items {
        if item.name == "bread" {
            breads += item.quantity;
        }
    }
    breads * FOR_EACH_BREAD
}

pub fn rule() -> String {
    format!("{} off for each bread", money::format(FOR_EACH_BREAD))
}
```

| You write | Where Rust looks |
|---|---|
| `super::Item` | One module up, here `src/basket.rs`. Like `../` in a path |
| `crate::money` | From the top of the project, here `src/lib.rs`. It works the same in every file |
| `money::format` | In this file, after `use crate::money;` |

`const` is a value that never changes.

### Files and folders

The module `basket` is the file `src/basket.rs`. Modules inside it are in the folder with the same name, `src/basket/`. In older projects you may see `src/basket/mod.rs` in place of `src/basket.rs`. Both work. Do not use both for one module.

### A package someone else made

A receipt needs a number that is never the same twice. The package `uuid` makes one. Add it from the `shop` folder:

```sh
cargo add uuid --features v4
```

That adds a line to `Cargo.toml`. Yours may show a longer version number:

**`shop/Cargo.toml`**

```toml
[package]
name = "shop"
version = "0.1.0"
edition = "2024"

[dependencies]
uuid = { version = "1", features = ["v4"] }
```

`cargo new` writes edition 2024 for new projects. An edition is a version of the language rules, and 2021 also still works.

Now replace what is in `src/main.rs` with the program that puts it all together:

**`shop/src/main.rs`**

```rust
use std::env;
use std::process::ExitCode;

use shop::basket::{self, discount};
use shop::money;
use uuid::Uuid;

fn main() -> ExitCode {
    let words: Vec<String> = env::args().skip(1).collect();
    match receipt(&words) {
        Ok(text) => {
            println!("{text}");
            ExitCode::SUCCESS
        }
        Err(error) => {
            eprintln!("Error: {error}");
            ExitCode::FAILURE
        }
    }
}

fn receipt(words: &[String]) -> Result<String, String> {
    if words.is_empty() {
        return Err(String::from("write what to buy, such as: apple:3 bread:1"));
    }

    let mut items = Vec::new();
    for word in words {
        items.push(basket::parse(word)?);
    }

    let mut lines = vec![format!("Receipt {}", Uuid::new_v4())];
    for item in &items {
        let price = money::format(item.price * item.quantity);
        lines.push(format!("{} {} {price}", item.quantity, item.name));
    }
    let total = money::format(basket::total(&items));
    lines.push(format!("Total with delivery: {total}"));
    lines.push(discount::rule());
    Ok(lines.join("\n"))
}
```

- **In `main.rs`, your own code starts with `shop::`, not `crate::`.** `main.rs` and `lib.rs` are two crates. `shop` is the name in `Cargo.toml`. A `-` in the name becomes `_` in code.
- `use shop::basket::{self, discount};` takes two names at once: `basket` itself and `discount` in it.
- `uuid::Uuid` starts with the package name.
- `env::args().skip(1)` gives the words the user typed. The first one is the program itself, so it is skipped.
- `eprintln!` prints to the place for error messages.

```sh
cargo run apple:3 bread:1
```

```
Receipt 6d15bfd1-a753-47de-be20-2c3e33d586e8
3 apple $3.60
1 bread $2.50
Total with delivery: $10.84
$0.25 off for each bread
```

Your receipt number will be different. That is its job.

### Common mistakes

**`pub` is missing** in front of `fn format`:

```
error[E0603]: function `format` is private
  --> src/basket/discount.rs:17:45
   |
17 |     format!("{} off for each bread", money::format(FOR_EACH_BREAD))
   |                                             ^^^^^^ private function
   |
note: the function `format` is defined here
  --> src/money.rs:1:1
   |
 1 | fn format(cents: u32) -> String {
   | ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
```

Write `pub fn format`.

**The module was not announced.** `src/money.rs` exists, but `lib.rs` has no `pub mod money;`:

```
error[E0432]: unresolved import `crate::money`
 --> src/basket/discount.rs:2:5
  |
2 | use crate::money;
  |     ^^^^^^^-----
  |            |
  |            no `money` in the root
```

"The root" is `src/lib.rs`. Add `pub mod money;` there.

**The file has another name than the module.** `lib.rs` says `pub mod money;`, but the file is `src/cash.rs`:

```
error[E0583]: file not found for module `money`
 --> src/lib.rs:2:1
  |
2 | pub mod money;
  | ^^^^^^^^^^^^^^
  |
  = help: to create the module `money`, create file "src/money.rs" or "src/money/mod.rs"
  = note: if there is a `mod money` elsewhere in the crate already, import it with `use crate::...` instead
```

**`crate::` in `main.rs`:**

```
error[E0432]: unresolved import `crate::money`
 --> src/main.rs:5:5
  |
5 | use crate::money;
  |     ^^^^^^^-----
  |            |
  |            no `money` in the root
```

The message looks the same as above, but the file is `src/main.rs`. Write `use shop::money;`.

**The module is private.** `basket.rs` says `mod discount;`, and `main.rs` wants to use it:

```
error[E0603]: module `discount` is private
 --> src/main.rs:4:26
  |
4 | use shop::basket::{self, discount};
  |                          ^^^^^^^^ private module
  |
note: the module `discount` is defined here
 --> src/basket.rs:1:1
  |
1 | mod discount;
  | ^^^^^^^^^^^^
```

Write `pub mod discount;`.

**A field is private:**

```
error[E0616]: field `price` of struct `Item` is private
  --> src/main.rs:34:40
   |
34 |         let price = money::format(item.price * item.quantity);
   |                                        ^^^^^ private field
```

Write `pub price: u32` in the struct.

**The package is not in `Cargo.toml`:**

```
error[E0432]: unresolved import `uuid`
 --> src/main.rs:6:5
  |
6 | use uuid::Uuid;
  |     ^^^^ use of unresolved module or unlinked crate `uuid`
  |
  = help: if you wanted to use a crate named `uuid`, use `cargo add uuid` to add it to your `Cargo.toml`
```

Run the `cargo add` line. Here the package needs `--features v4` too.

## Errors

A function that can fail gives back a `Result`. It is either `Ok(value)` or `Err(error)`. The type `Result<Item, String>` means: an `Item` when it works, a text when it does not.

| You write | Meaning |
|---|---|
| `Ok(item)` | It worked, here is the value |
| `Err(text)` | It failed, here is why |
| `basket::parse(word)?` | If it worked, take the value. If not, stop this function and give the error to the one who called it |
| `.ok_or(text)` | Turn `None` into an error with this text |
| `.map_err(...)` | Change the error, here to add which item it was |
| `match result { Ok(...) => ..., Err(...) => ... }` | Decide yourself what to do in both cases |

`?` works only in a function that gives back a `Result` or an `Option`. That is why the shop has a function `receipt`, and `main` uses `match` on its answer.

Run `cargo run cheese:1`:

```
Error: we do not sell "cheese"
```

That is the text from `ok_or` in `basket.rs`. Now try `apple:x`:

```
Error: quantity of apple: invalid digit found in string
```

Your own words come first: which item. Then comes the reason from Rust, which could not turn `x` into a number.

A **panic** is different. It is a mistake in the code, and it stops the program. This is `basket[5]` in a list of three. The number in brackets will differ:

```
thread 'main' (550424) panicked at examples/values.rs:12:33:
index out of bounds: the len is 3 but the index is 5
```

`examples/values.rs:12:33` is the file, the line and the place in the line.

`.unwrap()` takes the value out and panics if there is an error. It is fine in tests. In a program, use `?` or `match`, so the user gets a clear message.

## Wait for slow things

A call to another computer can take a second. With **threads**, several can wait at the same time. Here `thread::sleep` plays the slow part.

**`shop/examples/waiting.rs`**

```rust
use std::thread;
use std::time::{Duration, Instant};

fn ask_shop(name: &str) -> String {
    thread::sleep(Duration::from_secs(1));
    format!("{name} has apples")
}

fn main() {
    let start = Instant::now();
    let mut waiting = Vec::new();
    for shop in ["North", "South", "West"] {
        waiting.push(thread::spawn(move || ask_shop(shop)));
    }
    for thread in waiting {
        let answer = thread.join().expect("a shop thread stopped");
        println!("{answer}");
    }
    println!("Seconds: {}", start.elapsed().as_secs());
}
```

```
North has apples
South has apples
West has apples
Seconds: 1
```

Three waits of one second took one second, because they ran at the same time.

- `thread::spawn` starts the work and does not wait for it.
- `move || ask_shop(shop)` is a small function without a name. `move` gives it its own `shop`.
- `join()` waits until that thread is done and gives you its answer.

Web servers often use `async` and `.await` with the package `tokio` for this. You do not need it yet.

## Write a test

A test is code that checks your code. Files in `tests/` use the project from the outside, so they start with `shop::`, like `main.rs`.

**`shop/tests/basket.rs`**

```rust
use shop::basket::{self, Item};

#[test]
fn total_adds_delivery() {
    let items = [Item {
        name: String::from("apple"),
        price: 120,
        quantity: 3,
    }];
    assert_eq!(basket::total(&items), 859);
}

#[test]
fn parse_refuses_unknown_item() {
    assert!(basket::parse("cheese:1").is_err());
}
```

`#[test]` marks a function as a test. `assert_eq!` fails when the two values differ. Three apples cost 360 and delivery is 499, so the total must be 859.

```sh
cargo test
```

Cargo prints a part for each file. Look for this one:

```
running 2 tests
test parse_refuses_unknown_item ... ok
test total_adds_delivery ... ok

test result: ok. 2 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.00s
```

`ok` after each name means it passed. The other parts say `running 0 tests`, and that is fine.

If the test expected 860, you would see:

```
thread 'total_adds_delivery' (550802) panicked at tests/basket.rs:10:5:
assertion `left == right` failed
  left: 859
 right: 860
```

`left` is the first value in `assert_eq!`, what the code gave. `right` is what you wanted.

`cargo clippy` looks for common mistakes and unclear code.

## Try it yourself

Answers are [at the end](#answers).

1. **Sell eggs** for 320 cents. Check: `cargo run eggs:2` shows a total of `$11.39`.
2. **Count the things.** Write a function in `basket.rs` that adds up all quantities, and show the number. Check: `cargo run apple:3 bread:1` shows `Things: 4`.
3. **Make a new module** `src/greeting.rs` that gives `Welcome, Sam` for the name `Sam`. Show it at the top of the receipt. Check: the first line is `Welcome, Sam`.
4. **Test free delivery.** Twenty apples cost 2400, so delivery is free. Check: `cargo test` passes. Then change `2400` to `2401` in the test: it must fail.

## If it does not work

Start with the first error. The later ones are often caused by it. `rustc --explain E0382` explains the error with that number.

| You see | What to do |
|---|---|
| `cargo: command not found` | Install Rust and open a new terminal |
| ``could not find `Cargo.toml` `` | You are in the wrong folder. Go to `shop` with `cd` |
| `linker not found` | Install the C build tools: Microsoft C++ Build Tools on Windows, `xcode-select --install` on a Mac, or `gcc` on Linux |
| ``no example target named `fist` `` | Check the file name in `examples/` |
| ``borrow of moved value: `basket` `` | See [Ownership](#ownership-who-has-the-value) |
| ``cannot borrow `basket` as mutable, as it is not declared as mutable`` | Write `let mut basket` |
| ``expected `;`, found keyword `let` `` | Add `;` at the end of the line above |
| ``mismatched types`` with ``expected `usize`, found `()` `` | Remove the `;` from the last line of the function |
| ``mismatched types`` with ``expected `u32`, found `&str` `` | A number is needed, but you gave text. Remove the quotes |
| ``cannot find function `println` in this scope`` | Add the `!`: `println!` |
| ``cannot find value `price` in this scope`` | The name does not exist here. Check the spelling, and make it with `let` first |
| `character literal may only contain one codepoint` | Text needs double quotes `"`, not `'` |
| ``non-exhaustive patterns: `Delivery::PickUp` not covered`` | Add a line for that case to `match` |
| ``the `?` operator can only be used in a function that returns `Result` or `Option` `` | Give the function a `Result`, or use `match` |
| ``warning: unused variable: `price` `` | Only a warning. Use the variable or remove it |

These messages are from Rust 1.100.1 on Linux. Other versions can word them differently.

**Next:** [Rust with real things](rust-real-things.md) uses the camera, files, the internet and more. To choose tools and publish your program, see [Rust app structure, stack and publishing](../languages/rust.md).

## Answers

**1. Sell eggs.** Add a line in `src/basket/prices.rs`, above `_ => None`:

```rust
"eggs" => Some(320),
```

Two boxes cost 640. With 499 for delivery, that is 1139.

**2. Count the things.** Add this to `src/basket.rs`:

```rust
pub fn count(items: &[Item]) -> u32 {
    let mut count = 0;
    for item in items {
        count += item.quantity;
    }
    count
}
```

In `src/main.rs`, before `Ok(lines.join("\n"))`:

```rust
lines.push(format!("Things: {}", basket::count(&items)));
```

**3. A new module.** Make `src/greeting.rs`:

```rust
pub fn for_name(name: &str) -> String {
    format!("Welcome, {name}")
}
```

Add `pub mod greeting;` to `src/lib.rs` and `use shop::greeting;` to `src/main.rs`. Then change the line that makes the list:

```rust
let mut lines = vec![
    greeting::for_name("Sam"),
    format!("Receipt {}", Uuid::new_v4()),
];
```

**4. Test free delivery.** Add this to `tests/basket.rs`:

```rust
#[test]
fn delivery_is_free_for_big_baskets() {
    let items = [Item {
        name: String::from("apple"),
        price: 120,
        quantity: 20,
    }];
    assert_eq!(basket::total(&items), 2400);
}
```
