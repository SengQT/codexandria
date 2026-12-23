# Learn C++: types, functions, folders and includes

This page teaches C++ by reading. You follow one small program, a playlist, from its first line to a project with folders, a package and a test. You can type along or only read.

Everything here was run on Debian Linux with GCC 14 and CMake 3.31 in December 2026. The commands for Windows and macOS were not tested. Error messages from other compilers use other words for the same thing. Long ones are shortened here.

- New to it: read from the top.
- Your code does not see another file: go to [Use a function from another folder](#use-a-function-from-another-folder).
- You want the camera, files or a window: go to [C++ with real things](cpp-real-things.md).

## What C++ is for

People use C++ where speed or direct control matters: games, browsers, robots, small devices and big programs such as photo editors. You write text files that end in `.cpp` and `.hpp`. A compiler turns them into a program for one kind of system.

It gives you more control than most languages, and it checks less. A mistake with memory can stop the program or give a wrong answer without a message. So turn on the warnings, as this page does.

**Install** a compiler and CMake. CMake tells the compiler which files to build.

- **Windows:** Visual Studio with **Desktop development with C++**. It includes CMake. Use the **Developer PowerShell** that comes with it.
- **macOS:** run `xcode-select --install`, then install CMake from `cmake.org`.
- **Debian or Ubuntu:** `sudo apt install g++ cmake make`

Then open a new terminal and check it:

```sh
cmake --version
```

You need 3.24 or newer. Ubuntu 22.04 has an older one, so get CMake from `cmake.org` there.

## The first file

Make a folder called `playlist`, with a folder called `src` in it. In `playlist`, make a file called `CMakeLists.txt`, with exactly that name:

```cmake
cmake_minimum_required(VERSION 3.24)
project(playlist LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

add_executable(playlist src/main.cpp)
```

It says: use C++20, and make a program called `playlist` from `src/main.cpp`. Now type this in `src/main.cpp`:

```cpp
#include <iostream>

int main() {
  std::cout << "My playlist\n";
}
```

Build it and run it from the `playlist` folder:

```sh
cmake -B build
cmake --build build
./build/playlist
```

It prints:

```text
My playlist
```

- The first command prepares a folder called `build`. The second one compiles. The third one runs the program.
- After a change, run the last two again. C++ does not run your text file, only the program made from it.
- With Visual Studio on Windows, the program is `.\build\Debug\playlist.exe`.

Until the [folders](#where-things-go) part, each example below is a whole `src/main.cpp`. Replace the old text with it, build and run.

## How to read a line

```cpp
std::cout << "My playlist\n";
```

Read it as "send this text to the terminal".

| Sign | What it says |
|---|---|
| `std` | The standard library, the code that comes with C++ |
| `::` | "Inside". Take something that belongs to `std` |
| `cout` | The terminal, for output. Say "see out" |
| `<<` | Send what is on the right to the left |
| `"..."` | Text, letter by letter |
| `\n` | Start a new line |
| `;` | The end. Every statement ends with it |

The other lines of the program:

| Line | What it says |
|---|---|
| `#include <iostream>` | Copy the header `iostream` in here, so the compiler knows `std::cout` |
| `int main()` | The function that runs first. `int` means it gives back a whole number. 0 means "it went well", and `main` gives 0 by itself |
| `{` and `}` | What belongs to `main` |

Big and small letters matter, so `Main` does not work.

## Values and types

A type says what a value can be. The compiler checks it before the program runs.

| Type | For | Example |
|---|---|---|
| `int` | Whole numbers | `185` |
| `double` | Numbers with a point | `4.5` |
| `bool` | Yes or no | `true` or `false` |
| `std::string` | Text | `"Blue Train"` |

```cpp
#include <iostream>
#include <string>

int main() {
  std::string title = "Blue Train";
  int seconds = 643;
  double rating = 4.5;
  bool liked = true;
  const auto minutes = seconds / 60;

  std::cout << title << ", " << minutes << " minutes, " << rating << ", " << liked << '\n';
}
```

It prints:

```text
Blue Train, 10 minutes, 4.5, 1
```

- `int seconds = 643;` means "make a whole number called seconds and put 643 in it".
- `const` means it cannot change later. Use it when you can.
- `auto` means "work out the type yourself". Here it is `int`.
- A `bool` prints as `1` or `0`.

**Always give a value at the start.** `int seconds;` alone holds whatever was in memory before. C++ does not set it to 0 for you.

**Names:** this page uses `song_count` for values and functions and `Song` for types. Other projects do it differently. Pick one way and keep to it.

### Text

```cpp
#include <iostream>
#include <string>

int main() {
  std::string title = "Blue";
  title += " Train";

  std::cout << title << '\n';
  std::cout << title.size() << '\n';
  std::cout << title.substr(0, 4) << '\n';
  std::cout << (title.find("Train") != std::string::npos) << '\n';
}
```

It prints:

```text
Blue Train
10
Blue
1
```

`find` gives the place where it starts. `std::string::npos` means "not found". `"..."` is text and `'...'` is one single sign, such as `'\n'`. `size` counts bytes, so a letter such as `é` can count as 2.

### Numbers

```cpp
#include <format>
#include <iostream>
#include <string>

int main() {
  const int seconds = 185;

  std::cout << seconds / 60 << '\n';
  std::cout << seconds % 60 << '\n';
  std::cout << seconds / 60.0 << '\n';
  std::cout << std::format("{}:{:02}", seconds / 60, seconds % 60) << '\n';
  std::cout << std::stoi("12") + 1 << '\n';
}
```

It prints:

```text
3
5
3.08333
3:05
13
```

- Two whole numbers give a whole number. The rest is cut off. `%` gives what is left over.
- `std::format` fills each `{}` in order. `{:02}` means "at least two digits, with a 0 in front".
- `std::stoi` turns text into a number. If the text is not a number, it throws an [error](#errors).

### Lists

A `std::vector` holds many values of one type, in order.

```cpp
#include <iostream>
#include <string>
#include <vector>

int main() {
  std::vector<std::string> titles = {"Blue Train", "So What"};
  titles.push_back("Naima");

  std::cout << titles[0] << '\n';
  std::cout << titles.back() << '\n';
  std::cout << titles.size() << '\n';
}
```

It prints:

```text
Blue Train
Naima
3
```

Counting starts at 0. `titles[7]` does not exist, but C++ does not stop you, and anything can happen. `titles.at(7)` checks the number and throws an error, so use `at` when you are not sure.

### Keys and values

A `std::map` finds a value by its key, as a dictionary finds a meaning by a word.

```cpp
#include <iostream>
#include <map>
#include <string>

int main() {
  std::map<std::string, int> plays;
  plays["Naima"] = 3;
  plays["So What"] += 1;

  std::cout << plays.at("Naima") << '\n';
  std::cout << plays["So What"] << '\n';
  std::cout << plays.contains("Blue Train") << '\n';
}
```

It prints:

```text
3
1
0
```

`plays["So What"]` makes the key if it is missing, with the value 0. `at` does not make one: it throws an error. `contains` only asks.

### Nothing

`std::optional` is a value that may be missing.

```cpp
#include <iostream>
#include <optional>
#include <string>

int main() {
  std::optional<std::string> album;
  std::cout << album.value_or("no album") << '\n';

  album = "Giant Steps";
  if (album) {
    std::cout << *album << '\n';
  }
}
```

It prints:

```text
no album
Giant Steps
```

`if (album)` asks "is there one". `*album` takes it out. Do that only after you asked. You will also see `nullptr`, which means "this pointer points at nothing". See [Memory](#memory-only-the-start).

## If, loops, functions and types

### If and loops

```cpp
#include <iostream>
#include <vector>

int main() {
  const std::vector<int> lengths = {185, 643, 260};
  int total = 0;

  for (int seconds : lengths) {
    if (seconds > 600) {
      std::cout << seconds << " is long\n";
    } else if (seconds > 200) {
      std::cout << seconds << " is normal\n";
    } else {
      std::cout << seconds << " is short\n";
    }
    total += seconds;
  }

  for (int number = 3; number > 0; --number) {
    std::cout << number << ' ';
  }
  std::cout << "\nTotal: " << total << '\n';
}
```

It prints:

```text
185 is short
643 is long
260 is normal
3 2 1 
Total: 1088
```

- `for (int seconds : lengths)` goes through a list, one value at a time.
- The other `for` counts. It has a start, a question asked before each round, and a step. `--number` takes 1 away.
- Compare with `==` (the same), `!=` (not the same), `<`, `>`, `<=` and `>=`. Join two questions with `&&` (and) or `||` (or).
- One `=` puts a value in. `if (total = 5)` is a mistake that compiles. The warnings on this page find it.

### Functions

A function takes something in, does one job and gives something back.

```cpp
#include <iostream>
#include <string>

int with_pause(int seconds, int pause = 2) {
  return seconds + pause;
}

void add_star(std::string& title) {
  title += " *";
}

int count_letters(const std::string& title) {
  return static_cast<int>(title.size());
}

int main() {
  std::string title = "Naima";
  add_star(title);

  std::cout << with_pause(260) << '\n';
  std::cout << with_pause(260, 5) << '\n';
  std::cout << title << '\n';
  std::cout << count_letters(title) << '\n';
}
```

It prints:

```text
262
265
Naima *
7
```

| Part | What it says |
|---|---|
| `int` at the start | What comes out. `void` means nothing |
| `int seconds` | What goes in. The function gets its own copy |
| `pause = 2` | Used when the caller leaves it out |
| `std::string& title` | A **reference**: the caller's own text, not a copy. The function can change it |
| `const std::string& title` | The caller's own text, but only to read. No copy, no change |

Use `const ...&` for text, lists and your own types. Use a plain copy for small things such as `int`. `static_cast<int>` turns one kind of number into another on purpose.

A function must stand above the place where it is used, or be declared there first. This matters for [headers](#what-a-header-is).

### Your own types

A `struct` keeps data together. A `class` keeps data and guards it.

```cpp
#include <iostream>
#include <string>
#include <vector>

struct Song {
  std::string title;
  int seconds = 0;
};

class Playlist {
 public:
  void add(const Song& song) {
    songs_.push_back(song);
  }

  int total_seconds() const {
    int total = 0;
    for (const Song& song : songs_) {
      total += song.seconds;
    }
    return total;
  }

 private:
  std::vector<Song> songs_;
};

int main() {
  Playlist evening;
  evening.add({"Naima", 260});
  evening.add({"So What", 545});

  std::cout << evening.total_seconds() << '\n';
}
```

It prints:

```text
805
```

- `song.seconds` takes one part out of a `Song`.
- `public` is for everyone. `private` is only for code in the class, so others must use `add`.
- `const` after `total_seconds()` promises that it only reads.
- A `struct` or `class` ends with `};`. The `;` is easy to forget.

### Memory, only the start

The values above clean up after themselves at the closing `}`. You do not need `new` or `delete`, which older code uses. If you must make one object that lives longer than the function that made it, use `std::unique_ptr` from `<memory>`:

```cpp
#include <iostream>
#include <memory>
#include <string>

int main() {
  const auto title = std::make_unique<std::string>("Naima");
  std::cout << *title << '\n';
}
```

It prints:

```text
Naima
```

It is a pointer, which means it holds the place of the text in memory. `*` goes to that place. When the pointer ends, it frees the memory. As a beginner you rarely need more.

## Where things go

One file gets too long. This is the same program in folders. **Hover over a name** to see what it can contain. **Click it** to see the file.

- `playlist/`
  - [`CMakeLists.txt`](#tell-cmake-about-the-files "Can contain: the list of files to build, the include folders and the libraries. Not here: C++ code.")
  - [`include/`](#what-a-header-is "Can contain: header files (.hpp) that say what exists. Not here: most of the working code.")
    - [`song.hpp`](#the-same-folder "Can contain: the Song type. Not here: printing or reading files.")
    - [`playlist.hpp`](#the-same-folder "Can contain: the names of the playlist functions. Not here: their code.")
    - [`text/`](#a-folder-above "Can contain: headers about showing things as text. Not here: sums.")
  - [`src/`](#a-folder-below "Can contain: your .cpp files, where the work is done. Not here: built programs or other people's libraries.")
    - [`main.cpp`](#a-folder-below "Can contain: the start of the program. Not here: every feature in one long file.")
    - [`playlist.cpp`](#the-same-folder "Can contain: the code of the functions in playlist.hpp. Not here: the main function.")
    - [`text/`](#a-folder-above "Can contain: the code for the headers in include/text. Not here: sums.")
  - [`tests/`](#one-test "Can contain: code that checks your code. Not here: code the program needs to run.")

Only the name `CMakeLists.txt` is fixed. The folders are habits, but most C++ people know them. `build/` also appears. CMake makes it, so do not edit it or save it in git.

## What a header is

The compiler reads one `.cpp` file at a time and knows nothing about the others. So C++ splits code in two:

| File | Holds | Ends with | Example |
|---|---|---|---|
| Header, `.hpp` or `.h` | The **declaration**: "this function exists" | `;` | `int total_seconds(...);` |
| Source, `.cpp` | The **definition**: what it does | `{ ... }` | `int total_seconds(...) { return 0; }` |

Then two tools work one after the other:

1. The **compiler** turns each `.cpp` file into a piece of the program. It needs the declarations, which `#include` copies in.
2. The **linker** joins the pieces. It needs every definition once.

So there are two kinds of errors. "Not declared" comes from the compiler: a missing `#include`. "Undefined reference" comes from the linker: a missing `.cpp` file.

## Use a function from another folder

Three questions decide if it works:

1. **Did you include its header?** The path starts at the file itself or at an include folder.
2. **Which namespace is it in?** Write that name in front.
3. **Is its `.cpp` file in `CMakeLists.txt`?**

### The same folder

`include/song.hpp` has the data type:

**`playlist/include/song.hpp`**

```cpp
#pragma once

#include <string>

namespace music {

struct Song {
  std::string title;
  std::string artist;
  int seconds = 0;
};

}
```

`include/playlist.hpp` is next to it and needs `Song`:

**`playlist/include/playlist.hpp`**

```cpp
#pragma once

#include <map>
#include <string>
#include <vector>

#include "song.hpp"

namespace music {

int total_seconds(const std::vector<Song>& songs);

std::map<std::string, int> seconds_by_artist(const std::vector<Song>& songs);

}
```

This line connects them:

```cpp
#include "song.hpp"
```

| Part | What it says |
|---|---|
| `#include` | "Copy that file in here before you compile" |
| `"` `"` | My own file. Look next to this file first, then in the include folders |
| `song.hpp` | The path, with the ending. Use `/` between folders on every system |
| No `;` | Lines with `#` do not end with one |

With `<` and `>` the compiler looks only in the include folders. Use them for the standard library and for packages.

`#pragma once` means "copy this file only once". Every header needs it.

`namespace music { ... }` is a family name. It keeps your `Song` apart from a `Song` in some library. Inside the braces you write `Song`. Outside you write `music::Song`.

The code for `playlist.hpp` is in `src/playlist.cpp`:

**`playlist/src/playlist.cpp`**

```cpp
#include "playlist.hpp"

namespace music {

int total_seconds(const std::vector<Song>& songs) {
  int total = 0;
  for (const Song& song : songs) {
    total += song.seconds;
  }
  return total;
}

std::map<std::string, int> seconds_by_artist(const std::vector<Song>& songs) {
  std::map<std::string, int> totals;
  for (const Song& song : songs) {
    totals[song.artist] += song.seconds;
  }
  return totals;
}

}
```

`playlist.hpp` is not in `src/`. It is found because `include/` is an include folder. You set that in [CMake](#tell-cmake-about-the-files).

### A folder above

`include/text/song_line.hpp` is one folder deeper and needs `song.hpp`, which is above it:

**`playlist/include/text/song_line.hpp`**

```cpp
#pragma once

#include <string>

#include "song.hpp"

namespace music {

std::string duration_text(int seconds);

std::string song_line(const Song& song);

}
```

**`playlist/src/text/song_line.cpp`**

```cpp
#include "text/song_line.hpp"

#include <format>

namespace music {

std::string duration_text(int seconds) {
  return std::format("{}:{:02}", seconds / 60, seconds % 60);
}

std::string song_line(const Song& song) {
  return std::format("{} - {} ({})", song.artist, song.title, duration_text(song.seconds));
}

}
```

`"song.hpp"` works from the deeper folder, because the path may start at `include/`. You could also write `"../song.hpp"`, where `..` means one folder up. The first way keeps working when you move the file, so it is the better habit.

### A folder below

`src/main.cpp` uses everything:

**`playlist/src/main.cpp`**

```cpp
#include <exception>
#include <iostream>
#include <vector>

#include "playlist.hpp"
#include "saved_songs.hpp"
#include "text/song_line.hpp"

int main() {
  try {
    const std::vector<music::Song> songs = music::read_songs("songs.json");

    for (const music::Song& song : songs) {
      std::cout << music::song_line(song) << '\n';
    }
    for (const auto& [artist, seconds] : music::seconds_by_artist(songs)) {
      std::cout << artist << ": " << music::duration_text(seconds) << '\n';
    }
    std::cout << "Total: " << music::duration_text(music::total_seconds(songs)) << '\n';
    return 0;
  } catch (const std::exception& error) {
    std::cerr << error.what() << '\n';
    return 1;
  }
}
```

The line `#include "text/song_line.hpp"` means "from an include folder, go into `text` and take `song_line.hpp`".

`const auto& [artist, seconds]` takes the two parts of each map entry and gives them names.

### A package someone else made

The songs come from a JSON file, which is data as text. C++ cannot read JSON by itself. `nlohmann/json` can. The header of our reader does not mention it:

**`playlist/include/saved_songs.hpp`**

```cpp
#pragma once

#include <string>
#include <vector>

#include "song.hpp"

namespace music {

std::vector<Song> read_songs(const std::string& path);

}
```

**`playlist/src/saved_songs.cpp`**

```cpp
#include "saved_songs.hpp"

#include <fstream>
#include <stdexcept>

#include <nlohmann/json.hpp>

namespace music {

std::vector<Song> read_songs(const std::string& path) {
  std::ifstream file(path);
  if (!file) {
    throw std::runtime_error("Cannot open " + path);
  }

  std::vector<Song> songs;
  for (const auto& item : nlohmann::json::parse(file)) {
    const Song song{item.at("title"), item.at("artist"), item.at("seconds")};
    if (song.seconds <= 0) {
      throw std::runtime_error(song.title + " needs a length above 0");
    }
    songs.push_back(song);
  }
  return songs;
}

}
```

**`playlist/songs.json`**

```json
[
  { "title": "Naima", "artist": "John Coltrane", "seconds": 260 },
  { "title": "Blue Train", "artist": "John Coltrane", "seconds": 643 },
  { "title": "So What", "artist": "Miles Davis", "seconds": 545 }
]
```

`#include <nlohmann/json.hpp>` has `<` `>` because it is not your own file. The package page tells you this path and the namespace.

### Tell CMake about the files

**`playlist/CMakeLists.txt`**

```cmake
cmake_minimum_required(VERSION 3.24)
project(playlist LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

if(MSVC)
  add_compile_options(/W4)
else()
  add_compile_options(-Wall -Wextra)
endif()

include(FetchContent)
FetchContent_Declare(
  json
  URL https://github.com/nlohmann/json/releases/download/v3.12.0/json.tar.xz
  URL_HASH SHA256=42f6e95cad6ec532fd372391373363b62a14af6d771056dbfc86160e6dfff7aa
)
FetchContent_MakeAvailable(json)

add_library(core src/playlist.cpp src/saved_songs.cpp src/text/song_line.cpp)
target_include_directories(core PUBLIC include)
target_link_libraries(core PRIVATE nlohmann_json::nlohmann_json)

add_executable(playlist src/main.cpp)
target_link_libraries(playlist PRIVATE core)

enable_testing()
add_executable(playlist_test tests/playlist_test.cpp)
target_link_libraries(playlist_test PRIVATE core)
add_test(NAME playlist_test COMMAND playlist_test)
```

A **target** is something CMake builds. Here there are three: the library `core`, the program and the test.

| Line | What it says |
|---|---|
| `-Wall -Wextra` or `/W4` | Show many warnings. Read them all |
| `FetchContent_Declare` | Download this exact version of the package. You need the internet for the first build. `URL_HASH` stops the build if the file is not the expected one |
| `add_library(core ...)` | Your code without `main`, so the program and the test can share it. **Every new `.cpp` file goes in this list** |
| `target_include_directories(core PUBLIC include)` | `include/` is an include folder. `PUBLIC` means also for targets that use `core` |
| `target_link_libraries(playlist PRIVATE core)` | The program uses `core`. `PRIVATE` means only this target needs to know |

Headers are not in the list. `#include` finds them. Now build and run it from the `playlist` folder. It needs the test file from [One test](#one-test) too:

```sh
cmake -B build
cmake --build build
./build/playlist
```

```text
John Coltrane - Naima (4:20)
John Coltrane - Blue Train (10:43)
Miles Davis - So What (9:05)
John Coltrane: 15:03
Miles Davis: 9:05
Total: 24:08
```

### When the connection is wrong

**You forgot `#include "text/song_line.hpp"` in `main.cpp`.** The compiler does not know the name:

```text
src/main.cpp:13:27: error: ‘song_line’ is not a member of ‘music’
   13 |       std::cout << music::song_line(song) << '\n';
      |                           ^~~~~~~~~
```

`13:27` is line 13, letter 27.

**The path is wrong,** such as `#include "song_line.hpp"` without `text/`:

```text
src/main.cpp:7:10: fatal error: song_line.hpp: No such file or directory
    7 | #include "song_line.hpp"
      |          ^~~~~~~~~~~~~~~
```

Write the path from the include folder. If it is right, look at `target_include_directories`.

**You forgot the namespace,** as in `duration_text(seconds)`:

```text
src/main.cpp:17:38: error: ‘duration_text’ was not declared in this scope; did you mean ‘music::duration_text’?
   17 |       std::cout << artist << ": " << duration_text(seconds) << '\n';
      |                                      ^~~~~~~~~~~~~
      |                                      music::duration_text
```

The compiler even gives the right name. Sometimes it works without `music::`, because C++ also looks in the namespace of the values you pass in. Write it anyway, so a reader knows where the function comes from.

**The `.cpp` file is not in `CMakeLists.txt`.** Each file compiles, and then the linker fails:

```text
/usr/bin/ld: CMakeFiles/playlist.dir/src/main.cpp.o: in function `main':
main.cpp:(.text+0xbc): undefined reference to `music::song_line[abi:cxx11](music::Song const&)'
collect2: error: ld returned 1 exit status
```

Look for `undefined reference to`. After it comes the function. Add `src/text/song_line.cpp` to `add_library`. You get the same error when the header and the `.cpp` file do not match, for example `int` in one and `double` in the other. Visual Studio calls it `unresolved external symbol`.

**You wrote a function with its body in a header.** Every `.cpp` file that includes it gets its own copy, and the linker finds too many. This happens with `bool is_long(const Song& song) { return song.seconds > 600; }` in `song.hpp`:

```text
/usr/bin/ld: libcore.a(playlist.cpp.o): in function `music::is_long(music::Song const&)':
playlist.cpp:(.text+0x0): multiple definition of `music::is_long(music::Song const&)'; CMakeFiles/playlist.dir/src/main.cpp.o:main.cpp:(.text+0x0): first defined here
```

Put the body in a `.cpp` file, or write `inline` in front of the function. Functions inside a `class { ... }` are `inline` already. For the same reason, never `#include` a `.cpp` file.

**A header has no `#pragma once`** and comes in twice:

```text
include/song.hpp:6:8: error: redefinition of ‘struct music::Song’
    6 | struct Song {
      |        ^~~~
```

**What can others use?** Everything you declare in a header, except what is `private` in a class. To keep a helper function inside one `.cpp` file, leave it out of the header and put it in a `namespace { ... }` without a name.

## Errors

A **compiler or linker error** stops the build. An **exception** happens while the program runs, such as a missing file.

`throw` in `read_songs` stops the work and sends an error up. `catch` in `main` receives it and shows it. Rename `songs.json` and run the program:

```text
Cannot open songs.json
```

The program looks for the file in the folder where your terminal is, not next to the program.

Without `try` and `catch`, the program stops like this:

```text
terminate called after throwing an instance of 'std::runtime_error'
  what():  Cannot open songs.json
```

`what():` is the message. Catch by `const std::exception&`, and only where you can do something useful, such as tell the user. An empty `catch` hides the reason.

**Memory mistakes** often give only `Segmentation fault`. With GCC or Clang, let AddressSanitizer look for them:

```sh
cmake -B build-check -DCMAKE_CXX_FLAGS="-fsanitize=address -g"
cmake --build build-check
./build-check/playlist
```

If it finds a mistake, it prints a report with the file and the line. If it prints nothing extra, it found none in the parts that ran.

## Waiting for slow things

`std::async` runs a function beside the rest of your program. `get` waits for its answer.

```cpp
#include <chrono>
#include <future>
#include <iostream>
#include <thread>

int find_length() {
  std::this_thread::sleep_for(std::chrono::seconds(1));
  return 260;
}

int main() {
  std::future<int> length = std::async(std::launch::async, find_length);
  std::cout << "Looking for the song\n";
  std::cout << length.get() << '\n';
}
```

It prints:

```text
Looking for the song
260
```

The number comes one second later. `std::future<int>` is a promise of an `int`.

Do not change the same value from two such functions at once. That is a data race, and the result can be anything. Give each its own values and join the answers after `get`.

On Linux, some systems need one more line in CMake for threads: `find_package(Threads REQUIRED)`, and then `Threads::Threads` in `target_link_libraries`.

## One test

A test is a small program that runs your code and checks the answer. It passes when it gives back 0.

**`playlist/tests/playlist_test.cpp`**

```cpp
#include <iostream>

#include "playlist.hpp"
#include "text/song_line.hpp"

int main() {
  const int total = music::total_seconds({{"Naima", "John Coltrane", 260}, {"So What", "Miles Davis", 545}});
  if (total != 805) {
    std::cerr << "total_seconds gave " << total << ", not 805\n";
    return 1;
  }

  const std::string text = music::duration_text(185);
  if (text != "3:05") {
    std::cerr << "duration_text gave " << text << ", not 3:05\n";
    return 1;
  }

  return 0;
}
```

It shares `core` with the program, so it tests the real code. Build, then run it:

```sh
cmake --build build
ctest --test-dir build --output-on-failure -C Debug
```

Passing ends like this:

```text
100% tests passed, 0 tests failed out of 1
```

Now change `{:02}` to `{}` in `song_line.cpp` and do both again. The test shows what is wrong:

```text
duration_text gave 3:5, not 3:05
```

Change it back. Bigger projects use a test library such as `Catch2`.

## Try it yourself

Do these in the finished project. The [answers](#answers) are at the end.

1. Add the song `Giant Steps` by John Coltrane, 286 seconds. Check: the total is `28:54`.
2. Add a function `longest_song` to `playlist.hpp` and `playlist.cpp`. It gives back the longest `Song`. Print its title in `main.cpp`. Check: you see `Blue Train`.
3. Make a new folder pair, `include/rules/` and `src/rules/`, with `fits.hpp` and `fits.cpp`. The function `fits(int seconds, int limit)` says if the music fits in that time. Print its answer in `main.cpp`. Check: with the total and a limit of 1800 you see `1`, and with 600 you see `0`.
4. Remove `src/rules/fits.cpp` from `CMakeLists.txt` and build. Check: you see `undefined reference`. Put it back.

## If it does not work

| You see | What it means and what to do |
|---|---|
| `expected ';' before` | A `;` is missing, often on the line above |
| `was not declared in this scope` | A typing mistake, a missing `#include` or a missing namespace |
| `No such file or directory` | The path in `#include` is wrong, or the include folder is not set |
| `undefined reference to` | A `.cpp` file is missing from `CMakeLists.txt`, or a library from `target_link_libraries` |
| `multiple definition of` | The same function has two bodies. Did you write a body in a header, or include a `.cpp` file? |
| `Segmentation fault` | The program used memory it may not use. Run the [AddressSanitizer build](#errors) |
| The old program runs | You did not build after the change. Run `cmake --build build` |
| CMake keeps old settings | Delete the `build` folder and run `cmake -B build` again |

Fix the first error first. The others are often caused by it.

**Next:** [C++ with real things: camera, files and more](cpp-real-things.md), or [build and publish a whole C++ app](../languages/cpp.md).

## Answers

**1.** In `songs.json`, add a `,` after the last song and this line:

```json
{ "title": "Giant Steps", "artist": "John Coltrane", "seconds": 286 }
```

**2.** In `playlist.hpp`, inside the namespace:

```cpp
Song longest_song(const std::vector<Song>& songs);
```

In `playlist.cpp`, inside the namespace. Add `#include <algorithm>` and `#include <stdexcept>` at the top:

```cpp
Song longest_song(const std::vector<Song>& songs) {
  if (songs.empty()) {
    throw std::runtime_error("The playlist is empty");
  }
  return *std::max_element(songs.begin(), songs.end(), [](const Song& a, const Song& b) {
    return a.seconds < b.seconds;
  });
}
```

In `main.cpp`, before `return 0;`:

```cpp
std::cout << music::longest_song(songs).title << '\n';
```

**3.** `include/rules/fits.hpp`:

```cpp
#pragma once

namespace music {

bool fits(int seconds, int limit);

}
```

`src/rules/fits.cpp`:

```cpp
#include "rules/fits.hpp"

namespace music {

bool fits(int seconds, int limit) {
  return seconds <= limit;
}

}
```

Add `src/rules/fits.cpp` to `add_library(core ...)`. In `main.cpp`, add `#include "rules/fits.hpp"` at the top and this before `return 0;`:

```cpp
std::cout << music::fits(music::total_seconds(songs), 1800) << '\n';
```
