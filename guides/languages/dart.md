# Dart app structure, stack and publishing

This is how to build an app in Dart, from the first file to a published app. It shows which tools to use, how the folders are structured and where to publish. The main example is a phone app made with Flutter. [Which package to use for what](../packages/pub.md). [Pick another language](../structure-a-web-app.md#pick-a-language)

## What you can make

| You want to make | Recommended stack | What you need | Where to publish |
|---|---|---|---|
| One phone app for Android and iPhone | Flutter, Riverpod and SQLite | Any computer for Android; a Mac with Xcode for iPhone; Google Play (25 USD once) and Apple Developer Program (99 USD a year) | Google Play and App Store |
| A web app | Flutter for web | Any computer, Flutter, Chrome and a free Google account | Firebase Hosting |
| A desktop app | Flutter | Flutter and a computer running each system you support | GitHub Releases |
| A terminal tool | Dart | Any computer, the Dart SDK and a Google account | pub.dev |

## Recommended stack

This is for a phone app. **Hover over a name** to see what it does.

- [Flutter](#recommended-stack "Does: draws the screens and builds the app for Android and iPhone. It includes Dart."): one project for both phones.
- [Material widgets](#recommended-stack "Write: buttons, lists, menus and forms from ready-made parts."): they are in the `material_ui` package. Older code uses `package:flutter/material.dart`, which is deprecated.
- [Riverpod](#recommended-stack "Write: data that several screens share."): it keeps data code out of your screens. A tiny app can use setState instead.
- [sqflite](#recommended-stack "Write: code that saves data in an SQLite database on the phone."): it works on Android and iPhone.
- [flutter_test](#recommended-stack "Write: checks for your code and your screens."): new Flutter projects already have it.

## Folders

**Hover over a name** to see what it can contain and what does not belong there. **Click** it to see an example.

- [`lib/`](#lib "Can contain: your Dart code. Not here: images, tests or passwords.")
  - [`lib/main.dart`](#libmaindart "Can contain: the main function that starts the app. Not here: every feature in one long file.")
  - [`lib/screens/`](#libscreens "Can contain: one file for each full screen. Not here: code that saves data.")
  - [`lib/widgets/`](#libwidgets "Can contain: buttons, cards and other parts you reuse. Not here: full screens.")
  - [`lib/services/`](#libservices "Can contain: code that saves data or calls a server. Not here: buttons or screens.")
- [`assets/`](#assets "Can contain: images and fonts; list them in pubspec.yaml. Not here: Dart code or passwords.")
- [`test/`](#test "Can contain: files ending in _test.dart that check your code. Not here: code the app needs to run.")
- [`android/ and ios/`](#android-and-ios "Can contain: settings for each kind of phone. Not here: your Dart code.")
- [`pubspec.yaml`](#pubspecyaml "Can contain: the app's name, packages and list of assets. Not here: code or passwords.")
- [`.gitignore`](../files/gitignore.md "Can contain: names of files git must skip. Not here: the secrets themselves.")

## What goes where

| Name | Can contain | Does not belong |
|---|---|---|
| `lib/` | Your Dart code | Images, tests or passwords |
| `lib/main.dart` | The main function that starts the app | Every feature in one long file |
| `lib/screens/` | One file for each full screen | Code that saves data |
| `lib/widgets/` | Buttons, cards and other parts you reuse | Full screens |
| `lib/services/` | Code that saves data or calls a server | Buttons or screens |
| `assets/` | Images and fonts; list them in pubspec.yaml | Dart code or passwords |
| `test/` | Files ending in _test.dart that check your code | Code the app needs to run |
| `android/ and ios/` | Settings for each kind of phone | Your Dart code |
| `pubspec.yaml` | The app's name, packages and list of assets | Code or passwords |
| `.gitignore` | Names of files git must skip | The secrets themselves |

## Examples

### `lib/`

Your Dart code.

- `lib/main.dart`: starts the app
- `lib/screens/notes_screen.dart`: a full screen
- `lib/widgets/note_card.dart`: a part you reuse
- `lib/services/note_store.dart`: the notes

File names use small letters and `_`.

**Not like this:** `lib/logo.png`. Images go in `assets/`.

### `lib/main.dart`

Starts the app and shows the first screen.

```dart
import 'package:material_ui/material_ui.dart';

import 'screens/notes_screen.dart';

void main() {
  runApp(const MyApp());
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return const MaterialApp(title: 'My App', home: NotesScreen());
  }
}
```

**Not like this:** every screen in this file. Give each one its own file in `lib/screens/`.

### `lib/screens/`

One file for each full screen.

- `notes_screen.dart`: all notes
- `settings_screen.dart`: settings

`notes_screen.dart`:

```dart
import 'package:material_ui/material_ui.dart';

import '../services/note_store.dart';
import '../widgets/note_card.dart';

class NotesScreen extends StatefulWidget {
  const NotesScreen({super.key});

  @override
  State<NotesScreen> createState() => _NotesScreenState();
}

class _NotesScreenState extends State<NotesScreen> {
  final store = NoteStore();

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Notes')),
      body: ListView(
        children: [for (final note in store.notes) NoteCard(text: note)],
      ),
      floatingActionButton: FloatingActionButton(
        tooltip: 'Add note',
        onPressed: () => setState(() => store.add('New note')),
        child: const Icon(Icons.add),
      ),
    );
  }
}
```

`setState` tells Flutter to draw the screen again.

**Not like this:** `store.add('New note')` without `setState`. The note is added, but the screen does not change.

### `lib/widgets/`

Small parts that you use in more than one place.

- `note_card.dart`: one note
- `big_button.dart`: a button in your style

`note_card.dart`:

```dart
import 'package:material_ui/material_ui.dart';

class NoteCard extends StatelessWidget {
  const NoteCard({super.key, required this.text});

  final String text;

  @override
  Widget build(BuildContext context) {
    return Card(child: ListTile(title: Text(text)));
  }
}
```

**Not like this:** a widget that opens the database. Give it the text it needs, as above.

### `lib/services/`

Code that keeps data or calls a server.

- `note_store.dart`: the notes
- `note_api.dart`: calls your server

`note_store.dart`:

```dart
class NoteStore {
  final List<String> _notes = [];

  List<String> get notes => List.unmodifiable(_notes);

  void add(String text) {
    if (text.trim().isEmpty) throw ArgumentError('Write something first');
    _notes.add(text);
  }
}
```

A name that starts with `_` can be used only in its own file. This store forgets the notes when the app closes. Use `sqflite` to keep them.

**Not like this:** `import 'package:material_ui/material_ui.dart';` and a `Text` in here. What people see goes in `screens/` or `widgets/`.

### `assets/`

Images and fonts. You make this folder yourself.

- `assets/images/logo.png`
- `assets/fonts/MyFont.ttf`

List the folder in `pubspec.yaml`, then use the full path:

```dart
Image.asset('assets/images/logo.png')
```

**Not like this:** adding a file and forgetting `pubspec.yaml`. The app then says `Unable to load asset`.

### `test/`

Files that check your code. Their names must end in `_test.dart`. Run them with `flutter test`.

`test/note_store_test.dart`:

```dart
import 'package:flutter_test/flutter_test.dart';
import 'package:myapp/services/note_store.dart';

void main() {
  test('adds a note', () {
    final store = NoteStore();
    store.add('Buy milk');
    expect(store.notes, ['Buy milk']);
  });
}
```

`myapp` is the `name` in `pubspec.yaml`.

**Not like this:** `test/notes.dart`. Without `_test`, Flutter does not run it.

### `android/ and ios/`

Settings for each kind of phone. `flutter create` makes them, and they belong in git.

- `android/app/build.gradle.kts`: the Android app id and versions
- `android/app/src/main/AndroidManifest.xml`: Android permissions
- `ios/Runner/Info.plist`: the app's name on iPhone, and why it needs the camera or other things

If one is missing, run `flutter create --platforms=android,ios .` in the project folder.

**Not like this:** changing `build/` or `android/.gradle/`. Flutter makes those again.

### `pubspec.yaml`

The app's name, packages and assets.

```yaml
name: myapp
description: A small notes app.
publish_to: none
version: 1.0.0+1

environment:
  sdk: ^3.13.0

dependencies:
  flutter:
    sdk: flutter
  http: ^1.7.0
  material_ui: ^1.1.0

dev_dependencies:
  flutter_test:
    sdk: flutter

flutter:
  uses-material-design: true
  assets:
    - assets/images/
```

Keep the `sdk` line that `flutter create` wrote. In `1.0.0+1`, people see `1.0.0`, and `1` counts your uploads.

**Spaces matter.** A line that belongs to the line above has two more spaces. Never use tabs. Put one space after `:`.

**Add a package by command.** This is the easy way, because it finds the newest version:

```sh
flutter pub add http
```

**Or type it by hand** under `dependencies:`, as `http: ^1.7.0` above. Then run `flutter pub get`. Packages used only for tests go under `dev_dependencies:`, or use `flutter pub add dev:mocktail`.

| You write | You get |
|---|---|
| `^1.7.0` | 1.7.0 or newer, but not 2 |
| `^0.20.3` | 0.20.3 or newer, but not 0.21. Below 1.0, the second number counts as the big one |
| `1.7.0` | Exactly that version |
| `any` | Any version. Avoid this |

| You need | Package |
|---|---|
| Call a server | `http` |
| Move between many screens | `go_router` |
| Share data between screens | `flutter_riverpod` |
| Save data in a database | `sqflite` |
| Save small settings | `shared_preferences` |
| Save a login token | `flutter_secure_storage` |
| Dates and numbers in each language | `intl` |
| Pick a photo | `image_picker` |

**Not like this:**

```yaml
dependencies:
http: ^1.7.0
```

`http` needs two spaces in front, or it is not part of `dependencies`.

### Passwords and keys

**A phone app cannot keep a secret from its users.** Anyone can open the app file and read what is inside. Keep secret keys on your own server, and let the app ask the server.

- **Your Android signing key and `android/key.properties`:** keep them out of git, with a backup.
- **A user's login token:** use `flutter_secure_storage`.
- **Values from `--dart-define`:** they are built into the app, so users can find them.

**Not like this:** a `.env` file listed under `assets:`. It is shipped inside the app.

## Rules and habits

Flutter expects `lib/main.dart` and `pubspec.yaml`. `screens`, `widgets`, `services` and `assets` are habits.

## Start it

1. Install Flutter from docs.flutter.dev.
2. Install Android Studio for Android. For iPhone, use a Mac and install Xcode.
3. Run `flutter doctor`. It lists anything that is still missing.

```sh
flutter create --org com.yourname myapp
cd myapp
flutter run
```

Choose `com.yourname` with care. You cannot change the full app ID after you publish.

## Get it ready

```sh
flutter analyze
flutter test
```

**Android rules:** new apps and updates must target Android 16 (API level 36) or higher. **iPhone rules:** build with Xcode 26 or later and an iOS 26 SDK or later; from April 2027 Apple will need the iOS 27 SDK (all checked December 2026). A current Flutter and Xcode are the safe choice.

**Android signing:** make an upload key. On macOS or Linux:

```sh
keytool -genkey -v -keystore ~/upload-keystore.jks -keyalg RSA -storetype JKS -keysize 2048 -validity 10000 -alias upload
```

Then follow "Sign the app" on docs.flutter.dev/deployment/android to connect the key in `android/key.properties` and `android/app/build.gradle.kts`. Keep both the key and `key.properties` out of git, and keep a backup of the key.

**iPhone signing:** open `ios/Runner.xcworkspace` in Xcode and choose your team under **Signing & Capabilities**.

**Version:** raise `version` in `pubspec.yaml` for every upload, for example from `1.0.0+1` to `1.0.1+2`.

**Secrets:** people can find keys inside an app. Keep secret keys on a server.

Before you publish, check that:

- [ ] the app works on a real Android phone and a real iPhone
- [ ] you changed the default Flutter icon
- [ ] it asks only for permissions it needs, and says why
- [ ] there is a privacy policy on a web page and a link to it inside the app
- [ ] if people can make an account, they can delete it in the app and from a web page
- [ ] you have screenshots and a description

## Publish it

### An Android app on Google Play

A Google Play developer account costs 25 USD once (checked December 2026; check the current price). You must be 18 or over.

1. Build the file for the store:

   ```sh
   flutter build appbundle
   ```

   It is saved in `build/app/outputs/bundle/release/`.
2. Make a developer account at play.google.com/console. For a personal account, show a government ID and confirm that you have an Android phone.
3. Create the app and finish the setup tasks: privacy policy, **Data safety** form, content rating and target age.
4. Upload the `.aab` file to **Internal testing**, then to **Closed testing**.
5. **For a personal account made after 13 November 2023:** at least 12 testers must join and stay in the test for 14 days in a row.
6. Apply for production, make a **Production** release and send it for review.

### An iPhone app on the App Store

You need a Mac and the Apple Developer Program, 99 USD a year (checked December 2026; check the current price).

1. Join at developer.apple.com/programs.
2. In App Store Connect, make a new app with the same bundle ID as your project.
3. On the Mac, build the file:

   ```sh
   flutter build ipa
   ```

4. Upload the `.ipa` file from `build/ios/ipa` with Apple's **Transporter** app.
5. Test it with TestFlight.
6. Add the description, screenshots, privacy details and age rating, then send it for review. If the app needs a login, give Apple a test account.

### A web app on Firebase Hosting

1. Run `flutter build web`. The site is saved in `build/web`.
2. Install the Firebase tools with `npm install -g firebase-tools`, then run `firebase login`.
3. Run `firebase init hosting`. Use `build/web` as the public folder, answer yes to "single-page app", and do not overwrite `index.html`.
4. Run `firebase deploy`.

There is a free plan with limits. Check the current limits and prices.

### A desktop app on GitHub Releases

Build with `flutter build windows`, `flutter build macos` or `flutter build linux`, each on its own system. Share the whole output folder, not only the program file.

1. Put the code on GitHub.
2. Build the app on each system you want to support. A Windows build does not run on a Mac.
3. On GitHub, open your project and choose **Releases**, then **Draft a new release**.
4. Add a version tag such as `v1.0.0`, write what is new, attach the built files and publish.

Windows and macOS may warn people about an app that is not signed. Signing for macOS needs the Apple Developer Program, 99 USD a year. Signing for Windows needs a certificate, which often costs money.

### A terminal tool on pub.dev

This is free.

1. Start with `dart create -t cli mytool`.
2. List the command under `executables` in `pubspec.yaml`, and add a description, a `LICENSE` and a `CHANGELOG.md`.
3. Run `dart pub publish --dry-run` and fix any warning.
4. Run `dart pub publish` and sign in with Google.

A published version stays public, so check for secrets first. For people without Dart, run `dart compile exe bin/mytool.dart` and share the program.

## If it does not work

- **Anything about missing tools:** run `flutter doctor -v` and fix the first problem it shows.
- **Strange build errors after a change or upgrade:** run `flutter clean`, then `flutter pub get`.
- **An image does not show:** list it under `assets:` in `pubspec.yaml`, check the spaces at the start of the line, and restart the app.
- **`Because myapp depends on ...`:** two packages need different versions. Run `flutter pub outdated`, then change one version.
