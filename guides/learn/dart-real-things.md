# Dart with real things: camera, files and more

Seven small phone apps made with Flutter. Each one shows one thing, with all its files and the place where each file goes. [New to Dart? Start here](dart.md)

| You want | Package | Section |
|---|---|---|
| Take a photo in your app | `camera` | [Camera](#camera) |
| Let people choose a photo they have | `image_picker` | [Photo picker](#photo-picker) |
| Know where the phone is | `geolocator` | [Location](#location) |
| Open a file | `file_selector` | [Files](#files) |
| Keep data after the app closes | `sqflite` and `shared_preferences` | [Saving data](#saving-data) |
| Get data from a server | `http` | [Web API](#web-api) |
| Remind people later | `flutter_local_notifications` | [Notifications](#notifications) |

**What was checked:** all code was checked with `flutter analyze` and all tests were run with Flutter 3.50.4 on Linux. The tests use stand-ins for the camera and the other phone parts. **It was not built for Android or iPhone and not run on a phone.** The settings for the phones come from the pages of the packages.

## Before you start

Install Flutter from docs.flutter.dev/install. For Android you also need Android Studio. For iPhone you need a Mac with Xcode. `flutter doctor` tells you what is missing.

Each example is a folder like this:

- [`snap/`](#before-you-start "Can contain: everything of this example. Not here: other apps.")
  - [`pubspec.yaml`](#before-you-start "Can contain: the name of the app and the packages it uses. Not here: code or passwords.")
  - [`lib/`](#before-you-start "Can contain: your Dart code. Not here: tests or images.")
    - [`main.dart`](#before-you-start "Can contain: the main function that starts the app. Not here: whole screens.")
    - [`screens/`](#before-you-start "Can contain: what people see, one file for each screen. Not here: code that talks to the camera.")
    - [`services/`](#before-you-start "Can contain: code that talks to the camera, files or a server. Not here: buttons.")
    - [`models/`](#before-you-start "Can contain: your data, such as Place or Chore. Not here: buttons or files.")
  - [`test/`](#before-you-start "Can contain: files ending in _test.dart. Not here: code the app needs to run.")
  - [`android/`](#before-you-start "Can contain: settings and permissions for Android. Flutter makes it. Not here: Dart code.")
  - [`ios/`](#before-you-start "Can contain: settings and permissions for iPhone. Flutter makes it. Not here: Dart code.")

### Make the folders for the phones

The examples do not show `android/` and `ios/`, because Flutter makes them. Do this once in each example:

```sh
cd snap
flutter create --platforms=android,ios .
flutter pub get
```

Do not forget the dot at the end. It means "in this folder". Your own files stay as they are.

### Test it without a phone

```sh
flutter analyze
flutter test
```

At the end you see `All tests passed!`

### Run it

Connect a phone or start an emulator, then:

```sh
flutter run
```

On an Android phone, turn on **USB debugging** first. For an iPhone, open `ios/Runner.xcworkspace` in Xcode once and choose your account under **Signing & Capabilities**.

After you add a package or change a file in `android/` or `ios/`, stop the app and run it again. Reloading is not enough.

### How permission works

The phone asks the user, not your app. Your app only starts the question.

1. Your app asks for something private, such as the camera.
2. The phone shows a window.
3. The phone remembers the answer. An iPhone asks only once. Android stops asking after a second no.
4. If the answer was no, your app must keep working without it. The user can change it in the phone's settings.

You tell the phones about it in two files:

| Phone | File | What you write |
|---|---|---|
| Android | `android/app/src/main/AndroidManifest.xml` | Which permissions the app may ask for. Put the lines above `<application` |
| iPhone | `ios/Runner/Info.plist` | The reason that people will read. Put the lines before the last `</dict>` |

Without the reason text, an iPhone stops the app when it asks.

### About material_ui

Buttons and lists come from the package `material_ui`. Many older guides use `import 'package:flutter/material.dart';`. That is the same set, from when it was a part of Flutter. It still works in Flutter 3.50, but `flutter analyze` says that it is deprecated, which means that it will go away.

## Camera

This app shows what the camera sees, takes a photo and keeps it in the app's own folder.

### What happens

1. The screen opens and starts the camera.
2. The phone asks the user, the first time only.
3. **Yes:** the live picture appears.
4. **No:** the app shows a text and a button to try again. It does not crash.
5. The user presses **Take photo**, and the app saves it.
6. The user goes to another app or closes the screen, and the camera stops.

### Where the files go

| File | Why there |
|---|---|
| `lib/services/camera_service.dart` | It talks to the camera. It knows nothing about buttons |
| `lib/services/photo_store.dart` | It saves files. It needs no camera, so it is easy to test |
| `lib/screens/camera_screen.dart` | It is what people see and press |
| `lib/main.dart` | It makes the parts and puts them together |

**Android:** the package already adds `android.permission.CAMERA`, so there is nothing to write. It adds the microphone too, which this app does not use. To leave it out, change the start of `AndroidManifest.xml` to this:

```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">
    <uses-permission android:name="android.permission.RECORD_AUDIO" tools:node="remove" />
```

**iPhone:** add this to `Info.plist`:

```xml
<key>NSCameraUsageDescription</key>
<string>Take photos and keep them in this app.</string>
<key>NSMicrophoneUsageDescription</key>
<string>This app does not record sound.</string>
```

The second text is there because the package can also record video with sound. This app never asks for it.

### The code

**`snap/pubspec.yaml`**

```yaml
name: snap
description: Takes photos and keeps them.
publish_to: none
version: 1.0.0+1

environment:
  sdk: ^3.14.0

dependencies:
  flutter:
    sdk: flutter
  camera: ^0.12.2
  material_ui: ^1.1.0
  path_provider: ^2.1.7

dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_lints: ^6.0.0

flutter:
  uses-material-design: true
```

**`snap/lib/main.dart`**

```dart
import 'dart:io';

import 'package:material_ui/material_ui.dart';
import 'package:path_provider/path_provider.dart';

import 'screens/camera_screen.dart';
import 'services/camera_service.dart';
import 'services/photo_store.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final documents = await getApplicationDocumentsDirectory();
  final store = PhotoStore(Directory('${documents.path}/photos'));
  runApp(
    MaterialApp(
      title: 'Snap',
      home: CameraScreen(camera: CameraService(), store: store),
    ),
  );
}
```

**`snap/lib/services/camera_service.dart`**

```dart
import 'dart:typed_data';

import 'package:camera/camera.dart';
import 'package:flutter/widgets.dart';

class CameraService {
  CameraController? _controller;

  Future<void> start() async {
    final cameras = await availableCameras();
    if (cameras.isEmpty) {
      throw CameraException('noCamera', 'This device has no camera.');
    }
    final camera = cameras.firstWhere(
      (camera) => camera.lensDirection == CameraLensDirection.back,
      orElse: () => cameras.first,
    );
    final controller = CameraController(
      camera,
      ResolutionPreset.high,
      enableAudio: false,
    );
    try {
      await controller.initialize();
    } on CameraException {
      await controller.dispose();
      rethrow;
    }
    _controller = controller;
  }

  Widget preview() => CameraPreview(_controller!);

  Future<Uint8List> takePhoto() async {
    final photo = await _controller!.takePicture();
    return photo.readAsBytes();
  }

  Future<void> stop() async {
    final controller = _controller;
    _controller = null;
    await controller?.dispose();
  }
}
```

**`snap/lib/services/photo_store.dart`**

```dart
import 'dart:io';
import 'dart:typed_data';

class PhotoStore {
  PhotoStore(this._folder);

  final Directory _folder;

  Future<File> save(Uint8List photo) async {
    await _folder.create(recursive: true);
    final name = DateTime.now().microsecondsSinceEpoch;
    return File('${_folder.path}/$name.jpg').writeAsBytes(photo);
  }
}
```

**`snap/lib/screens/camera_screen.dart`**

```dart
import 'dart:io';
import 'dart:typed_data';

import 'package:camera/camera.dart';
import 'package:material_ui/material_ui.dart';

import '../services/camera_service.dart';
import '../services/photo_store.dart';

enum CameraStatus { starting, ready, paused, failed }

class CameraScreen extends StatefulWidget {
  const CameraScreen({super.key, required this.camera, required this.store});

  final CameraService camera;
  final PhotoStore store;

  @override
  State<CameraScreen> createState() => _CameraScreenState();
}

class _CameraScreenState extends State<CameraScreen> {
  late final AppLifecycleListener _listener;
  var _status = CameraStatus.starting;
  var _message = '';
  var _isTaking = false;
  Uint8List? _lastPhoto;

  @override
  void initState() {
    super.initState();
    _listener = AppLifecycleListener(onInactive: _pause, onResume: _resume);
    _start();
  }

  @override
  void dispose() {
    _listener.dispose();
    widget.camera.stop();
    super.dispose();
  }

  Future<void> _start() async {
    setState(() => _status = CameraStatus.starting);
    try {
      await widget.camera.start();
      if (!mounted) {
        await widget.camera.stop();
        return;
      }
      setState(() => _status = CameraStatus.ready);
    } on CameraException catch (error) {
      if (!mounted) return;
      setState(() {
        _status = CameraStatus.failed;
        _message = error.code.startsWith('CameraAccess')
            ? 'The camera is off for this app. Allow it in the settings of your phone.'
            : error.description ?? error.code;
      });
    }
  }

  Future<void> _pause() async {
    if (_status != CameraStatus.ready) return;
    setState(() => _status = CameraStatus.paused);
    await widget.camera.stop();
  }

  void _resume() {
    if (_status == CameraStatus.paused) _start();
  }

  Future<void> _takePhoto() async {
    setState(() => _isTaking = true);
    var message = 'Saved';
    try {
      final photo = await widget.camera.takePhoto();
      await widget.store.save(photo);
      _lastPhoto = photo;
    } on CameraException catch (error) {
      message = 'No photo: ${error.description ?? error.code}';
    } on FileSystemException catch (error) {
      message = 'Not saved: ${error.message}';
    }
    if (!mounted) return;
    setState(() => _isTaking = false);
    ScaffoldMessenger.of(context)
        .showSnackBar(SnackBar(content: Text(message)));
  }

  @override
  Widget build(BuildContext context) {
    final photo = _lastPhoto;
    return Scaffold(
      appBar: AppBar(title: const Text('Camera')),
      body: switch (_status) {
        CameraStatus.starting ||
        CameraStatus.paused => const Center(child: CircularProgressIndicator()),
        CameraStatus.failed => Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(_message, textAlign: TextAlign.center),
              TextButton(onPressed: _start, child: const Text('Try again')),
            ],
          ),
        ),
        CameraStatus.ready => Column(
          children: [
            Expanded(child: Center(child: widget.camera.preview())),
            if (photo != null)
              Image.memory(photo, height: 120, semanticLabel: 'The last photo'),
            Padding(
              padding: const EdgeInsets.all(16),
              child: FilledButton(
                onPressed: _isTaking ? null : _takePhoto,
                child: const Text('Take photo'),
              ),
            ),
          ],
        ),
      },
    );
  }
}
```

**`snap/test/widget_test.dart`**

```dart
import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';

import 'package:camera/camera.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:snap/screens/camera_screen.dart';
import 'package:snap/services/camera_service.dart';
import 'package:snap/services/photo_store.dart';

final onePixel = base64Decode(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
);

class FakeCamera implements CameraService {
  FakeCamera({this.isAllowed = true});

  bool isAllowed;
  var isOn = false;

  @override
  Future<void> start() async {
    if (!isAllowed) throw CameraException('CameraAccessDenied', 'Denied');
    isOn = true;
  }

  @override
  Widget preview() => const Text('live picture');

  @override
  Future<Uint8List> takePhoto() async => onePixel;

  @override
  Future<void> stop() async => isOn = false;
}

class FakeStore implements PhotoStore {
  final saved = <Uint8List>[];

  @override
  Future<File> save(Uint8List photo) async {
    saved.add(photo);
    return File('photo.jpg');
  }
}

void main() {
  testWidgets('takes a photo, saves it and stops the camera', (tester) async {
    final camera = FakeCamera();
    final store = FakeStore();
    await tester.pumpWidget(
      MaterialApp(
        home: CameraScreen(camera: camera, store: store),
      ),
    );
    await tester.pumpAndSettle();
    expect(find.text('live picture'), findsOneWidget);

    await tester.tap(find.text('Take photo'));
    await tester.pumpAndSettle();
    expect(store.saved, [onePixel]);
    expect(find.text('Saved'), findsOneWidget);

    await tester.pumpWidget(const SizedBox());
    expect(camera.isOn, false);
  });

  testWidgets('explains a no and can try again', (tester) async {
    final camera = FakeCamera(isAllowed: false);
    await tester.pumpWidget(
      MaterialApp(
        home: CameraScreen(camera: camera, store: FakeStore()),
      ),
    );
    await tester.pumpAndSettle();
    expect(find.textContaining('The camera is off'), findsOneWidget);

    camera.isAllowed = true;
    await tester.tap(find.text('Try again'));
    await tester.pumpAndSettle();
    expect(find.text('live picture'), findsOneWidget);
  });

  testWidgets('stops while the app is in the background', (tester) async {
    final camera = FakeCamera();
    await tester.pumpWidget(
      MaterialApp(
        home: CameraScreen(camera: camera, store: FakeStore()),
      ),
    );
    await tester.pumpAndSettle();

    tester.binding.handleAppLifecycleStateChanged(AppLifecycleState.inactive);
    await tester.pump();
    expect(camera.isOn, false);

    tester.binding.handleAppLifecycleStateChanged(AppLifecycleState.resumed);
    await tester.pumpAndSettle();
    expect(camera.isOn, true);
  });
}
```

**`snap/test/photo_store_test.dart`**

```dart
import 'dart:io';
import 'dart:typed_data';

import 'package:flutter_test/flutter_test.dart';
import 'package:snap/services/photo_store.dart';

void main() {
  test('saves a photo in the folder', () async {
    final folder = await Directory.systemTemp.createTemp();
    addTearDown(() => folder.delete(recursive: true));

    final file = await PhotoStore(Directory('${folder.path}/photos'))
        .save(Uint8List.fromList([1, 2, 3]));

    expect(file.path, startsWith('${folder.path}/photos/'));
    expect(await file.readAsBytes(), [1, 2, 3]);
  });
}
```

### The import from another folder

`camera_screen.dart` is in `lib/screens/`. It needs a class from `lib/services/`:

```dart
import '../services/camera_service.dart';
```

`..` goes up from `screens/` to `lib/`, and then the path goes down into `services/`. The test is outside `lib/`, so it uses the name of the package:

```dart
import 'package:snap/services/camera_service.dart';
```

[More about imports](dart.md#6-use-a-function-from-another-folder)

### The important lines

| Line | What it does |
|---|---|
| `await availableCameras()` | Gets the list of cameras. The code looks for the one on the back, and takes the first one if there is none |
| `enableAudio: false` | Takes photos only, so the user is not asked for the microphone |
| `await controller.initialize()` | Asks for permission and starts the camera. After a no, it throws a `CameraException` |
| `AppLifecycleListener` | Tells you when the user leaves the app and comes back. A camera that stays on blocks other apps |
| `if (!mounted) return;` | Stops if the screen was closed while you waited |
| `getApplicationDocumentsDirectory()` | The app's own folder. Other apps cannot read it |
| `class FakeCamera implements CameraService` | A stand-in for the test. It has the same functions, but no real camera |

The screen gets the camera and the store from `main.dart`. That is why the test can give it a `FakeCamera`.

### Run it and check it

Use a real phone. The Android emulator shows a made-up picture. The iPhone simulator may have no camera.

1. Run `flutter run` and allow the camera. You see the live picture.
2. Press **Take photo**. The photo appears below, and a bar says "Saved".
3. **Check the no:** delete the app, run it again and do not allow the camera. You see "The camera is off for this app."

**Turn the camera off:** leave the app or close the screen. The green dot at the top of the phone disappears. In code, `dispose()` does it.

### If it does not work

| What you see | Fix |
|---|---|
| An iPhone stops the app at once | Add `NSCameraUsageDescription` to `Info.plist` |
| "The camera is off for this app", also after **Try again** | Allow it in the phone's settings |
| "This device has no camera." | Use a real phone |
| `MissingPluginException` | Stop the app and run it again. It does not know the new package yet |

**Where it works:** Android 7 or later, iPhone and the web. This example saves a file, so it does not work on the web as it is. The package has no part for Windows, Mac and Linux.

## Photo picker

This app lets people choose one of their photos and keeps it as a profile picture.

**There is no permission question.** The phone shows its own window with all photos, and your app gets only the one that was chosen. If the user closes the window, you get `null` and nothing changes. Use this instead of the camera when an old photo is fine too.

**Android:** nothing to add. **iPhone:** the App Store wants this text in `Info.plist`, even though the user is not asked:

```xml
<key>NSPhotoLibraryUsageDescription</key>
<string>Choose a photo for your profile.</string>
```

`PhotoPicker` and `AvatarStore` are both in `lib/services/`: one opens the window, the other saves the file.

**`avatar/pubspec.yaml`**

```yaml
name: avatar
description: Keeps one photo that you choose.
publish_to: none
version: 1.0.0+1

environment:
  sdk: ^3.14.0

dependencies:
  flutter:
    sdk: flutter
  image_picker: ^1.2.4
  material_ui: ^1.1.0
  path_provider: ^2.1.7

dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_lints: ^6.0.0

flutter:
  uses-material-design: true
```

**`avatar/lib/main.dart`**

```dart
import 'dart:io';

import 'package:material_ui/material_ui.dart';
import 'package:path_provider/path_provider.dart';

import 'screens/avatar_screen.dart';
import 'services/avatar_store.dart';
import 'services/photo_picker.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final documents = await getApplicationDocumentsDirectory();
  final store = AvatarStore(File('${documents.path}/avatar'));
  runApp(
    MaterialApp(
      title: 'Avatar',
      home: AvatarScreen(
        picker: PhotoPicker(),
        store: store,
        savedPhoto: await store.load(),
      ),
    ),
  );
}
```

**`avatar/lib/services/photo_picker.dart`**

```dart
import 'dart:typed_data';

import 'package:image_picker/image_picker.dart';

class PhotoPicker {
  final _picker = ImagePicker();

  Future<Uint8List?> pick() async {
    final photo = await _picker.pickImage(
      source: ImageSource.gallery,
      maxWidth: 800,
      maxHeight: 800,
      requestFullMetadata: false,
    );
    return photo?.readAsBytes();
  }
}
```

**`avatar/lib/services/avatar_store.dart`**

```dart
import 'dart:io';
import 'dart:typed_data';

class AvatarStore {
  AvatarStore(this._file);

  final File _file;

  Future<Uint8List?> load() async {
    return await _file.exists() ? _file.readAsBytes() : null;
  }

  Future<void> save(Uint8List photo) => _file.writeAsBytes(photo);
}
```

**`avatar/lib/screens/avatar_screen.dart`**

```dart
import 'dart:io';

import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

import '../services/avatar_store.dart';
import '../services/photo_picker.dart';

class AvatarScreen extends StatefulWidget {
  const AvatarScreen({
    super.key,
    required this.picker,
    required this.store,
    this.savedPhoto,
  });

  final PhotoPicker picker;
  final AvatarStore store;
  final Uint8List? savedPhoto;

  @override
  State<AvatarScreen> createState() => _AvatarScreenState();
}

class _AvatarScreenState extends State<AvatarScreen> {
  late var _photo = widget.savedPhoto;
  var _message = '';

  Future<void> _choose() async {
    try {
      final photo = await widget.picker.pick();
      if (photo == null) return;
      await widget.store.save(photo);
      if (!mounted) return;
      setState(() {
        _photo = photo;
        _message = 'Saved';
      });
    } on PlatformException catch (error) {
      _show('The photo could not be opened: ${error.message ?? error.code}');
    } on FileSystemException catch (error) {
      _show('The photo was not saved: ${error.message}');
    }
  }

  void _show(String message) {
    if (mounted) setState(() => _message = message);
  }

  @override
  Widget build(BuildContext context) {
    final photo = _photo;
    return Scaffold(
      appBar: AppBar(title: const Text('Your photo')),
      body: Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            if (photo != null)
              ClipOval(
                child: Image.memory(
                  photo,
                  width: 160,
                  height: 160,
                  fit: BoxFit.cover,
                  semanticLabel: 'Your photo',
                ),
              ),
            TextButton(onPressed: _choose, child: const Text('Choose a photo')),
            Text(_message),
          ],
        ),
      ),
    );
  }
}
```

**`avatar/test/widget_test.dart`**

```dart
import 'dart:convert';
import 'dart:typed_data';

import 'package:avatar/screens/avatar_screen.dart';
import 'package:avatar/services/avatar_store.dart';
import 'package:avatar/services/photo_picker.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

final onePixel = base64Decode(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
);

class FakePicker implements PhotoPicker {
  Uint8List? photo;

  @override
  Future<Uint8List?> pick() async => photo;
}

class FakeStore implements AvatarStore {
  Uint8List? saved;

  @override
  Future<Uint8List?> load() async => saved;

  @override
  Future<void> save(Uint8List photo) async => saved = photo;
}

void main() {
  testWidgets('keeps the photo that was chosen', (tester) async {
    final picker = FakePicker();
    final store = FakeStore();
    await tester.pumpWidget(
      MaterialApp(
        home: AvatarScreen(picker: picker, store: store),
      ),
    );

    await tester.tap(find.text('Choose a photo'));
    await tester.pumpAndSettle();
    expect(store.saved, null);
    expect(find.byType(Image), findsNothing);

    picker.photo = onePixel;
    await tester.tap(find.text('Choose a photo'));
    await tester.pumpAndSettle();
    expect(store.saved, onePixel);
    expect(find.byType(Image), findsOneWidget);
  });
}
```

**`avatar/test/avatar_store_test.dart`**

```dart
import 'dart:io';
import 'dart:typed_data';

import 'package:avatar/services/avatar_store.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('finds nothing first and the photo later', () async {
    final folder = await Directory.systemTemp.createTemp();
    addTearDown(() => folder.delete(recursive: true));
    final store = AvatarStore(File('${folder.path}/avatar'));

    expect(await store.load(), null);
    await store.save(Uint8List.fromList([1, 2, 3]));
    expect(await store.load(), [1, 2, 3]);
  });
}
```

- `maxWidth` and `maxHeight` make a big photo smaller, so it cannot fill the phone.
- `requestFullMetadata: false` leaves out facts such as the place of the photo. With `true`, an iPhone asks for permission to all photos.
- The package gives you a copy that can disappear. That is why the app saves its own.
- `late var _photo = widget.savedPhoto` starts with the photo from last time.

**Check it:** choose a photo, close the app, and open it again. The photo is still there.

| What you see | Fix |
|---|---|
| An iPhone simulator cannot open a photo | This is a known problem with HEIC photos there. Choose another photo or use a real phone |
| On an old Android phone the choice is sometimes lost | Android closed your app to save memory. Read about `retrieveLostData` on the page of `image_picker` |

**Where it works:** Android, iPhone, the web, Windows, Mac and Linux. This example saves a file, so it does not work on the web as it is.

## Location

This app shows where the phone is, once, when the user presses a button.

1. The user presses **Where am I?**
2. The app checks if location is on at all.
3. The phone asks, if it has not asked before.
4. **Yes:** the app shows the place. It does not follow the user.
5. **No:** the app says so. The user can press again.

**Android:** add this line to `AndroidManifest.xml`. `COARSE` means a rough place. Ask for `ACCESS_FINE_LOCATION` too only if you need the exact street.

```xml
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
```

**iPhone:** add this to `Info.plist`:

```xml
<key>NSLocationWhenInUseUsageDescription</key>
<string>Show where you are.</string>
```

`Place` goes in `lib/models/` because it is only data. `LocationService` uses it, so it imports it from the other folder.

**`nearby/pubspec.yaml`**

```yaml
name: nearby
description: Shows where you are.
publish_to: none
version: 1.0.0+1

environment:
  sdk: ^3.14.0

dependencies:
  flutter:
    sdk: flutter
  geolocator: ^14.2.0
  material_ui: ^1.1.0

dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_lints: ^6.0.0

flutter:
  uses-material-design: true
```

**`nearby/lib/main.dart`**

```dart
import 'package:material_ui/material_ui.dart';

import 'screens/nearby_screen.dart';
import 'services/location_service.dart';

void main() {
  runApp(
    MaterialApp(
      title: 'Nearby',
      home: NearbyScreen(service: LocationService()),
    ),
  );
}
```

**`nearby/lib/models/place.dart`**

```dart
class Place {
  const Place(this.latitude, this.longitude);

  final double latitude;
  final double longitude;

  String get text =>
      '${latitude.toStringAsFixed(2)}, ${longitude.toStringAsFixed(2)}';
}
```

**`nearby/lib/services/location_service.dart`**

```dart
import 'dart:async';

import 'package:geolocator/geolocator.dart';

import '../models/place.dart';

class LocationProblem implements Exception {
  const LocationProblem(this.message);

  final String message;
}

class LocationService {
  Future<Place> currentPlace() async {
    if (!await Geolocator.isLocationServiceEnabled()) {
      throw const LocationProblem('Location is off on this phone.');
    }

    var permission = await Geolocator.checkPermission();
    if (permission == LocationPermission.denied) {
      permission = await Geolocator.requestPermission();
    }
    if (permission == LocationPermission.denied) {
      throw const LocationProblem('You did not allow the location.');
    }
    if (permission == LocationPermission.deniedForever) {
      throw const LocationProblem(
        'Location is off for this app. Allow it in the settings of your phone.',
      );
    }

    try {
      final position = await Geolocator.getCurrentPosition(
        locationSettings: const LocationSettings(
          accuracy: LocationAccuracy.low,
          timeLimit: Duration(seconds: 20),
        ),
      );
      return Place(position.latitude, position.longitude);
    } on TimeoutException {
      throw const LocationProblem('No location found. Try near a window.');
    }
  }
}
```

**`nearby/lib/screens/nearby_screen.dart`**

```dart
import 'package:material_ui/material_ui.dart';

import '../services/location_service.dart';

class NearbyScreen extends StatefulWidget {
  const NearbyScreen({super.key, required this.service});

  final LocationService service;

  @override
  State<NearbyScreen> createState() => _NearbyScreenState();
}

class _NearbyScreenState extends State<NearbyScreen> {
  var _message = 'Press the button to find out.';
  var _isLooking = false;

  Future<void> _look() async {
    setState(() => _isLooking = true);
    String message;
    try {
      message = (await widget.service.currentPlace()).text;
    } on LocationProblem catch (problem) {
      message = problem.message;
    }
    if (!mounted) return;
    setState(() {
      _message = message;
      _isLooking = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Nearby')),
      body: Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(_message, textAlign: TextAlign.center),
            FilledButton(
              onPressed: _isLooking ? null : _look,
              child: const Text('Where am I?'),
            ),
          ],
        ),
      ),
    );
  }
}
```

**`nearby/test/widget_test.dart`**

```dart
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:nearby/models/place.dart';
import 'package:nearby/screens/nearby_screen.dart';
import 'package:nearby/services/location_service.dart';

class FakeLocation implements LocationService {
  var isAllowed = false;

  @override
  Future<Place> currentPlace() async {
    if (!isAllowed) throw const LocationProblem('You did not allow it.');
    return const Place(52.51604, 13.37691);
  }
}

void main() {
  testWidgets('shows the reason after a no, and the place after a yes', (
    tester,
  ) async {
    final location = FakeLocation();
    await tester.pumpWidget(MaterialApp(home: NearbyScreen(service: location)));

    await tester.tap(find.text('Where am I?'));
    await tester.pumpAndSettle();
    expect(find.text('You did not allow it.'), findsOneWidget);

    location.isAllowed = true;
    await tester.tap(find.text('Where am I?'));
    await tester.pumpAndSettle();
    expect(find.text('52.52, 13.38'), findsOneWidget);
  });
}
```

- `checkPermission()` only looks. `requestPermission()` shows the question.
- `denied` means that you may ask again. `deniedForever` means that only the settings of the phone can change it.
- `timeLimit` gives up after 20 seconds. Without it, the app could wait for a very long time.
- `toStringAsFixed(2)` shows two decimals. That is about one kilometre, which is enough to name a town. Show and save no more than you need.

**Check it:** in an emulator, choose a place first. In the Android emulator it is under **Extended controls > Location**, and in the iPhone simulator under **Features > Location**.

**Turn it off:** nothing to do. The app asks for one place only.

| What you see | Fix |
|---|---|
| An error that no location permissions are defined in the manifest | Add the line for Android, then stop the app and run it again |
| "Location is off on this phone." | Turn on location in the phone's settings |
| "No location found." | Go near a window. In an emulator, choose a place |

When you publish for iPhone, Apple may also ask for a text about location in the background, because the package can do that. The page of `geolocator` shows how to leave that part out.

**Where it works:** Android, iPhone, the web, Windows, Mac and Linux. The permission steps above are for phones.

## Files

This app opens a text file from the phone and shows it.

An app can see only its own folder. When the user picks a file somewhere else, your app may read that one file. The picking is the permission, so there is no question and nothing to add for Android or iPhone. If the user cancels, `choose` gives `null`.

Opening and checking are in `lib/services/`. The screen only shows the result.

**`reader/pubspec.yaml`**

```yaml
name: reader
description: Opens a text file.
publish_to: none
version: 1.0.0+1

environment:
  sdk: ^3.14.0

dependencies:
  flutter:
    sdk: flutter
  file_selector: ^1.1.0
  material_ui: ^1.1.0

dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_lints: ^6.0.0

flutter:
  uses-material-design: true
```

**`reader/lib/main.dart`**

```dart
import 'package:material_ui/material_ui.dart';

import 'screens/reader_screen.dart';
import 'services/text_files.dart';

void main() {
  runApp(
    MaterialApp(
      title: 'Reader',
      home: ReaderScreen(files: TextFiles()),
    ),
  );
}
```

**`reader/lib/services/text_files.dart`**

```dart
import 'dart:convert';

import 'package:file_selector/file_selector.dart';

class FileProblem implements Exception {
  const FileProblem(this.message);

  final String message;
}

class TextFiles {
  static const maxBytes = 1000000;

  Future<XFile?> choose() {
    return openFile(
      acceptedTypeGroups: const [
        XTypeGroup(
          label: 'Text',
          extensions: ['txt'],
          mimeTypes: ['text/plain'],
          uniformTypeIdentifiers: ['public.plain-text'],
        ),
      ],
    );
  }

  Future<String> read(XFile file) async {
    if (await file.length() > maxBytes) {
      throw const FileProblem('Choose a file under 1 MB.');
    }
    try {
      return utf8.decode(await file.readAsBytes());
    } on FormatException {
      throw const FileProblem('This is not a text file.');
    }
  }
}
```

**`reader/lib/screens/reader_screen.dart`**

```dart
import 'package:material_ui/material_ui.dart';

import '../services/text_files.dart';

class ReaderScreen extends StatefulWidget {
  const ReaderScreen({super.key, required this.files});

  final TextFiles files;

  @override
  State<ReaderScreen> createState() => _ReaderScreenState();
}

class _ReaderScreenState extends State<ReaderScreen> {
  var _title = 'No file open';
  var _text = '';

  Future<void> _open() async {
    final file = await widget.files.choose();
    if (file == null) return;
    String text;
    try {
      text = await widget.files.read(file);
    } on FileProblem catch (problem) {
      text = problem.message;
    }
    if (!mounted) return;
    setState(() {
      _title = file.name;
      _text = text;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(_title),
        actions: [TextButton(onPressed: _open, child: const Text('Open file'))],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: SelectableText(_text),
      ),
    );
  }
}
```

**`reader/test/widget_test.dart`**

```dart
import 'dart:convert';
import 'dart:typed_data';

import 'package:file_selector/file_selector.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:reader/screens/reader_screen.dart';
import 'package:reader/services/text_files.dart';

class FakeFiles extends TextFiles {
  XFile? file;

  @override
  Future<XFile?> choose() async => file;
}

void main() {
  testWidgets('shows the text of the file', (tester) async {
    final files = FakeFiles();
    await tester.pumpWidget(MaterialApp(home: ReaderScreen(files: files)));

    await tester.tap(find.text('Open file'));
    await tester.pumpAndSettle();
    expect(find.text('No file open'), findsOneWidget);

    files.file = XFile.fromData(utf8.encode('Olá'), path: 'note.txt');
    await tester.tap(find.text('Open file'));
    await tester.pumpAndSettle();
    expect(find.text('Olá'), findsOneWidget);
  });

  test('refuses a big file and a file that is not text', () {
    final files = TextFiles();
    final big = XFile.fromData(Uint8List(TextFiles.maxBytes + 1));
    final photo = XFile.fromData(Uint8List.fromList([0xFF, 0xD8]));
    expect(files.read(big), throwsA(isA<FileProblem>()));
    expect(files.read(photo), throwsA(isA<FileProblem>()));
  });
}
```

- `XTypeGroup` says which files the user can pick. Windows looks at `extensions`, Android at `mimeTypes` and iPhone at `uniformTypeIdentifiers`.
- `file.length()` checks the size **before** reading, so a huge file cannot fill the memory.
- `utf8.decode` turns bytes into text. It throws a `FormatException` if the file is not text. The end of the name proves nothing.
- `FakeFiles extends TextFiles` changes only `choose`. So the test uses the real `read`.

**Check it:** open a `.txt` file. Then try a small photo that you renamed to `.txt`. The app says "This is not a text file."

| What you see | Fix |
|---|---|
| Your file is grey and cannot be picked | Add its type to all three lists |
| On a Mac nothing opens | Add the entitlement from the page of `file_selector` |

**Where it works:** Android, iPhone, the web, Windows, Mac and Linux.

## Saving data

This app keeps a list of chores and one setting. There is no permission question, because the data is in the app's own folder. It is gone when the user deletes the app.

| You want to keep | Use |
|---|---|
| A list, or anything you search or sort | `sqflite`, a database in one file |
| One small setting, such as a switch or a theme | `shared_preferences` |
| A login token | `flutter_secure_storage`. **Not one of the two above** |

`Chore` goes in `lib/models/`. The two ways to save go in `lib/services/`, so the screen contains no SQL.

**`chores/pubspec.yaml`**

```yaml
name: chores
description: Keeps a list of chores.
publish_to: none
version: 1.0.0+1

environment:
  sdk: ^3.14.0

dependencies:
  flutter:
    sdk: flutter
  material_ui: ^1.1.0
  shared_preferences: ^2.5.6
  sqflite: ^2.4.8

dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_lints: ^6.0.0
  sqflite_common_ffi: ^2.4.0

flutter:
  uses-material-design: true
```

**`chores/lib/main.dart`**

```dart
import 'package:material_ui/material_ui.dart';
import 'package:sqflite/sqflite.dart';

import 'screens/chores_screen.dart';
import 'services/chore_store.dart';
import 'services/settings.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final store = await ChoreStore.open(databaseFactory, 'chores.db');
  final settings = Settings();
  runApp(
    MaterialApp(
      title: 'Chores',
      home: ChoresScreen(
        store: store,
        settings: settings,
        chores: await store.all(),
        hidesDone: await settings.hidesDone(),
      ),
    ),
  );
}
```

**`chores/lib/models/chore.dart`**

```dart
class Chore {
  Chore({required this.id, required this.title, required this.isDone});

  Chore.fromRow(Map<String, Object?> row)
    : id = row['id'] as int,
      title = row['title'] as String,
      isDone = row['is_done'] == 1;

  final int id;
  final String title;
  final bool isDone;
}
```

**`chores/lib/services/chore_store.dart`**

```dart
import 'package:sqflite/sqflite.dart';

import '../models/chore.dart';

class ChoreStore {
  ChoreStore._(this._database);

  final Database _database;

  static Future<ChoreStore> open(DatabaseFactory factory, String path) async {
    final database = await factory.openDatabase(
      path,
      options: OpenDatabaseOptions(
        version: 1,
        onCreate: (database, version) => database.execute(
          'CREATE TABLE chores ('
          'id INTEGER PRIMARY KEY, '
          'title TEXT NOT NULL, '
          'is_done INTEGER NOT NULL DEFAULT 0)',
        ),
      ),
    );
    return ChoreStore._(database);
  }

  Future<List<Chore>> all() async {
    final rows = await _database.query('chores', orderBy: 'id');
    return [for (final row in rows) Chore.fromRow(row)];
  }

  Future<void> add(String title) async {
    await _database.insert('chores', {'title': title});
  }

  Future<void> setDone(Chore chore, bool isDone) async {
    await _database.update(
      'chores',
      {'is_done': isDone ? 1 : 0},
      where: 'id = ?',
      whereArgs: [chore.id],
    );
  }

  Future<void> remove(Chore chore) async {
    await _database.delete('chores', where: 'id = ?', whereArgs: [chore.id]);
  }

  Future<void> close() => _database.close();
}
```

**`chores/lib/services/settings.dart`**

```dart
import 'package:shared_preferences/shared_preferences.dart';

class Settings {
  final _preferences = SharedPreferencesAsync();

  Future<bool> hidesDone() async {
    return await _preferences.getBool('hidesDone') ?? false;
  }

  Future<void> setHidesDone(bool value) {
    return _preferences.setBool('hidesDone', value);
  }
}
```

**`chores/lib/screens/chores_screen.dart`**

```dart
import 'package:material_ui/material_ui.dart';

import '../models/chore.dart';
import '../services/chore_store.dart';
import '../services/settings.dart';

class ChoresScreen extends StatefulWidget {
  const ChoresScreen({
    super.key,
    required this.store,
    required this.settings,
    required this.chores,
    required this.hidesDone,
  });

  final ChoreStore store;
  final Settings settings;
  final List<Chore> chores;
  final bool hidesDone;

  @override
  State<ChoresScreen> createState() => _ChoresScreenState();
}

class _ChoresScreenState extends State<ChoresScreen> {
  final _title = TextEditingController();
  late var _chores = widget.chores;
  late var _hidesDone = widget.hidesDone;

  @override
  void dispose() {
    _title.dispose();
    super.dispose();
  }

  Future<void> _change(Future<void> change) async {
    await change;
    final chores = await widget.store.all();
    if (mounted) setState(() => _chores = chores);
  }

  void _add() {
    final title = _title.text.trim();
    if (title.isEmpty) return;
    _title.clear();
    _change(widget.store.add(title));
  }

  void _setHidesDone(bool value) {
    setState(() => _hidesDone = value);
    widget.settings.setHidesDone(value);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Chores')),
      body: ListView(
        children: [
          Padding(
            padding: const EdgeInsets.all(16),
            child: TextField(
              controller: _title,
              maxLength: 100,
              decoration: const InputDecoration(labelText: 'New chore'),
              onSubmitted: (_) => _add(),
            ),
          ),
          SwitchListTile(
            title: const Text('Hide finished chores'),
            value: _hidesDone,
            onChanged: _setHidesDone,
          ),
          for (final chore in _chores)
            if (!(_hidesDone && chore.isDone))
              ListTile(
                leading: Checkbox(
                  value: chore.isDone,
                  semanticLabel: chore.title,
                  onChanged: (value) =>
                      _change(widget.store.setDone(chore, value!)),
                ),
                title: Text(chore.title),
                trailing: IconButton(
                  tooltip: 'Delete ${chore.title}',
                  icon: const Icon(Icons.delete),
                  onPressed: () => _change(widget.store.remove(chore)),
                ),
              ),
        ],
      ),
    );
  }
}
```

**`chores/test/chore_store_test.dart`**

```dart
import 'dart:io';

import 'package:chores/services/chore_store.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:sqflite_common_ffi/sqflite_ffi.dart';

void main() {
  test('keeps chores after closing', () async {
    final folder = await Directory.systemTemp.createTemp();
    addTearDown(() => folder.delete(recursive: true));
    final path = '${folder.path}/chores.db';

    var store = await ChoreStore.open(databaseFactoryFfi, path);
    await store.add("Wash the dog's bed");
    await store.add('Buy milk');
    final chores = await store.all();
    await store.setDone(chores[0], true);
    await store.remove(chores[1]);
    await store.close();

    store = await ChoreStore.open(databaseFactoryFfi, path);
    final kept = await store.all();
    await store.close();
    expect(kept.single.title, "Wash the dog's bed");
    expect(kept.single.isDone, true);
  });
}
```

**`chores/test/widget_test.dart`**

```dart
import 'package:chores/models/chore.dart';
import 'package:chores/screens/chores_screen.dart';
import 'package:chores/services/chore_store.dart';
import 'package:chores/services/settings.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

class FakeStore implements ChoreStore {
  final chores = <Chore>[];

  @override
  Future<List<Chore>> all() async => List.of(chores);

  @override
  Future<void> add(String title) async {
    chores.add(Chore(id: chores.length, title: title, isDone: false));
  }

  @override
  Future<void> setDone(Chore chore, bool isDone) async {
    chores[chore.id] = Chore(id: chore.id, title: chore.title, isDone: isDone);
  }

  @override
  Future<void> remove(Chore chore) async => chores.remove(chore);

  @override
  Future<void> close() async {}
}

class FakeSettings implements Settings {
  var value = false;

  @override
  Future<bool> hidesDone() async => value;

  @override
  Future<void> setHidesDone(bool value) async => this.value = value;
}

void main() {
  testWidgets('adds, finishes and hides a chore', (tester) async {
    final settings = FakeSettings();
    await tester.pumpWidget(
      MaterialApp(
        home: ChoresScreen(
          store: FakeStore(),
          settings: settings,
          chores: const [],
          hidesDone: false,
        ),
      ),
    );

    await tester.enterText(find.byType(TextField), ' Buy milk ');
    await tester.testTextInput.receiveAction(TextInputAction.done);
    await tester.pumpAndSettle();
    expect(find.text('Buy milk'), findsOneWidget);

    await tester.tap(find.byType(Checkbox));
    await tester.pumpAndSettle();
    await tester.tap(find.byType(Switch));
    await tester.pumpAndSettle();
    expect(find.text('Buy milk'), findsNothing);
    expect(settings.value, true);
  });
}
```

- `onCreate` runs only the first time, when there is no database yet. It makes the table.
- `whereArgs: [chore.id]` puts the value where the `?` is. **Never put a value into the SQL text yourself.** The test uses a title with a `'` in it to check this.
- SQLite has no yes or no, so `is_done` is `1` or `0`. `Chore.fromRow` turns it into a `bool`.
- `ChoreStore._` starts with `_`, so other files must use `ChoreStore.open`. This way, nobody forgets to open the database.
- `sqflite_common_ffi` lets the test use a real database on your computer. It is only for tests here.

**Check it:** add two chores, close the app and open it again. They are still there.

| What you see | Fix |
|---|---|
| `no such column` after you changed the table | `onCreate` does not run again. While you are still testing, delete the app from the phone. For an app that people use, raise `version` and add `onUpgrade` |
| `databaseFactory not initialized` | You use `sqflite` on Windows or Linux. See the page of `sqflite_common_ffi` |

**Where it works:** Android, iPhone and Mac. `shared_preferences` also works on the web, Windows and Linux.

## Web API

This app asks Open-Meteo for the weather in Berlin. It is free for non-commercial use and needs no key. Open-Meteo wants you to name it, so the screen does.

There is no permission question for the internet. The user can be offline at any time, so the app must handle that. [How web APIs work](../how-apis-work.md)

**Android:** add this line to `AndroidManifest.xml`. Without it the app works while you test, but **not after you publish it**, because Flutter adds the line only for testing.

```xml
<uses-permission android:name="android.permission.INTERNET" />
```

**iPhone:** nothing to add.

**`weather/pubspec.yaml`**

```yaml
name: weather
description: Shows the weather in Berlin.
publish_to: none
version: 1.0.0+1

environment:
  sdk: ^3.14.0

dependencies:
  flutter:
    sdk: flutter
  http: ^1.7.0
  material_ui: ^1.1.0

dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_lints: ^6.0.0

flutter:
  uses-material-design: true
```

**`weather/lib/main.dart`**

```dart
import 'package:http/http.dart' as http;
import 'package:material_ui/material_ui.dart';

import 'screens/weather_screen.dart';
import 'services/weather_api.dart';

void main() {
  runApp(
    MaterialApp(
      title: 'Weather',
      home: WeatherScreen(api: WeatherApi(http.Client())),
    ),
  );
}
```

**`weather/lib/models/forecast.dart`**

```dart
class Forecast {
  Forecast.fromJson(Map<String, dynamic> json)
    : temperature = (json['current']['temperature_2m'] as num).toDouble(),
      wind = (json['current']['wind_speed_10m'] as num).toDouble();

  final double temperature;
  final double wind;
}
```

**`weather/lib/services/weather_api.dart`**

```dart
import 'dart:async';
import 'dart:convert';

import 'package:http/http.dart' as http;

import '../models/forecast.dart';

class WeatherProblem implements Exception {
  const WeatherProblem(this.message);

  final String message;
}

class WeatherApi {
  WeatherApi(this._client);

  final http.Client _client;

  Future<Forecast> forecast(double latitude, double longitude) async {
    final address = Uri.https('api.open-meteo.com', '/v1/forecast', {
      'latitude': '$latitude',
      'longitude': '$longitude',
      'current': 'temperature_2m,wind_speed_10m',
    });
    final http.Response response;
    try {
      response = await _client
          .get(address)
          .timeout(const Duration(seconds: 10));
    } on http.ClientException {
      throw const WeatherProblem('No connection to the weather server.');
    } on TimeoutException {
      throw const WeatherProblem('The weather server is too slow.');
    }
    if (response.statusCode != 200) {
      throw WeatherProblem(
        'The weather server answered with ${response.statusCode}.',
      );
    }
    return Forecast.fromJson(jsonDecode(response.body));
  }
}
```

**`weather/lib/screens/weather_screen.dart`**

```dart
import 'package:material_ui/material_ui.dart';

import '../services/weather_api.dart';

class WeatherScreen extends StatefulWidget {
  const WeatherScreen({super.key, required this.api});

  final WeatherApi api;

  @override
  State<WeatherScreen> createState() => _WeatherScreenState();
}

class _WeatherScreenState extends State<WeatherScreen> {
  var _message = 'Loading';

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    String message;
    try {
      final forecast = await widget.api.forecast(52.52, 13.41);
      message = '${forecast.temperature} °C, wind ${forecast.wind} km/h';
    } on WeatherProblem catch (problem) {
      message = problem.message;
    }
    if (mounted) setState(() => _message = message);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Berlin')),
      body: Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(_message),
            TextButton(onPressed: _load, child: const Text('Refresh')),
            const Text('Weather data by Open-Meteo.com'),
          ],
        ),
      ),
    );
  }
}
```

**`weather/test/widget_test.dart`**

```dart
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:material_ui/material_ui.dart';
import 'package:weather/screens/weather_screen.dart';
import 'package:weather/services/weather_api.dart';

const answer = '{"current":{"temperature_2m":4.5,"wind_speed_10m":9}}';

void main() {
  testWidgets('shows the weather, and the reason when it fails', (
    tester,
  ) async {
    var status = 200;
    var isOffline = false;
    final client = MockClient((request) async {
      expect(request.url.queryParameters['latitude'], '52.52');
      if (isOffline) throw http.ClientException('offline');
      return http.Response(answer, status);
    });
    await tester.pumpWidget(
      MaterialApp(home: WeatherScreen(api: WeatherApi(client))),
    );
    await tester.pumpAndSettle();
    expect(find.text('4.5 °C, wind 9.0 km/h'), findsOneWidget);

    status = 500;
    await tester.tap(find.text('Refresh'));
    await tester.pumpAndSettle();
    expect(find.text('The weather server answered with 500.'), findsOneWidget);

    isOffline = true;
    await tester.tap(find.text('Refresh'));
    await tester.pumpAndSettle();
    expect(find.text('No connection to the weather server.'), findsOneWidget);
  });
}
```

The server sends more than this, but `Forecast` takes only what the app needs:

```json
{"current":{"time":"2026-12-23T19:15","temperature_2m":4.5,"wind_speed_10m":9.5}}
```

- `as http` puts `http.` in front of the names from that package, so that you see where `http.Client` comes from.
- `Uri.https` builds the address safely. Do not put text from a user into an address by hand.
- `as num` accepts both `9` and `9.0`. JSON has only one kind of number.
- **A `404` or `500` is not an exception.** You must check `statusCode` yourself.
- `MockClient` plays the server in the test, so the test needs no internet.

This call was also made for real, from Linux: it gave a temperature, and a wrong latitude gave status 400.

**Check it:** run the app, then turn on flight mode and press **Refresh**. You see "No connection to the weather server."

| What you see | Fix |
|---|---|
| "No connection" only in the published Android app | Add the `INTERNET` line |
| "The weather server answered with 400." | A value in the address is wrong. Open the address in a browser and read the reason |
| `type 'Null' is not a subtype of type 'num' in type cast` | A name in `Forecast` is not in the JSON |

**Never put a secret key in the app.** People can take it out. Let your own server make the call.

**Where it works:** Android, iPhone, the web, Windows, Mac and Linux.

## Notifications

This app reminds you of your tea after a minute, even when it is closed. The phone does this alone, without a server.

1. The user presses **Remind me**.
2. The phone asks, the first time only.
3. **Yes:** the phone keeps the reminder and shows it after about a minute.
4. **No:** the app says that notifications are off.

Ask when the user presses the button, not when the app starts. Then people understand why.

**`reminder/pubspec.yaml`**

```yaml
name: reminder
description: Reminds you of your tea.
publish_to: none
version: 1.0.0+1

environment:
  sdk: ^3.14.0

dependencies:
  flutter:
    sdk: flutter
  flutter_local_notifications: ^23.2.0
  material_ui: ^1.1.0
  timezone: ^0.11.2

dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_lints: ^6.0.0

flutter:
  uses-material-design: true
```

**`reminder/lib/main.dart`**

```dart
import 'package:material_ui/material_ui.dart';

import 'screens/reminder_screen.dart';
import 'services/reminder_service.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final service = ReminderService();
  await service.start();
  runApp(
    MaterialApp(
      title: 'Reminder',
      home: ReminderScreen(service: service),
    ),
  );
}
```

**`reminder/lib/services/reminder_service.dart`**

```dart
import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:timezone/timezone.dart';

class ReminderService {
  static const _id = 1;

  final _plugin = FlutterLocalNotificationsPlugin();

  Future<void> start() async {
    await _plugin.initialize(
      settings: const InitializationSettings(
        android: AndroidInitializationSettings('@mipmap/ic_launcher'),
        iOS: DarwinInitializationSettings(
          requestAlertPermission: false,
          requestBadgePermission: false,
          requestSoundPermission: false,
        ),
      ),
    );
  }

  Future<bool> ask() async {
    final android = _plugin
        .resolvePlatformSpecificImplementation<
          AndroidFlutterLocalNotificationsPlugin
        >();
    final ios = _plugin
        .resolvePlatformSpecificImplementation<
          IOSFlutterLocalNotificationsPlugin
        >();
    final isAllowed =
        await android?.requestNotificationsPermission() ??
        await ios?.requestPermissions(alert: true, sound: true);
    return isAllowed ?? false;
  }

  Future<void> schedule(Duration delay) {
    return _plugin.zonedSchedule(
      id: _id,
      title: 'Tea is ready',
      scheduledDate: TZDateTime.now(UTC).add(delay),
      notificationDetails: const NotificationDetails(
        android: AndroidNotificationDetails('reminders', 'Reminders'),
        iOS: DarwinNotificationDetails(),
      ),
      androidScheduleMode: AndroidScheduleMode.inexactAllowWhileIdle,
    );
  }

  Future<void> cancel() => _plugin.cancel(id: _id);
}
```

**`reminder/lib/screens/reminder_screen.dart`**

```dart
import 'package:material_ui/material_ui.dart';

import '../services/reminder_service.dart';

class ReminderScreen extends StatefulWidget {
  const ReminderScreen({super.key, required this.service});

  final ReminderService service;

  @override
  State<ReminderScreen> createState() => _ReminderScreenState();
}

class _ReminderScreenState extends State<ReminderScreen> {
  var _message = 'No reminder set';

  Future<void> _set() async {
    var message =
        'Notifications are off for this app. Allow them in the settings of your phone.';
    if (await widget.service.ask()) {
      await widget.service.schedule(const Duration(minutes: 1));
      message = 'Reminder in about 1 minute';
    }
    if (mounted) setState(() => _message = message);
  }

  Future<void> _cancel() async {
    await widget.service.cancel();
    if (mounted) setState(() => _message = 'No reminder set');
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Tea')),
      body: Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(_message, textAlign: TextAlign.center),
            FilledButton(onPressed: _set, child: const Text('Remind me')),
            TextButton(onPressed: _cancel, child: const Text('Cancel')),
          ],
        ),
      ),
    );
  }
}
```

**`reminder/test/widget_test.dart`**

```dart
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:reminder/screens/reminder_screen.dart';
import 'package:reminder/services/reminder_service.dart';

class FakeReminders implements ReminderService {
  var isAllowed = false;
  Duration? delay;

  @override
  Future<void> start() async {}

  @override
  Future<bool> ask() async => isAllowed;

  @override
  Future<void> schedule(Duration delay) async => this.delay = delay;

  @override
  Future<void> cancel() async => delay = null;
}

void main() {
  testWidgets('sets a reminder only after a yes, and cancels it', (
    tester,
  ) async {
    final reminders = FakeReminders();
    await tester.pumpWidget(
      MaterialApp(home: ReminderScreen(service: reminders)),
    );

    await tester.tap(find.text('Remind me'));
    await tester.pumpAndSettle();
    expect(find.textContaining('Notifications are off'), findsOneWidget);
    expect(reminders.delay, null);

    reminders.isAllowed = true;
    await tester.tap(find.text('Remind me'));
    await tester.pumpAndSettle();
    expect(reminders.delay, const Duration(minutes: 1));

    await tester.tap(find.text('Cancel'));
    await tester.pumpAndSettle();
    expect(reminders.delay, null);
  });
}
```

**Android, three changes:**

1. In `AndroidManifest.xml`, above `<application`. It lets the reminder live on after the phone restarts:

   ```xml
   <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />
   ```

2. In the same file, just before `</application>`:

   ```xml
   <receiver android:exported="false" android:name="com.dexterous.flutterlocalnotifications.ScheduledNotificationReceiver" />
   <receiver android:exported="false" android:name="com.dexterous.flutterlocalnotifications.ScheduledNotificationBootReceiver">
       <intent-filter>
           <action android:name="android.intent.action.BOOT_COMPLETED" />
           <action android:name="android.intent.action.MY_PACKAGE_REPLACED" />
       </intent-filter>
   </receiver>
   ```

3. In `android/app/build.gradle.kts`, change `compileSdk`, add one line to `compileOptions`, and add the last block at the end of the file. Leave the rest as it is:

   ```kotlin
   android {
       compileSdk = 37

       compileOptions {
           isCoreLibraryDesugaringEnabled = true
       }
   }

   dependencies {
       coreLibraryDesugaring("com.android.tools:desugar_jdk_libs:2.1.4")
   }
   ```

**iPhone:** in `ios/Runner/AppDelegate.swift`, add this line before `return super.application(...)`, so that the reminder also shows while the app is open:

```swift
UNUserNotificationCenter.current().delegate = self as? UNUserNotificationCenterDelegate
```

- `initialize` must run before anything else, so `main.dart` does it at the start. The three `false` values stop it from asking right away.
- `android?.` and `ios?.` run only on that phone. On the other one the value is `null`, and `??` goes on to the next.
- `_id` is always `1`. A new reminder with the same number replaces the old one.
- `inexactAllowWhileIdle` means about the right time. Android wants an extra permission for an exact time, which is only for things like alarm clocks.
- `TZDateTime.now(UTC).add(delay)` is right everywhere for "in one minute". For "at 8 in the morning" you also need the time zone of the phone.

**Check it:** press **Remind me** and go to the Home Screen. Wait one or two minutes, because Android can be late.

**Turn it off:** press **Cancel**.

| What you see | Fix |
|---|---|
| Android does not build, and the text names `core library desugaring` | Do step 3 |
| Nothing appears on Android | Check step 2, then stop the app and run it again |
| "Notifications are off for this app." | Allow them in the phone's settings |

**Where it works:** this code is for Android and iPhone. The package also has parts for other systems, with other settings. To send a message from your server to a phone, you need a push service, which is another subject.

## More

- [Learn Dart: types, functions, folders and imports](dart.md)
- [How to structure and publish a Dart app](../languages/dart.md)
