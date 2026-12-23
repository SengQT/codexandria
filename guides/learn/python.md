# Learn Python: types, functions, folders and imports

You will build one small program: it tells you which plants need water today. It starts as three lines and ends as a project with folders, a package from the internet and a test.

## What Python is for

People use Python for scripts, web servers, data and AI, because it is short and easy to read. It is not the usual choice for phone apps or for code inside a web page.

### What to install

1. **Python 3**, the newest version, from python.org. On Linux it is often there already.
2. **VS Code**, and in it the extension **Python** from Microsoft.

Open a terminal in VS Code with **Terminal**, then **New Terminal**. A terminal is a place to type commands. Check that Python is there:

```sh
python --version
```

You should see a number such as `Python 3.15.1`. The examples here were run with that version on Linux. If `python` is not found, try `python3`, and on Windows also `py`. Then use the one that works in all commands below.

### Your first file

Make a folder named `garden-app` and open it in VS Code with **File**, then **Open Folder**. Make a folder named `practice` in it, and save this file in there:

**`garden-app/practice/first.py`**

```python
plant = "Basil"
days_dry = 3
print(f"{plant} had no water for {days_dry} days")
```

Run it. Your terminal must be in the `garden-app` folder, not in `practice`:

```sh
python practice/first.py
```

You see:

```text
Basil had no water for 3 days
```

Change `3` to `5`, save the file and run it again. That is the whole routine: write, save, run, read.

## How to read a line

```python
days_dry = 3
```

| Sign | What it says |
|---|---|
| `days_dry` | A name. You choose it |
| `=` | Put the value on the right into the name on the left. It does not ask "is it equal?" |
| `3` | The value, here a whole number |

The last line has more signs:

```python
print(f"{plant} had no water for {days_dry} days")
```

| Sign | What it says |
|---|---|
| `print` | A function that comes with Python. It shows text in the terminal |
| `(` and `)` | Run the function. What is between them is given to it |
| `f` | This text can have values in it |
| `"` | Start and end of a text |
| `{plant}` | Put the value of `plant` here |

Python reads the file from top to bottom, one line at a time. A line needs no `;` at the end. Capital letters matter: `plant` and `Plant` are two names.

**The spaces at the start of a line mean something.** Lines that belong together start with the same number of spaces. Use four. You will see this at the first `if`.

## Values and names

Every value has a type, which is what kind of thing it is.

**`garden-app/practice/values.py`**

```python
name = "Basil"
every_days = 2
height_cm = 12.5
outside = True
rooms = ["kitchen", "balcony", "bedroom"]
plant = {"name": "Basil", "every_days": 2}
last_fed = None

rooms.append("office")

print(type(name), type(every_days), type(height_cm), type(outside))
print(rooms[0], len(rooms))
print(plant["name"], plant.get("colour"))
print(last_fed is None)
```

Run `python practice/values.py`:

```text
<class 'str'> <class 'int'> <class 'float'> <class 'bool'>
kitchen 4
Basil None
True
```

| Type | Example | Use it for |
|---|---|---|
| `str`, text | `"Basil"` | Names and messages. Always in quotes |
| `int`, whole number | `2` | Counting |
| `float`, number with a point | `12.5` | Measuring |
| `bool`, yes or no | `True`, `False` | Answers to a question. Note the capital letter |
| `list` | `["kitchen", "balcony"]` | Many things in an order |
| `dict` | `{"name": "Basil"}` | Facts with a name: the part before `:` is the key |
| `None` | `None` | "There is nothing here". Check it with `is None` |

Counting starts at 0, so `rooms[0]` is the first room.

`plant["colour"]` stops the program with a `KeyError` when that key is missing. `plant.get("colour")` gives `None` instead.

Names use small letters, with `_` between words: `days_dry`. A name in capitals, such as `ENOUGH_RAIN_MM`, tells people that the value should not change.

### Text and numbers

