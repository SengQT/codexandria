# C++ libraries: JSON, CLI11, SFML and what else to use

A package is code someone else wrote that you can use in your app. In C++ it is called a **library**. This page says how to add libraries, which one is useful for what, and how the main ones look in code.

**Just starting?** You need `nlohmann/json`, and `SFML` if you make a game. The rest of this page is for looking things up later.

The examples on this page were run on Linux in December 2026.

## Add a library

C++ has no package tool of its own. There are three common ways:

| Way | Good for |
|---|---|
| CMake's `FetchContent` | A few libraries. It downloads them and builds them with your program |
| The system's packages, such as `sudo apt install libopencv-dev` | Large libraries that take long to build |
| vcpkg or Conan | Many libraries, or a team. They are package tools you install first |

This page uses `FetchContent`. A whole `CMakeLists.txt`:

```cmake
cmake_minimum_required(VERSION 3.24)
project(plants LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

include(FetchContent)
FetchContent_Declare(json
  GIT_REPOSITORY https://github.com/nlohmann/json.git
  GIT_TAG v3.12.0
  GIT_SHALLOW ON)
FetchContent_Declare(cli11
  GIT_REPOSITORY https://github.com/CLIUtils/CLI11.git
  GIT_TAG v2.6.1
  GIT_SHALLOW ON)
FetchContent_MakeAvailable(json cli11)

add_executable(plants src/main.cpp)
target_link_libraries(plants PRIVATE nlohmann_json::nlohmann_json CLI11::CLI11)
```

Build and run it on Linux or Mac:

```sh
cmake -B build
cmake --build build
./build/plants --help
```

| You want to | Do this |
|---|---|
| Add a library | Add a `FetchContent_Declare`, its name in `FetchContent_MakeAvailable`, and its target in `target_link_libraries` |
| Update a library | Change `GIT_TAG` to a newer version from its GitHub page |
| Remove a library | Delete it in the same three places |
| Start clean | Delete the folder `build/` |

The first build needs internet and can take minutes.

## Which library for what

### Data and web

| Library | Useful for | Skip it when |
|---|---|---|
| `nlohmann/json` | Reading and writing JSON | You have no JSON |
| `libcpr/cpr` | Calling a web address | Your program does not use the internet |
| `yhirose/cpp-httplib` | A small web server | Another language fits a website better |
| SQLite, from your system's packages | A database in one file | You save one small list |

### Tools, text and tests

| Library | Useful for | Skip it when |
|---|---|---|
| `CLIUtils/CLI11` | Options in a terminal tool | You read one value from `argv` |
| `ArthurSonzogni/FTXUI` | Screens inside the terminal | You print a few lines |
| `fmtlib/fmt` | Putting values into text | Your compiler has `std::format` or `std::print` |
| `gabime/spdlog` | Logs | `std::cerr` is enough |
| `catchorg/Catch2` | Tests | You already use GoogleTest |
| `google/googletest` | Tests, in many large projects | You already use Catch2 |

### Windows, games and images

| Library | Useful for | Skip it when |
|---|---|---|
| `SFML/SFML` | 2D games, sound and keys, in C++ style | You need 3D |
| `libsdl-org/SDL` | The same, on more systems, in C style | SFML is enough |
| `raysan5/raylib` | A first game, with few lines | You want a full engine |
| Qt | Desktop apps with menus and forms | Your program works in the terminal |
| `ocornut/imgui` | Buttons and sliders for your own tools | Other people use the app |
| OpenCV | The camera, and finding things in images | You only show images |
| Eigen | Maths with matrices | You have a few numbers |

For a large 3D game, use an engine, such as Godot or Unreal.

C++ already has lists, maps, files, time, threads and random numbers.

## nlohmann/json and CLI11

This uses the `CMakeLists.txt` above. With this in `plants.json`:

```json
[{ "name": "Basil", "days": 2 }, { "name": "Mint", "days": 3 }]
```

Put this in `src/main.cpp`:

```cpp
#include <fstream>
#include <iostream>
#include <string>

#include <CLI/CLI.hpp>
#include <nlohmann/json.hpp>

int main(int argc, char** argv) {
    CLI::App app{"Lists your plants"};
    std::string path;
    int days = 7;
    app.add_option("file", path, "The JSON file")->required()->check(CLI::ExistingFile);
    app.add_option("--days", days, "Only plants that need water within this many days");
    CLI11_PARSE(app, argc, argv);

    try {
        std::ifstream file(path);
        const auto plants = nlohmann::json::parse(file);
        for (const auto& plant : plants) {
            if (plant.at("days").get<int>() <= days) {
                std::cout << plant.at("name").get<std::string>() << '\n';
            }
        }
    } catch (const nlohmann::json::exception& error) {
        std::cerr << "Could not read " << path << ": " << error.what() << '\n';
        return 1;
    }
}
```

Run `./build/plants plants.json --days 2`. You see `Basil`.

`at` gives an error when a name is missing. **Not like this:** `plant["nmae"]`. On a value that cannot change, a wrong name there can crash the program.

## Catch2

Add these to `CMakeLists.txt`:

```cmake
FetchContent_Declare(catch2
  GIT_REPOSITORY https://github.com/catchorg/Catch2.git
  GIT_TAG v3.11.0
  GIT_SHALLOW ON)
FetchContent_MakeAvailable(catch2)

add_executable(tests tests/price_test.cpp)
target_link_libraries(tests PRIVATE Catch2::Catch2WithMain)
```

Put this in `tests/price_test.cpp`, build, and run `./build/tests`:

```cpp
#include <catch2/catch_test_macros.hpp>

int total(int count, int price) {
    return count * price;
}

TEST_CASE("total multiplies count and price") {
    REQUIRE(total(2, 5) == 10);
    REQUIRE(total(0, 5) == 0);
}
```

`Catch2WithMain` has its own `main`, so you write none. In a real test, include your own header in place of writing `total` here.

## SFML

This is for SFML 3. Code for SFML 2 looks different and does not work with it. On Linux, SFML also needs some system packages. Its website lists them.

```cmake
FetchContent_Declare(sfml
  GIT_REPOSITORY https://github.com/SFML/SFML.git
  GIT_TAG 3.0.2
  GIT_SHALLOW ON)
FetchContent_MakeAvailable(sfml)

add_executable(ball src/ball.cpp)
target_link_libraries(ball PRIVATE SFML::Graphics)
```

`src/ball.cpp`:

```cpp
#include <optional>

#include <SFML/Graphics.hpp>

int main() {
    sf::RenderWindow window(sf::VideoMode({800, 600}), "Ball");
    window.setFramerateLimit(60);
    sf::CircleShape ball(30.f);
    ball.setFillColor(sf::Color::Green);

    while (window.isOpen()) {
        while (const std::optional event = window.pollEvent()) {
            if (event->is<sf::Event::Closed>()) window.close();
        }
        ball.move({2.f, 0.f});
        window.clear();
        window.draw(ball);
        window.display();
    }
}
```

Every game has this loop: read what the player did, move things, draw them, and start again.

## Before you add a library

- Read its licence. Some have rules for programs you sell.
- Never use `GIT_TAG main`. The library can change and break your build.

## Next

- [Build and publish a C++ app](../languages/cpp.md).
