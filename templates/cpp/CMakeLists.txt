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
