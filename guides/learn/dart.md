# Learn Dart: types, functions, folders and imports

You will build one small project, a list of trips with their distance. It starts as one file and ends as a project with folders, a test and code from another person. [Need the camera or the location instead?](dart-real-things.md)

- [1. The first file](#1-the-first-file)
- [2. How to read a line](#2-how-to-read-a-line)
- [3. Values and types](#3-values-and-types)
- [4. If, loops, functions and classes](#4-if-loops-functions-and-classes)
- [5. Where things go](#5-where-things-go)
- [6. Use a function from another folder](#6-use-a-function-from-another-folder)
- [7. Errors](#7-errors)
- [8. Waiting for slow things](#8-waiting-for-slow-things)
- [9. A test](#9-a-test)
- [10. Try it yourself](#10-try-it-yourself)
- [11. If it does not work](#11-if-it-does-not-work)
- [Answers](#answers)

## 1. The first file

Dart is the language of Flutter, which makes apps for Android, iPhone, the web and computers from one project. Dart also works alone, for terminal tools and servers.

**Install it:**

- **For apps:** install Flutter from docs.flutter.dev/install. Dart is inside.
- **Only Dart:** follow dart.dev/get-dart.

Both work on Windows, Mac and Linux. Check it in a terminal:

```sh
dart --version
```

This page needs Dart 3.12 or newer. Make a folder called `first`, and in it a file called `hello.dart`:

**`first/hello.dart`**

```dart
void main() {
  final name = 'Mina';
  print('Hello, $name!');
}
```

Run it:

```sh
cd first
dart run hello.dart
```

You see:

```text
Hello, Mina!
```

A Dart program starts at the function called `main`.

## 2. How to read a line

```dart
final name = 'Mina';
```

| Part | What it means |
|---|---|
| `final` | Make a name for a value that you set once |
| `name` | The name you chose |
| `=` | Put the value on the right into the name on the left |
| `'Mina'` | Text. Text is between two `'` signs, or two `"` signs |
| `;` | The end of the instruction. Dart needs it |

```dart
void main() {
```

| Part | What it means |
|---|---|
| `void` | This function gives nothing back |
| `main` | The name of the function |
| `()` | What the function gets. Here nothing |
| `{` | The start of its code. It ends at the matching `}` |

In `print('Hello, $name!')`, the `$name` puts the value into the text. For anything longer than a name, use `${...}`, as in `'${stops.length}'`.

## 3. Values and types

A type says what kind of value something is. Dart often works it out from the value.

| Type | What it is | Example |
|---|---|---|
| `String` | Text | `'Porto'` |
| `int` | A whole number | `2` |
| `double` | A number with a decimal point | `1.5` |
| `bool` | Yes or no | `true` |
| `List<String>` | A list of texts | `['Bridge', 'Beach']` |
| `Map<String, int>` | Keys and values | `{'Bridge': 4}` |
| `String?` | Text, or nothing | `null` |

Use `final` for a name you set once and `var` for one that changes. `const` is for values that are known before the program runs.

**`first/values.dart`**

```dart
void main() {
  final town = 'Porto';
  var days = 2;
  final hours = 1.5;
  final isSunny = true;
  final stops = ['Bridge', 'Beach'];
  final kilometres = {'Bridge': 4, 'Beach': 9};
  String? note;

  days += 1;
  stops.add('Market');
  kilometres['Market'] = 2;

  print('$town $days $isSunny');
  print('${stops[0]} ${stops.length}');
  print(days * hours);
  print(kilometres['Beach'] ?? 0);
  print(note ?? 'no note');

  note = 'Bring water';
  print(note.length);
}
```

Run `dart run values.dart`. You see:

```text
Porto 3 true
Bridge 3
4.5
9
no note
11
```

- `stops[0]` is the **first** item. Counting starts at 0.
- `stops` is `final`, but you can still add to the list. `final` only means that the name always points to the same list.
- `kilometres['Market'] = 2` adds a key, or changes it if it is there.

### Nothing: `null` and `?`

`null` means "there is no value". Only a type with `?` can be `null`. Dart checks this before the program runs, which is called **null safety**.

| You write | What it does |
|---|---|
| `note ?? 'no note'` | Use the value, or `'no note'` if there is none |
| `note?.length` | The length, or `null` if there is no text |
| `if (note != null) { ... }` | Run the code only if there is a value |
| `note!` | "I am sure that there is a value." **The program throws an error if you are wrong.** Avoid it |

In `values.dart` the last line may use `note.length`, because the line above gave it a value. Dart sees that.

A map also gives a value that can be `null`, because the key may not be there. That is why the code says `kilometres['Beach'] ?? 0`.

## 4. If, loops, functions and classes

**`first/flow.dart`**

```dart
enum Kind { walk, bike }

class Trip {
  Trip({required this.name, required this.km, this.kind = Kind.walk});

  final String name;
  final int km;
  final Kind kind;

  int get metres => km * 1000;

  bool isLongerThan(int limit) {
    return km > limit;
  }
}

String label(Trip trip) {
  return switch (trip.kind) {
    Kind.walk => '${trip.name} on foot',
    Kind.bike => '${trip.name} by bike',
  };
}

int totalKm(List<Trip> trips) {
  var total = 0;
  for (final trip in trips) {
    total += trip.km;
  }
  return total;
}

void main() {
  final trips = [
    Trip(name: 'Bridge', km: 4),
    Trip(name: 'Beach', km: 9, kind: Kind.bike),
  ];

  for (final trip in trips) {
    print('${label(trip)}: ${trip.metres} metres');
  }

  final total = totalKm(trips);
  if (total > 10) {
    print('Far: $total km');
  } else {
    print('Near: $total km');
  }

  print(trips[1].isLongerThan(5));

  for (var day = 1; day <= 3; day++) {
    print('Day $day');
  }

  var bottles = 2;
  while (bottles > 0) {
    bottles -= 1;
  }
  print('Bottles left: $bottles');
}
```

Run `dart run flow.dart`. You see:

```text
Bridge on foot: 4000 metres
Beach by bike: 9000 metres
Far: 13 km
true
Day 1
Day 2
Day 3
Bottles left: 0
```

### Your own types

- **`class`** groups values and functions that belong together. `Trip(name: 'Bridge', km: 4)` makes one trip, called an **object**.
- `Trip({required this.name, ...})` is the **constructor**. It says what you need to make a trip. `required` means you must give it. `this.kind = Kind.walk` has a start value, so you may leave it out.
- `int get metres` is worked out each time you ask for it. You use it without `()`.
- **`enum`** is a list of all the choices. A `Kind` is `walk` or `bike` and nothing else. In a `switch`, Dart tells you when you forget one.

### A function

```dart
int totalKm(List<Trip> trips) {
```

| Part | What it means |
|---|---|
| `int` | What comes out: a whole number |
| `totalKm` | Its name |
| `List<Trip>` | The type of what goes in: a list of trips |
| `trips` | The name you use for it inside the function |

`return` gives the answer back. For a short function, `=> value;` means the same as `{ return value; }`.

Parameters between `{` and `}` have names: you write `km: 4` when you call. The others go by their place.

### If and loops

- `if` runs code when something is true, `else` when it is not. Compare with `==`, `!=`, `<`, `>`, `<=` and `>=`.
- `for (final trip in trips)` does something for every item.
- `for (var day = 1; day <= 3; day++)` counts. `day++` adds one.
- `while` repeats as long as something is true.

## 5. Where things go

A project is called a **package**. The file `pubspec.yaml` describes it, and folders hold the code.

**Hover over a name** to see what it can contain. **Click** it to see the file.

- [`trips/`](#5-where-things-go "Can contain: pubspec.yaml and the folders. Not here: loose Dart files.")
  - [`pubspec.yaml`](#the-project-files "Can contain: the name of the project and the packages it uses. Not here: code or passwords.")
  - [`analysis_options.yaml`](#the-project-files "Can contain: which mistakes dart analyze looks for. Not here: code.")
  - [`bin/`](#the-start-bin "Can contain: the file with main that starts the program. Not here: rules or long functions.")
  - [`lib/`](#the-code-lib "Can contain: all your other code. Not here: tests or images.")
    - [`trip.dart`](#the-code-lib "Can contain: what one trip is. Not here: print or files.")
    - [`trip_list.dart`](#the-code-lib "Can contain: the rules for a list of trips. Not here: print or files.")
    - [`storage/`](#the-code-lib "Can contain: code that reads and writes files. Not here: rules about trips.")
    - [`output/`](#the-code-lib "Can contain: how things look in the terminal. Not here: code that saves data.")
    - [`distances/`](#8-waiting-for-slow-things "Can contain: code that looks up a distance. Not here: the list itself.")
  - [`test/`](#9-a-test "Can contain: files ending in _test.dart that check your code. Not here: code the program needs to run.")

A Flutter app has the same `lib/`, `test/` and `pubspec.yaml`. It starts in `lib/main.dart` and has no `bin/`. [See that layout](../languages/dart.md#folders). The rules for imports are the same.

`lib` and `bin` are fixed names. The folders inside `lib` are your choice. File names use small letters and `_`.

### The project files

Make the folder `trips`, with these two files in it:

**`trips/pubspec.yaml`**

```yaml
name: trips
description: A list of trips with their distance.
publish_to: none

environment:
  sdk: ^3.12.0

dependencies:
  collection: ^1.19.1

dev_dependencies:
  lints: ^6.0.0
  test: ^1.25.6
```

- `name` is the name of your package. You will use it in imports.
- `sdk` is the oldest Dart version that can run it.
- `dependencies` are packages the program needs. `dev_dependencies` are only for you while you work.
- Two spaces in front mean "this belongs to the line above". Never use tabs.

**`trips/analysis_options.yaml`**

```yaml
include: package:lints/recommended.yaml
```

Then download the packages:

```sh
cd trips
dart pub get
```

### The code: lib

**`trips/lib/trip.dart`**

```dart
class Trip {
  Trip({required this.name, required this.km});

  Trip.fromJson(Map<String, dynamic> json)
    : name = json['name'] as String,
      km = json['km'] as int;

  final String name;
  final int km;

  Map<String, dynamic> toJson() => {'name': name, 'km': km};
}
```

**`trips/lib/trip_list.dart`**

```dart
import 'trip.dart';

class TripException implements Exception {
  TripException(this.message);

  final String message;

  @override
  String toString() => message;
}

class TripList {
  final List<Trip> _trips = [];

  List<Trip> get trips => List.unmodifiable(_trips);

  int get totalKm {
    var total = 0;
    for (final trip in _trips) {
      total += trip.km;
    }
    return total;
  }

  void add(Trip trip) {
    if (trip.name.trim().isEmpty) throw TripException('A trip needs a name');
    if (trip.km <= 0) throw TripException('A trip needs a distance above 0');
    _trips.add(trip);
  }
}
```

**`trips/lib/storage/trip_file.dart`**

```dart
import 'dart:convert';
import 'dart:io';

import '../trip.dart';
import '../trip_list.dart';

class TripFile {
  TripFile(String path) : _file = File(path);

  final File _file;

  Future<void> save(TripList list) async {
    await _file.writeAsString(jsonEncode(list.trips));
  }

  Future<TripList> load() async {
    final list = TripList();
    for (final json in jsonDecode(await _file.readAsString()) as List) {
      list.add(Trip.fromJson(json));
    }
    return list;
  }
}
```

**`trips/lib/output/report.dart`**

```dart
import 'package:collection/collection.dart';

import '../trip_list.dart';

String report(TripList list) {
  final lines = [
    for (final trip in list.trips) _line(trip.name, trip.km),
    _line('Total', list.totalKm),
  ];
  final longest = maxBy(list.trips, (trip) => trip.km);
  if (longest != null) lines.add('Longest: ${longest.name}');
  return lines.join('\n');
}

String _line(String name, int km) => '${name.padRight(8)}$km km';
```

**`trips/lib/distances/distance_finder.dart`**

```dart
class DistanceFinder {
  Future<int?> findKm(String place) async {
    await Future<void>.delayed(const Duration(seconds: 1));
    return const {'Bridge': 4, 'Beach': 9}[place];
  }
}
```

- `Trip.fromJson` is a second constructor. It makes a trip from saved data, and `toJson` does the opposite.
- `_trips` starts with `_`, so other files cannot touch it. They get `trips`, a copy that cannot be changed. New trips must go through `add`, which checks them.

### The start: bin

**`trips/bin/trips.dart`**

```dart
import 'package:trips/distances/distance_finder.dart';
import 'package:trips/output/report.dart';
import 'package:trips/storage/trip_file.dart';
import 'package:trips/trip.dart';
import 'package:trips/trip_list.dart';

Future<void> main() async {
  final finder = DistanceFinder();
  final list = TripList();

  for (final place in ['Bridge', 'Beach', 'Atlantis']) {
    final km = await finder.findKm(place);
    if (km == null) {
      print('No distance for $place');
      continue;
    }
    list.add(Trip(name: place, km: km));
  }

  try {
    list.add(Trip(name: '', km: 3));
  } on TripException catch (error) {
    print(error.message);
  }

  print(report(list));

  final file = TripFile('trips.json');
  await file.save(list);
  final saved = await file.load();
  print('Loaded ${saved.trips.length} trips from the file');
}
```

Run it from the `trips` folder:

```sh
dart run
```

After three seconds you see:

```text
No distance for Atlantis
A trip needs a name
Bridge  4 km
Beach   9 km
Total   13 km
Longest: Beach
Loaded 2 trips from the file
```

`dart run` alone starts the file in `bin` with the same name as the package. The program also makes a file, `trips.json`, in the folder where you ran it.

## 6. Use a function from another folder

In Dart you import a **file**. Then you can use everything in it that does not start with `_`.

| Where the other file is | What you write |
|---|---|
| Same folder | `import 'trip.dart';` |
| A folder below | `import 'storage/trip_file.dart';` |
| A folder above | `import '../trip_list.dart';` |
| In `lib/`, from `bin/` or `test/` | `import 'package:trips/trip_list.dart';` |
| A package from someone else | `import 'package:collection/collection.dart';` |
| Part of Dart itself | `import 'dart:io';` |

### A folder above

`lib/output/report.dart` needs `TripList` from `lib/trip_list.dart`:

```dart
import '../trip_list.dart';
```

| Part | What it means |
|---|---|
| `import` | I want to use code from another file |
| `'` | The path is text, so it is between quotes |
| `..` | Go one folder up: from `lib/output/` to `lib/` |
| `/trip_list.dart` | The file, with its ending |
| `;` | The end. Do not forget it |

Start at the folder of the file **you are writing in**, not at the top of the project.

The other file needs no special word. `class TripList` can be used by everyone, because its name does not start with `_`.

### From bin or test: the package path

`bin/trips.dart` uses the function `report`:

```dart
import 'package:trips/output/report.dart';
```

| Part | What it means |
|---|---|
| `package:` | Look in a package, not next to this file |
| `trips` | The `name` in `pubspec.yaml`. This is your own package |
| `/output/report.dart` | The path **inside `lib/`**. Do not write `lib` |

Then you call it:

```dart
print(report(list));
```

**Which one should I use?** Between files in `lib/`, both `'../trip_list.dart'` and `'package:trips/trip_list.dart'` work. Choose one and keep to it. This guide uses the short one. From `bin/` and `test/`, always use `package:`.

### What others can see

There is no `public` or `private` word. The name decides:

| Name | Who can use it |
|---|---|
| `report` | Every file that imports this one |
| `_line` | Only this file |
| `_trips` in a class | Only this **file**, not only this class |

### A package from someone else

`report.dart` uses `maxBy` from the package `collection`. Two things connect them:

1. `pubspec.yaml` has `collection: ^1.19.1` under `dependencies`. To add a package to your own project, run `dart pub add collection`. It writes the line and downloads the package.
2. The file has `import 'package:collection/collection.dart';`.

`^1.19.1` means that version or newer, but not version 2. Find packages on pub.dev. `pubspec.lock` remembers the exact versions. Keep it in git for an app.

### Common mistakes

| The message | What is wrong | Fix |
|---|---|---|
| `Method not found: 'Trip'` | The `import` line is missing | Add `import 'package:trips/trip.dart';` |
| `Error when reading 'lib/output/trip_list.dart': No such file or directory` | The path is wrong. The message shows where Dart looked | Write `'../trip_list.dart'` |
| `Error when reading 'lib/lib/trip.dart': No such file or directory` | You wrote `lib` in a package path | Write `package:trips/trip.dart` |
| `Method not found: '_line'` | The name starts with `_`, so it is only for its own file | Remove the `_`, if others should use it |
| `Couldn't resolve the package 'trip' in 'package:trip/trip.dart'` | The name is not the one in `pubspec.yaml` | Write `package:trips/...` |
| `Couldn't resolve the package 'http' in 'package:http/http.dart'` | The package is not in `pubspec.yaml` | Run `dart pub add http` |

VS Code with the Dart extension can add the line for you: click the red name, press `Ctrl+.` (`Cmd+.` on a Mac) and choose **Import**.

## 7. Errors

An error in Dart is called an **exception**. `throw` stops the function and sends it to whoever called it.

`trip_list.dart` makes its own kind:

```dart
if (trip.name.trim().isEmpty) throw TripException('A trip needs a name');
```

`bin/trips.dart` catches it:

```dart
try {
  list.add(Trip(name: '', km: 3));
} on TripException catch (error) {
  print(error.message);
}
```

Dart runs the code in `try`. If it throws a `TripException`, it jumps to the last part. `on` says which kind you can handle, and `error` is the object that was thrown.

If nobody catches it, the program stops. This is what you see when a file is not there:

```text
Unhandled exception:
PathNotFoundException: Cannot open file, path = 'nope.json' (OS Error: No such file or directory, errno = 2)
```

The first part is the kind, then comes the reason. Below it is a list of files and line numbers. Look for the first one that is yours. Catch only what you can do something about, such as telling the user.

## 8. Waiting for slow things

A web page or a big file takes time. Dart does not stop for it. The function gives you a **`Future`**: a promise that a value will come later.

```dart
final km = await finder.findKm(place);
```

- `Future<int?>` in `distance_finder.dart` says "later there will be an `int`, or `null`".
- `await` waits for it. In an app, the screen keeps working while you wait.
- A function that uses `await` must say `async`, as in `Future<void> main() async {`.

`DistanceFinder` waits one second and then gives a distance. It only plays a slow server. [A real call to a server](dart-real-things.md#web-api) looks the same from the outside.

If you forget `await`, you get the promise and not the value:

```text
Error: The argument type 'Future<int?>' can't be assigned to the parameter type 'int'.
```

## 9. A test

A test is code that runs your code and checks the answer. It goes in `test/`, and the file name must end in `_test.dart`.

**`trips/test/trip_list_test.dart`**

```dart
import 'package:test/test.dart';
import 'package:trips/trip.dart';
import 'package:trips/trip_list.dart';

void main() {
  test('adds up the distance', () {
    final list = TripList();
    list.add(Trip(name: 'Bridge', km: 4));
    list.add(Trip(name: 'Beach', km: 9));
    expect(list.totalKm, 13);
  });

  test('refuses an empty name', () {
    final list = TripList();
    expect(
      () => list.add(Trip(name: ' ', km: 3)),
      throwsA(isA<TripException>()),
    );
    expect(list.trips, isEmpty);
  });
}
```

`expect` gets the real value first and the value you want second. When you expect an exception, put `() =>` in front, so that `expect` can run the code itself.

```sh
dart test
```

You see:

```text
00:00 +2: All tests passed!
```

`+2` means that two tests passed. Change `13` to `12` and run it again. This is what a failing test looks like:

```text
00:00 +0 -1: test/trip_list_test.dart: adds up the distance [E]
  Expected: <12>
    Actual: <13>
```

Change it back to `13`. In a Flutter app, the command is `flutter test`.

Also run this now and then. It finds mistakes without starting the program:

```sh
dart analyze
```

```text
No issues found!
```

## 10. Try it yourself

1. **By boat.** In `first/flow.dart`, add `boat` to `Kind`. Run it, read the error and fix it. *Check:* the program prints the same as before.
2. **The shortest trip.** Make `lib/output/shortest.dart` with a function that takes a `TripList` and gives back the shortest `Trip`, or `null` for an empty list. Print its name after the report. *Check:* you see `Shortest: Bridge`.
3. **Remove a trip.** Give `TripList` a function `remove` that takes a name, and write a test for it. *Check:* `dart test` shows `+3`.
4. **A longest distance.** Refuse trips over 500 km, and write a test. *Check:* the test passes, and it fails when you take the new rule out.

[Answers](#answers)

## 11. If it does not work

Start with the **first** error. `bin/trips.dart:17:18` means line 17, character 18.

| The message | What is wrong | Fix |
|---|---|---|
| `Expected ';' after this.` | A `;` is missing | Put it at the end of the line |
| `Undefined name 'nmae'.` | A typing mistake, or the name does not exist here | Check the spelling. Capital letters count |
| `Can't assign to the final variable 'a'.` | `final` is set only once | Use `var` |
| `A value of type 'String' can't be assigned to a variable of type 'int'.` | Text where a number must be | Remove the quotes, or use `int.tryParse('2')`, which can give `null` |
| `Property 'length' cannot be accessed on 'String?' because it is potentially null.` | The value can be `null` | Use `?.`, `??` or an `if` |
| `Null check operator used on a null value` | You used `!` and there was nothing | Use an `if` instead of `!` |
| `RangeError (length): Invalid value` | You asked for an item that is not in the list | Check `length` first |
| `String starting with ' must end with '.` | A quote is missing | Close the text. Text with a `'` in it can go between `"` signs |
| `The type 'Kind' is not exhaustively matched by the switch cases` | A case is missing | Add it |
| `Required named parameter 'km' must be provided.` | You left out something `required` | Add `km: ...` to the call |

For messages about imports, see [Common mistakes](#common-mistakes).

All programs on this page were run with Dart 3.14.4 on Linux. They were not run on Windows or on a Mac.

**Next:** [Dart with real things: camera, files and more](dart-real-things.md), or [how to structure and publish a Dart app](../languages/dart.md).

## Answers

**1.** The error is `The type 'Kind' is not exhaustively matched by the switch cases`. Add the case to `label`:

```dart
Kind.boat => '${trip.name} by boat',
```

**2.** `lib/output/shortest.dart`:

```dart
import '../trip.dart';
import '../trip_list.dart';

Trip? shortest(TripList list) {
  Trip? result;
  for (final trip in list.trips) {
    if (result == null || trip.km < result.km) result = trip;
  }
  return result;
}
```

In `bin/trips.dart`, add the import, and the second line after the report:

```dart
import 'package:trips/output/shortest.dart';
```

```dart
print('Shortest: ${shortest(list)?.name}');
```

**3.** In `TripList`:

```dart
void remove(String name) {
  _trips.removeWhere((trip) => trip.name == name);
}
```

In the test file, inside `main`:

```dart
test('removes a trip', () {
  final list = TripList();
  list.add(Trip(name: 'Bridge', km: 4));
  list.remove('Bridge');
  expect(list.trips, isEmpty);
});
```

**4.** In `add`, before the last line:

```dart
if (trip.km > 500) throw TripException('A trip can be 500 km at most');
```

The test:

```dart
test('refuses a trip that is too long', () {
  final list = TripList();
  expect(
    () => list.add(Trip(name: 'Moon', km: 384400)),
    throwsA(isA<TripException>()),
  );
});
```
