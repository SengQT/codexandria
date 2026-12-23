# Bash with real things: camera, files and more

Six small tools for the terminal. Each one is a project in its own folder, with the command in `bin/` and its functions in `lib/`. Read [the first page](bash.md) if `source` is new to you.

| You want to | Use | Section |
|---|---|---|
| Take a photo | `ffmpeg` | [Camera](#camera) |
| Rename many files, and ask first | `mv` and `read` | [Files and questions](#files-and-questions) |
| Make backups, with options | `tar` | [Backups and options](#backups-and-options) |
| Get data from a website | `curl` and `jq` | [Web API](#web-api) |
| Do something every day | cron or a systemd timer | [Schedules](#schedules) |
| Show a message on the screen | `notify-send` or `osascript` | [Notifications](#notifications) |

## Before you start

### Run a tool

Go into the project folder and allow the file in `bin/` to run, once. For the camera that is:

```sh
cd camera
chmod +x bin/photo
./bin/photo
```

### How the files find each other

Every file in `bin/` starts like this:

```bash
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
source "$root/lib/camera.sh"
```

The first line stops the script at most errors. The second finds the project folder: the folder of this file, and one up. The third loads the functions from the other folder. [The first page](bash.md#use-a-function-from-another-folder) takes these lines apart sign by sign.

### What was tested

Everything here was run on Linux with Bash 5.3 and checked with ShellCheck. The parts for Mac follow the documentation and were not run on a Mac. On Windows, use WSL.

## Camera

Bash cannot talk to a camera. `ffmpeg`, a program for video and sound, does that. Install it with `sudo apt install ffmpeg` or `brew install ffmpeg`.

What happens, step by step:

1. You run the tool. `ffmpeg` opens the camera, and the light of the camera goes on.
2. **On a Mac**, the system asks whether your terminal may use the camera. If you say no, there is no photo. Change it in **System Settings**, **Privacy & Security**, **Camera**, then open the terminal again.
   **On Linux**, nobody asks. Your user must be allowed to open the file `/dev/video0`, which stands for the first camera.
3. `ffmpeg` throws away the first second, because many cameras need a moment to get used to the light.
4. It saves one picture and ends. The light goes out.

The photo stays on your computer, in the folder `photos`.

### Where the files go

- [`camera/`](#the-files "Can contain: this one project. Not here: the other projects on this page.")
  - [`bin/photo`](#the-files "Can contain: the start of the tool, and the messages. Not here: ffmpeg options.")
  - [`lib/camera.sh`](#the-files "Can contain: what is different on Linux and Mac, and the ffmpeg command. Not here: where photos are saved.")
  - [`photos/`](#run-it "Can contain: the photos. The tool makes this folder. Not here: code.")

`bin/photo` decides where the photo goes. `lib/camera.sh` knows how to take one. So another tool can load the same `lib/camera.sh`.

### The files

**`camera/lib/camera.sh`**

```bash
#!/usr/bin/env bash

first_camera() {
  if [[ "$(uname -s)" == "Darwin" ]]; then
    echo "0"
  else
    echo "/dev/video0"
  fi
}

take_photo() {
  local camera="$1"
  local target="$2"
  local input

  if [[ -f "$camera" ]]; then
    input=(-i "$camera")
  elif [[ "$(uname -s)" == "Darwin" ]]; then
    input=(-f avfoundation -framerate 30 -i "$camera:none")
  else
    input=(-f v4l2 -i "$camera")
  fi

  ffmpeg -nostdin -loglevel error "${input[@]}" -ss 1 -frames:v 1 -update 1 "$target" || return 1
  [[ -s "$target" ]]
}
```

**`camera/bin/photo`**

```bash
#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
source "$root/lib/camera.sh"

camera="${1:-$(first_camera)}"
target="$root/photos/$(date +%Y-%m-%d_%H-%M-%S).jpg"
mkdir -p "$root/photos"

if ! take_photo "$camera" "$target"; then
  echo "No photo from $camera. Is it connected, allowed and not in use?" >&2
  exit 1
fi
echo "Saved $target"
```

### The important lines

- `uname -s` prints the name of the system. `Darwin` is a Mac.
- `input` is an array, so that every option stays one whole word, also with a space in it.

| Part | What it says to `ffmpeg` |
|---|---|
| `-f v4l2` | Read from a Linux camera. The name is short for Video4Linux2 |
| `-f avfoundation` | Read from a Mac camera |
| `-framerate 30` | 30 pictures each second. Without it, some Mac cameras refuse |
| `-i "$camera:none"` | On a Mac: this camera, and no microphone |
| `-nostdin` | Do not listen to the keyboard |
| `-loglevel error` | Show only errors |
| `-ss 1` | Skip one second. It stands after `-i`, so it skips what comes from the camera |
| `-frames:v 1` | Save one picture, then stop |
| `-update 1` | Write one file, not a numbered row of files |

- `[[ -s "$target" ]]` is true when the file exists and is not empty. It is the last command, so it decides if the function worked.

### Run it

```sh
./bin/photo
```

**No camera?** Make a test video of five seconds, and give its name:

```sh
ffmpeg -f lavfi -i testsrc=duration=5:size=640x480:rate=30 test.mp4
./bin/photo test.mp4
```

```text
Saved /home/you/projects/camera/photos/2026-12-24_02-53-48.jpg
```

This was run with the test video, not with a real camera.

**Check it:** open the photo. After it, the camera light must be off, because `ffmpeg` has ended. To stop early, press `Ctrl+C`.

**Another camera:** list what you have, then give its name or number, such as `./bin/photo /dev/video2` or `./bin/photo 1`.

| System | Command |
|---|---|
| Linux | `v4l2-ctl --list-devices`, from the package `v4l-utils` |
| Mac | `ffmpeg -f avfoundation -list_devices true -i ""` |

### Common errors

Without a camera on Linux:

```text
[video4linux2,v4l2 @ 0x55eac886d080] Cannot open video device /dev/video0: No such file or directory
[in#0 @ 0x55eac886cdc0] Error opening input: No such file or directory
Error opening input file /dev/video0.
Error opening input files: No such file or directory
No photo from /dev/video0. Is it connected, allowed and not in use?
```

| You see | Try |
|---|---|
| `ffmpeg: command not found` | Install `ffmpeg` |
| `No such file or directory` | There is no camera with that name. List the cameras |
| `Permission denied` for `/dev/video0` | Look at the group with `ls -l /dev/video0`. Often it is `video`. Add yourself with `sudo usermod -aG video "$USER"`, then log out and in |
| `Device or resource busy` | Another program uses the camera. Close it |
| The photo is dark | Use `-ss 2` |

**Windows:** WSL does not see the camera by default. `ffmpeg` for Windows uses `-f dshow` in place of `-f v4l2`, which this tool does not have.

Tell people before you take their photo.

## Files and questions

This tool gives the photos in a folder clean names, such as `trip-001.jpg`. It shows the plan and asks before it does anything. Nobody else asks for permission, except that a Mac asks when a terminal first opens Desktop, Documents or Downloads.

`lib/names.sh` makes a name. `bin/rename-photos` does the work.

**`rename/lib/names.sh`**

```bash
#!/usr/bin/env bash

new_name() {
  local prefix="$1"
  local number="$2"
  local file="$3"
  local ending
  ending="$(tr '[:upper:]' '[:lower:]' <<< "${file##*.}")"
  printf '%s-%03d.%s' "$prefix" "$number" "$ending"
}
```

**`rename/bin/rename-photos`**

```bash
#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
source "$root/lib/names.sh"

folder="${1:-}"
prefix="${2:-}"

if [[ ! -d "$folder" || ! "$prefix" =~ ^[A-Za-z0-9_-]+$ ]]; then
  echo "Use: rename-photos FOLDER NAME, with only letters, digits, - and _ in the name" >&2
  exit 2
fi

shopt -s nullglob nocaseglob
files=("$folder"/*.jpg "$folder"/*.jpeg "$folder"/*.png)
if [[ ${#files[@]} -eq 0 ]]; then
  echo "No photos in $folder"
  exit 0
fi

targets=()
for file in "${files[@]}"; do
  target="$folder/$(new_name "$prefix" "$((${#targets[@]} + 1))" "$file")"
  if [[ -e "$target" ]]; then
    echo "Stopped: $target is already there" >&2
    exit 1
  fi
  targets+=("$target")
  echo "$(basename "$file") -> $(basename "$target")"
done

read -r -p "Rename ${#files[@]} files? [y/N] " answer
if [[ "$answer" != "y" ]]; then
  echo "Nothing was changed"
  exit 0
fi

for index in "${!files[@]}"; do
  mv -- "${files[$index]}" "${targets[$index]}"
done
echo "Done"
```

- `${file##*.}` is what comes after the last dot. `tr` makes it small letters.
- `%03d` writes a number with three digits, so that `trip-010` comes after `trip-009`.
- `=~` compares a text with a pattern. Here: only letters, digits, `_` and `-`. So the name cannot have a `/` that leads to another folder.
- `*.jpg` becomes a list of files. With `nullglob` it is an empty list when there are none, and `nocaseglob` also finds `.JPG`.
- `read -r -p "question" answer` asks, and puts what the person types in `answer`. Everything except `y` means no.
- `--` ends the options of `mv`, so that a name that starts with a dash is still a file.
- `${!files[@]}` gives the numbers 0, 1, 2 and so on.

**Try it on a folder you can lose:**

```sh
chmod +x bin/rename-photos
mkdir "test photos"
touch "test photos"/{"at the beach.JPG",IMG_2.jpeg,cat.png,notes.txt}
./bin/rename-photos "test photos" trip
```

```text
at the beach.JPG -> trip-001.jpg
IMG_2.jpeg -> trip-002.jpeg
cat.png -> trip-003.png
Rename 3 files? [y/N] y
Done
```

**Check it:** `ls "test photos"` shows the new names, and `notes.txt` is still there. Run it again with the same name, and it stops, because `trip-001.jpg` is there. There is no undo, so make a backup first.

| You see | Try |
|---|---|
| `No photos in ...` | The tool looks in this folder only, not in the folders inside it |
| `Use: rename-photos FOLDER NAME` | Put quotes around a folder with a space |

**Systems:** the same on Linux, Mac and WSL. In WSL, your Windows files are under `/mnt/c/Users`.

## Backups and options

This tool packs a folder into one file with the date in its name, and removes the oldest ones. It needs only `tar`, which Linux and Mac have.

`bin/backup` reads the options. `lib/backup.sh` makes and removes backups.

**`backup/lib/backup.sh`**

```bash
#!/usr/bin/env bash

make_backup() {
  local folder="$1"
  local store="$2"
  local name target
  name="$(basename "$folder")"
  target="$store/$name-$(date +%Y-%m-%d_%H-%M-%S).tar.gz"
  if ! tar -czf "$target.part" -C "$(dirname "$folder")" "./$name"; then
    rm -f -- "$target.part"
    return 1
  fi
  mv -- "$target.part" "$target"
  echo "Saved $target"
}

remove_old() {
  local name="$1"
  local store="$2"
  local keep="$3"
  local backups index
  backups=("$store/$name"-[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]_[0-9][0-9]-[0-9][0-9]-[0-9][0-9].tar.gz)
  for ((index = 0; index < ${#backups[@]} - keep; index++)); do
    rm -- "${backups[$index]}"
    echo "Removed ${backups[$index]}"
  done
}
```

**`backup/bin/backup`**

```bash
#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
source "$root/lib/backup.sh"

show_help() {
  echo "Use: backup [--keep NUMBER] FOLDER STORE"
}

keep=7
while [[ "${1:-}" == -* ]]; do
  case "$1" in
    --keep)
      keep="${2:-}"
      shift 2 || break
      ;;
    --help)
      show_help
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      exit 2
      ;;
  esac
done

if [[ $# -ne 2 || ! "$keep" =~ ^[1-9][0-9]{0,3}$ ]]; then
  show_help >&2
  exit 2
fi
if [[ ! -d "$1" || ! -d "$2" ]]; then
  echo "Both must be folders that exist: $1 and $2" >&2
  exit 1
fi

folder="$(cd "$1" && pwd -P)"
store="$(cd "$2" && pwd -P)"
if [[ "$store/" == "$folder/"* ]]; then
  echo "Keep the backups outside the folder you save" >&2
  exit 1
fi

make_backup "$folder" "$store"
remove_old "$(basename "$folder")" "$store" "$keep"
```

How it reads what you type:

- `$#` is how many words came after the command.
- `while` looks at the first word as long as it starts with `-`.
- `shift` throws the first word away, so the next one becomes `$1`. `shift 2` throws away two: `--keep` and its number.
- What is left are the two folders.

How it stays safe:

- It writes to a file that ends in `.part`, and gives it the real name only when all went well. So a half backup never looks like a good one.
- It removes old backups only after the new one is there, and only files whose name has this folder, a date and a time.
- `[0-9]` in a file name pattern means one digit.
- `-C` tells `tar` to go to that folder first. So the backup has the path `./letters`, not the full path on your computer.

```sh
chmod +x bin/backup
mkdir letters store
echo "Dear Sam" > letters/sam.txt
./bin/backup --keep 2 letters store
```

After three runs:

```text
Saved /home/you/projects/backup/store/letters-2026-12-24_02-53-50.tar.gz
Removed /home/you/projects/backup/store/letters-2026-12-24_02-53-48.tar.gz
```

**Check it. A backup you never opened is not a backup.** Look inside, then unpack it in a new folder. Put your own file name in place of this one:

```sh
tar -tzf store/letters-2026-12-24_03-02-11.tar.gz
mkdir restored
tar -xzf store/letters-2026-12-24_03-02-11.tar.gz -C restored
```

```text
./letters/
./letters/sam.txt
```

Keep a copy on another disk too. A backup on the same disk is lost with that disk.

| You see | Try |
|---|---|
| `Cannot open: Permission denied` | You may not read some files. Then no backup is saved |
| `file changed as we read it` | A program was writing. Close it and run it again |
| `No space left on device` | Use a smaller `--keep`, or another disk |

## Web API

This tool asks Open-Meteo for the temperature. It is a weather service that needs no key and is free for non-commercial use. The service sees your internet address and the place you ask about.

`curl` asks, and `jq` reads the JSON that comes back. Most systems have `curl`. Install `jq` with `sudo apt install jq` or `brew install jq`.

**`weather/lib/open_meteo.sh`**

```bash
#!/usr/bin/env bash

current_temperature() {
  local latitude="$1"
  local longitude="$2"
  local answer
  if ! answer="$(curl -sS --fail-with-body --max-time 10 --get \
    --data-urlencode "latitude=$latitude" \
    --data-urlencode "longitude=$longitude" \
    --data-urlencode "current=temperature_2m" \
    "https://api.open-meteo.com/v1/forecast")"; then
    echo "$answer" >&2
    return 1
  fi
  jq -e '.current.temperature_2m' <<< "$answer"
}
```

**`weather/bin/weather`**

```bash
#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
source "$root/lib/open_meteo.sh"

for tool in curl jq; do
  if ! command -v "$tool" > /dev/null; then
    echo "Install $tool first" >&2
    exit 1
  fi
done

if [[ $# -ne 2 ]]; then
  echo "Use: weather LATITUDE LONGITUDE" >&2
  exit 2
fi

if ! temperature="$(current_temperature "$1" "$2")"; then
  echo "Cannot get the weather" >&2
  exit 1
fi
echo "It is $temperature °C"
```

| Part | What it says to `curl` |
|---|---|
| `-sS` | No progress bar, but show errors |
| `--fail-with-body` | Fail on an answer such as 404, and still give its text. Without it, `curl` says that all went well. It needs curl 7.76 or newer |
| `--max-time 10` | Give up after 10 seconds |
| `--get` and `--data-urlencode` | Put these values in the address after a `?`, and make spaces and signs safe |
| `\` at the end of a line | The command goes on in the next line. Nothing may come after it, not even a space |

- `<<< "$answer"` gives the text to `jq` as its input.
- `.current.temperature_2m` means: in `current`, the value `temperature_2m`. `-e` fails when it is not there.

Ask about Hanoi:

```sh
chmod +x bin/weather
./bin/weather 21.03 105.85
```

```text
It is 15.4 °C
```

**Check it:** compare it with a weather site. Then ask for a place that does not exist, with `./bin/weather 200 0`:

```text
curl: (22) The requested URL returned error: 400
{"error":true,"reason":"Latitude must be in range of -90 to 90°. Given: 200.0."}
Cannot get the weather
```

Many services need a key. Keep it out of the script, in a name that comes from outside. This also keeps it out of the list of running programs, which other users of the computer can read:

```bash
curl --config <(printf 'header = "Authorization: Bearer %s"\n' "$API_KEY") "$address"
```

| You see | Try |
|---|---|
| `Could not resolve host` | You are offline, or the address is wrong |
| `Operation timed out` | The service is slow. Try again later |
| `jq: parse error` | The answer is not JSON. Print `$answer` and look |
| `The requested URL returned error: 429` | You ask too often. Wait |

[How an API works](../how-apis-work.md) explains the methods and the numbers.

## Schedules

This tool writes down how much space is free on your disk. Then the system runs it every day, also when no terminal is open. The computer must be on.

**`free-space/lib/disk.sh`**

```bash
#!/usr/bin/env bash

free_gigabytes() {
  local folder="$1"
  df -Pk "$folder" | awk 'NR == 2 { printf "%d", $4 * 1024 / 1000000000 }'
}
```

**`free-space/bin/log-free-space`**

```bash
#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
source "$root/lib/disk.sh"

line="$(date '+%Y-%m-%d %H:%M')  $(free_gigabytes "$root") GB free"
echo "$line" >> "$root/free-space.txt"
echo "$line"
```

- `df` shows how full a disk is. `-P` keeps each disk on one line, and `-k` counts in kilobytes. This works the same on Linux and Mac.
- `awk` takes the second line and the fourth word in it, the free space, and makes gigabytes of it.
- The log goes next to the tool, because `$root` is a full path. A scheduled job starts in another folder than you think.

First run it by hand:

```sh
chmod +x bin/log-free-space
./bin/log-free-space
```

```text
2026-12-24 02:53  304 GB free
```

### With cron

Many Linux systems and Macs have cron. Open your list of jobs with `crontab -e` and add a line with your own full path:

```text
0 8 * * * /home/you/free-space/bin/log-free-space >> /home/you/free-space/cron.txt 2>&1
```

| Part | Meaning |
|---|---|
| `0 8` | Minute 0, hour 8 |
| `* * *` | Every day of the month, every month, every day of the week |
| `>> file 2>&1` | Keep the messages and the errors in a file. Without it you may never see them |

**Check it:** use `* * * * *` first, which is every minute. After two minutes, look in `free-space.txt`. Then set the real time. `crontab -l` shows your jobs. To stop, delete the line.

A Mac can block cron from folders such as Documents. Keep the tool in another folder.

### With a systemd timer

Most Linux systems have systemd. It needs two files: a service says what to run, and a timer says when. Keep them in the project, and copy them to the place where systemd looks.

**`free-space/systemd/free-space.service`**

```ini
[Unit]
Description=Write down the free disk space

[Service]
Type=oneshot
ExecStart=%h/free-space/bin/log-free-space
```

**`free-space/systemd/free-space.timer`**

```ini
[Unit]
Description=Write down the free disk space every day

[Timer]
OnCalendar=*-*-* 08:00:00
Persistent=true

[Install]
WantedBy=timers.target
```

- `%h` is your home folder. Change the path if the project is somewhere else.
- `Type=oneshot` means that it runs once and ends.
- `Persistent=true` runs a missed job when the computer is on again.
- Both files have the same name, so the timer knows its service.

```sh
mkdir -p ~/.config/systemd/user
cp systemd/free-space.* ~/.config/systemd/user/
systemctl --user daemon-reload
systemctl --user enable --now free-space.timer
```

`--user` means that this is your own job. It needs no `sudo`.

**Check it:**

| Command | Shows |
|---|---|
| `systemctl --user start free-space.service` | Runs the job now |
| `systemctl --user list-timers` | When it runs next |
| `journalctl --user -u free-space.service` | Its messages and errors |
| `systemd-analyze calendar "*-*-* 08:00:00"` | How systemd reads a time |

To stop it, run `systemctl --user disable --now free-space.timer`. Your timers run only while you are logged in. `loginctl enable-linger` changes that.

The two files were checked with `systemd-analyze verify`. The timer was not turned on for this guide. The cron line was run in a test system.

| You see | Try |
|---|---|
| Nothing happens | Is the computer on? Is the path full, and may the file run? |
| `command not found` in the log | Cron has a short `PATH`. Write the full path, which `command -v name` shows |
| `status=203/EXEC` in the journal | The path in `ExecStart` is wrong, or `chmod +x` is missing |

## Notifications

This is a kitchen timer. It waits, then shows a message on your screen.

What happens: the tool gives the message to the system, and the system shows it. On Linux nobody asks for permission. On a Mac, notifications come from **Script Editor**. If you do not see them, look for it in **System Settings**, **Notifications**. If you have turned on "do not disturb", the system keeps them quiet. The tool cannot see that.

**`timer/lib/notify.sh`**

```bash
#!/usr/bin/env bash

show_notification() {
  local title="$1"
  local text="$2"
  if [[ "$(uname -s)" == "Darwin" ]]; then
    osascript \
      -e 'on run argv' \
      -e 'display notification (item 2 of argv) with title (item 1 of argv)' \
      -e 'end run' \
      "$title" "$text"
  else
    notify-send -- "$title" "$text"
  fi
}
```

**`timer/bin/timer`**

```bash
#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
source "$root/lib/notify.sh"

minutes="${1:-}"
text="${2:-Time is up}"
if [[ ! "$minutes" =~ ^[1-9][0-9]{0,3}$ ]]; then
  echo "Use: timer MINUTES [\"text\"]" >&2
  exit 2
fi

echo "Waiting $minutes min. Stop with Ctrl+C"
sleep "$((minutes * 60))"
echo "$text"
show_notification "Timer" "$text"
```

- `osascript` runs AppleScript, the script language of the Mac. The two texts go in as arguments, `argv`. Never put them inside the script text: a `"` in a message would then break the script, or run something.
- `notify-send` comes with most Linux desktops. If not, install `libnotify-bin` on Ubuntu or Debian.
- The pattern `^[1-9][0-9]{0,3}$` allows 1 to 9999. It has no 0 at the start, because Bash reads `08` as a number in another system and stops.
- `echo "$text"` also prints it, so that you have the message when the notification does not work.

```sh
chmod +x bin/timer
./bin/timer 1 "Tea is ready"
```

```text
Waiting 1 min. Stop with Ctrl+C
Tea is ready
```

**Check it:** after one minute the message is on your screen. For this guide it was run with a stand-in for `notify-send`, so the look on your screen was not checked.

| You see | Try |
|---|---|
| `notify-send: command not found` | Install it. WSL and servers have no desktop that shows it |
| No message and no error | Look at "do not disturb" and the notification settings |
| A D-Bus error from cron | Cron runs outside your desktop. Use a systemd timer with `--user` |

## Where to go next

- [Learn Bash](bash.md): values, functions, folders and source
- [Bash and scripting app structure, stack and publishing](../languages/bash.md): build and share a whole tool
