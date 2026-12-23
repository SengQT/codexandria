# Python with real things: camera, files and more

Seven small programs that use what a computer can do. Each one is a project in its own folder. Read [the first page](python.md) if `import` from another folder is new to you.

| You want to | Use | Section |
|---|---|---|
| Take a photo | The package `opencv-python` | [Camera](#camera) |
| Record a voice | The package `sounddevice` | [Microphone](#microphone) |
| Sort the files in a folder | `pathlib`, comes with Python | [Files](#files) |
| Remember things after a restart | `sqlite3`, comes with Python | [Saving data](#saving-data) |
| Get data from a website | The package `requests` | [Web API](#web-api) |
| Do something every day | The package `schedule`, or your system | [Time and schedules](#time-and-schedules) |
| Show a window with a button | `tkinter`, comes with Python | [A window](#a-window) |

## Before you start

### Each project has its own environment

Go into the project folder first. Then make its virtual environment and turn it on, as on the first page:

```sh
cd camera
python -m venv .venv
source .venv/bin/activate
```

On Windows in PowerShell, the last line is `.venv\Scripts\Activate.ps1`. If the project has a `requirements.txt`, install what is in it:

```sh
python -m pip install -r requirements.txt
```

### How the files find each other

Every project starts with `python main.py`, run in the project folder. Python then looks for imports in the folder where `main.py` is. So `from devices.camera import take_photo` means "the folder `devices`, the file `camera.py`, the name `take_photo`".

The folders here have no `__init__.py`. Python 3 can import from them without it, and these programs are not packages for other people.

### Who asks for permission

Python does not ask. The system does, and it asks about the program that started Python: the terminal, or VS Code when you use its terminal.

| System | What happens |
|---|---|
| Mac | The system asks the first time. Change it later in **System Settings**, **Privacy & Security**, **Camera** or **Microphone**. Close the terminal and open it again after a change |
| Windows | There is one switch for all desktop apps, in **Settings**, **Privacy & security**, **Camera** or **Microphone** |
| Linux | Normally nobody asks. Your user must be allowed to open the device |

These programs were run on Linux with Python 3.15.1. The parts about Windows and Mac come from the documentation and were not tried.

## Camera

What happens, step by step:

1. You run the program. It opens the camera, and the light of the camera goes on.
2. On a Mac, the system asks whether the terminal may use the camera. This first run fails while the question is open. Answer it and run the program again.
3. The program throws away the first pictures, because many cameras need a moment to get used to the light.
4. It keeps one picture and closes the camera. The light goes out.
5. It saves the picture in the folder `photos`.

If the answer is no, or there is no camera, the program shows a message and saves nothing. The photo stays on your computer.

### Where the files go

- [`camera/`](#the-files "Can contain: this one project. Not here: the other projects on this page.")
  - [`main.py`](#the-files "Can contain: reading what you typed, and calling the other files. Not here: camera code.")
  - [`devices/`](#the-files "Can contain: code that talks to the camera. Not here: saving files.")
  - [`storage/`](#the-files "Can contain: code that saves photos. Not here: the photos.")
  - [`photos/`](#run-it "Can contain: the photos. The program makes this folder. Not here: code.")
  - [`requirements.txt`](#the-files "Can contain: the packages to install. Not here: code.")

The camera code does not know about files, and the file code does not know about cameras. So you can change one without breaking the other.

### The files

**`camera/requirements.txt`**

```text
opencv-python==5.1.0.95
```

**`camera/devices/camera.py`**

```python
import cv2

WARM_UP_PICTURES = 20


class CameraError(Exception):
    pass


def open_camera(source: int | str) -> cv2.VideoCapture:
    camera = cv2.VideoCapture(source)
    if not camera.isOpened():
        raise CameraError(f"Cannot open {source!r}. Is it connected, allowed and not in use?")
    return camera


def read_picture(camera: cv2.VideoCapture) -> cv2.typing.MatLike:
    worked, picture = camera.read()
    if not worked:
        raise CameraError("The camera gave no picture")
    return picture


def take_photo(source: int | str) -> cv2.typing.MatLike:
    camera = open_camera(source)
    try:
        for _ in range(WARM_UP_PICTURES):
            read_picture(camera)
        return read_picture(camera)
    finally:
        camera.release()
```

**`camera/devices/preview.py`**

```python
import cv2

from .camera import open_camera, read_picture

WINDOW = "Space: take photo, q: stop"


def choose_photo(source: int | str) -> cv2.typing.MatLike | None:
    camera = open_camera(source)
    try:
        while True:
            picture = read_picture(camera)
            cv2.imshow(WINDOW, picture)
            key = cv2.waitKey(30)
            if key == ord(" "):
                return picture
            if key == ord("q"):
                return None
    finally:
        camera.release()
        cv2.destroyAllWindows()
```

**`camera/storage/photos.py`**

```python
from datetime import datetime
from pathlib import Path

import cv2

PHOTO_FOLDER = Path(__file__).parent.parent / "photos"


def save_photo(picture: cv2.typing.MatLike) -> Path:
    PHOTO_FOLDER.mkdir(exist_ok=True)
    path = PHOTO_FOLDER / f"{datetime.now():%Y-%m-%d_%H-%M-%S}.jpg"
    if not cv2.imwrite(str(path), picture):
        raise OSError(f"Cannot save {path}")
    return path
```

**`camera/main.py`**

```python
import argparse
import sys

from devices.camera import CameraError, take_photo
from devices.preview import choose_photo
from storage.photos import save_photo

parser = argparse.ArgumentParser(description="Take one photo")
parser.add_argument("--camera", type=int, default=0, help="which camera, 0 is the first")
parser.add_argument("--video", help="a video file to use in place of a camera")
parser.add_argument("--preview", action="store_true", help="show the picture first")
args = parser.parse_args()

source = args.video or args.camera
try:
    picture = choose_photo(source) if args.preview else take_photo(source)
except CameraError as error:
    sys.exit(str(error))

if picture is None:
    print("No photo taken")
else:
    print(f"Saved {save_photo(picture)}")
```

### The important lines

- `cv2` is the name you import, although the package is called `opencv-python`.
- `cv2.VideoCapture(0)` opens the first camera. A text opens a video file with that name.
- `VideoCapture` does not stop the program when it fails, so `isOpened()` must be checked. `camera.read()` gives two values: whether it worked, and the picture.
- `finally` runs always, also after an error. This is what turns the camera off.
- `from .camera import` in `preview.py` has a dot, because both files are in `devices`. `main.py` is outside, so it writes `devices.camera`.
- `argparse` reads the words after `main.py`, and makes a `--help` page from them.
- `waitKey(30)` waits 30 thousandths of a second for a key. It also draws the window, so nothing shows without it.

### Run it

```sh
python main.py
```

Add `--preview` to see the picture first. Click the window, then press Space to take the photo or `q` to stop. Do not use the close button of the window: the next picture opens it again.

**No camera?** Make a test video of five seconds with [ffmpeg](https://ffmpeg.org), and use that:

```sh
ffmpeg -f lavfi -i testsrc=duration=5:size=640x480:rate=30 test.mp4
python main.py --video test.mp4
```

```text
Saved /home/you/projects/camera/photos/2026-12-24_02-53-40.jpg
```

This was run with the test video, not with a real camera. A camera sends its pictures through the same `read()`.

**Check it:** open the file in `photos`. After a photo the camera light must be off. If the light stays on, another program is using the camera. `Ctrl+C` also stops this program, and `finally` closes the camera.

### Common errors

With no camera, OpenCV prints many lines about what it tried. These two, the first and the last, are enough. The last one comes from this program:

```text
[ WARN:0@0.122] global cap_v4l.cpp:915 open VIDEOIO(V4L2:/dev/video0): can't open camera by index
Cannot open 0. Is it connected, allowed and not in use?
```

| You see | Try |
|---|---|
| `Cannot open 0. Is it connected, allowed and not in use?` | Close video calls and other camera apps. Look at the permission. Try `--camera 1` |
| `OpenCV: not authorized to capture video` on a Mac | Answer the question from the system and run it again |
| `OpenCV: camera access has been denied` on a Mac | Allow your terminal in **System Settings**, then open the terminal again |
| Permission denied on Linux | See who may open it with `ls -l /dev/video0`. Often it is the group `video`. Add yourself with `sudo usermod -aG video "$USER"`, then log out and in |
| `ModuleNotFoundError: No module named 'cv2'` | Turn on `.venv`, then install from `requirements.txt` |
| The photo is dark | Make `WARM_UP_PICTURES` bigger |

**Systems:** the same code is for Windows, Mac and Linux. On Windows, if opening takes long, use `cv2.VideoCapture(source, cv2.CAP_DSHOW)` for a camera, which picks another Windows camera system. In WSL, Linux does not see the camera by default, so run Python in Windows itself.

Tell people before you take their photo.

## Microphone

What happens: the program opens the microphone, records for a number of seconds, closes it and saves a `.wav` file. A Mac asks for permission the first time. If the answer is no, you can get a file with only silence and no error. So the program measures the sound.

`devices/` has the microphone code and `storage/` saves the file, for the same reason as with the camera.

**`sound/requirements.txt`**

```text
numpy==2.5.5
sounddevice==0.5.6
```

**`sound/devices/microphone.py`**

```python
import numpy as np
import sounddevice as sd

SAMPLE_RATE = 44100


def record(seconds: int) -> np.ndarray:
    samples = sd.rec(seconds * SAMPLE_RATE, samplerate=SAMPLE_RATE, channels=1, dtype="int16")
    sd.wait()
    return samples
```

**`sound/storage/recordings.py`**

```python
import wave
from pathlib import Path

import numpy as np

BYTES_PER_SAMPLE = 2


def save_recording(path: Path, samples: np.ndarray, sample_rate: int) -> None:
    with wave.open(str(path), "wb") as file:
        file.setnchannels(1)
        file.setsampwidth(BYTES_PER_SAMPLE)
        file.setframerate(sample_rate)
        file.writeframes(samples.tobytes())
```

**`sound/main.py`**

```python
import argparse
import sys
from pathlib import Path

import sounddevice as sd

from devices.microphone import SAMPLE_RATE, record
from storage.recordings import save_recording

parser = argparse.ArgumentParser(description="Record your voice")
parser.add_argument("--seconds", type=int, default=5, choices=range(1, 61), metavar="1-60")
args = parser.parse_args()

print(f"Recording for {args.seconds} seconds")
try:
    samples = record(args.seconds)
except sd.PortAudioError as error:
    sys.exit(f"Cannot record: {error}")

path = Path("recording.wav")
save_recording(path, samples, SAMPLE_RATE)
print(f"Saved {path}")
if not samples.any():
    print("It is silent. Look at the microphone and the permission")
```

- A sample is one measurement of the sound. There are 44100 in each second.
- `int16` means that each sample is a whole number of two bytes. That is why `setsampwidth` gets 2.
- `sd.rec` starts and returns at once. `sd.wait()` waits for the end. Then the microphone is off.
- `samples.any()` is true when at least one sample is not 0.

Run it and speak:

```sh
python main.py --seconds 3
```

```text
Recording for 3 seconds
Saved recording.wav
```

**Check it:** play `recording.wav`. A second run writes over it. To stop early, press `Ctrl+C`. You see `KeyboardInterrupt`, and nothing is saved.

| You see | Try |
|---|---|
| `OSError: PortAudio library not found` on Linux | Install it: `sudo apt install libportaudio2` on Ubuntu or Debian |
| `Cannot record: Error querying device -1` | There is no microphone, or the system has not chosen one. `python -m sounddevice` lists what Python can see |
| `It is silent.` | Look at the permission, and at the volume of the microphone in the system settings |

**Systems:** on Windows and Mac, the package brings PortAudio with it. This was run on Linux with a made-up sound device, not with a real microphone.

## Files

This program sorts a messy folder: photos to `pictures`, texts to `documents`, and so on. Nobody asks for permission on most systems. A Mac asks when a terminal first opens Desktop, Documents or Downloads.

It is safe in two ways. It only shows a plan until you add `--move`. And it never writes over a file.

`rules/` decides and touches no files. `main.py` does the work.

**`tidy/rules/kinds.py`**

```python
from pathlib import Path

FOLDERS = {
    ".jpg": "pictures",
    ".jpeg": "pictures",
    ".png": "pictures",
    ".pdf": "documents",
    ".txt": "documents",
    ".mp3": "music",
}


def folder_for(path: Path) -> str | None:
    return FOLDERS.get(path.suffix.lower())
```

**`tidy/main.py`**

```python
import argparse
import sys
from pathlib import Path

from rules.kinds import folder_for

parser = argparse.ArgumentParser(description="Sort files into folders")
parser.add_argument("folder", type=Path)
parser.add_argument("--move", action="store_true", help="move the files, not only show the plan")
args = parser.parse_args()

if not args.folder.is_dir():
    sys.exit(f"Not a folder: {args.folder}")

for path in sorted(args.folder.iterdir()):
    kind = folder_for(path)
    if kind is None or not path.is_file():
        continue
    target = path.parent / kind / path.name
    if target.exists():
        print(f"Skipped {path.name}: {kind} already has one")
        continue
    if args.move:
        target.parent.mkdir(exist_ok=True)
        path.rename(target)
    print(f"{path.name} -> {kind}/")

if not args.move:
    print("Nothing was moved. Add --move to do it")
```

- `Path` is a place on the disk. `/` between a path and a text joins them, on Windows too.
- `path.suffix` is the ending, such as `.jpg`. `.lower()` makes `.JPG` work as well.
- `iterdir()` gives what is in the folder, but not what is in the folders inside it.
- `continue` skips to the next file.

**Try it on a folder you can lose.** Make `test-files` in `tidy` with some empty files, for example `cat.JPG`, `list.txt` and `song.mp3`:

```sh
python main.py test-files
```

```text
cat.JPG -> pictures/
list.txt -> documents/
song.mp3 -> music/
Nothing was moved. Add --move to do it
```

```sh
python main.py test-files --move
```

```text
cat.JPG -> pictures/
list.txt -> documents/
song.mp3 -> music/
```

**Check it:** `cat.JPG` is now in `test-files/pictures`. A file with an ending that is not in `FOLDERS` stays where it was. To undo, move the files back by hand. The program keeps no list.

To read and write the text of a file:

```python
from pathlib import Path

path = Path("list.txt")
path.write_text("milk\nbread\n", encoding="utf-8")
for line in path.read_text(encoding="utf-8").splitlines():
    print(line)
```

`write_text` replaces everything in the file. To add at the end, use `path.open("a", encoding="utf-8")`, as in [Time and schedules](#time-and-schedules). `encoding="utf-8"` says how letters are stored. Write it always, so that é and 你 work on every computer.

| You see | Try |
|---|---|
| `Not a folder: ...` | Check the name. Put quotes around it when it has a space |
| `PermissionError` | The file belongs to someone else. On Windows, it can also be open in another program |

## Saving data

SQLite is a database in one file. There is no server and no password. This program remembers what you spent.

`database/` has all the SQL, the language of databases. `rules/` checks amounts. `main.py` reads what you type.

**`money/rules/amounts.py`**

```python
from decimal import Decimal, InvalidOperation


def to_cents(text: str) -> int:
    try:
        cents = Decimal(text) * 100
    except InvalidOperation:
        raise ValueError(f"Not an amount: {text}") from None
    if not cents.is_finite() or not 0 < cents < 100_000_000 or cents % 1:
        raise ValueError("Use an amount such as 4.50, below 1000000")
    return int(cents)
```

**`money/database/expenses.py`**

```python
import sqlite3
from contextlib import closing
from pathlib import Path

DATABASE = Path(__file__).parent.parent / "money.db"


def connect() -> sqlite3.Connection:
    db = sqlite3.connect(DATABASE)
    db.execute(
        "CREATE TABLE IF NOT EXISTS expenses "
        "(id INTEGER PRIMARY KEY, item TEXT NOT NULL, cents INTEGER NOT NULL)"
    )
    return db


def add_expense(item: str, cents: int) -> None:
    with closing(connect()) as db, db:
        db.execute("INSERT INTO expenses (item, cents) VALUES (?, ?)", (item, cents))


def list_expenses() -> list[tuple[str, int]]:
    with closing(connect()) as db:
        return db.execute("SELECT item, cents FROM expenses ORDER BY id").fetchall()
```

**`money/main.py`**

```python
import argparse
import sys

from database.expenses import add_expense, list_expenses
from rules.amounts import to_cents

parser = argparse.ArgumentParser(description="Remember what you spent")
commands = parser.add_subparsers(dest="command", required=True)
add = commands.add_parser("add", help="add one expense")
add.add_argument("item")
add.add_argument("amount")
commands.add_parser("list", help="show everything")
args = parser.parse_args()

if args.command == "add":
    try:
        add_expense(args.item, to_cents(args.amount))
    except ValueError as error:
        sys.exit(str(error))
    print(f"Added {args.item}")
else:
    expenses = list_expenses()
    for item, cents in expenses:
        print(f"{cents / 100:8.2f}  {item}")
    print(f"{sum(cents for _, cents in expenses) / 100:8.2f}  total")
```

- **The `?` signs are the safe way to put values in SQL.** Never use an f-string for that. With an f-string, someone can type SQL as the item and change your data.
- The second `db` in `with closing(connect()) as db, db:` saves the change when all went well, and takes it back after an error. `closing` closes the file.
- Amounts are whole cents, because decimals are not exact.
- `:8.2f` means "two digits after the point, eight places wide".

```sh
python main.py add "Coffee and cake" 6.50
python main.py add Bus 2.40
python main.py list
```

```text
Added Coffee and cake
Added Bus
    6.50  Coffee and cake
    2.40  Bus
    8.90  total
```

**Check it:** close the terminal, open it again and run `list`. The data is still there. To start again, delete `money.db`. Add `money.db` to [`.gitignore`](../files/gitignore.md), because it is your own data.

| You see | Try |
|---|---|
| `Not an amount: four` | Write digits, with a point and not a comma |
| `sqlite3.OperationalError: no such column` | You changed the table in the code, but the old file has the old table. Delete the file if you can lose the data |
| `sqlite3.OperationalError: database is locked` | Another program has it open. Close it |

**Systems:** the same on all three. For a website with many people, use PostgreSQL. See [Add a database](../add-a-database.md).

## Web API

This program asks Open-Meteo for the temperature. It is a weather service that needs no key and is free for non-commercial use. No permission is asked, but the service sees your internet address and the place you ask about.

`services/` has the code for the other website. If the service changes, only that file changes.

**`weather/requirements.txt`**

```text
requests==2.34.2
```

**`weather/services/open_meteo.py`**

```python
import requests

ADDRESS = "https://api.open-meteo.com/v1/forecast"


def current_temperature(latitude: float, longitude: float) -> float:
    response = requests.get(
        ADDRESS,
        params={"latitude": str(latitude), "longitude": str(longitude), "current": "temperature_2m"},
        timeout=10,
    )
    response.raise_for_status()
    return response.json()["current"]["temperature_2m"]
```

**`weather/main.py`**

```python
import argparse
import sys

import requests

from services.open_meteo import current_temperature

parser = argparse.ArgumentParser(description="Show the temperature now")
parser.add_argument("latitude", type=float)
parser.add_argument("longitude", type=float)
args = parser.parse_args()

try:
    temperature = current_temperature(args.latitude, args.longitude)
except requests.RequestException as error:
    sys.exit(f"Cannot get the weather: {error}")

print(f"It is {temperature} °C")
```

- `params` puts the values in the address in the right way, after a `?`.
- `timeout=10` gives up after 10 seconds without an answer. Without it, `requests` can wait forever.
- `raise_for_status()` makes an error of an answer such as 404. Without it, the program goes on with a wrong answer.
- `response.json()` turns the answer into a dict.

Ask about Hanoi:

```sh
python main.py 21.03 105.85
```

```text
It is 15.4 °C
```

**Check it:** compare it with a weather site. Then ask for a place that does not exist, with `python main.py 200 0`:

```text
Cannot get the weather: 400 Client Error: Bad Request for url: https://api.open-meteo.com/v1/forecast?latitude=200.0&longitude=0.0&current=temperature_2m
```

Many services need a key. Never write it in the code. Read it from the environment, and send it as their page says, often like this:

```python
headers = {"Authorization": f"Bearer {os.environ['WEATHER_KEY']}"}
```

| You see | Try |
|---|---|
| `NameResolutionError` | You are offline, or the address is wrong |
| `Read timed out` | The service is slow. Try again later |
| `400 Client Error` | A value is wrong. `response.text` often says which |
| `401` or `403` | The key is missing or wrong |
| `429` | You ask too often. Wait |

[How an API works](../how-apis-work.md) explains the methods and the numbers.

## Time and schedules

This program writes down each day how much space is free on your disk. There are two ways to run something every day:

| Way | Good | Not good |
|---|---|---|
| Your program stays open and waits | Works the same on every system | It stops when you close the terminal |
| The system starts it | Works after a restart | Set up in another way on each system |

`jobs/` has the work. It can run alone, so both ways can use it.

**`disk-log/requirements.txt`**

```text
schedule==1.2.2
```

**`disk-log/jobs/free_space.py`**

```python
import shutil
from datetime import datetime
from pathlib import Path

PROJECT = Path(__file__).parent.parent
LOG = PROJECT / "free-space.txt"


def write_free_space() -> None:
    free_gb = shutil.disk_usage(PROJECT).free / 1_000_000_000
    line = f"{datetime.now():%Y-%m-%d %H:%M}  {free_gb:.0f} GB free"
    with LOG.open("a", encoding="utf-8") as file:
        file.write(line + "\n")
    print(line)


if __name__ == "__main__":
    write_free_space()
```

**`disk-log/main.py`**

```python
import argparse
import sys
import time

import schedule

from jobs.free_space import write_free_space

parser = argparse.ArgumentParser(description="Write down the free space every day")
parser.add_argument("time", help="such as 08:00")
args = parser.parse_args()

try:
    schedule.every().day.at(args.time).do(write_free_space)
except schedule.ScheduleValueError as error:
    sys.exit(str(error))

print(f"Next run: {schedule.next_run():%Y-%m-%d %H:%M}. Stop with Ctrl+C")
try:
    while True:
        schedule.run_pending()
        time.sleep(1)
except KeyboardInterrupt:
    print("Stopped")
```

- `.do(write_free_space)` has no `()` after the name. You hand over the function, and `schedule` runs it later.
- `"a"` opens the file to add at the end. `"w"` would empty it first.
- `KeyboardInterrupt` is what Python calls `Ctrl+C`.
- `if __name__ == "__main__"` runs the job only when you start this file itself, not when `main.py` imports it.

Do the job once, now:

```sh
python -m jobs.free_space
```

```text
2026-12-24 02:53  304 GB free
```

**Check the waiting:** give it the time one minute from now, as two digits, `:` and two digits. This was run at 02:44, and stopped with `Ctrl+C` after the line came:

```sh
python main.py 02:45
```

```text
Next run: 2026-12-24 02:45. Stop with Ctrl+C
2026-12-24 02:45  309 GB free
Stopped
```

### Let the system start it

**Linux or Mac:** run `crontab -e` and add this line for every day at 08:00, with your own full path. Cron does not know your folders or your environment, so the line uses the Python in `.venv`.

```text
0 8 * * * cd /home/you/disk-log && .venv/bin/python -m jobs.free_space
```

Some Linux systems have no cron. [The Bash page](../languages/bash.md#a-job-that-runs-on-a-schedule) says what to use then.

**Windows:** open **Task Scheduler** and choose **Create Basic Task**. The program is the full path of `.venv\Scripts\python.exe`, the arguments are `-m jobs.free_space`, and **Start in** is the project folder.

The computer must be on at that time. To stop it, delete the line or the task.

| You see | Try |
|---|---|
| `Invalid time format for a daily job` | Write `08:00`, not `8am` or `8:0` |
| It works by hand but not from cron | Use full paths. Add `>> cron.txt 2>&1` to the line to keep the messages, then read that file |

## A window

`tkinter` makes windows with buttons and comes with Python on Windows and Mac from python.org. On Ubuntu or Debian, install it with `sudo apt install python3-tk`.

This window turns Celsius into Fahrenheit. `rules/` has the sum and knows nothing about windows, so you can test it alone. `windows/` has what you see.

**`temperature/rules/convert.py`**

```python
def to_fahrenheit(celsius: float) -> float:
    return celsius * 9 / 5 + 32
```

**`temperature/windows/convert_window.py`**

```python
import tkinter as tk
from tkinter import ttk

from rules.convert import to_fahrenheit


class ConvertWindow(tk.Tk):
    def __init__(self) -> None:
        super().__init__()
        self.title("Temperature")
        self.celsius = tk.StringVar()
        self.answer = tk.StringVar(value="Write a number")

        frame = ttk.Frame(self, padding=16)
        frame.grid()
        ttk.Label(frame, text="Celsius").grid(row=0, column=0, padx=4, pady=4)
        entry = ttk.Entry(frame, textvariable=self.celsius)
        entry.grid(row=0, column=1, padx=4, pady=4)
        ttk.Button(frame, text="Convert", command=self.convert).grid(row=0, column=2, padx=4, pady=4)
        ttk.Label(frame, textvariable=self.answer).grid(row=1, column=0, columnspan=3, pady=4)

        entry.focus()
        self.bind("<Return>", lambda event: self.convert())

    def convert(self) -> None:
        try:
            celsius = float(self.celsius.get())
        except ValueError:
            self.answer.set("That is not a number")
            return
        self.answer.set(f"{celsius:g} °C is {to_fahrenheit(celsius):.1f} °F")
```

**`temperature/main.py`**

```python
from windows.convert_window import ConvertWindow

ConvertWindow().mainloop()
```

- `class ConvertWindow(tk.Tk)` makes a new kind of window from the one tkinter has. `super().__init__()` sets up that part first.
- `__init__` runs when you write `ConvertWindow()`.
- A `StringVar` is a text that the window watches. Change it, and the label changes too.
- `grid` puts each part in a row and a column.
- `command=self.convert` has no `()`. The button runs it at each click.
- `mainloop()` waits for clicks and keys until you close the window. Lines after it run only then.
- `from rules.convert` works here, although this file is in `windows`. Python looks from the folder of `main.py`, the file you started.

```sh
python main.py
```

**Check it:** write `100` and press Enter. It says `100 °C is 212.0 °F`. Write `warm`, and it says `That is not a number`. Close the window to stop.

A slow job in `convert`, such as a call to a website, freezes the window until it is done. Do slow work in a thread, and hand the answer back with `self.after`.

| You see | Try |
|---|---|
| `ModuleNotFoundError: No module named 'tkinter'` or `libtk8.6.so: cannot open shared object file` | Install tkinter with your system's package manager. It is not on PyPI, so `pip` cannot install it |
| `_tkinter.TclError: no display name and no $DISPLAY environment variable` | There is no screen, for example on a server. Run it on a computer with a desktop |

## Where to go next

- [Learn Python](python.md): types, functions, folders and imports
- [Python app structure, stack and publishing](../languages/python.md): build and publish a whole app
