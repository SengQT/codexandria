# Swift packages: GRDB, Vapor, Kingfisher and what else to use

A package is code someone else wrote that you can use in your app. Swift Package Manager installs them, and it comes with Swift and Xcode. This page says how to install packages, which one is useful for what, and how the main ones look in code.

**Just starting?** You need no package at all, because SwiftUI, SwiftData and `URLSession` are built in. The rest of this page is for looking things up later.

The examples on this page were run on Linux in December 2026. Kingfisher was not, because it needs a Mac.

## Install a package

**In Xcode:** choose **File > Add Package Dependencies**, paste the web address of the package, keep **Up to Next Major Version**, and press **Add Package**.

**Without Xcode:** write it in `Package.swift`. Each package goes in two places, once with its address and once in the target that uses it:

```swift
// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "Plants",
    dependencies: [
        .package(url: "https://github.com/apple/swift-argument-parser.git", from: "1.6.0"),
        .package(url: "https://github.com/apple/swift-algorithms.git", from: "1.2.1"),
    ],
    targets: [
        .executableTarget(
            name: "Plants",
            dependencies: [
                .product(name: "ArgumentParser", package: "swift-argument-parser"),
                .product(name: "Algorithms", package: "swift-algorithms"),
            ]
        )
    ]
)
```

The first line is not an ordinary comment. Swift reads the version from it, so keep it.

| You want to | Command |
|---|---|
| Start a program | `swift package init --type executable --name Plants` |
| Download the packages | `swift package resolve` |
| Build and run | `swift run` |
| Update within the allowed versions. `from: "1.6.0"` allows 1.7 but not 2 | `swift package update` |
| See what is installed | `swift package show-dependencies` |
| Remove a package | Delete both lines in `Package.swift` |

Installing needs internet. Save `Package.resolved`, which has the exact versions, in git.

## Which package for what

Each name is the owner and the project on GitHub.

### iPhone and Mac apps

| Package | Useful for | Skip it when |
|---|---|---|
| `groue/GRDB.swift` | A database with your own SQL | SwiftData is enough |
| `onevcat/Kingfisher` | Images from the web that stay on the phone | You show few images. `AsyncImage` is enough |
| `Alamofire/Alamofire` | Uploads, retries and many web calls | You have simple calls. `URLSession` is enough |
| `airbnb/lottie-spm` | Playing animations made in a design program | SwiftUI animations are enough |
| `firebase/firebase-ios-sdk` | Logins, data and messages without your own server | You have your own server |
| `RevenueCat/purchases-ios-spm` | Subscriptions | StoreKit is enough |
| `pointfreeco/swift-snapshot-testing` | Testing how a screen looks | You test only what the code does |

### Servers, tools and small jobs

| Package | Useful for | Skip it when |
|---|---|---|
| `vapor/vapor` | A web server or an API | Your team knows another server language |
| `apple/swift-argument-parser` | Options in a terminal tool | You read one value |
| `apple/swift-algorithms` | Extra functions for lists, such as pieces of 3 | A `for` loop is clear |
| `apple/swift-collections` | More kinds of lists, such as `OrderedDictionary` | `Array` and `Dictionary` are enough |
| `apple/swift-log` | Logs on a server | You build an iPhone app. Use `Logger` |

### Already on Apple systems

| You need | Use |
|---|---|
| Screens | SwiftUI |
| To save data | SwiftData |
| To call a web address | `URLSession` |
| JSON | `JSONDecoder` and `Codable` |
| Charts | Swift Charts |
| Maps | MapKit |
| Purchases | StoreKit |
| Tests | Swift Testing |

Apple's own parts cover a lot. Add a package when one of these cannot do the job.

## ArgumentParser and Algorithms

This uses the `Package.swift` above. Put it in `Sources/Plants/Water.swift`, and delete `main.swift` if there is one:

```swift
import Algorithms
import ArgumentParser

@main
struct Water: ParsableCommand {
    @Argument(help: "Names of the plants")
    var names: [String]

    @Option(help: "Days between watering")
    var days = 2

    func run() {
        for group in names.chunks(ofCount: 2) {
            print("Water \(group.joined(separator: " and ")) every \(days) days")
        }
    }
}
```

Run `swift run Plants Basil Mint Rosemary --days 3`:

```
Water Basil and Mint every 3 days
Water Rosemary every 3 days
```

`@main` marks the start of the program. It does not work in a file called `main.swift`. You also get `--help`.

## GRDB

Address: `https://github.com/groue/GRDB.swift`. Product: `GRDB`.

```swift
import GRDB

let database = try DatabaseQueue(path: "plants.sqlite")

try database.write { db in
    try db.execute(sql: "CREATE TABLE IF NOT EXISTS plant (id INTEGER PRIMARY KEY, name TEXT NOT NULL)")
    try db.execute(sql: "INSERT INTO plant (name) VALUES (?)", arguments: ["Basil"])
}

let names = try database.read { db in
    try String.fetchAll(db, sql: "SELECT name FROM plant")
}
print(names)
```

**Not like this:** `"... VALUES ('\(name)')"`. Someone can write SQL as the name. Use `?`.

## Vapor

Address: `https://github.com/vapor/vapor.git`. Product: `Vapor`.

```swift
import Vapor

struct Plant: Content {
    let id: Int
    let name: String
}

let app = try await Application.make(.detect())

app.get("plants", ":id") { request -> Plant in
    guard let id = request.parameters.get("id", as: Int.self) else {
        throw Abort(.badRequest)
    }
    return Plant(id: id, name: "Basil")
}

try await app.execute()
try await app.asyncShutdown()
```

Open `http://localhost:8080/plants/1`. `Content` means the type can be sent as JSON.

## Kingfisher

Address: `https://github.com/onevcat/Kingfisher.git`. Product: `Kingfisher`. This is a SwiftUI screen, so it needs a Mac:

```swift
import Kingfisher
import SwiftUI

struct PlantPhoto: View {
    let address: URL

    var body: some View {
        KFImage(address)
            .placeholder { ProgressView() }
            .resizable()
            .scaledToFit()
            .accessibilityLabel("Photo of the plant")
    }
}
```

## Before you install

- Check the owner in the web address. Copies with a similar name exist.
- Read which systems it works on. Many packages for iPhone do not work on Linux.

## Next

- [Build and publish a Swift app](../languages/swift.md).