| Write | You get |
|---|---|
| `len("Basil")` | `5` |
| `"Basil".lower()` | `'basil'` |
| `" Basil ".strip()` | `'Basil'` |
| `"sil" in "Basil"` | `True` |
| `"kitchen,office".split(",")` | `['kitchen', 'office']` |
| `"2" + "3"` | `'23'`, because these are texts |
| `int("2") + int("3")` | `5` |
| `7 / 2` | `3.5` |
| `7 // 2` and `7 % 2` | `3` and `1`: how many times it fits, and what is left |
| `0.1 + 0.2` | `0.30000000000000004` |

The last row is not a bug in your code. Computers store most decimals as a very close number. Count money in whole cents.

## If and loops

**`garden-app/practice/decide.py`**

```python
days_dry = {"Basil": 3, "Cactus": 4, "Mint": 1}

for name, days in days_dry.items():
    if days >= 4:
        print(f"{name}: very dry")
    elif days >= 2:
        print(f"{name}: dry")
    else:
        print(f"{name}: fine")

waterings = 0
while waterings < 2:
    waterings += 1
print(f"Watered {waterings} times")
```

```text
Basil: dry
Cactus: very dry
Mint: fine
Watered 2 times
```

- `for` does the lines under it once for each thing. `.items()` gives the key and the value together.
- `if`, `elif` and `else` try one question after the other. Only the first one that is true runs.
- `while` repeats as long as the answer is yes. If nothing in it changes the answer, it never stops. Press `Ctrl+C` to stop a program.
- The `:` at the end of a line opens a group, and the four spaces show what is in the group.

| Compare | Meaning |
|---|---|
| `==` and `!=` | Equal, and not equal |
| `<`, `<=`, `>`, `>=` | Smaller, smaller or equal, bigger, bigger or equal |
| `and`, `or`, `not` | Both, at least one, the opposite |

## Functions

A function is a piece of code with a name. Values go in, and one value comes out.

**`garden-app/practice/functions.py`**

```python
def days_left(every_days: int, days_dry: int = 0) -> int:
    return max(every_days - days_dry, 0)


print(days_left(7, 4))
print(days_left(7))
print(days_left(every_days=2, days_dry=5))
```

```text
3
7
0
```

| Sign | What it says |
|---|---|
| `def` | Make a function |
| `days_left` | Its name |
| `every_days: int` | The first value that goes in. It should be a whole number |
| `days_dry: int = 0` | The second value. If you leave it out, it is `0` |
| `-> int` | A whole number comes out |
| `return` | Give this back and leave the function |

A function without `return` gives back `None`. `max` comes with Python and gives the biggest of its values.

### Type hints

`: int` and `-> int` are type hints. They are for people and tools. **Python does not check them when the program runs.** This line gives no warning about the type. It fails later, inside the function:

```python
days_left("7", 4)
```

```text
TypeError: unsupported operand type(s) for -: 'str' and 'int'
```

