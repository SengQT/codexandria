# Dart app structure, stack and publishing

This is how to build an app in Dart, from the first file to a published app. It shows which tools to use, how the folders are structured and where to publish. The main example is a phone app made with Flutter. [Pick another language](../structure-a-web-app.md#pick-a-language)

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
- [Material widgets](#recommended-stack "Write: buttons, lists, menus and forms from ready-made parts."): they come with Flutter.
- [Riverpod](#recommended-stack "Write: data that several screens share."): it keeps data code out of your screens. A tiny app can use setState instead.
- [sqflite](#recommended-stack "Write: code that saves data in an SQLite database on the phone."): it works on Android and iPhone.
- [flutter_test](#recommended-stack "Write: checks for your code and your screens."): new Flutter projects already have it.

## Folders

**Hover over a name** to see what it can contain and what does not belong there.

- [`lib/`](#what-goes-where "Can contain: your Dart code. Not here: images, tests or passwords.")
  - [`lib/main.dart`](#what-goes-where "Can contain: the main function that starts the app. Not here: every feature in one long file.")
  - [`lib/screens/`](#what-goes-where "Can contain: one file for each full screen. Not here: code that saves data.")
  - [`lib/widgets/`](#what-goes-where "Can contain: buttons, cards and other parts you reuse. Not here: full screens.")
  - [`lib/services/`](#what-goes-where "Can contain: code that saves data or calls a server. Not here: buttons or screens.")
- [`assets/`](#what-goes-where "Can contain: images and fonts; list them in pubspec.yaml. Not here: Dart code or passwords.")
- [`test/`](#what-goes-where "Can contain: files ending in _test.dart that check your code. Not here: code the app needs to run.")
- [`android/ and ios/`](#what-goes-where "Can contain: settings for each kind of phone. Not here: your Dart code.")
- [`pubspec.yaml`](#what-goes-where "Can contain: the app's name, packages and list of assets. Not here: code or passwords.")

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
