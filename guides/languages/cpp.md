# C++ app structure, stack and publishing

This is how to build an app in C++, from the first file to a published app. It shows which tools to use, how the folders are structured and where to publish. The main example is a program for the terminal. [Which package to use for what](../packages/cpp.md). [Pick another language](../structure-a-web-app.md#pick-a-language)

## What you can make

| You want to make | Recommended stack | What you need | Where to publish |
|---|---|---|---|
| A terminal program | C++20 and CMake | Any computer, a C++ compiler, CMake, a free GitHub account | GitHub Releases |
| A desktop app | Qt and CMake | A compiler, CMake and Qt; read the Qt licence before you sell the app | GitHub Releases |
| A small game | raylib and CMake | A compiler, CMake and raylib; a free itch.io account | itch.io |
| A gadget | Arduino | An Arduino board, a USB cable and the free Arduino IDE | The board itself, and GitHub for the code |

## Recommended stack

This is for a terminal program. **Hover over a name** to see what it does.

- [C++20](#recommended-stack "Does: the version of the language. Compilers on Windows, macOS and Linux support most of it."): modern and well supported.
- [CMake](#recommended-stack "Does: tells the compiler which files to build, on every system."): most C++ libraries and editors understand it.
- [CTest](#recommended-stack "Does: runs your tests. It comes with CMake."): nothing extra to install.
- [AddressSanitizer](#recommended-stack "Does: stops the program and shows the line when it uses memory wrongly."): it finds mistakes that are hard to see.

## Folders

**Hover over a name** to see what it can contain and what does not belong there. **Click** it to see an example.

- [`src/`](#src "Can contain: your .cpp files. Not here: built programs or other people's libraries.")
  - [`src/main.cpp`](#srcmaincpp "Can contain: the main function that starts the program. Not here: every feature in one long file.")
- [`include/`](#include "Can contain: header files (.h or .hpp) that say what your code offers. Not here: most of the working code.")
- [`tests/`](#tests "Can contain: code that checks your code. Not here: code the program needs to run.")
- [`external/`](#external "Can contain: libraries made by other people. Not here: your own code.")
- [`build/`](#build "Can contain: what CMake builds. Not here: your own files, or anything you save in git.")
- [`CMakeLists.txt`](#cmakeliststxt "Can contain: the list of files to build and how to build them. Not here: C++ code.")
- [`.gitignore`](../files/gitignore.md "Can contain: names of files git must skip. Not here: the secrets themselves.")

## What goes where

| Name | Can contain | Does not belong |
|---|---|---|
| `src/` | Your .cpp files | Built programs or other people's libraries |
| `src/main.cpp` | The main function that starts the program | Every feature in one long file |
| `include/` | Header files (.h or .hpp) that say what your code offers | Most of the working code |
| `tests/` | Code that checks your code | Code the program needs to run |
| `external/` | Libraries made by other people | Your own code |
| `build/` | What CMake builds | Your own files, or anything you save in git |
| `CMakeLists.txt` | The list of files to build and how to build them | C++ code |
| `.gitignore` | Names of files git must skip | The secrets themselves |

## Examples

### `src/`

Your `.cpp` files, where the work is done.

- `src/main.cpp`: starts the program
- `src/greeting.cpp`: the code for one topic, here greetings

`src/greeting.cpp`:

```cpp
#include "greeting.hpp"

std::string greet(const std::string& name) {
  return "Welcome to " + name;
}
```

**Not like this:** a library you downloaded. It goes in `external/`, or CMake can get it for you.

### `src/main.cpp`

The first code that runs. Keep it short.

```cpp
#include <iostream>

#include "greeting.hpp"

int main() {
  std::cout << greet("my-app") << '\n';
}
```

Use `< >` for the language's own headers and for libraries. Use `" "` for your own files.

**Not like this:** `#include "greeting.cpp"`. Include the `.hpp` file, and list the `.cpp` file in `CMakeLists.txt`.

### `include/`

Header files. They say which functions exist, so other files can use them.

`include/greeting.hpp`:

```cpp
#pragma once

#include <string>

std::string greet(const std::string& name);
```

`#pragma once` stops the file from being read twice. The last line ends with `;` because the function's body is in `src/greeting.cpp`.

**Not like this:** `using namespace std;` in a header. Every file that includes it gets it too. Write `std::` instead.

### `tests/`

Small programs that check your code. One that returns 0 has passed.

`tests/greeting_test.cpp`:

```cpp
#include "greeting.hpp"

int main() {
  return greet("Sam") == "Welcome to Sam" ? 0 : 1;
}
```

Run it after a build with `ctest --test-dir build`.

**Not like this:** checks inside `src/main.cpp`. People who run your program do not need them.

### `external/`

Libraries by other people that you copy into your project. The starter app does not have this folder, because it needs none.

- `external/json/`: one library, with its own licence file

Often you do not need it: CMake can download a library, as shown under `CMakeLists.txt`.

**Not like this:** changing the code in here. Your changes are lost when you update the library.

### `build/`

Everything CMake makes. These two commands make it, or make it again:

```sh
cmake -B build
cmake --build build
```

- `build/myapp`: your program on Linux and macOS
- `build\Debug\myapp.exe`: your program with Visual Studio on Windows

If a build acts strangely, delete the folder and run both commands again.

**Not like this:** saving `build/` in git. Put `/build/` in `.gitignore`.

### `CMakeLists.txt`

The list of files to build. The order matters: name the project first, then make a target, then add things to it.

```cmake
cmake_minimum_required(VERSION 3.20)
project(myapp LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

add_library(core src/greeting.cpp)
target_include_directories(core PUBLIC include)

add_executable(myapp src/main.cpp)
target_link_libraries(myapp PRIVATE core)

enable_testing()
add_executable(tests tests/greeting_test.cpp)
target_link_libraries(tests PRIVATE core)
add_test(NAME tests COMMAND tests)
```

`add_library` groups code that the program and the tests share. `add_executable` makes a program. To add a file, put a space and its name after the last one: `add_library(core src/greeting.cpp src/files.cpp)`.

**Add a package.** C++ has no single package command. CMake can download a library when you build. This adds `fmt`, which formats text:

```cmake
include(FetchContent)
FetchContent_Declare(
  fmt
  GIT_REPOSITORY https://github.com/fmtlib/fmt.git
  GIT_TAG 12.2.1
)
FetchContent_MakeAvailable(fmt)

target_link_libraries(core PUBLIC fmt::fmt)
```

Put it after the `add_library` line, because `core` must exist first. Then you can write `#include <fmt/format.h>`.

`GIT_TAG` is one exact version. Copy it from the library's Releases page, because some start with `v`. To update, change it and build again. If the library is already installed on your computer, use `find_package(fmt REQUIRED)` in place of the `FetchContent` lines. `find_package(fmt 12 REQUIRED)` also asks for a version.

| You need | Library |
|---|---|
| Options in a terminal program | `CLI11` |
| Read and write JSON | `nlohmann/json` |
| Call a web address | `cpr` |
| Better tests | `Catch2` |
| A game or a window with graphics | `SFML` or `SDL` |

**Not like this:** `GIT_TAG main`. The library can change at any time and break your build.

### Passwords and keys

Read them from the environment when the program runs. This needs `#include <cstdlib>`:

```cpp
const char* key = std::getenv("API_KEY");
if (key == nullptr) {
  std::cerr << "Set API_KEY first\n";
  return 1;
}
```

**Not like this:** a real key in a `.cpp` file. It can be found in your code and inside the built program.

## Rules and habits

Only `CMakeLists.txt` is a fixed name. C++ does not force any folders, so all the others are habits. C projects often look the same, with `.c` files.

## Start it

**Shortcut:** press **Create an app** in the Codexandria side bar to get a ready folder with starter files.

Install a compiler and CMake first:

- **Windows:** Visual Studio with **Desktop development with C++**. It includes CMake.
- **macOS:** run `xcode-select --install`, then install CMake from cmake.org.
- **Linux:** install `g++` (or `gcc`), `make` and `cmake` with your package manager.

Make this `CMakeLists.txt`:

```cmake
cmake_minimum_required(VERSION 3.20)
project(myapp LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

add_executable(myapp src/main.cpp)
target_include_directories(myapp PRIVATE include)

enable_testing()
add_test(NAME starts COMMAND myapp)
```

And this `src/main.cpp`:

```cpp
#include <iostream>

int main() {
  std::cout << "Hello\n";
}
```

Then build and run it:

```sh
cmake -B build
cmake --build build
./build/myapp
```

With Visual Studio on Windows, the program is `build\Debug\myapp.exe`.

## Get it ready

Run the tests:

```sh
ctest --test-dir build -C Debug
```

Make the fast version to give to people:

```sh
cmake -B build-release -DCMAKE_BUILD_TYPE=Release
cmake --build build-release --config Release
```

To look for memory mistakes with GCC or Clang:

```sh
cmake -B build-check -DCMAKE_CXX_FLAGS="-fsanitize=address -g"
cmake --build build-check
./build-check/myapp
```

**Secrets:** never put a password or key in the program. People can read text inside a built file.

Before you publish, check that:

- [ ] the tests pass
- [ ] you built the Release version
- [ ] it runs on a computer without your developer tools
- [ ] the licences of your libraries allow what you plan to do
- [ ] `build` folders are listed in `.gitignore`

## Publish it

### A terminal program on GitHub Releases

This is free for public projects.

1. Put the code on GitHub.
2. Build the app on each system you want to support. A Windows build does not run on a Mac.
3. On GitHub, open your project and choose **Releases**, then **Draft a new release**.
4. Add a version tag such as `v1.0.0`, write what is new, attach the built files and publish.
5. Download it on another computer and try it.

On Windows, people may also need the Microsoft Visual C++ Redistributable. Windows and macOS may warn people about an app that is not signed. Signing for macOS needs the Apple Developer Program, 99 USD a year. Signing for Windows needs a certificate, which often costs money.

### A desktop app

Use the same steps. Qt programs also need the Qt files next to them: run `windeployqt` on Windows or `macdeployqt` on a Mac. Qt has free open source licences and paid ones, and each has rules, so read them first.

### A small game on itch.io

1. Make a free itch.io account and choose **Upload new project**.
2. Put the Release program and its images and sounds in one zip file.
3. Upload it, tick the system it runs on, and add pictures and a description.
4. Set the page to **Public**.

Steam is another choice. It costs 100 USD for each game, which you can earn back from sales. The first time, you must wait 21 days after paying and show a "coming soon" page for at least two weeks (checked December 2026). Check the current price.

### A gadget

Connect the board, choose it in the Arduino IDE and press **Upload**. The program stays on the board. Never share code that still has your Wi-Fi password in it.

## If it does not work

- **`undefined reference` or `unresolved external symbol`:** a `.cpp` file is missing from `add_executable`, or a library is missing from `target_link_libraries`.
- **`No such file or directory` for a header:** check the name and the folder in `target_include_directories`.
- **`Segmentation fault`:** the program used memory it should not. Run the AddressSanitizer build from [Get it ready](#get-it-ready).
- **CMake keeps using old settings:** delete the `build` folder and run `cmake -B build` again.
