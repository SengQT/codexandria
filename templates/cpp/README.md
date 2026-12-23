# {{name}}

## Start it

```sh
cmake -B build
cmake --build build
./build/myapp
```

On Windows the program is in `build\Debug\myapp.exe`. Put new `.cpp` files in `src/` and add them to `CMakeLists.txt`.

Run the tests with `ctest --test-dir build`.
