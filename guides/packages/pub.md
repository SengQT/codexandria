# pub packages for Dart and Flutter: http, Riverpod and what else to use

A package is code someone else wrote that you can use in your app. `pub` installs them, and it comes with Dart and Flutter. This page says how to install packages, which one is useful for what, and how the main ones look in code.

**Just starting?** You need `http` and `shared_preferences`. The rest of this page is for looking things up later.

The examples on this page were run on Linux in December 2026.

## Install a package

Run these in the folder that has `pubspec.yaml`. Installing needs internet.

| You want to | Flutter app | Dart program |
|---|---|---|
| Add a package | `flutter pub add http` | `dart pub add http` |
| Add a package only for tests | `flutter pub add dev:mocktail` | `dart pub add dev:mocktail` |
| Install everything the project lists | `flutter pub get` | `dart pub get` |
| Remove a package | `flutter pub remove http` | `dart pub remove http` |
| See which are old | `flutter pub outdated` | `dart pub outdated` |
| Update within the allowed versions. `^1.7.0` allows 1.8 but not 2 | `flutter pub upgrade` | `dart pub upgrade` |

`pubspec.yaml` lists the packages. `pubspec.lock` has the exact versions. For an app, save both in git.

After you add a package that uses the camera, files or another part of the phone, stop the app and start it again. Hot reload is not enough.

## Which package for what

### Data

| Package | Useful for | Skip it when |
|---|---|---|
| `http` | Calling an API | You have no server to call |
| `dio` | Calling an API with shared settings, uploads and retries | `http` is enough |
| `shared_preferences` | Small settings, such as a theme | You save lists or secrets |
| `sqflite` | A database on the phone, with your own SQL | You save a few settings |
| `drift` | A database with checked Dart types | You like plain SQL |
| `flutter_secure_storage` | A login token | It is not a secret |
| `path_provider` | Finding the folder where your app may save files | You save no files |
| `json_serializable` | Writing the JSON code of many classes for you. Also add `json_annotation` and `dev:build_runner` | You have a few classes |

### Screens

| Package | Useful for | Skip it when |
|---|---|---|
| `material_ui` | Buttons, lists and pages in the Material style | You draw everything yourself |
| `go_router` | Many screens and web links to them | You have two or three. `Navigator` is enough |
| `flutter_riverpod` | Data that many screens share | One screen uses it. `setState` is enough |
| `provider` | The same job, older and simpler | You already use Riverpod |
| `cached_network_image` | Images from the web that stay on the phone | You show few images. `Image.network` is enough |
| `intl` | Dates and numbers in each language | You show neither |

### The phone

| Package | Useful for |
|---|---|
| `image_picker` | Picking a photo or taking one with the camera app |
| `camera` | The camera inside your own screen |
| `geolocator` | Where the phone is |
| `file_selector` | Letting people pick a file |
| `flutter_local_notifications` | Messages at a time you choose |
| `url_launcher` | Opening a website, email or phone number |
| `firebase_messaging` | Messages sent from a server |

### Dart, games and tests

| Package | Useful for |
|---|---|
| `args` | Options in a terminal tool |
| `collection` | Extra functions for lists, such as `groupBy` |
| `shelf` | A small web server |
| `flame` | 2D games in Flutter |
| `test` | Tests in plain Dart. Flutter has `flutter_test` |
| `mocktail` | Stand-ins for other classes in tests |

Dart already has JSON (`dart:convert`), files (`dart:io`) and maths (`dart:math`).

## http

```sh
dart pub add http
```

```dart
import 'dart:convert';

import 'package:http/http.dart' as http;

Future<String> loadDescription(String repo) async {
  final response = await http
      .get(Uri.https('api.github.com', '/repos/$repo'))
      .timeout(const Duration(seconds: 10));
  if (response.statusCode != 200) {
    throw Exception('The server answered ${response.statusCode}');
  }
  final data = jsonDecode(response.body) as Map<String, dynamic>;
  return data['description'] as String;
}

Future<void> main() async {
  print(await loadDescription('flutter/flutter'));
}
```

`http` gives no error for an answer such as 404, so check `statusCode` yourself.

## args

```sh
dart pub add args
```

Put this in `bin/water.dart` and run `dart run bin/water.dart --days 3 Basil`:

```dart
import 'package:args/args.dart';

void main(List<String> arguments) {
  final parser = ArgParser()..addOption('days', defaultsTo: '2', help: 'Days between watering');
  try {
    final options = parser.parse(arguments);
    print('Water ${options.rest.join(' ')} every ${options.option('days')} days');
  } on FormatException catch (error) {
    print('${error.message}\n${parser.usage}');
  }
}
```

## Riverpod

```sh
flutter pub add flutter_riverpod
```

This example needs no other package:

```dart
import 'package:flutter/widgets.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

class Watered extends Notifier<int> {
  @override
  int build() => 0;

  void add() => state++;
}

final wateredProvider = NotifierProvider<Watered, int>(Watered.new);

class WateredText extends ConsumerWidget {
  const WateredText({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final count = ref.watch(wateredProvider);
    return GestureDetector(
      onTap: () => ref.read(wateredProvider.notifier).add(),
      child: Text('Watered $count times', textDirection: TextDirection.ltr),
    );
  }
}

void main() => runApp(const ProviderScope(child: Center(child: WateredText())));
```

- `Notifier` holds the value and the ways to change it.
- `ref.watch` shows the value, and draws again when it changes.
- `ref.read` is for clicks.
- `ProviderScope` must be around the whole app.

## go_router

```sh
flutter pub add go_router
```

```dart
import 'package:flutter/widgets.dart';
import 'package:go_router/go_router.dart';

final router = GoRouter(
  routes: [
    GoRoute(
      path: '/',
      builder: (context, state) => Center(
        child: GestureDetector(
          onTap: () => context.push('/plants/Basil'),
          child: const Text('Open Basil'),
        ),
      ),
    ),
    GoRoute(
      path: '/plants/:name',
      builder: (context, state) => Center(child: Text('Plant: ${state.pathParameters['name']}')),
    ),
  ],
);

void main() => runApp(WidgetsApp.router(routerConfig: router, color: const Color(0xFF15803D)));
```

`push` opens a screen on top, so people can go back. `go` replaces what is open.

## Before you install

- Look at the package's page on pub.dev. It lists the systems it works on, such as Android, iOS and web.
- Check the spelling and who publishes it. Fake packages use names that look almost right.

## If it does not work

| You see | Try |
|---|---|
| `Error: Couldn't resolve the package 'http' in 'package:http/http.dart'.` | Run `dart pub add http`, or `flutter pub add http` |
| `could not find package` | The name is wrong. Look it up on pub.dev |

## Next

- [Build and publish a Dart app](../languages/dart.md).
