# C++ with real things: camera, files and more

Each part is a small project of its own. Make its folder, put the files in it, build it and run it. New to C++? Read [Learn C++](cpp.md) first.

The examples were run on Debian Linux with GCC 14 in December 2026. Windows, macOS and a real camera were not tested. The camera code was tested with a video file.

| You want | Use | Go to |
|---|---|---|
| A photo from the camera | OpenCV | [Camera](#camera) |
| A window with live pictures | OpenCV | [A window](#a-window) |
| Read and write files | `<fstream>`, part of C++ | [Files](#files) |
| Keep data after a restart | SQLite | [Saving data](#saving-data) |
| Get data from a website | `cpr` and `nlohmann/json` | [Calling a web API](#calling-a-web-api) |
| Wait and count time | `<chrono>`, part of C++ | [Time](#time) |
| Read what the user types | `argc`, `argv` and `std::getline` | [Arguments and input](#arguments-and-input) |

## Before you start

You need a compiler and CMake 3.24 or newer. Build every project in the same way, from its own folder:

```sh
cmake -B build
cmake --build build
```

The program is then in `build/`, or in `build\Debug\` with Visual Studio on Windows. Start it from the project folder.

C++ has no camera or database of its own. Some parts need a library on your computer:

| System | OpenCV | SQLite | For the web API |
|---|---|---|---|
| Debian or Ubuntu | `sudo apt install libopencv-dev` | `sudo apt install libsqlite3-dev` | `sudo apt install libcurl4-openssl-dev libssl-dev git` |
| macOS with Homebrew | `brew install opencv` | Comes with the Xcode tools | Comes with the Xcode tools |
| Windows with vcpkg | `vcpkg install opencv4` | `vcpkg install sqlite3` | Nothing |

vcpkg is Microsoft's free tool for C++ libraries. Building OpenCV with it can take a long time. Then tell CMake where vcpkg is, the first time only:

```sh
cmake -B build -DCMAKE_TOOLCHAIN_FILE=C:/path/to/vcpkg/scripts/buildsystems/vcpkg.cmake
```

## Camera

OpenCV is a well-known library for cameras and pictures. What happens:

1. Your program asks for camera `0`, the first one.
2. The system decides if the program may use it. See [permission](#permission).
3. The camera starts, and its light goes on if it has one.
4. The program reads some pictures and throws them away, because the first ones are often dark.
5. It saves one picture as a file.
6. It closes the camera, and the light goes off.

### Where the files go

- `camera/CMakeLists.txt`: what to build, and the link to OpenCV
- `camera/include/devices/photo_camera.hpp`: says that `take_photo` exists
- `camera/src/devices/photo_camera.cpp`: does the work. The only file that knows about OpenCV
- `camera/src/main.cpp`: reads what the user typed and shows errors

The camera code has its own `devices` folder, so you can use it in another program without touching the rest.

**`camera/CMakeLists.txt`**

```cmake
cmake_minimum_required(VERSION 3.24)
project(camera LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

find_package(OpenCV REQUIRED COMPONENTS core imgcodecs videoio)

add_executable(camera src/main.cpp src/devices/photo_camera.cpp)
target_include_directories(camera PRIVATE include)
target_link_libraries(camera PRIVATE ${OpenCV_LIBS})
```

`find_package` looks for a library that is already installed. `${OpenCV_LIBS}` is the list of files it found.

**`camera/include/devices/photo_camera.hpp`**

```cpp
#pragma once

#include <string>

namespace devices {

void take_photo(const std::string& source, const std::string& photo_path);

}
```

**`camera/src/devices/photo_camera.cpp`**

```cpp
#include "devices/photo_camera.hpp"

#include <algorithm>
#include <filesystem>
#include <stdexcept>

#include <opencv2/imgcodecs.hpp>
#include <opencv2/videoio.hpp>

namespace devices {

namespace {

constexpr int warm_up_pictures = 10;

bool is_camera_number(const std::string& source) {
  return !source.empty() && source.size() <= 2 &&
         std::all_of(source.begin(), source.end(), [](char sign) { return sign >= '0' && sign <= '9'; });
}

}

void take_photo(const std::string& source, const std::string& photo_path) {
  if (!is_camera_number(source) && !std::filesystem::is_regular_file(source)) {
    throw std::runtime_error("There is no video called " + source);
  }

  cv::VideoCapture camera;
  const bool opened = is_camera_number(source) ? camera.open(std::stoi(source)) : camera.open(source);
  if (!opened) {
    throw std::runtime_error("Cannot open " + source);
  }

  cv::Mat picture;
  for (int count = 0; count <= warm_up_pictures; ++count) {
    if (!camera.read(picture)) {
      throw std::runtime_error(source + " opened, but gave no picture");
    }
  }

  if (!cv::imwrite(photo_path, picture)) {
    throw std::runtime_error("Cannot save " + photo_path);
  }
}

}
```

**`camera/src/main.cpp`**

```cpp
#include <exception>
#include <iostream>
#include <string>

#include "devices/photo_camera.hpp"

int main(int argc, char* argv[]) {
  if (argc != 2) {
    std::cerr << "Write a camera number, such as 0, or the name of a video file\n";
    return 1;
  }

  const std::string photo_path = "photo.jpg";
  try {
    devices::take_photo(argv[1], photo_path);
    std::cout << "Saved " << photo_path << '\n';
    return 0;
  } catch (const std::exception& error) {
    std::cerr << error.what() << '\n';
    return 1;
  }
}
```

`#include "devices/photo_camera.hpp"` connects the files. The path starts at `include/`, because `target_include_directories` names that folder.

| Line | What it does |
|---|---|
| `is_regular_file` | Checks that the video exists. OpenCV also accepts web addresses and commands for other video tools, and this program should not |
| `cv::VideoCapture camera` | The camera. It turns itself off at the closing `}`, also after an error |
| `camera.open(...)` | A number opens a camera, a text opens a video file. The answer is `false` when it fails |
| `cv::Mat picture` | An empty picture. `read` fills it |
| `cv::imwrite` | Saves it, over an older `photo.jpg`. The `.jpg` picks the kind of file |
| `namespace { ... }` | Names in here can be used only in this file |

### Run it

```sh
./build/camera 0
```

It says `Saved photo.jpg`. Open that file to check it.

**No camera, or you do not want to use it?** Give it a short video of at least 11 pictures instead:

```sh
./build/camera test.mp4
```

A video from your phone works if OpenCV can read its format. If you have `ffmpeg`, this makes a test video:

```sh
ffmpeg -f lavfi -i testsrc=duration=2:size=640x480:rate=10 -pix_fmt yuv420p test.mp4
```

### Permission

| System | Who asks | When the answer is no |
|---|---|---|
| Windows | Nobody asks. A switch decides: **Settings > Privacy & security > Camera**, then **Let desktop apps access your camera** | `Cannot open 0` or no picture |
| macOS | The Mac asks the first time, in the name of your terminal app. If the first run fails, allow it and run again | `Cannot open 0`. Change it in **System Settings > Privacy & Security > Camera** |
| Linux | Nobody asks. Your user must be allowed to use `/dev/video0`. On some systems that means being in the `video` group | `Cannot open 0` |

### If it does not work

| You see | Try |
|---|---|
| `Cannot open 0` | Close other programs that use the camera, check the permission, or try `1`. OpenCV may print its own warnings first |
| `Could not find a package configuration file provided by "OpenCV"` | OpenCV is not installed, or on Windows the vcpkg path is missing. See [Before you start](#before-you-start) |
| A dark photo | Make `warm_up_pictures` bigger |

## A window

C++ has no windows of its own. OpenCV can open a simple one for pictures. For buttons and menus, use Qt. For games, use raylib. This one shows the camera live, so the [permission](#permission) part counts here too.

**`window/CMakeLists.txt`**

```cmake
cmake_minimum_required(VERSION 3.24)
project(window LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

find_package(OpenCV REQUIRED COMPONENTS core highgui imgcodecs videoio)

add_executable(window src/main.cpp)
target_link_libraries(window PRIVATE ${OpenCV_LIBS})
```

**`window/src/main.cpp`**

```cpp
#include <filesystem>
#include <iostream>
#include <string>

#include <opencv2/highgui.hpp>
#include <opencv2/imgcodecs.hpp>
#include <opencv2/videoio.hpp>

int main(int argc, char* argv[]) {
  if (argc > 1 && !std::filesystem::is_regular_file(argv[1])) {
    std::cerr << "There is no video called " << argv[1] << '\n';
    return 1;
  }

  cv::VideoCapture camera;
  const bool opened = argc > 1 ? camera.open(argv[1]) : camera.open(0);
  if (!opened) {
    std::cerr << "Cannot open the camera or video\n";
    return 1;
  }

  const std::string title = "Press s to save, q to stop";
  cv::namedWindow(title);

  cv::Mat picture;
  while (camera.read(picture)) {
    cv::imshow(title, picture);
    const int key = cv::waitKey(30);

    if (key == 's') {
      std::cout << (cv::imwrite("picture.png", picture) ? "Saved picture.png\n" : "Cannot save\n");
    }
    if (key == 'q' || cv::getWindowProperty(title, cv::WND_PROP_VISIBLE) < 1) {
      break;
    }
  }
}
```

```sh
./build/window
./build/window test.mp4
```

The first line opens the camera, the second a video file. Click the window, then press `s` or `q`. Closing the window also stops the program, and the camera turns off. A video stops at its end.

- `imshow` only prepares the picture. `waitKey` draws it, waits up to 30 thousandths of a second and says which key was pressed. Without `waitKey` the window stays empty.
- It needs a desktop. On a server without a screen it cannot open.

## Files

This program reads a shopping list, sorts it and saves a second file. No permission question appears. The program can use the files that your user can use.

**`files/CMakeLists.txt`**

```cmake
cmake_minimum_required(VERSION 3.24)
project(files LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

add_executable(files src/main.cpp)
```

**`files/shopping.txt`**

```text
milk
bread

apples
```

**`files/src/main.cpp`**

```cpp
#include <algorithm>
#include <fstream>
#include <iostream>
#include <string>
#include <vector>

int main() {
  std::ifstream input("shopping.txt");
  if (!input) {
    std::cerr << "Cannot open shopping.txt\n";
    return 1;
  }

  std::vector<std::string> items;
  std::string line;
  while (std::getline(input, line)) {
    if (!line.empty()) {
      items.push_back(line);
    }
  }
  std::sort(items.begin(), items.end());

  std::ofstream output("shopping-sorted.txt");
  for (const std::string& item : items) {
    output << item << '\n';
  }
  output.close();
  if (!output) {
    std::cerr << "Cannot save shopping-sorted.txt\n";
    return 1;
  }
  std::cout << "Saved " << items.size() << " items\n";
}
```

```sh
./build/files
```

It prints `Saved 3 items`, and `shopping-sorted.txt` starts with `apples`.

- `ifstream` reads and `ofstream` writes. `if (!input)` asks "did it go wrong". Without the question, a missing file looks like an empty one.
- `"shopping.txt"` means "in the folder where the terminal is", not "next to the program". If it cannot be opened, run the program from the `files` folder.
- `ofstream` replaces the whole file without asking. Add `, std::ios::app` after the name to write at the end.
- `<filesystem>` has the rest: `std::filesystem::exists`, `create_directories` and paths that work on each system.

## Saving data

SQLite is a small database in one file. It needs no server.

**`saving/CMakeLists.txt`**

```cmake
cmake_minimum_required(VERSION 3.24)
project(saving LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

find_package(SQLite3 REQUIRED)

add_executable(saving src/main.cpp src/data/note_store.cpp)
target_include_directories(saving PRIVATE include)
target_link_libraries(saving PRIVATE SQLite::SQLite3)
```

**`saving/include/data/note_store.hpp`**

```cpp
#pragma once

#include <memory>
#include <string>
#include <vector>

#include <sqlite3.h>

namespace data {

struct CloseDatabase {
  void operator()(sqlite3* database) const { sqlite3_close(database); }
};

class NoteStore {
 public:
  explicit NoteStore(const std::string& path);

  void add(const std::string& text);

  std::vector<std::string> all() const;

 private:
  std::unique_ptr<sqlite3, CloseDatabase> database_;
};

}
```

**`saving/src/data/note_store.cpp`**

```cpp
#include "data/note_store.hpp"

#include <stdexcept>

namespace data {

namespace {

struct CloseStatement {
  void operator()(sqlite3_stmt* statement) const { sqlite3_finalize(statement); }
};

using Statement = std::unique_ptr<sqlite3_stmt, CloseStatement>;

void check(bool worked, sqlite3* database) {
  if (!worked) {
    throw std::runtime_error(std::string("Database: ") + sqlite3_errmsg(database));
  }
}

Statement prepare(sqlite3* database, const char* sql) {
  sqlite3_stmt* statement = nullptr;
  check(sqlite3_prepare_v2(database, sql, -1, &statement, nullptr) == SQLITE_OK, database);
  return Statement(statement);
}

}

NoteStore::NoteStore(const std::string& path) {
  sqlite3* database = nullptr;
  const int result = sqlite3_open(path.c_str(), &database);
  database_.reset(database);
  check(result == SQLITE_OK, database);

  const Statement create =
      prepare(database, "CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY, text TEXT NOT NULL)");
  check(sqlite3_step(create.get()) == SQLITE_DONE, database);
}

void NoteStore::add(const std::string& text) {
  const Statement insert = prepare(database_.get(), "INSERT INTO notes (text) VALUES (?)");
  check(sqlite3_bind_text(insert.get(), 1, text.c_str(), -1, SQLITE_TRANSIENT) == SQLITE_OK, database_.get());
  check(sqlite3_step(insert.get()) == SQLITE_DONE, database_.get());
}

std::vector<std::string> NoteStore::all() const {
  const Statement select = prepare(database_.get(), "SELECT text FROM notes ORDER BY id");
  std::vector<std::string> notes;
  int result = sqlite3_step(select.get());
  while (result == SQLITE_ROW) {
    notes.emplace_back(reinterpret_cast<const char*>(sqlite3_column_text(select.get(), 0)));
    result = sqlite3_step(select.get());
  }
  check(result == SQLITE_DONE, database_.get());
  return notes;
}

}
```

**`saving/src/main.cpp`**

```cpp
#include <exception>
#include <iostream>
#include <string>

#include "data/note_store.hpp"

int main(int argc, char* argv[]) {
  try {
    data::NoteStore store("notes.db");
    if (argc > 1) {
      store.add(argv[1]);
    }
    for (const std::string& note : store.all()) {
      std::cout << note << '\n';
    }
    return 0;
  } catch (const std::exception& error) {
    std::cerr << error.what() << '\n';
    return 1;
  }
}
```

```sh
./build/saving "Buy milk"
./build/saving "It's Sam's birthday"
./build/saving
```

The last command shows both notes, so they were kept.

- The `?` is a place for a value, and `sqlite3_bind_text` fills it. **Never** build the SQL with `+` from what a user typed. A `'` breaks it, and someone could run their own commands.
- SQLite is written in C, so it does not clean up by itself. The two `Close...` types tell `std::unique_ptr` how to close the database and each command.
- `NoteStore::add` means "the `add` that belongs to `NoteStore`". The class is in the header, the bodies are here.
- To start again, delete `notes.db`. Put `*.db` in `.gitignore`.

## Calling a web API

This asks Open-Meteo for the weather. It needs no key and is free for use that does not make money (check their terms). C++ cannot call a website by itself. `cpr` makes the request, and `nlohmann/json` reads the answer. CMake downloads both.

**`weather/CMakeLists.txt`**

```cmake
cmake_minimum_required(VERSION 3.24)
project(weather LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

if(WIN32)
  set(CPR_CURL_USE_LIBPSL OFF)
else()
  set(CPR_USE_SYSTEM_CURL ON)
endif()

include(FetchContent)
FetchContent_Declare(
  cpr
  GIT_REPOSITORY https://github.com/libcpr/cpr.git
  GIT_TAG 1.15.1
  GIT_SHALLOW ON
)
FetchContent_Declare(
  json
  URL https://github.com/nlohmann/json/releases/download/v3.12.0/json.tar.xz
  URL_HASH SHA256=42f6e95cad6ec532fd372391373363b62a14af6d771056dbfc86160e6dfff7aa
)
FetchContent_MakeAvailable(cpr json)

add_executable(weather src/main.cpp)
target_link_libraries(weather PRIVATE cpr::cpr nlohmann_json::nlohmann_json)
```

`cpr` uses a library called curl. macOS and Linux have one to use. On Windows, CMake builds it, so the first build takes longer. `CPR_CURL_USE_LIBPSL OFF` leaves out a check for cookies that needs one more build tool. This program does not use cookies.

**`weather/src/main.cpp`**

```cpp
#include <iostream>

#include <cpr/cpr.h>
#include <nlohmann/json.hpp>

int main() {
  const cpr::Response response = cpr::Get(
      cpr::Url{"https://api.open-meteo.com/v1/forecast"},
      cpr::Parameters{{"latitude", "51.5"}, {"longitude", "-0.12"}, {"current", "temperature_2m"}},
      cpr::Timeout{10000});

  if (response.error) {
    std::cerr << "The request failed: " << response.error.message << '\n';
    return 1;
  }
  if (response.status_code != 200) {
    std::cerr << "The website answered " << response.status_code << '\n';
    return 1;
  }

  try {
    const auto answer = nlohmann::json::parse(response.text);
    const double temperature = answer.at("current").at("temperature_2m");
    std::cout << "London: " << temperature << " C\n";
    return 0;
  } catch (const nlohmann::json::exception& error) {
    std::cerr << "The answer was not what we expected: " << error.what() << '\n';
    return 1;
  }
}
```

`./build/weather` prints `London:` and the temperature now. The website answers with JSON, which is data as text:

```json
{"current":{"temperature_2m":11.9}}
```

The real answer has more in it. `at("current")` goes into that part and throws an error if it is missing.

- No answer at all gives `response.error`. An answer such as 404 does not, so check `status_code` too.
- `Timeout` is in thousandths of a second. Without it, the program could wait very long.
- To check the error message, turn off your internet and run it again.
- If an API needs a key, read it with `std::getenv("API_KEY")`. Do not write it in the code. People can read text inside a built program.

## Time

This is a countdown for a break. It also shows the time when it starts.

**`timer/CMakeLists.txt`**

```cmake
cmake_minimum_required(VERSION 3.24)
project(timer LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

add_executable(timer src/main.cpp)
```

**`timer/src/main.cpp`**

```cpp
#include <chrono>
#include <format>
#include <iostream>
#include <thread>

int main() {
  using namespace std::chrono_literals;

  const auto now = std::chrono::floor<std::chrono::seconds>(std::chrono::system_clock::now());
  std::cout << std::format("Break starts at {:%Y-%m-%d %H:%M:%S} UTC", now) << std::endl;

  auto next = std::chrono::steady_clock::now();
  for (std::chrono::seconds left = 3s; left > 0s; left -= 1s) {
    std::cout << left.count() << std::endl;
    next += 1s;
    std::this_thread::sleep_until(next);
  }
  std::cout << "Back to work\n";
}
```

```sh
./build/timer
```

It counts `3`, `2`, `1` and says `Back to work`. Change `3s` to `5min` for a real break. You then see the seconds, from 300 down. Stop it early with `Ctrl+C`.

| Part | What it says |
|---|---|
| `system_clock` | The clock on the wall. It can jump when the computer corrects it |
| `steady_clock` | A stopwatch that only goes forward. Use it to measure and wait |
| `3s`, `5min` | Times with their unit, so nobody mixes up seconds and minutes |
| `sleep_until` | Wait for a moment. Small delays do not add up, as they do with `sleep_for` |
| `std::endl` | A new line, and show it now |

UTC is the same time everywhere, without summer time. Save times in UTC. The timer works only while the program runs. For something daily, let the system start your program: **Task Scheduler** on Windows, `cron` on Linux, `launchd` on macOS.

## Arguments and input

Arguments are the words after the program name. This program uses one, or asks if there is none.

**`temperature/CMakeLists.txt`**

```cmake
cmake_minimum_required(VERSION 3.24)
project(temperature LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

add_executable(temperature src/main.cpp)
```

**`temperature/src/main.cpp`**

```cpp
#include <format>
#include <iostream>
#include <sstream>
#include <string>

int main(int argc, char* argv[]) {
  std::string input;
  if (argc > 1) {
    input = argv[1];
  } else {
    std::cout << "Celsius: ";
    std::getline(std::cin, input);
  }

  std::istringstream reader(input);
  double celsius = 0;
  if (!(reader >> celsius) || !(reader >> std::ws).eof()) {
    std::cerr << "Write a number such as 21.5\n";
    return 1;
  }

  std::cout << std::format("{:.1f} C is {:.1f} F\n", celsius, celsius * 9 / 5 + 32);
}
```

```sh
./build/temperature 21.5
```

```text
21.5 C is 70.7 F
```

- `argc` is how many words there are. `argv[0]` is the program itself, so your first word is `argv[1]`. Check `argc` first: `argv[1]` without a word is a memory mistake.
- `reader >> celsius` turns text into a number. The second half of the `if` refuses extra signs, as in `21abc`.
- Try `./build/temperature hello`. You get the message and not a crash.

## Where to go next

[Build and publish a whole C++ app](../languages/cpp.md), or go back to [Learn C++](cpp.md).
