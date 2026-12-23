# Swift with real things: camera, files and more

Seven small iPhone apps. Each one shows one thing, with all its files and the place where each file goes. [New to Swift? Start here](swift.md)

| You want | Use | Section |
|---|---|---|
| Take a photo in your app | AVFoundation | [Camera](#camera) |
| Let people choose a photo they have | PhotosPicker | [Photo picker](#photo-picker) |
| Know where the phone is | Core Location | [Location](#location) |
| Open and share a file | fileImporter and ShareLink | [Files](#files) |
| Keep data after the app closes | SwiftData | [Saving data](#saving-data) |
| Get data from a server | URLSession | [Web API](#web-api) |
| Remind people later | UserNotifications | [Notifications](#notifications) |

All of these come with the iPhone. You do not need a package from someone else.

**What was checked:** the parts that work without an iPhone were built and tested with Swift 6.4.4 on Linux. The rest was checked for correct Swift and against Apple's documentation. **It was not built in Xcode and not run on an iPhone.**

## Before you start

iPhone apps need a Mac with Xcode. Each example is a folder like this:

- [`snap/`](#before-you-start "Can contain: everything of this example. Not here: other apps.")
  - [`Package.swift`](#before-you-start "Can contain: how to test the example without an iPhone. Xcode does not need it for the app.")
  - [`Snap/`](#before-you-start "Can contain: the Swift code of the app. Not here: tests.")
    - [`SnapApp.swift`](#before-you-start "Can contain: the code marked @main that starts the app. Not here: buttons or camera code.")
    - [`Views/`](#before-you-start "Can contain: what people see. Not here: code that talks to the camera.")
    - [`Models/`](#before-you-start "Can contain: your data and the state of a screen. Not here: buttons.")
    - [`Services/`](#before-you-start "Can contain: code that talks to the camera, files or a server. Not here: buttons or text for people.")
  - [`SnapTests/`](#before-you-start "Can contain: code that checks your code. Not here: code the app needs to run.")

**No file here imports another file.** `Views/CameraView.swift` uses `CameraModel` from `Models/` without an import, because all files of an app are one target. `import` is only for Apple's parts, such as `import AVFoundation`. [More about this](swift.md#6-use-a-function-from-another-folder)

### Test it without an iPhone

This works on a Mac, Windows and Linux with Swift installed. It tests the parts that need no iPhone:

```sh
cd snap
swift test
```

At the end you see a line such as `Test run with 1 test in 1 suite passed after 0.009 seconds.` `exclude` in `Package.swift` lists the files it must leave out.

### Make it an iPhone app

A project file for Xcode is made by Xcode, so you do this once for each example. For another example, use its name in place of `Snap`.

1. In Xcode, choose **Create New Project**, then **iOS** and **App**. Name it `Snap`, choose **SwiftUI**, and choose **Swift Testing** as the testing system. Save it somewhere outside the example folder.
2. In the list on the left, delete `ContentView.swift` and `SnapApp.swift`.
3. In Finder, open the inner `Snap` folder of the example. Drag everything in it onto the `Snap` folder in Xcode, and choose to copy the files.
4. Drag the test file onto `SnapTests` in the same way.
5. If the section has a permission text, add it: click the blue project at the top of the list, choose the target `Snap`, open **Info**, add a row with the given name and write your reason.
6. Under **General**, set **Minimum Deployments** to iOS 18 or later.
7. Connect your iPhone, choose it at the top, choose your account under **Signing & Capabilities**, and press `Cmd+R`. The iPhone may ask you to turn on Developer Mode in **Settings > Privacy & Security**.

### How permission works

The iPhone asks the user, not your app. Your app only starts the question and gives the reason.

1. Your app asks for something private.
2. iOS shows a window with your reason and two choices or more.
3. iOS remembers the answer. **It asks only once.**
4. If the answer was no, your app must keep working without it. Only the user can change it, in **Settings**.

Without the reason text in **Info**, iOS stops the app when it asks. To see the question again while testing, delete the app from the iPhone and run it again.

## Camera

This app shows what the camera sees, takes a photo and keeps it in the app's own folder.

### What happens

1. The screen opens and asks `CameraModel` to start.
2. iOS asks the user, the first time only.
3. **Yes:** the camera starts, and a green dot shows at the top of the phone.
4. **No:** the app shows a text and a button to Settings. It does not crash or ask again.
5. The user presses **Take photo**. The camera gives a JPEG, and the app saves it.
6. The user leaves the screen and the camera stops.

### Where the files go

| File | Why there |
|---|---|
| `Services/CameraService.swift` | It talks to the camera. It knows nothing about buttons |
| `Services/PhotoStore.swift` | It saves files. It needs no camera, so it can be tested anywhere |
| `Models/CameraModel.swift` | It holds the state of the screen and connects the two |
| `Views/CameraPreview.swift` | It puts Apple's live picture into SwiftUI |
| `Views/CameraView.swift` | It is what people see and press |

**The reason text.** Add this row under **Info** (step 5 above). In a list of names, choose `Privacy - Camera Usage Description`.

| Name | Your text |
|---|---|
| `NSCameraUsageDescription` | `Take photos and keep them in this app.` |

If your project has an `Info.plist` file, it looks like this in there:

```xml
<key>NSCameraUsageDescription</key>
<string>Take photos and keep them in this app.</string>
```

### The code

**`snap/Package.swift`**

```swift
// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "Snap",
    platforms: [.macOS(.v14)],
    targets: [
        .target(name: "Snap", path: "Snap", exclude: ["SnapApp.swift", "Models", "Views", "Services/CameraService.swift"]),
        .testTarget(name: "SnapTests", dependencies: ["Snap"], path: "SnapTests"),
    ]
)
```

**`snap/Snap/SnapApp.swift`**

```swift
import SwiftUI

@main
struct SnapApp: App {
    var body: some Scene {
        WindowGroup {
            CameraView()
        }
    }
}
```

**`snap/Snap/Services/CameraService.swift`**

```swift
import AVFoundation

enum CameraError: Error {
    case denied
    case noCamera
    case noPhoto
}

actor CameraService {
    nonisolated(unsafe) let session = AVCaptureSession()
    private let output = AVCapturePhotoOutput()
    private var receiver: PhotoReceiver?

    func start() async throws {
        guard await AVCaptureDevice.requestAccess(for: .video) else { throw CameraError.denied }
        if session.inputs.isEmpty { try connectCamera() }
        session.startRunning()
    }

    func stop() {
        session.stopRunning()
    }

    func takePhoto() async throws -> Data {
        guard session.isRunning else { throw CameraError.noCamera }
        defer { receiver = nil }
        return try await withCheckedThrowingContinuation { continuation in
            let receiver = PhotoReceiver(continuation: continuation)
            self.receiver = receiver
            let settings = AVCapturePhotoSettings(format: [AVVideoCodecKey: AVVideoCodecType.jpeg])
            output.capturePhoto(with: settings, delegate: receiver)
        }
    }

    private func connectCamera() throws {
        guard let camera = AVCaptureDevice.default(.builtInWideAngleCamera, for: .video, position: .back) else {
            throw CameraError.noCamera
        }
        let input = try AVCaptureDeviceInput(device: camera)

        session.beginConfiguration()
        defer { session.commitConfiguration() }
        session.sessionPreset = .photo
        guard session.canAddInput(input), session.canAddOutput(output) else { throw CameraError.noCamera }
        session.addInput(input)
        session.addOutput(output)

        if let connection = output.connection(with: .video), connection.isVideoRotationAngleSupported(90) {
            connection.videoRotationAngle = 90
        }
    }
}

nonisolated private final class PhotoReceiver: NSObject, AVCapturePhotoCaptureDelegate {
    private let continuation: CheckedContinuation<Data, any Error>
    private var photo: Data?

    init(continuation: CheckedContinuation<Data, any Error>) {
        self.continuation = continuation
    }

    func photoOutput(_ output: AVCapturePhotoOutput, didFinishProcessingPhoto photo: AVCapturePhoto, error: (any Error)?) {
        self.photo = photo.fileDataRepresentation()
    }

    func photoOutput(_ output: AVCapturePhotoOutput, didFinishCaptureFor resolvedSettings: AVCaptureResolvedPhotoSettings, error: (any Error)?) {
        if let error {
            continuation.resume(throwing: error)
        } else if let photo {
            continuation.resume(returning: photo)
        } else {
            continuation.resume(throwing: CameraError.noPhoto)
        }
    }
}
```

**`snap/Snap/Services/PhotoStore.swift`**

```swift
import Foundation

struct PhotoStore {
    let folder: URL

    func save(_ photo: Data) throws -> URL {
        try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        let file = folder.appending(path: "\(UUID().uuidString).jpg")
        try photo.write(to: file, options: .atomic)
        return file
    }

    func count() throws -> Int {
        guard FileManager.default.fileExists(atPath: folder.path(percentEncoded: false)) else { return 0 }
        return try FileManager.default.contentsOfDirectory(atPath: folder.path(percentEncoded: false)).count
    }
}
```

**`snap/Snap/Models/CameraModel.swift`**

```swift
import Foundation
import Observation

@MainActor
@Observable
final class CameraModel {
    enum State {
        case starting
        case ready
        case denied
        case failed(String)
    }

    private(set) var state = State.starting
    private(set) var lastPhoto: Data?
    private(set) var isTaking = false

    let camera = CameraService()
    private let store = PhotoStore(folder: URL.documentsDirectory.appending(path: "Photos"))

    func start() async {
        do {
            try await camera.start()
            state = .ready
        } catch CameraError.denied {
            state = .denied
        } catch CameraError.noCamera {
            state = .failed("This device has no camera that the app can use.")
        } catch {
            state = .failed(error.localizedDescription)
        }
    }

    func stop() async {
        await camera.stop()
    }

    func takePhoto() async {
        isTaking = true
        defer { isTaking = false }
        do {
            let photo = try await camera.takePhoto()
            _ = try store.save(photo)
            lastPhoto = photo
        } catch {
            state = .failed("The photo was not saved: \(error.localizedDescription)")
        }
    }
}
```

**`snap/Snap/Views/CameraPreview.swift`**

```swift
import AVFoundation
import SwiftUI

struct CameraPreview: UIViewRepresentable {
    let session: AVCaptureSession

    func makeUIView(context: Context) -> PreviewView {
        let view = PreviewView()
        view.previewLayer.session = session
        view.previewLayer.videoGravity = .resizeAspectFill
        return view
    }

    func updateUIView(_ view: PreviewView, context: Context) {}
}

final class PreviewView: UIView {
    override class var layerClass: AnyClass { AVCaptureVideoPreviewLayer.self }

    var previewLayer: AVCaptureVideoPreviewLayer {
        layer as! AVCaptureVideoPreviewLayer
    }
}
```

**`snap/Snap/Views/CameraView.swift`**

```swift
import SwiftUI

struct CameraView: View {
    @State private var model = CameraModel()
    @Environment(\.openURL) private var openURL

    var body: some View {
        Group {
            switch model.state {
            case .starting:
                ProgressView("Starting the camera")
            case .ready:
                camera
            case .denied:
                ContentUnavailableView {
                    Label("The camera is off", systemImage: "camera")
                } description: {
                    Text("Allow the camera for this app in Settings.")
                } actions: {
                    Button("Open Settings") {
                        openURL(URL(string: UIApplication.openSettingsURLString)!)
                    }
                }
            case .failed(let message):
                ContentUnavailableView("Something went wrong", systemImage: "camera", description: Text(message))
            }
        }
        .task { await model.start() }
        .onDisappear { Task { await model.stop() } }
    }

    private var camera: some View {
        VStack {
            CameraPreview(session: model.camera.session)
            if let photo = model.lastPhoto, let image = UIImage(data: photo) {
                Image(uiImage: image)
                    .resizable()
                    .scaledToFit()
                    .frame(height: 120)
                    .accessibilityLabel("The last photo")
            }
            Button("Take photo") {
                Task { await model.takePhoto() }
            }
            .buttonStyle(.borderedProminent)
            .disabled(model.isTaking)
            .padding()
        }
    }
}
```

**`snap/SnapTests/PhotoStoreTests.swift`**

```swift
import Foundation
import Testing
@testable import Snap

@MainActor
struct PhotoStoreTests {
    @Test func savesAPhoto() throws {
        let folder = FileManager.default.temporaryDirectory.appending(path: UUID().uuidString)
        defer { try? FileManager.default.removeItem(at: folder) }
        let store = PhotoStore(folder: folder)
        #expect(try store.count() == 0)

        let file = try store.save(Data("test photo".utf8))

        #expect(try Data(contentsOf: file) == Data("test photo".utf8))
        #expect(try store.count() == 1)
    }
}
```

### The important lines

| Line | What it does |
|---|---|
| `actor CameraService` | An actor does one thing at a time, away from the screen. Starting a camera is slow, and this keeps the app from freezing |
| `AVCaptureDevice.requestAccess(for: .video)` | Asks the user. If they answered before, it gives that answer at once |
| `AVCaptureSession()` | Connects the camera (input) with the photo taker (output) |
| `nonisolated(unsafe)` | Lets the screen use the session for the live picture. Swift cannot check that this is safe, so you promise it. Here the screen only shows the session and never changes it |
| `beginConfiguration` and `commitConfiguration` | Make all changes to the session at once |
| `videoRotationAngle = 90` | Saves the photo upright when the phone is held upright |
| `withCheckedThrowingContinuation` | The camera calls a function when it is done. This turns it into something you can `await` |
| `self.receiver = receiver` | Keeps the receiver alive until the photo is there |
| `URL.documentsDirectory` | The app's own folder. Other apps cannot read it |

How the folders connect:

- `CameraView` makes a `CameraModel`: from `Views/` to `Models/`.
- `CameraModel` makes a `CameraService` and a `PhotoStore`: from `Models/` to `Services/`.
- `CameraService` knows neither of them. So you can use it in another app.

### Run it and check it

Use a real iPhone. The simulator may have no camera, and then the app says so.

1. Press `Cmd+R` and allow the camera. You see the live picture.
2. Press **Take photo**. The photo appears below.
3. **Check the no:** go to **Settings > Privacy & Security > Camera** on the phone, turn your app off and open it again. You see "The camera is off".

**Turn the camera off:** leave the screen or close the app. The green dot disappears. In code, `stopRunning()` does it.

### If it does not work

| What you see | Fix |
|---|---|
| The app stops at once, and the text in Xcode names `NSCameraUsageDescription` | Add the reason text under **Info** |
| "This device has no camera that the app can use." | Use a real iPhone |
| "The camera is off", but you never saw a question | You said no before. Change it in Settings, or delete the app |
| The live picture is black | Another app may use the camera. Close it, then open yours again |
| The photo lies on its side | You held the phone sideways. For all directions, use Apple's `AVCaptureDevice.RotationCoordinator` |

**Where it works:** iPhone and iPad with iOS 18 or later. A Mac app uses the same `CameraService`, but it needs another `CameraPreview` and has no back camera. Android, Windows and Linux do not have AVFoundation.

## Photo picker

This app lets people choose one of their photos and keeps it as a profile picture.

**There is no permission question.** iOS shows its own window with all photos, and your app gets only the one that was chosen. If the user closes the window, nothing changes. Use this instead of the camera when an old photo is fine too.

`AvatarStore` goes in `Services/` because it saves a file. `AvatarView` goes in `Views/`.

**`avatar/Package.swift`**

```swift
// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "Avatar",
    platforms: [.macOS(.v14)],
    targets: [
        .target(name: "Avatar", path: "Avatar", exclude: ["AvatarApp.swift", "Views"]),
        .testTarget(name: "AvatarTests", dependencies: ["Avatar"], path: "AvatarTests"),
    ]
)
```

**`avatar/Avatar/AvatarApp.swift`**

```swift
import SwiftUI

@main
struct AvatarApp: App {
    var body: some Scene {
        WindowGroup {
            AvatarView()
        }
    }
}
```

**`avatar/Avatar/Services/AvatarStore.swift`**

```swift
import Foundation

enum AvatarError: Error {
    case tooBig
}

struct AvatarStore {
    static let maxBytes = 20_000_000

    let file: URL

    func load() throws -> Data? {
        guard FileManager.default.fileExists(atPath: file.path(percentEncoded: false)) else { return nil }
        return try Data(contentsOf: file)
    }

    func save(_ photo: Data) throws {
        guard photo.count <= Self.maxBytes else { throw AvatarError.tooBig }
        try photo.write(to: file, options: .atomic)
    }
}
```

**`avatar/Avatar/Views/AvatarView.swift`**

```swift
import PhotosUI
import SwiftUI

struct AvatarView: View {
    @State private var picked: PhotosPickerItem?
    @State private var image: UIImage?
    @State private var message = ""

    private let store = AvatarStore(file: URL.documentsDirectory.appending(path: "avatar"))

    var body: some View {
        VStack(spacing: 20) {
            if let image {
                Image(uiImage: image)
                    .resizable()
                    .scaledToFill()
                    .frame(width: 160, height: 160)
                    .clipShape(Circle())
                    .accessibilityLabel("Your photo")
            }
            PhotosPicker("Choose a photo", selection: $picked, matching: .images)
            Text(message)
        }
        .onAppear(perform: showSaved)
        .onChange(of: picked) {
            Task { await usePicked() }
        }
    }

    private func showSaved() {
        do {
            if let data = try store.load() {
                image = UIImage(data: data)
            }
        } catch {
            message = "The saved photo could not be read."
        }
    }

    private func usePicked() async {
        guard let picked else { return }
        do {
            guard let data = try await picked.loadTransferable(type: Data.self), let photo = UIImage(data: data) else {
                message = "This file is not a photo the app can read."
                return
            }
            try store.save(data)
            image = photo
            message = "Saved"
        } catch AvatarError.tooBig {
            message = "Choose a photo under 20 MB."
        } catch {
            message = "The photo could not be loaded: \(error.localizedDescription)"
        }
    }
}
```

**`avatar/AvatarTests/AvatarStoreTests.swift`**

```swift
import Foundation
import Testing
@testable import Avatar

@MainActor
struct AvatarStoreTests {
    @Test func keepsOnePhotoAndRefusesABigOne() throws {
        let file = FileManager.default.temporaryDirectory.appending(path: UUID().uuidString)
        defer { try? FileManager.default.removeItem(at: file) }
        let store = AvatarStore(file: file)
        #expect(try store.load() == nil)

        try store.save(Data("photo".utf8))
        #expect(throws: AvatarError.tooBig) {
            try store.save(Data(count: AvatarStore.maxBytes + 1))
        }

        #expect(try store.load() == Data("photo".utf8))
    }
}
```

- `import PhotosUI` gives you `PhotosPicker`.
- `matching: .images` hides videos.
- `loadTransferable(type: Data.self)` gets the photo. It can take a while, because the photo may still be in iCloud. That is why it needs `await`.
- `UIImage(data:)` gives `nil` if the file is not a photo. The app checks this **before** it saves.
- A photo over 20 MB is refused, so one huge file cannot fill the app's folder.

**Check it:** choose a photo, close the app, and open it again. The photo is still there. The simulator works too, because it has some photos.

| What you see | Fix |
|---|---|
| "The photo could not be loaded" | Check the internet. The photo may be only in iCloud |
| `Cannot find 'PhotosPicker' in scope` | Add `import PhotosUI` to this file |

**Where it works:** iPhone, iPad and Mac. On a Mac, `UIImage` does not exist. Use `NSImage`.

## Location

This app shows where the phone is, once, when the user presses a button.

1. The user presses **Where am I?**
2. iOS asks, the first time only. The user can also choose to share only a rough place.
3. **Yes:** the app shows the first place it gets, and stops asking for more.
4. **No:** the app says that location is off and how to turn it on.

Add this row under **Info**:

| Name | Your text |
|---|---|
| `NSLocationWhenInUseUsageDescription` | `Show where you are.` |

`Place` goes in `Models/` because it is only data. `LocationService` goes in `Services/` because it talks to the phone.

**`nearby/Package.swift`**

```swift
// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "Nearby",
    platforms: [.macOS(.v14)],
    targets: [
        .target(name: "Nearby", path: "Nearby", exclude: ["NearbyApp.swift", "Services", "Views"]),
        .testTarget(name: "NearbyTests", dependencies: ["Nearby"], path: "NearbyTests"),
    ]
)
```

**`nearby/Nearby/NearbyApp.swift`**

```swift
import SwiftUI

@main
struct NearbyApp: App {
    var body: some Scene {
        WindowGroup {
            NearbyView()
        }
    }
}
```

**`nearby/Nearby/Models/Place.swift`**

```swift
import Foundation

struct Place: Equatable {
    let latitude: Double
    let longitude: Double

    var text: String {
        String(format: "%.2f, %.2f", latitude, longitude)
    }
}
```

**`nearby/Nearby/Services/LocationService.swift`**

```swift
import CoreLocation

enum LocationError: Error {
    case denied
    case notFound
}

struct LocationService {
    func currentPlace() async throws -> Place {
        let session = CLServiceSession(authorization: .whenInUse)
        defer { session.invalidate() }

        for try await update in CLLocationUpdate.liveUpdates() {
            if update.authorizationDenied || update.authorizationDeniedGlobally {
                throw LocationError.denied
            }
            if update.locationUnavailable {
                throw LocationError.notFound
            }
            if let location = update.location {
                return Place(latitude: location.coordinate.latitude, longitude: location.coordinate.longitude)
            }
        }
        throw LocationError.notFound
    }
}
```

**`nearby/Nearby/Views/NearbyView.swift`**

```swift
import SwiftUI

struct NearbyView: View {
    @State private var message = "Press the button to find out."
    @State private var isLooking = false

    private let service = LocationService()

    var body: some View {
        VStack(spacing: 20) {
            Text(message)
            Button("Where am I?") {
                Task { await look() }
            }
            .disabled(isLooking)
        }
        .padding()
    }

    private func look() async {
        isLooking = true
        defer { isLooking = false }
        do {
            message = try await service.currentPlace().text
        } catch LocationError.denied {
            message = "Location is off for this app. You can allow it in Settings."
        } catch LocationError.notFound {
            message = "No location found. Try again near a window."
        } catch {
            message = error.localizedDescription
        }
    }
}
```

**`nearby/NearbyTests/PlaceTests.swift`**

```swift
import Testing
@testable import Nearby

@MainActor
struct PlaceTests {
    @Test func showsTwoDecimals() {
        let place = Place(latitude: 52.51604, longitude: 13.37691)
        #expect(place.text == "52.52, 13.38")
    }
}
```

- `CLServiceSession(authorization: .whenInUse)` asks for location only while the app is open. Do not ask for more than you need.
- `for try await update in` gets one update after another. The first ones may have no place yet, so the loop waits for one that does. `return` ends the loop, and that also stops the location.
- `defer` runs when the function ends, whatever happens. Here it closes the session.
- `%.2f` shows two decimals. That is about one kilometre, which is enough to name a town. Show and save no more than you need.

**Check it:** in the simulator, choose **Features > Location** and pick a place. Then press the button.

**Turn it off:** nothing to do. The arrow at the top of the phone disappears after the answer.

| What you see | Fix |
|---|---|
| No question and no answer | Check the reason text under **Info** |
| "No location found" | Go outside or near a window. In the simulator, check that **Location** is not **None** |
| `'CLServiceSession' is only available in iOS 18.0 or newer` | Set **Minimum Deployments** to iOS 18 |

**Where it works:** iPhone and iPad with iOS 18 or later.

## Files

This app opens a text file from the Files app, shows it and lets the user share the text.

An app can see only its own folder. When the user picks a file somewhere else, iOS gives your app a key to that one file. The picking is the permission, so there is no question. If the user cancels, nothing changes.

`TextFile` reads and checks, so it goes in `Services/`. The key is about the window, so it is handled in the view.

**`reader/Package.swift`**

```swift
// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "Reader",
    platforms: [.macOS(.v14)],
    targets: [
        .target(name: "Reader", path: "Reader", exclude: ["ReaderApp.swift", "Views"]),
        .testTarget(name: "ReaderTests", dependencies: ["Reader"], path: "ReaderTests"),
    ]
)
```

**`reader/Reader/ReaderApp.swift`**

```swift
import SwiftUI

@main
struct ReaderApp: App {
    var body: some Scene {
        WindowGroup {
            ReaderView()
        }
    }
}
```

**`reader/Reader/Services/TextFile.swift`**

```swift
import Foundation

enum TextFileError: Error {
    case tooBig
    case notText
}

struct TextFile {
    static let maxBytes = 1_000_000

    static func read(_ url: URL) throws -> String {
        let handle = try FileHandle(forReadingFrom: url)
        defer { try? handle.close() }
        let data = try handle.read(upToCount: maxBytes + 1) ?? Data()
        guard data.count <= maxBytes else { throw TextFileError.tooBig }
        guard let text = String(data: data, encoding: .utf8) else { throw TextFileError.notText }
        return text
    }
}
```

**`reader/Reader/Views/ReaderView.swift`**

```swift
import SwiftUI
import UniformTypeIdentifiers

struct ReaderView: View {
    @State private var isChoosing = false
    @State private var text = ""
    @State private var message = "No file open"

    var body: some View {
        NavigationStack {
            ScrollView {
                Text(text)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding()
            }
            .navigationTitle(message)
            .toolbar {
                Button("Open file") { isChoosing = true }
                ShareLink(item: text)
                    .disabled(text.isEmpty)
            }
            .fileImporter(isPresented: $isChoosing, allowedContentTypes: [.plainText]) { result in
                open(result)
            }
        }
    }

    private func open(_ result: Result<URL, any Error>) {
        do {
            let url = try result.get()
            let hasAccess = url.startAccessingSecurityScopedResource()
            defer {
                if hasAccess { url.stopAccessingSecurityScopedResource() }
            }
            text = try TextFile.read(url)
            message = url.lastPathComponent
        } catch TextFileError.tooBig {
            message = "Choose a file under 1 MB"
        } catch TextFileError.notText {
            message = "This is not a text file"
        } catch {
            message = error.localizedDescription
        }
    }
}
```

**`reader/ReaderTests/TextFileTests.swift`**

```swift
import Foundation
import Testing
@testable import Reader

@MainActor
struct TextFileTests {
    let file = FileManager.default.temporaryDirectory.appending(path: UUID().uuidString)

    @Test func readsText() throws {
        try Data("Olá".utf8).write(to: file)
        defer { try? FileManager.default.removeItem(at: file) }
        #expect(try TextFile.read(file) == "Olá")
    }

    @Test func refusesABigFileAndAFileThatIsNotText() throws {
        defer { try? FileManager.default.removeItem(at: file) }
        try Data(count: TextFile.maxBytes + 1).write(to: file)
        #expect(throws: TextFileError.tooBig) { try TextFile.read(file) }
        try Data([0xFF, 0xD8]).write(to: file)
        #expect(throws: TextFileError.notText) { try TextFile.read(file) }
    }
}
```

- `.fileImporter` shows Apple's window when `isChoosing` becomes `true`.
- `startAccessingSecurityScopedResource()` uses the key, and `stopAccessing...` gives it back. `defer` makes sure that this always happens.
- `upToCount: maxBytes + 1` never reads more than a little over 1 MB, even if the file is huge.
- `ShareLink` opens the normal share window. From there people can send the text or save it.

**Check it:** put a `.txt` file in the Files app and open it. Then try a small photo that you renamed to `.txt`. The app says "This is not a text file".

| What you see | Fix |
|---|---|
| A message that you have no permission to view the file | You read the file without `startAccessingSecurityScopedResource()` |
| Your file is grey in the window | Its type is not in `allowedContentTypes`. Add it, for example `.json` |

**Where it works:** iPhone, iPad and Mac. On other systems `TextFile` works, but the window does not.

## Saving data

This app keeps a list of chores with SwiftData, Apple's own database for apps. There is no permission question, because the data is in the app's own folder. It is gone when the user deletes the app.

`Chore` goes in `Models/`: it is your data. `cleanTitle` is in its own file, so it can be tested without SwiftData.

**`chores/Package.swift`**

```swift
// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "Chores",
    platforms: [.macOS(.v14)],
    targets: [
        .target(name: "Chores", path: "Chores", exclude: ["ChoresApp.swift", "Models/Chore.swift", "Views"]),
        .testTarget(name: "ChoresTests", dependencies: ["Chores"], path: "ChoresTests"),
    ]
)
```

**`chores/Chores/ChoresApp.swift`**

```swift
import SwiftData
import SwiftUI

@main
struct ChoresApp: App {
    var body: some Scene {
        WindowGroup {
            ChoresView()
        }
        .modelContainer(for: Chore.self)
    }
}
```

**`chores/Chores/Models/Chore.swift`**

```swift
import Foundation
import SwiftData

@Model
final class Chore {
    var title: String
    var isDone = false
    var createdAt = Date.now

    init(title: String) {
        self.title = title
    }
}
```

**`chores/Chores/Models/ChoreTitle.swift`**

```swift
import Foundation

func cleanTitle(_ text: String) -> String? {
    let title = text.trimmingCharacters(in: .whitespacesAndNewlines)
    return title.isEmpty ? nil : String(title.prefix(100))
}
```

**`chores/Chores/Views/ChoresView.swift`**

```swift
import SwiftData
import SwiftUI

struct ChoresView: View {
    @Environment(\.modelContext) private var context
    @Query(sort: \Chore.createdAt) private var chores: [Chore]
    @AppStorage("hidesDone") private var hidesDone = false
    @State private var text = ""

    var body: some View {
        List {
            HStack {
                TextField("New chore", text: $text)
                Button("Add", action: add)
                    .disabled(cleanTitle(text) == nil)
            }
            Toggle("Hide finished chores", isOn: $hidesDone)
            ForEach(chores) { chore in
                if !(hidesDone && chore.isDone) {
                    row(for: chore)
                }
            }
        }
    }

    private func row(for chore: Chore) -> some View {
        Button {
            chore.isDone.toggle()
        } label: {
            Label(chore.title, systemImage: chore.isDone ? "checkmark.circle.fill" : "circle")
        }
        .accessibilityValue(chore.isDone ? "Done" : "Not done")
        .swipeActions {
            Button("Delete", role: .destructive) {
                context.delete(chore)
            }
        }
    }

    private func add() {
        guard let title = cleanTitle(text) else { return }
        context.insert(Chore(title: title))
        text = ""
    }
}

#Preview {
    ChoresView()
        .modelContainer(for: Chore.self, inMemory: true)
}
```

**`chores/ChoresTests/ChoreTitleTests.swift`**

```swift
import Testing
@testable import Chores

@MainActor
struct ChoreTitleTests {
    @Test func removesSpacesAndRefusesEmptyText() {
        #expect(cleanTitle("  Wash the car ") == "Wash the car")
        #expect(cleanTitle("   ") == nil)
        #expect(cleanTitle(String(repeating: "a", count: 200))?.count == 100)
    }
}
```

| Line | What it does |
|---|---|
| `@Model` | Makes the class something that SwiftData can save |
| `.modelContainer(for: Chore.self)` | Opens the database when the app starts, and makes it the first time |
| `@Query(sort: \Chore.createdAt)` | Reads all chores, oldest first. The list updates by itself |
| `context.insert(...)` and `context.delete(...)` | Add and remove. SwiftData saves by itself soon after |
| `@AppStorage("hidesDone")` | Saves one small setting. Use it for a switch or a theme, not for lists |

**Do not save passwords this way.** Use the Keychain for a login token.

**Check it:** add two chores, wait a few seconds, close the app and open it again. They are still there.

| What you see | Fix |
|---|---|
| The app stops, and the text says there is no model container | Add `.modelContainer(for: Chore.self)` to the app file |
| The app stops at the start after you changed `Chore` | The old data does not fit. While you are still testing, delete the app from the phone. For an app that people use, read about SwiftData migration first |

**Where it works:** iPhone, iPad and Mac. SwiftData is only for Apple's systems.

## Web API

This app asks Open-Meteo for the weather in Berlin. It is free for non-commercial use and needs no key. Open-Meteo wants you to name it, so the app has a link.

There is no permission question for the internet. The user can be offline at any time, so the app must handle that. [How web APIs work](../how-apis-work.md)

**`weather/Package.swift`**

```swift
// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "Weather",
    platforms: [.macOS(.v14)],
    targets: [
        .target(name: "Weather", path: "Weather", exclude: ["WeatherApp.swift", "Services", "Views"]),
        .testTarget(name: "WeatherTests", dependencies: ["Weather"], path: "WeatherTests"),
    ]
)
```

**`weather/Weather/WeatherApp.swift`**

```swift
import SwiftUI

@main
struct WeatherApp: App {
    var body: some Scene {
        WindowGroup {
            WeatherView()
        }
    }
}
```

**`weather/Weather/Models/Forecast.swift`**

```swift
import Foundation

struct Forecast: Decodable {
    struct Current: Decodable {
        let temperature: Double
        let wind: Double

        enum CodingKeys: String, CodingKey {
            case temperature = "temperature_2m"
            case wind = "wind_speed_10m"
        }
    }

    let current: Current
}
```

**`weather/Weather/Services/WeatherAPI.swift`**

```swift
import Foundation

enum WeatherError: Error {
    case badStatus(Int)
}

struct WeatherAPI {
    private let server = URL(string: "https://api.open-meteo.com")!

    func forecast(latitude: Double, longitude: Double) async throws -> Forecast {
        let url = server.appending(path: "v1/forecast").appending(queryItems: [
            URLQueryItem(name: "latitude", value: String(latitude)),
            URLQueryItem(name: "longitude", value: String(longitude)),
            URLQueryItem(name: "current", value: "temperature_2m,wind_speed_10m"),
        ])
        let request = URLRequest(url: url, timeoutInterval: 10)
        let (data, response) = try await URLSession.shared.data(for: request)
        let status = (response as! HTTPURLResponse).statusCode
        guard status == 200 else { throw WeatherError.badStatus(status) }
        return try JSONDecoder().decode(Forecast.self, from: data)
    }
}
```

**`weather/Weather/Views/WeatherView.swift`**

```swift
import SwiftUI

struct WeatherView: View {
    @State private var message = "Loading"

    private let api = WeatherAPI()

    var body: some View {
        VStack(spacing: 20) {
            Text("Berlin")
                .font(.title)
            Text(message)
            Button("Refresh") {
                Task { await load() }
            }
            Link("Weather data by Open-Meteo.com", destination: URL(string: "https://open-meteo.com/")!)
                .font(.footnote)
        }
        .padding()
        .task { await load() }
    }

    private func load() async {
        do {
            let current = try await api.forecast(latitude: 52.52, longitude: 13.41).current
            message = "\(current.temperature) °C, wind \(current.wind) km/h"
        } catch WeatherError.badStatus(let status) {
            message = "The weather server answered with \(status)."
        } catch is URLError {
            message = "No connection to the weather server."
        } catch is DecodingError {
            message = "The answer had an unexpected form."
        } catch {
            message = error.localizedDescription
        }
    }
}
```

**`weather/WeatherTests/ForecastTests.swift`**

```swift
import Foundation
import Testing
@testable import Weather

@MainActor
struct ForecastTests {
    @Test func readsTheAnswer() throws {
        let answer = #"{"current":{"time":"2026-12-23T19:15","temperature_2m":4.5,"wind_speed_10m":9.5}}"#
        let forecast = try JSONDecoder().decode(Forecast.self, from: Data(answer.utf8))
        #expect(forecast.current.temperature == 4.5)
        #expect(forecast.current.wind == 9.5)
    }
}
```

The server sends more than this, but `Forecast` names only what the app needs:

```json
{"current":{"time":"2026-12-23T19:15","temperature_2m":4.5,"wind_speed_10m":9.5}}
```

- `Decodable` means that Swift can fill the struct from JSON. The names must match, and `CodingKeys` connects your names to theirs.
- `URLQueryItem` builds the part after `?` safely. Do not put text from a user into an address by hand.
- `timeoutInterval: 10` gives up after ten seconds.
- **A `404` or `500` is not an error for `URLSession`.** You must check `statusCode` yourself.
- The address starts with `https`. iOS blocks plain `http` by default.

This call was also made for real, from Linux: it gave a temperature, and a wrong latitude gave status 400.

**Check it:** run the app, then turn on flight mode and press **Refresh**. You see "No connection to the weather server."

| What you see | Fix |
|---|---|
| "The weather server answered with 400." | A value in the address is wrong. Open the address in a browser and read the reason |
| "The answer had an unexpected form." | A name in `Forecast` is not in the JSON, or has another type |

**Never put a secret key in the app.** People can take it out. Let your own server make the call.

**Where it works:** iPhone, iPad and Mac. On Windows and Linux, `WeatherAPI.swift` also needs `import FoundationNetworking`.

## Notifications

This app reminds you of your tea, even when it is closed. The phone does this alone, without a server.

1. The user picks a time and presses **Set reminder**.
2. iOS asks, the first time only.
3. **Yes:** iOS keeps the reminder and shows it at the right time.
4. **No:** the app says that notifications are off.

Ask when the user presses the button, not when the app starts. Then people understand why. This needs no text under **Info**.

**`reminder/Package.swift`**

```swift
// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "Reminder",
    platforms: [.macOS(.v14)],
    targets: [
        .target(name: "Reminder", path: "Reminder", exclude: ["ReminderApp.swift", "Services", "Views"]),
        .testTarget(name: "ReminderTests", dependencies: ["Reminder"], path: "ReminderTests"),
    ]
)
```

**`reminder/Reminder/ReminderApp.swift`**

```swift
import SwiftUI

@main
struct ReminderApp: App {
    var body: some Scene {
        WindowGroup {
            ReminderView()
        }
    }
}
```

**`reminder/Reminder/Models/Delay.swift`**

```swift
enum Delay: Int, CaseIterable, Identifiable {
    case tenSeconds = 10
    case oneMinute = 60
    case tenMinutes = 600

    var id: Int { rawValue }

    var label: String {
        rawValue < 60 ? "\(rawValue) seconds" : "\(rawValue / 60) min"
    }
}
```

**`reminder/Reminder/Services/ReminderService.swift`**

```swift
import UserNotifications

enum ReminderError: Error {
    case denied
}

struct ReminderService {
    private let id = "tea"

    func schedule(after delay: Delay) async throws {
        let center = UNUserNotificationCenter.current()
        guard try await center.requestAuthorization(options: [.alert, .sound]) else {
            throw ReminderError.denied
        }

        let content = UNMutableNotificationContent()
        content.title = "Tea is ready"
        content.sound = .default

        let trigger = UNTimeIntervalNotificationTrigger(timeInterval: TimeInterval(delay.rawValue), repeats: false)
        try await center.add(UNNotificationRequest(identifier: id, content: content, trigger: trigger))
    }

    func cancel() {
        UNUserNotificationCenter.current().removePendingNotificationRequests(withIdentifiers: [id])
    }
}
```

**`reminder/Reminder/Views/ReminderView.swift`**

```swift
import SwiftUI

struct ReminderView: View {
    @State private var delay = Delay.tenSeconds
    @State private var message = "No reminder set"

    private let service = ReminderService()

    var body: some View {
        VStack(spacing: 20) {
            Picker("Remind me in", selection: $delay) {
                ForEach(Delay.allCases) { delay in
                    Text(delay.label).tag(delay)
                }
            }
            Button("Set reminder") {
                Task { await schedule() }
            }
            Button("Cancel reminder", role: .destructive) {
                service.cancel()
                message = "No reminder set"
            }
            Text(message)
        }
        .padding()
    }

    private func schedule() async {
        do {
            try await service.schedule(after: delay)
            message = "Reminder in \(delay.label)"
        } catch ReminderError.denied {
            message = "Notifications are off for this app. You can allow them in Settings."
        } catch {
            message = error.localizedDescription
        }
    }
}
```

**`reminder/ReminderTests/DelayTests.swift`**

```swift
import Testing
@testable import Reminder

@MainActor
struct DelayTests {
    @Test func namesEveryDelay() {
        #expect(Delay.allCases.map(\.label) == ["10 seconds", "1 min", "10 min"])
    }
}
```

- `requestAuthorization` shows the question. Later it gives the old answer.
- `identifier: id` is always `"tea"`. A new reminder with the same name replaces the old one, so there is never more than one.
- `Delay` is an `enum`, so nobody can choose a time that does not work.

**Check it:** choose 10 seconds, press **Set reminder** and go to the Home Screen. **iOS shows nothing while your app is open.** This is normal.

**Turn it off:** press **Cancel reminder**.

| What you see | Fix |
|---|---|
| Nothing appears | Leave the app before the time is over. Check that **Focus** is off |
| "Notifications are off for this app" | Open **Settings > Notifications** and choose your app |

**Where it works:** iPhone, iPad and Mac. To send a message from your server to a phone, you need Apple Push Notification service, which is another subject.

## More

- [Learn Swift: types, functions, folders and imports](swift.md)
- [How to structure and publish a Swift app](../languages/swift.md)
