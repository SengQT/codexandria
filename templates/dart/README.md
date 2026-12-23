# {{name}}

A small Flutter app for Android and iPhone. You can also try it in Chrome.

## Start it

Install Flutter from docs.flutter.dev, then make the `android`, `ios` and `web` folders once. Put your own name in place of `yourname`: you cannot change the app ID after you publish.

```sh
flutter create --org com.yourname --platforms=android,ios,web .
flutter run -d chrome
```

It shows a greeting. Put each new screen in its own file in `lib/screens/`.

Run the tests with `flutter test`.

## Run it on a phone

For Android, install Android Studio. For iPhone, use a Mac with Xcode. `flutter doctor` lists what is missing. Connect a phone or start an emulator, then run `flutter run`.

Dart names cannot have dashes, so the package is called `myapp` in `pubspec.yaml` and in imports.