A tool can find this before you run anything. See [Check the types](#check-the-types).

## Your own types

A plant has a name, a number of days and more. A class keeps them together. This is the first file of the real program, so it goes in a new folder, `garden`:

**`garden-app/garden/plant.py`**

```python
from dataclasses import dataclass


@dataclass
class Plant:
    name: str
    every_days: int
    days_dry: int
    outside: bool = False

    def is_dry(self) -> bool:
        return self.days_dry >= self.every_days
```

- `class Plant` makes a new type. Class names start with a capital letter.
- `@dataclass` writes the boring part for you, so that `Plant("Basil", 2, 3)` works. It comes with Python, but you must import it.
- A function inside a class is called a method. `self` is the plant you ask.

Use it like this:

```python
basil = Plant("Basil", every_days=2, days_dry=3)
print(basil.name, basil.is_dry())
```

```text
Basil True
```

You do not write `self` when you call `basil.is_dry()`. Python fills it in.

## Where things go

**Hover over a name** to see what it can contain. **Click it** to see the file.

- [`garden-app/`](#your-first-file "Can contain: the whole project. Open this folder in VS Code and run every command here. Not here: other projects.")
  - [`garden/`](#use-a-function-from-another-folder "Can contain: the code of the program. Not here: tests or practice files.")
    - [`__init__.py`](#the-file-__init__py "Can contain: nothing, or the few names other people should use. Not here: the whole program.")
    - [`__main__.py`](#start-the-program "Can contain: what happens when you start the program. Not here: rules about plants.")
    - [`plant.py`](#your-own-types "Can contain: what a plant is. Not here: reading files or printing.")
    - [`storage.py`](#start-the-program "Can contain: reading the list of plants. Not here: deciding who needs water.")
    - [`watering.py`](#a-folder-below "Can contain: the rule for who needs water. Not here: printing.")
    - [`weather/`](#a-folder-above "Can contain: code about rain and sun. Not here: code about files.")
  - [`practice/`](#your-first-file "Can contain: small files to try things. Not here: code the program needs.")
  - [`tests/`](#one-test "Can contain: files such as test_watering.py. Not here: code the program needs.")
  - [`plants.json`](#start-the-program "Can contain: your plants. Not here: code.")
  - [`requirements.txt`](#a-package-someone-else-made "Can contain: the packages to install. Not here: code or passwords.")
  - [`.venv/`](#a-package-someone-else-made "Can contain: installed packages. Not here: your own code.")

A `.py` file is called a **module**. A folder with modules is called a **package**. Give them short names with small letters and no dash, because `import my-app` is not valid Python.

One rule helps you choose: a file has one job, and its name says which. When you cannot name a file without "and", make two files.

### The file `__init__.py`

This file tells Python and its tools that a folder is a package. It can be empty. Make two of them, on Linux or Mac like this. In VS Code on any system, use **New File**:

```sh
mkdir -p garden/weather tests
touch garden/__init__.py garden/weather/__init__.py
```

Python 3 can import from a folder without it. Make it anyway in a package: some tools skip folders that do not have it.

## Use a function from another folder

The line that connects two files is an `import`. It has two forms:

| Form | Looks like | It means |
|---|---|---|
| Relative | `from .plant import Plant` | Start from the folder of this file |
| Absolute | `from garden.plant import Plant` | Start from the folder where you started Python |

Inside `garden`, both work. This guide uses relative imports inside the package, and absolute imports from outside it, such as in tests.

### The same folder

`garden/storage.py` needs `Plant` from `garden/plant.py`. The line is:

```python
from .plant import Plant
```

| Sign | What it says |
|---|---|
| `from` | Get something from this file |
| `.` | The folder that this file is in |
| `plant` | The file `plant.py`, without `.py` |
| `import Plant` | Take only `Plant`. You can now use that name here |

### A folder above

This file is one folder deeper, in `weather`. It needs `Plant`, which is one folder up:

**`garden-app/garden/weather/rain.py`**

```python
from ..plant import Plant

ENOUGH_RAIN_MM = 5


def rain_waters(plant: Plant, rain_mm: int) -> bool:
    return plant.outside and rain_mm >= ENOUGH_RAIN_MM
```

| Sign | What it says |
|---|---|
| `..` | One folder up from this file, here `garden` |
| `plant` | The file `plant.py` in that folder |

One dot is this folder, two dots is one up, three dots is two up. There is no `/` in an import.

### A folder below

`watering.py` is in `garden`. It needs `rain_waters` from the folder `weather`:

**`garden-app/garden/watering.py`**

```python
from .plant import Plant
from .weather.rain import rain_waters


def plants_to_water(plants: list[Plant], rain_mm: int) -> list[Plant]:
    result = []
    for plant in plants:
        if plant.is_dry() and not rain_waters(plant, rain_mm):
            result.append(plant)
    return result
```

| Sign | What it says |
|---|---|
| `.weather` | The folder `weather`, next to this file |
| `.rain` | The file `rain.py` in it |
| `import rain_waters` | The function in that file |

Write only the name in the import, without `()`. The brackets come later, when you run it: `rain_waters(plant, rain_mm)`.

### What must be public

Nothing. Python has no word such as `export`. Every name at the left edge of a file can be imported. A name that starts with `_`, such as `_clean_name`, tells people "this is only for this file", but Python does not stop them.

Importing a file **runs** it. So a `print` at the left edge prints at every import. Keep only functions, classes and fixed values there.

### A package someone else made

`rich` prints tables. It does not come with Python, so install it. First make a virtual environment, a folder that keeps the packages of this project away from other projects:

```sh
python -m venv .venv
source .venv/bin/activate
```

On Windows in PowerShell, the second line is `.venv\Scripts\Activate.ps1`. When it is on, `(.venv)` stands at the start of the line in the terminal. Turn it on again in each new terminal. The command `deactivate` turns it off.

List the packages in a file:

**`garden-app/requirements.txt`**

```text
pytest==9.2.0
rich==15.0.0
```

Install them:

```sh
python -m pip install -r requirements.txt
```

Now this works in any file of the project. There is no dot, because it is not your file:

```python
from rich.table import Table
```

In VS Code, press `Ctrl+Shift+P`, choose **Python: Select Interpreter** and pick the one in `.venv`. If you do not, the editor marks the import as missing while the program works.

### Start the program

The list of plants:

**`garden-app/plants.json`**

```json
[
  { "name": "Basil", "every_days": 2, "days_dry": 3 },
  { "name": "Cactus", "every_days": 20, "days_dry": 4 },
  { "name": "Tomato", "every_days": 1, "days_dry": 1, "outside": true }
]
```

The file that reads it:

**`garden-app/garden/storage.py`**

```python
import json
from pathlib import Path

from .plant import Plant


def load_plants(path: Path) -> list[Plant]:
    rows = json.loads(path.read_text(encoding="utf-8"))
    return [Plant(**row) for row in rows]
```

- `json` and `pathlib` come with Python. You import them, but you do not install them.
- `json.loads` turns the text into a list of dicts.
- `[Plant(**row) for row in rows]` makes a new list: one `Plant` for each row. `**row` gives every key of the dict to the class, so `"name"` becomes `name=`.

The file that joins everything:

**`garden-app/garden/__main__.py`**

```python
import sys
from pathlib import Path

from rich.console import Console
from rich.table import Table

from .storage import load_plants
from .watering import plants_to_water

PLANTS_FILE = Path(__file__).parent.parent / "plants.json"


def main() -> None:
    try:
        rain_mm = int(sys.argv[1]) if len(sys.argv) > 1 else 0
    except ValueError:
        sys.exit("Write the rain in whole millimetres, such as 5")

    try:
        plants = load_plants(PLANTS_FILE)
    except FileNotFoundError:
        sys.exit(f"There is no file {PLANTS_FILE.name}. Make it first")

    table = Table(title="Water today")
    table.add_column("Plant")
    table.add_column("Days dry", justify="right")
    for plant in plants_to_water(plants, rain_mm):
        table.add_row(plant.name, str(plant.days_dry))
    Console().print(table)


main()
```

- `sys.argv` is the list of words you typed. `sys.argv[1]` is the first word after the program's name.
- `__file__` is the place of this file. `.parent` is its folder, and `.parent.parent` is one higher. So the program finds `plants.json` from any place.

Run it from `garden-app`. Write the package name, with no `.py` and no `/`:

```sh
python -m garden
```

```text
     Water today     
┏━━━━━━━━┳━━━━━━━━━━┓
┃ Plant  ┃ Days dry ┃
┡━━━━━━━━╇━━━━━━━━━━┩
│ Basil  │        3 │
│ Tomato │        1 │
└────────┴──────────┘
```

With 8 mm of rain, the tomato outside needs nothing:

```sh
python -m garden 8
```

```text
    Water today     
┏━━━━━━━┳━━━━━━━━━━┓
┃ Plant ┃ Days dry ┃
┡━━━━━━━╇━━━━━━━━━━┩
│ Basil │        3 │
└───────┴──────────┘
```

### Why `python -m`

| Command | Python looks for your imports in |
|---|---|
| `python -m garden` | The folder you are in now |
| `python garden/watering.py` | The folder `garden`, where that file is |

With `-m`, Python knows that `garden` is a package, so the dots work. It runs the file `__main__.py` in it. To run one other module, use dots: `python -m garden.watering`. That one prints nothing, because it only has a function.

You will often see this at the end of a file:

```python
if __name__ == "__main__":
    main()
```

It means "only when this file was started, not when it was imported". You need it when a file has both functions for others and a program of its own. `__main__.py` is never imported here, so it does not need it.

### Errors with imports

Each of these is a real message, with what caused it. Read the last line first.

**You started a file with relative imports directly.** `python garden/watering.py` gives:

```text
Traceback (most recent call last):
  File "/home/you/garden-app/garden/watering.py", line 1, in <module>
    from .plant import Plant
ImportError: attempted relative import with no known parent package
```

Start it as a module: `python -m garden`, from the folder above `garden`.

**You started Python in the wrong folder.** The same happens when a file in `practice` has `from garden.plant import Plant` and you run it with `python practice/try_plant.py`:

```text
Traceback (most recent call last):
  File "/home/you/garden-app/practice/try_plant.py", line 1, in <module>
    from garden.plant import Plant
ModuleNotFoundError: No module named 'garden'
```

Python looked in `practice`. Run `python -m practice.try_plant` from `garden-app`.

**The name is wrong, or it is in another file.**

```text
Traceback (most recent call last):
  File "<string>", line 1, in <module>
    from garden.watering import plant_to_water
ImportError: cannot import name 'plant_to_water' from 'garden.watering' (/home/you/garden-app/garden/watering.py)
```

The file was found, but not the name in it. Compare the letters.

**Too many dots.** With `from ...plant import Plant` in `garden/weather/rain.py`:

```text
Traceback (most recent call last):
  File "<frozen runpy>", line 201, in _run_module_as_main
  File "<frozen runpy>", line 87, in _run_code
  File "/home/you/garden-app/garden/__main__.py", line 8, in <module>
    from .watering import plants_to_water
  File "/home/you/garden-app/garden/watering.py", line 2, in <module>
    from .weather.rain import rain_waters
  File "/home/you/garden-app/garden/weather/rain.py", line 1, in <module>
    from ...plant import Plant
ImportError: attempted relative import beyond top-level package
```

Three dots go above `garden`, and Python does not know a package there. Count again: one dot is the folder of the file.

**Two files import each other.** Here someone added `from .watering import plants_to_water` to `plant.py`:

```text
Traceback (most recent call last):
  File "<frozen runpy>", line 201, in _run_module_as_main
  File "<frozen runpy>", line 87, in _run_code
  File "/home/you/garden-app/garden/__main__.py", line 7, in <module>
    from .storage import load_plants
  File "/home/you/garden-app/garden/storage.py", line 4, in <module>
    from .plant import Plant
  File "/home/you/garden-app/garden/plant.py", line 1, in <module>
    from .watering import plants_to_water
  File "/home/you/garden-app/garden/watering.py", line 1, in <module>
    from .plant import Plant
ImportError: cannot import name 'Plant' from partially initialized module 'garden.plant' (most likely due to a circular import) (/home/you/garden-app/garden/plant.py)
```

`plant.py` waits for `watering.py`, which waits for `plant.py`. Move the shared part to a third file, or take away one of the imports.

**The package is not installed**, or the environment is off:

```text
ModuleNotFoundError: No module named 'rich'
```

Turn on `.venv` again, then run the install command.

**Your file has the name of a Python module.** Never name a file `random.py`, `json.py` or `test.py`. With your own `practice/random.py`, a file next to it that uses `random.choice` gets:

```text
AttributeError: module 'random' has no attribute 'choice' (consider renaming '/home/you/garden-app/practice/random.py' since it has the same name as the standard library module named 'random' and prevents importing that standard library module)
```

Rename your file.

## Errors

When something goes wrong, Python stops and shows a traceback, the list of places it was in. Read it from the bottom: the last line says what happened, and the line above it says where. This is `int("two")` in a file:

```text
Traceback (most recent call last):
  File "/home/you/garden-app/practice/broken.py", line 1, in <module>
    days = int("two")
ValueError: invalid literal for int() with base 10: 'two'
```

`__main__.py` above handles two errors:

```python
try:
    plants = load_plants(PLANTS_FILE)
except FileNotFoundError:
    sys.exit(f"There is no file {PLANTS_FILE.name}. Make it first")
```

- `try` runs the lines that can fail.
- `except FileNotFoundError` runs only for that one kind of error.
- `sys.exit("text")` shows the text and stops. The computer then knows that the program failed.

Try it: rename `plants.json`, run `python -m garden`, and rename it back.

```text
There is no file plants.json. Make it first
```

Do not write `except:` with nothing after it. It also hides the mistakes you did not think of. To say no in your own function, use `raise`:

```python
if every_days < 1:
    raise ValueError("every_days must be 1 or more")
```

## Waiting for slow things

A program often waits: for a website or a file. Threads let it wait for several things at the same time. Here `sleep` plays the slow website:

**`garden-app/practice/wait.py`**

```python
import time
from concurrent.futures import ThreadPoolExecutor


def ask_weather(city: str) -> str:
    time.sleep(1)
    return f"{city}: dry"


cities = ["Hanoi", "Oslo", "Lima"]

start = time.perf_counter()
for city in cities:
    print(ask_weather(city))
print(f"One by one: {time.perf_counter() - start:.0f} seconds")

start = time.perf_counter()
with ThreadPoolExecutor() as pool:
    for answer in pool.map(ask_weather, cities):
        print(answer)
print(f"Together: {time.perf_counter() - start:.0f} seconds")
```

```text
Hanoi: dry
Oslo: dry
Lima: dry
One by one: 3 seconds
Hanoi: dry
Oslo: dry
Lima: dry
Together: 1 seconds
```

- `pool.map` runs the function once for each city, each in its own thread, and keeps the order. Write `ask_weather` without `()`, because the pool runs it.
- `with` waits until all are done and then cleans up.
- `:.0f` in the text means "no digits after the point".

Threads help with waiting. They normally do not make heavy calculations faster.

You will also meet `async` and `await`, in web frameworks for example. They solve the same problem in another way:

**`garden-app/practice/wait_async.py`**

```python
import asyncio


async def ask_weather(city: str) -> str:
    await asyncio.sleep(1)
    return f"{city}: dry"


async def main() -> None:
    answers = await asyncio.gather(ask_weather("Hanoi"), ask_weather("Oslo"))
    print(answers)


asyncio.run(main())
```

```text
['Hanoi: dry', 'Oslo: dry']
```

`async def` makes a function that can wait, `await` waits for it, and `asyncio.run` starts the first one. If you forget `await`, you see `RuntimeWarning: coroutine 'ask_weather' was never awaited`, and the function does not run.

## One test

A test is code that runs your function and checks the answer.

**`garden-app/tests/test_watering.py`**

```python
from garden.plant import Plant
from garden.watering import plants_to_water


def test_dry_plant_needs_water():
    basil = Plant("Basil", every_days=2, days_dry=3)
    mint = Plant("Mint", every_days=2, days_dry=1)
    assert plants_to_water([basil, mint], rain_mm=0) == [basil]


def test_rain_helps_only_outside():
    tomato = Plant("Tomato", every_days=1, days_dry=1, outside=True)
    basil = Plant("Basil", every_days=1, days_dry=1)
    assert plants_to_water([tomato, basil], rain_mm=8) == [basil]
```

`assert` means "this must be true". pytest finds files and functions whose names start with `test_`. The imports are absolute, because the test is outside `garden`.

```sh
python -m pytest
```

```text
=================== test session starts ====================
platform linux -- Python 3.15.1, pytest-9.2.0, pluggy-1.7.0
rootdir: /home/you/garden-app
collected 2 items

tests/test_watering.py ..                            [100%]

==================== 2 passed in 0.03s =====================
```

A dot is a test that passed. Now break the rule on purpose: change `>=` to `>` in `plant.py` and run it again. A test that never fails checks nothing.

```text
=========================== short test summary info ============================
FAILED tests/test_watering.py::test_rain_helps_only_outside - AssertionError:...
========================= 1 failed, 1 passed in 0.03s ==========================
```

Change it back.

### Check the types

mypy reads your type hints and finds values of the wrong type without running the program:

```sh
python -m pip install mypy
python -m mypy garden
```

```text
Success: no issues found in 7 source files
```

With `load_plants("plants.json")` in `__main__.py`, it says:

```text
garden/__main__.py:20: error: Argument 1 to "load_plants" has incompatible type "str"; expected "Path"  [arg-type]
Found 1 error in 1 file (checked 7 source files)
```

## Try it yourself

1. **Add a plant.** Add an outside plant named Rose to `plants.json`, with water every 3 days and 5 days dry. Check: it is in the table with `python -m garden`, and not with `python -m garden 8`.
2. **Add a method.** Give `Plant` a method `water` that sets `days_dry` to 0. Check: this passes in `tests/test_plant.py`:

   ```python
   from garden.plant import Plant


   def test_water():
       basil = Plant("Basil", every_days=2, days_dry=3)
       basil.water()
       assert basil.days_dry == 0
   ```

3. **Use another folder.** Make `garden/messages/count.py` with a function `count_text(number)`. It gives back `"1 plant"` for 1 and `"3 plants"` for 3. Print its text under the table. Check: the last line of `python -m garden` is `2 plants`, or `3 plants` with the rose.
4. **Handle one more error.** Delete a comma in `plants.json` and run the program. Read the last line, then catch that error and show a short message. Check: you see your message and no traceback.

## If it does not work

| You see | Try |
|---|---|
| `python: command not found` | Try `python3` or `py`. On Windows, install Python again and open a new terminal |
| `can't open file '...': [Errno 2] No such file or directory` | Your terminal is in another folder. Go to `garden-app` with `cd` |
| `ModuleNotFoundError: No module named 'rich'` | Turn on `.venv`, then install again |
| `error: externally-managed-environment` | You are using the system's Python. Turn on `.venv` first |
| `running scripts is disabled on this system` in PowerShell | Use Command Prompt and `.venv\Scripts\activate.bat` |
| `IndentationError: expected an indented block after 'if' statement on line 2` | Put four spaces in front of the line under it |
| `SyntaxError: expected ':'` | Add `:` at the end of the `if`, `for`, `def` or `class` line |
| `NameError: name 'plnt' is not defined. Did you mean: 'plant'?` | A letter is wrong, or the line comes before the name was made |
| `TypeError: can only concatenate str (not "int") to str` | Use `f"{name} {days}"`, not `name + days` |
| `KeyError: 'colour'` | The dict has no such key. Check the letters, or use `.get` |
| `AttributeError: 'NoneType' object has no attribute 'name'` | The value is `None`. Look at where it was made. A function without `return` gives `None` |

Next: [Python with real things: camera, files and more](python-real-things.md). To build and publish a whole app, see [Python app structure, stack and publishing](../languages/python.md).

## Answers

**1.** The new line needs a comma before it, and none after it when it is the last:

```json
{ "name": "Rose", "every_days": 3, "days_dry": 5, "outside": true }
```

**2.** In the class, under `is_dry`, with the same four spaces:

```python
def water(self) -> None:
    self.days_dry = 0
```

**3.** `garden/messages/count.py`, with an empty `garden/messages/__init__.py` next to it:

```python
def count_text(number: int) -> str:
    return "1 plant" if number == 1 else f"{number} plants"
```

In `__main__.py`, add `from .messages.count import count_text` to the imports. Then keep the list in a name, and use it twice:

```python
thirsty = plants_to_water(plants, rain_mm)
for plant in thirsty:
    table.add_row(plant.name, str(plant.days_dry))
Console().print(table)
print(count_text(len(thirsty)))
```

**4.** The error is `json.decoder.JSONDecodeError`. Add `import json` at the top, and this under the first `except` of `load_plants`:

```python
except json.JSONDecodeError as error:
    sys.exit(f"{PLANTS_FILE.name} is not valid JSON: {error}")
```
