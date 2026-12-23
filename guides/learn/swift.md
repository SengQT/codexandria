# Learn Swift: types, functions, folders and imports

You will build one small project, a shopping list with prices. It starts as one file and ends as a project with folders, a test and code from another person. [Need the camera or the location instead?](swift-real-things.md)

- [1. The first file](#1-the-first-file)
- [2. How to read a line](#2-how-to-read-a-line)
- [3. Values and types](#3-values-and-types)
- [4. If, loops, functions and your own types](#4-if-loops-functions-and-your-own-types)
- [5. Where things go](#5-where-things-go)
- [6. Use a function from another folder](#6-use-a-function-from-another-folder)
- [7. Errors](#7-errors)
- [8. Waiting for slow things](#8-waiting-for-slow-things)
- [9. A test](#9-a-test)
- [10. Try it yourself](#10-try-it-yourself)
- [11. If it does not work](#11-if-it-does-not-work)
- [Answers](#answers)

## 1. The first file

Swift is the main language for iPhone, iPad and Mac apps. It also works for terminal tools and servers.

**Install it:**

- **Mac:** install Xcode from the Mac App Store and open it once. Swift is inside. You need Xcode for iPhone apps.
- **Windows and Linux:** follow the steps on swift.org/install. You can do everything on this page, but you cannot build iPhone apps.

Check it in a terminal:

```sh
swift --version
```

Make a folder called `first`, and in it a file called `hello.swift`:

**`first/hello.swift`**

```swift
let name = "Mina"
print("Hello, \(name)!")
```

Run it:

```sh
cd first
swift hello.swift
```

You see:

```text
Hello, Mina!
```

`swift` followed by a file name runs that one file. This is good for trying things. Bigger projects use folders, from step 5.

## 2. How to read a line

```swift
let name = "Mina"
```

| Part | What it means |
|---|---|
| `let` | Make a name for a value that never changes |
| `name` | The name you chose |
| `=` | Put the value on the right into the name on the left |
| `"Mina"` | Text. Text is always between `"` signs |

```swift
print("Hello, \(name)!")
```

| Part | What it means |
|---|---|
| `print` | A function that comes with Swift. It writes to the terminal |
| `(` and `)` | What is between them is given to the function |
| `"Hello, ` | The start of the text |
| `\(name)` | Put the value of `name` here |
| `!"` | An exclamation mark, then the end of the text |

There is no `;` at the end of a line. A new line is enough. Code that belongs together goes between `{` and `}`.

## 3. Values and types

A type says what kind of value something is. Swift often works it out from the value.

| Type | What it is | Example |
|---|---|---|
| `String` | Text | `"Corner shop"` |
| `Int` | A whole number | `2` |
| `Double` | A number with a decimal point | `1.25` |
| `Bool` | Yes or no | `true` |
| `[String]` | A list of texts, called an array | `["milk", "bread"]` |
| `[String: Double]` | Keys and values, called a dictionary | `["milk": 1.25]` |
| `String?` | Text, or nothing | `nil` |

Use `let` for a value that stays the same and `var` for a value that changes.

**`first/values.swift`**

```swift
let shop = "Corner shop"
var amount = 2
let price = 1.25
let isOpen = true
var items = ["milk", "bread"]
var prices = ["milk": 1.25, "bread": 2.4]
var note: String?

amount += 1
items.append("apples")
prices["apples"] = 3.1

print(shop, amount, isOpen)
print(items[0], items.count)
print(Double(amount) * price)
print(prices["milk"] ?? 0)
print(note ?? "no note")

note = "Bring a bag"
if let note {
    print(note)
}
```

Run `swift values.swift`. You see:

```text
Corner shop 3 true
milk 3
3.75
1.25
no note
Bring a bag
```

- `var note: String?` has a type after `:`. You can always write the type yourself.
- `items[0]` is the **first** item. Counting starts at 0.
- `items.append("apples")` adds to the end, and `items.count` is how many there are.
- `Double(amount) * price` turns the `Int` into a `Double` first. Swift does not mix the two for you.

### Nothing: `nil` and `?`

`nil` means "there is no value". Only a type with `?` can be `nil`. It is called an **optional**. Think of a box that may be empty: you must look inside before you use it.

| You write | What it does |
|---|---|
| `note ?? "no note"` | Use the value, or `"no note"` if there is none |
| `if let note { ... }` | Run the code only if there is a value. Inside, `note` is normal text |
| `guard let title = note else { return }` | Leave the function now if there is no value |
| `note!` | Take the value without looking. **The program stops if it is `nil`.** Avoid it |

A dictionary also gives an optional, because the key may not be there. That is why the code says `prices["milk"] ?? 0`.

## 4. If, loops, functions and your own types

**`first/flow.swift`**

```swift
enum Shelf {
    case food
    case cleaning
}

struct Item {
    let name: String
    let cents: Int
    let shelf: Shelf
    var amount = 1

    var total: Int {
        cents * amount
    }

    mutating func addOne() {
        amount += 1
    }
}

func label(for item: Item) -> String {
    switch item.shelf {
    case .food: "\(item.name) (food)"
    case .cleaning: "\(item.name) (cleaning)"
    }
}

func sum(of items: [Item]) -> Int {
    var result = 0
    for item in items {
        result += item.total
    }
    return result
}

var milk = Item(name: "Milk", cents: 125, shelf: .food)
let soap = Item(name: "Soap", cents: 240, shelf: .cleaning, amount: 2)
milk.addOne()

for item in [milk, soap] {
    print(label(for: item), item.total)
}

let cents = sum(of: [milk, soap])
if cents > 500 {
    print("Over 5.00: \(cents) cents")
} else {
    print("Under 5.00: \(cents) cents")
}

for number in 1...3 {
    print("Bag \(number)")
}

var left = 3
while left > 0 {
    left -= 1
}
print("Bags left: \(left)")
```

Run `swift flow.swift`. You see:

```text
Milk (food) 250
Soap (cleaning) 480
Over 5.00: 730 cents
Bag 1
Bag 2
Bag 3
Bags left: 0
```

Prices are in cents, as whole numbers. A `Double` cannot hold every decimal exactly, so it is a poor choice for money.

### Your own types

- **`struct`** groups values that belong together. `Item` has a name, a price, a shelf and an amount. `Item(name: "Milk", cents: 125, shelf: .food)` makes one.
- `var amount = 1` has a start value, so you may leave it out when you make an `Item`.
- `total` has no `=`. It is worked out each time you ask for it.
- **`mutating`** is needed for a function that changes the struct it belongs to.
- **`enum`** is a list of all the choices. A `Shelf` is `.food` or `.cleaning` and nothing else. The compiler tells you when you forget one.

A struct is **copied** when you give it to something else. A `class` is **shared**: everyone who holds it sees the same change. Start with a struct. Use a class when several screens must share one thing.

### A function

```swift
func sum(of items: [Item]) -> Int {
```

| Part | What it means |
|---|---|
| `func` | Here starts a function |
| `sum` | Its name |
| `of` | The word you write when you **call** it: `sum(of: ...)` |
| `items` | The name you use **inside** the function |
| `[Item]` | What goes in: a list of items |
| `-> Int` | What comes out: a whole number |

`return` gives the answer back. If a function holds one expression only, you may leave `return` out, as in `total`. In `func remove(_ name: String)`, the `_` means that you call it without a word: `remove("Milk")`.

### If and loops

- `if` runs code when something is true, `else` when it is not. Compare with `==`, `!=`, `<`, `>`, `<=` and `>=`.
- `switch` looks at a value and picks one case. It must cover all of them.
- `for item in items` does something for every item. `1...3` is 1, 2 and 3. `0..<3` is 0, 1 and 2.
- `while` repeats as long as something is true.

## 5. Where things go

A bigger project is called a **package**. The file `Package.swift` describes it, and folders hold the code. Each folder directly inside `Sources` is a **target**: a group of files that are built together. For other files, a target is also called a **module**. You use that word in `import`.

**Hover over a name** to see what it can contain. **Click** it to see the file.

- [`Shopping/`](#5-where-things-go "Can contain: Package.swift and the folders Sources and Tests. Not here: loose Swift files.")
  - [`Package.swift`](#packageswift "Can contain: the targets and the packages you use. Not here: code of your program.")
  - [`Sources/ShoppingKit/`](#the-part-that-knows-things-shoppingkit "Can contain: code that knows about items and prices. Not here: print or the start of the program.")
    - [`Storage/`](#the-part-that-knows-things-shoppingkit "Can contain: code that reads and writes files. Not here: rules about prices.")
    - [`Prices/`](#8-waiting-for-slow-things "Can contain: code that looks up a price. Not here: the list itself.")
  - [`Sources/ShopApp/`](#the-part-that-runs-shopapp "Can contain: the code marked @main that starts the program. Not here: rules about prices.")
    - [`Output/`](#the-part-that-runs-shopapp "Can contain: how things look in the terminal. Not here: code that saves data.")
  - [`Tests/ShoppingKitTests/`](#9-a-test "Can contain: code that checks your code. Not here: code the program needs to run.")

An iPhone app made in Xcode has one main target with folders such as `Views`, `Models` and `Services`. [See that layout](../languages/swift.md#folders). The rules below are the same there.

Why two targets? `ShoppingKit` holds the rules and `ShopApp` shows them. The test can check the rules without starting the program, and an iPhone app could use the same `ShoppingKit` later.

### Package.swift

Make the folder `Shopping`, with this file in it:

**`Shopping/Package.swift`**

```swift
// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "Shopping",
    platforms: [.macOS(.v13)],
    targets: [
        .target(name: "ShoppingKit"),
        .executableTarget(name: "ShopApp", dependencies: ["ShoppingKit"]),
        .testTarget(name: "ShoppingKitTests", dependencies: ["ShoppingKit"]),
    ]
)
```

- The first line looks like a remark, but it is needed. It names the oldest Swift version that can build this package.
- `platforms` is for Macs. It says macOS 13 or newer. Windows and Linux ignore it.
- `target` is code for others to use, `executableTarget` is a program that runs, and `testTarget` holds tests.
- `name: "ShoppingKit"` must be the same as the folder name in `Sources`.
- `dependencies: ["ShoppingKit"]` allows this target to import `ShoppingKit`.

### The part that knows things: ShoppingKit

**`Shopping/Sources/ShoppingKit/Item.swift`**

```swift
public struct Item: Codable, Equatable, Sendable {
    public let name: String
    public let cents: Int

    public init(name: String, cents: Int) {
        self.name = name
        self.cents = cents
    }
}
```

**`Shopping/Sources/ShoppingKit/ShoppingList.swift`**

```swift
public enum ShoppingError: Error, Equatable {
    case emptyName
    case priceBelowZero
}

public struct ShoppingList: Sendable {
    public private(set) var items: [Item] = []

    public init(items: [Item] = []) {
        self.items = items
    }

    public var total: Int {
        var result = 0
        for item in items {
            result += item.cents
        }
        return result
    }

    public mutating func add(_ item: Item) throws {
        guard !item.name.isEmpty else { throw ShoppingError.emptyName }
        guard item.cents >= 0 else { throw ShoppingError.priceBelowZero }
        items.append(item)
    }
}
```

**`Shopping/Sources/ShoppingKit/Storage/ListFile.swift`**

```swift
import Foundation

public struct ListFile {
    let url: URL

    public init(path: String) {
        url = URL(filePath: path)
    }

    public func load() throws -> ShoppingList {
        let data = try Data(contentsOf: url)
        return ShoppingList(items: try JSONDecoder().decode([Item].self, from: data))
    }

    public func save(_ list: ShoppingList) throws {
        let data = try JSONEncoder().encode(list.items)
        try data.write(to: url, options: .atomic)
    }
}
```

**`Shopping/Sources/ShoppingKit/Prices/PriceChecker.swift`**

```swift
public struct PriceChecker: Sendable {
    public init() {}

    public func currentCents(for name: String) async throws -> Int? {
        try await Task.sleep(for: .seconds(1))
        return ["Milk": 125, "Soap": 240][name]
    }
}
```

- `Codable` lets Swift turn an `Item` into JSON text and back. `Equatable` lets you compare two with `==`. `Sendable` says it is safe to pass to code that runs at the same time.
- `init` is the function that makes a new one. `self.name` is the name in the struct, and `name` alone is the value you were given.
- `private(set)` means that everyone can read `items`, but only this struct can change it.

### The part that runs: ShopApp

**`Shopping/Sources/ShopApp/Output/Receipt.swift`**

```swift
import Foundation
import ShoppingKit

func receipt(for list: ShoppingList) -> String {
    var lines: [String] = []
    for item in list.items {
        lines.append("\(item.name): \(money(item.cents))")
    }
    lines.append("Total: \(money(list.total))")
    return lines.joined(separator: "\n")
}

private func money(_ cents: Int) -> String {
    String(format: "%.2f", Double(cents) / 100)
}
```

**`Shopping/Sources/ShopApp/ShopApp.swift`**

```swift
import ShoppingKit

@main
struct ShopApp {
    static func main() async throws {
        let checker = PriceChecker()
        var list = ShoppingList()

        for name in ["Milk", "Soap", "Unicorn"] {
            guard let cents = try await checker.currentCents(for: name) else {
                print("No price for \(name)")
                continue
            }
            try list.add(Item(name: name, cents: cents))
        }

        do {
            try list.add(Item(name: "", cents: 100))
        } catch ShoppingError.emptyName {
            print("An item needs a name")
        }

        print(receipt(for: list))

        let file = ListFile(path: "shopping.json")
        try file.save(list)
        print("Loaded \(try file.load().items.count) items from the file")
    }
}
```

`@main` marks where the program starts. A program has only one.

Run it from the `Shopping` folder:

```sh
swift run
```

After the build messages and a three second wait, you see:

```text
No price for Unicorn
An item needs a name
Milk: 1.25
Soap: 2.40
Total: 3.65
Loaded 2 items from the file
```

It also makes a file, `shopping.json`, in the folder where you ran it. Swift puts what it builds in `.build`. Keep `.build` out of git.

## 6. Use a function from another folder

In Swift the question is not "which folder?" but **"which target?"**

| Where the other file is | What you write | What the other code needs |
|---|---|---|
| Same folder | Nothing | Nothing |
| A folder below or above, same target | Nothing | Nothing |
| Another target | `import ShoppingKit` | `public` |
| A package from someone else | `import Algorithms` | It is already `public` |

### Same target: a folder below, a folder above

`ShopApp.swift` uses the function `receipt`, which is one folder down, in `Output/Receipt.swift`:

```swift
print(receipt(for: list))
```

There is **no import** for it. Swift builds all files of a target together, as if they were one. So a file always sees the others, in any folder below or above. Inside a target, folders are only there to keep it tidy for you.

This has one result: two files in one target cannot have the same file name, even in different folders.

### Another target

`ShoppingList` is in `Sources/ShoppingKit`, and `ShopApp` is another target. Three things connect them.

**1. `Package.swift` allows it:**

```swift
.executableTarget(name: "ShopApp", dependencies: ["ShoppingKit"]),
```

**2. The other code is `public`** (`Sources/ShoppingKit/ShoppingList.swift`):

```swift
public mutating func add(_ item: Item) throws {
```

**3. Your file imports it** (`Sources/ShopApp/ShopApp.swift`):

```swift
import ShoppingKit
```

| Part | What it means |
|---|---|
| `import` | I want to use code from another target |
| `ShoppingKit` | The name of the **target**. No quotes, no path, no `.swift` |

You import the whole target, never one file. Do this in every file that uses it. `Receipt.swift` has the line too.

### Who can see what

| Word in front | Who can use it |
|---|---|
| `private` | Only the code around it, in the same file |
| nothing | Every file in the same target. The full name is `internal` |
| `public` | Also other targets that import this one |

`money` in `Receipt.swift` is `private`, because only the receipt needs it. Keep things as closed as you can, and open them when someone needs them.

**A `public struct` needs a `public init`.** Swift writes an `init` for you, but that one is only for the same target. This is why `Item.swift` has its own.

### A package from someone else

Swift Algorithms is a package by Apple with extra functions for lists. Make a second folder, `Bags`:

**`Bags/Package.swift`**

```swift
// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "Bags",
    dependencies: [
        .package(url: "https://github.com/apple/swift-algorithms.git", from: "1.2.1"),
    ],
    targets: [
        .executableTarget(
            name: "Bags",
            dependencies: [.product(name: "Algorithms", package: "swift-algorithms")]
        ),
    ]
)
```

**`Bags/Sources/Bags/main.swift`**

```swift
import Algorithms

let items = ["Milk", "Soap", "Milk", "Bread"]

for item in items.uniqued() {
    print(item)
}
```

Run `swift run` in the `Bags` folder. The first time, it downloads the package. You see each item once:

```text
Milk
Soap
Bread
```

- `url` is where the package lives. `from: "1.2.1"` means that version or newer, but not version 2.
- `package: "swift-algorithms"` is the last part of the address. `Algorithms` is the name you import. They are often different, so look in the package's README.
- Without `Package.swift`, in an Xcode app, choose **File > Add Package Dependencies** and paste the address.
- `Package.resolved` appears next to `Package.swift`. It remembers the exact versions. Keep it in git for a program.

A file called `main.swift` starts at its first line, so it needs no `@main`. Use one or the other.

### Common mistakes

| The message | What is wrong | Fix |
|---|---|---|
| `cannot find 'Item' in scope` | The `import` line is missing | Add `import ShoppingKit` at the top of this file |
| `cannot find 'PriceChecker' in scope`, but the import is there | It is not `public` | Write `public` in front of the struct, its `init` and the functions you need |
| `missing argument for parameter 'from' in call` | `Item` has no `public init` | Add one, as in `Item.swift`. For a struct without `Codable` the text is different |
| `no such module 'ShoppingKit'` | `Package.swift` does not allow it | Add `dependencies: ["ShoppingKit"]` to the target that imports |
| `'money' is inaccessible due to 'private' protection level` | You use a `private` function from another file | Remove `private`, if others should use it |
| `cyclic dependency declaration found: ShopApp -> ShoppingKit -> ShopApp` | Two targets need each other | Let only one of them import the other. Move shared code into the one that is imported |
| `filename "Item.swift" used twice` | Two files in one target have the same name | Rename one |

## 7. Errors

A function that can fail says `throws`. You must write `try` when you call it, so everyone can see where things can go wrong.

`ShoppingList.swift` makes its own errors:

```swift
public enum ShoppingError: Error, Equatable {
    case emptyName
    case priceBelowZero
}
```

`throw` stops the function and sends the error to whoever called it:

```swift
guard !item.name.isEmpty else { throw ShoppingError.emptyName }
```

`guard` reads as "make sure that this is true, or else leave". `!` in front means "not".

`ShopApp.swift` catches it:

```swift
do {
    try list.add(Item(name: "", cents: 100))
} catch ShoppingError.emptyName {
    print("An item needs a name")
}
```

Swift runs the code in `do`. If it throws `emptyName`, it jumps to `catch`. Any other error goes on to the caller. That is allowed here because `main` says `throws`.

If nobody catches an error, the program stops with a message like this one, for a file that is not there:

```text
Fatal error: Error raised at top level: Error Domain=NSCocoaErrorDomain Code=260 "The file doesn’t exist."
```

Read the part between the quotes first. Catch an error only when you can do something useful, such as telling the user.

## 8. Waiting for slow things

A web page or a big file takes time. Code marked `async` can wait without blocking the rest of the program, so an app does not freeze.

```swift
guard let cents = try await checker.currentCents(for: name) else {
```

- `async` in the function says "I may need to wait".
- `await` at the call says "wait here for the answer".
- With both words, `try` comes first.

`PriceChecker` waits one second with `Task.sleep` and then gives a price. It only plays a slow server. [A real call to a server](swift-real-things.md#web-api) looks the same from the outside.

You can use `await` only inside an `async` function. In an app, a button is not `async`, so you start a `Task`:

```swift
Button("Load") {
    Task { await load() }
}
```

## 9. A test

A test is code that runs your code and checks the answer. It goes in `Tests`, in a folder named after the target.

**`Shopping/Tests/ShoppingKitTests/ShoppingListTests.swift`**

```swift
import Testing
import ShoppingKit

struct ShoppingListTests {
    @Test func addsUpThePrices() throws {
        var list = ShoppingList()
        try list.add(Item(name: "Milk", cents: 125))
        try list.add(Item(name: "Soap", cents: 240))
        #expect(list.total == 365)
    }

    @Test func refusesAnEmptyName() {
        var list = ShoppingList()
        #expect(throws: ShoppingError.emptyName) {
            try list.add(Item(name: "", cents: 100))
        }
        #expect(list.items.isEmpty)
    }
}
```

`@Test` marks a test. `#expect` checks that something is true. The test sees only what is `public`. To test the rest too, write `@testable import ShoppingKit`.

```sh
swift test
```

Near the end you see:

```text
✔ Test addsUpThePrices() passed after 0.001 seconds.
✔ Test refusesAnEmptyName() passed after 0.002 seconds.
✔ Suite ShoppingListTests passed after 0.003 seconds.
✔ Test run with 2 tests in 1 suite passed after 0.003 seconds.
```

Above it there may be a line that says `Executed 0 tests`. That is an older kind of test, which this project does not have.

Change `365` to `300` and run it again. This is what a failing test looks like:

```text
✘ Test addsUpThePrices() recorded an issue at ShoppingListTests.swift:9:9: Expectation failed: list.total == 300
```

It gives the file and the line (9). Change it back to `365`.

## 10. Try it yourself

1. **A new shelf.** In `first/flow.swift`, add `case drinks` to `Shelf`. Run it, read the error and fix it. *Check:* the program prints the same as before.
2. **The cheapest item.** Make `Sources/ShopApp/Output/Cheapest.swift` with a function that takes a `ShoppingList` and gives back the cheapest `Item`, or `nil` for an empty list. Print its name after the receipt. *Check:* you see `Cheapest: Milk`.
3. **Remove an item.** Give `ShoppingList` a function `remove(named:)` and write a test for it. *Check:* `swift test` says `3 tests` and `passed`.
4. **A highest price.** Refuse a price over 100.00 with a new error, and write a test. *Check:* the test passes, and it fails when you take the new rule out.

[Answers](#answers)

## 11. If it does not work

Start with the **first** error. Later ones are often caused by it. `ShopApp.swift:14:13` means line 14, character 13.

| The message | What is wrong | Fix |
|---|---|---|
| `cannot find 'nmae' in scope` | A typing mistake, or the name does not exist here | Check the spelling. Capital letters count |
| `cannot assign to value: 'amount' is a 'let' constant` | `let` never changes | Use `var` |
| `cannot convert value of type 'String' to specified type 'Int'` | Text where a number must be | Remove the quotes, or use `Int("2")`, which gives an optional |
| `binary operator '*' cannot be applied to operands of type 'Int' and 'Double'` | Two kinds of numbers | Write `Double(amount) * price` |
| `value of optional type 'String?' must be unwrapped` | The value can be `nil` | Use `if let` or `??` |
| `Unexpectedly found nil while unwrapping an Optional value` | You used `!` and there was nothing | Use `if let` instead of `!` |
| `Index out of range` | You asked for an item that is not in the list | Check `items.count` first |
| `unterminated string literal` | A `"` is missing | Close the text |
| `switch must be exhaustive` | A case is missing | Add it |
| `call can throw but is not marked with 'try'` | The function can fail | Write `try` in front, and catch the error or mark your function `throws` |
| `expression is 'async' but is not marked with 'await'` | The function can wait | Write `await` in front |

For messages about imports, see [Common mistakes](#common-mistakes).

All programs on this page were run with Swift 6.4.4 on Linux. They were not run on a Mac or on Windows.

**Next:** [Swift with real things: camera, files and more](swift-real-things.md), or [how to structure and publish a Swift app](../languages/swift.md).

## Answers

**1.** The error is `switch must be exhaustive`. Add the case to `label`:

```swift
case .drinks: "\(item.name) (drinks)"
```

**2.** `Cheapest.swift`:

```swift
import ShoppingKit

func cheapest(in list: ShoppingList) -> Item? {
    list.items.min { $0.cents < $1.cents }
}
```

`$0` and `$1` are the two items being compared. In `ShopApp.swift`, after the receipt:

```swift
if let item = cheapest(in: list) {
    print("Cheapest: \(item.name)")
}
```

`Cheapest.swift` needs `import ShoppingKit`, but `ShopApp.swift` needs no new import, because both are in the target `ShopApp`.

**3.** In `ShoppingList`:

```swift
public mutating func remove(named name: String) {
    items.removeAll { $0.name == name }
}
```

In `ShoppingListTests`:

```swift
@Test func removesAnItem() throws {
    var list = ShoppingList()
    try list.add(Item(name: "Milk", cents: 125))
    list.remove(named: "Milk")
    #expect(list.items.isEmpty)
}
```

**4.** Add `case priceTooHigh` to `ShoppingError`, and this line to `add`:

```swift
guard item.cents <= 10_000 else { throw ShoppingError.priceTooHigh }
```

The `_` in `10_000` only makes the number easier to read. The test:

```swift
@Test func refusesAPriceOverTheLimit() {
    var list = ShoppingList()
    #expect(throws: ShoppingError.priceTooHigh) {
        try list.add(Item(name: "Gold", cents: 10_001))
    }
}
```
