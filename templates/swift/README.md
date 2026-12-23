# {{name}}

A small app for the terminal, on macOS, Linux or Windows. It is not an iPhone app yet.

## Start it

Install Swift from swift.org/install. On a Mac, Xcode already has it.

```sh
swift run
```

It prints a greeting. Put new code in its own file in `MyApp/Services/`.

Run the tests with `swift test`.

## Make it an iPhone app

You need a Mac with Xcode.

1. In Xcode, make a new **iOS** app. Name it `MyApp`, and choose **SwiftUI** and the **Swift Testing** test system.
2. Drag the `Services` folder from here into the `MyApp` folder in Xcode.
3. In `ContentView.swift`, write `Text(greet("{{name}}"))`.

Xcode makes `MyApp.xcodeproj` and `Assets.xcassets`. You do not need `Package.swift` there. The table below shows the iPhone app.
