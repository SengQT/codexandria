# Swift app structure, stack and publishing

This is how to build an app in Swift, from the first file to a published app. It shows which tools to use, how the folders are structured and where to publish. The main example is an iPhone app. [Which package to use for what](../packages/swift.md). [Pick another language](../structure-a-web-app.md#pick-a-language)

## What you can make

| You want to make | Recommended stack | What you need | Where to publish |
|---|---|---|---|
| An iPhone or iPad app | SwiftUI and SwiftData | A Mac with Xcode; an Apple Account; the Apple Developer Program (99 USD a year) to publish | App Store |
| A Mac app | SwiftUI and SwiftData | A Mac with Xcode; the Apple Developer Program (99 USD a year) | Mac App Store |
| A web server or API | Vapor and PostgreSQL | A Mac or Linux computer, Swift, Docker, a GitHub account and a host account | Render |

## Recommended stack

This is for an iPhone app. **Hover over a name** to see what it does.

- [Xcode](#recommended-stack "Does: writes, runs, tests and uploads Apple apps. It includes an iPhone simulator."): you need it to build for iPhone, and it is free.
- [SwiftUI](#recommended-stack "Write: screens, buttons and lists. The same style works on iPhone, iPad and Mac."): the simplest way to start a new Apple app.
- [SwiftData](#recommended-stack "Write: which data to keep on the device. Needs iOS 17 or later."): little code for saving data.
- [Swift Testing](#recommended-stack "Write: checks for your code. It comes with Xcode."): nothing extra to install.
- [TestFlight](#recommended-stack "Does: sends a test version to other people before the App Store."): Apple's own way to test with real users.

## Folders

**Hover over a name** to see what it can contain and what does not belong there. **Click** it to see an example.

- [`MyApp/`](#myapp "Can contain: your Swift code and images. Not here: tests or passwords.")
  - [`MyApp/MyAppApp.swift`](#myappmyappappswift "Can contain: the code marked @main that starts the app. Not here: features; keep it short.")
  - [`MyApp/Views/`](#myappviews "Can contain: screens and parts of screens. Not here: code that saves data.")
  - [`MyApp/Models/`](#myappmodels "Can contain: your data, such as User or Post. Not here: buttons or screens.")
  - [`MyApp/Services/`](#myappservices "Can contain: code that saves data or calls a server. Not here: buttons or screens.")
  - [`MyApp/Assets.xcassets`](#myappassetsxcassets "Can contain: images, colours and the app icon. Not here: Swift code.")
- [`MyAppTests/`](#myapptests "Can contain: code that checks your code. Not here: code the app needs to run.")
- [`MyApp.xcodeproj`](#myappxcodeproj "Can contain: project settings; Xcode writes it. Not here: your own edits by hand.")
- [`.gitignore`](../files/gitignore.md "Can contain: names of files git must skip. Not here: the secrets themselves.")

## What goes where

| Name | Can contain | Does not belong |
|---|---|---|
| `MyApp/` | Your Swift code and images | Tests or passwords |
| `MyApp/MyAppApp.swift` | The code marked @main that starts the app | Features; keep it short |
| `MyApp/Views/` | Screens and parts of screens | Code that saves data |
| `MyApp/Models/` | Your data, such as User or Post | Buttons or screens |
| `MyApp/Services/` | Code that saves data or calls a server | Buttons or screens |
| `MyApp/Assets.xcassets` | Images, colours and the app icon | Swift code |
| `MyAppTests/` | Code that checks your code | Code the app needs to run |
| `MyApp.xcodeproj` | Project settings; Xcode writes it | Your own edits by hand |
| `.gitignore` | Names of files git must skip | The secrets themselves |

## Examples

### `MyApp/`

Your Swift code and images.

- `MyAppApp.swift`: starts the app
- `Views/NotesView.swift`: a screen
- `Models/Note.swift`: what a note is
- `Services/NoteStore.swift`: keeps the notes

In new Xcode projects, a file you put in this folder joins the app by itself.

**Not like this:** test files in here. They go in `MyAppTests/`.

### `MyApp/MyAppApp.swift`

Starts the app and shows the first screen.

```swift
import SwiftUI

@main
struct MyAppApp: App {
    @State private var store = NoteStore()

    var body: some Scene {
        WindowGroup {
            NotesView(store: store)
        }
    }
}
```

An app has only one `@main`.

**Not like this:** lists and buttons in this file. Put them in `Views/`.

### `MyApp/Views/`

What people see.

- `NotesView.swift`: the screen with all notes
- `NoteRow.swift`: one note, used many times

`NotesView.swift`:

```swift
import SwiftUI

struct NotesView: View {
    let store: NoteStore
    @State private var text = ""

    var body: some View {
        List {
            HStack {
                TextField("New note", text: $text)
                Button("Add") {
                    store.add(text)
                    text = ""
                }
                .disabled(text.isEmpty)
            }
            ForEach(store.notes) { note in
                Text(note.text)
            }
        }
    }
}

#Preview {
    NotesView(store: NoteStore())
}
```

`#Preview` shows the screen inside Xcode.

**Not like this:** code that calls a server inside `body`. Put it in `Services/` and call it from the view.

### `MyApp/Models/`

What your data looks like.

- `Note.swift`: one note
- `User.swift`: one user

`Note.swift`:

```swift
import Foundation

struct Note: Identifiable {
    let id = UUID()
    let text: String
}
```

`Identifiable` gives each note its own `id`, so a list can tell two notes apart.

**Not like this:** `import SwiftUI` and a `Button` in here. Those go in `Views/`.

### `MyApp/Services/`

Code that keeps data or calls a server.

- `NoteStore.swift`: the notes
- `NoteAPI.swift`: calls your server

`NoteStore.swift`:

```swift
import Observation

@Observable
final class NoteStore {
    private(set) var notes: [Note] = []

    func add(_ text: String) {
        notes.append(Note(text: text))
    }
}
```

`@Observable` updates the screen when `notes` changes. It needs iOS 17 or later. This store forgets the notes when the app closes. Use SwiftData to keep them.

**Not like this:** a `Text` or a colour in here. Those go in `Views/`.

### `MyApp/Assets.xcassets`

Images, colours and the app icon. Click it in Xcode and drag files in.

- `AppIcon`: the app icon
- `AccentColor`: the main colour of buttons
- `Logo`: an image you added

Use an image by its name, without `.png`:

```swift
Image("Logo")
```

**Not like this:** `Image("Logo.png")`. The name in Xcode is `Logo`, so nothing shows.

### `MyAppTests/`

Code that checks your code. Press Command-U to run it.

`NoteStoreTests.swift`:

```swift
import Testing
@testable import MyApp

@MainActor
struct NoteStoreTests {
    @Test func addsANote() {
        let store = NoteStore()
        store.add("Buy milk")
        #expect(store.notes.first?.text == "Buy milk")
    }
}
```

**Not like this:** a function the app needs. The app cannot use code from the tests, so put it in `MyApp/`.

### `MyApp.xcodeproj`

The project settings. Open this to open the project. Xcode writes it, and it belongs in git.

**Add a package by menu:**

1. Choose **File > Add Package Dependencies**.
2. Paste the package's web address, such as `https://github.com/groue/GRDB.swift`.
3. Pick a version rule and press **Add Package**.
4. Write `import GRDB` at the top of the file that uses it.

| Version rule | You get |
|---|---|
| Up to Next Major Version | New features and fixes, but not the next big version. Choose this one |
| Up to Next Minor Version | Mostly fixes |
| Exact Version | Only that version |
| Branch | The newest code, which can break at any time |

A project without Xcode's project file, such as a server, lists packages by hand in `Package.swift`. The address comes first, then the version:

```swift
.package(url: "https://github.com/groue/GRDB.swift", from: "7.12.1")
```

`from:` means that version or newer, but not the next big one.

| You need | Use |
|---|---|
| Save data | SwiftData, which is built in |
| Save data with SQL | `groue/GRDB.swift` |
| Call a server | `URLSession`, which is built in |
| Load images from the web and keep copies | `onevcat/Kingfisher` |
| Test how a screen looks | `pointfreeco/swift-snapshot-testing` |

**Not like this:** editing `project.pbxproj` inside it by hand. One wrong character can stop the project from opening.

### Passwords and keys

**A phone app cannot keep a secret from its users.** Anyone can take the app apart and read what is inside. Keep secret keys on your own server, and let the app ask the server.

- **A user's login token:** save it in the Keychain, which is built in and encrypted.
- **Settings such as a theme:** `UserDefaults` is fine. It is not a safe place for passwords.

**Not like this:** `let apiSecret = "..."` in a Swift file, or a secret in `Info.plist`.

## Rules and habits

Xcode makes the app folder, the assets and the project file. `Views`, `Models` and `Services` are habits. You need a Mac with Xcode.

## Start it

1. Install Xcode from the Mac App Store and open it once, so it can finish setting up.
2. Choose **Create New Project**, then **iOS** and **App**.
3. Name it `MyApp`, choose **SwiftUI**, and use an organisation identifier such as `com.yourname`.
4. Choose an iPhone simulator at the top and press **Run** (`Cmd+R`).

To use your own iPhone, choose your Apple Account under **Signing & Capabilities**. This is free for testing on your own devices, but the app stops working after a few days and you must install it again.

To open the project from the terminal:

```sh
open MyApp.xcodeproj
```

## Get it ready

Run the tests in Xcode with `Cmd+U`.

**Xcode version:** uploads must be built with Xcode 26 or later and an iOS 26 SDK or later. From April 2027, Apple will need the iOS 27 SDK, and apps must target iOS 15 or later (checked December 2026). The newest Xcode is the safe choice.

**Version:** raise the **Build** number for every upload.

**Secrets:** people can find keys inside an app. Keep secret keys on a server. Save a user's login token in the Keychain.

Before you publish, check that:

- [ ] the app works on a real iPhone, also without internet
- [ ] it explains why it asks for the camera, location or other permissions
- [ ] there is a privacy policy on a web page and a link to it inside the app
- [ ] if people can make an account, they can also delete it in the app
- [ ] you have an icon, screenshots and a description
- [ ] there is no test text, broken link or empty screen

## Publish it

### An iPhone or iPad app on the App Store

The Apple Developer Program costs 99 USD a year (checked December 2026; check the price in your country).

1. Join at developer.apple.com/programs. Apple checks who you are. You need two-factor sign-in on your Apple Account.
2. In App Store Connect, choose **New App** and pick your bundle ID.
3. In Xcode, choose **Any iOS Device** at the top, then **Product** and **Archive**.
4. Choose **Distribute App**, then **App Store Connect**. Xcode can handle the signing for you.
5. Try the build with TestFlight. Your own team can have up to 100 testers.
6. In App Store Connect, add the description, screenshots, price, privacy details and age rating.
7. To sell in the European Union, also answer the question about trader status.
8. If the app needs a login, give Apple a test account.
9. Choose the build and send it for review. Leave time for questions and fixes.

If Apple says no, read the rule it names, fix the problem and send the app again.

### A Mac app

Use the same steps and choose **Any Mac** in step 3. The Mac App Store needs the **App Sandbox** turned on.

You can also give people the app from your own website. Then sign it with a **Developer ID** and let Apple check it, which is called notarising. That uses the same yearly membership.

### A web server on Render

1. Make a Vapor project. It comes with a `Dockerfile`.
2. Make it listen on `0.0.0.0` and on the port in the `PORT` environment variable.
3. Put the code on GitHub.
4. In Render, create a **Web Service** from the project and choose Docker.
5. Add secrets in Render's environment settings.

There is a free plan that sleeps after 15 minutes without visitors. Check the current price of the paid plans.

## If it does not work

- **`Signing for "MyApp" requires a development team`:** choose your account under **Signing & Capabilities**.
- **The bundle identifier is not available:** someone uses it already. Choose another one, such as `com.yourname.myapp2`.
- **Archive is grey in the menu:** choose **Any iOS Device** instead of a simulator.
- **The upload does not show in App Store Connect:** wait for it to be processed, then read the email from Apple. A missing permission text or an old build number is a common cause.
