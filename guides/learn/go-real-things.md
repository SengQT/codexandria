# Go with real things: camera, files and more

Each section is one small project in its own folder. Read [Learn Go](go.md) first if packages and imports are new to you.

| You want to | Use | Section |
|---|---|---|
| Take a photo | The free program ffmpeg | [Camera](#camera) |
| Read a folder and write a report | `os` | [Files](#files) |
| Keep data after the program ends | `encoding/json` | [Saving data](#saving-data) |
| Get the weather from the internet | `net/http` | [Calling a web API](#calling-a-web-api) |
| Read what the user typed | `flag` and `bufio` | [Arguments and input](#arguments-and-input) |
| Do something at a set time | `time` | [Time and schedules](#time-and-schedules) |
| Show a page in the browser | `net/http` and `html/template` | [A web page](#a-web-page) |

Apart from ffmpeg, everything here comes with Go, so there is nothing to `go get`.

**To start any section:** make the folder, for example `camera`, put the files in it as shown, open a terminal in that folder and run the commands. Every project has the same shape:

- `go.mod` names the project. `go 1.22` is the oldest Go version it works with. Yours may show a newer number.
- `cmd/` holds the program you start. It reads what the user typed and prints the answer.
- `internal/` holds the packages that do the work, one folder for each topic.

## Camera

Go has no camera package of its own. This project starts **ffmpeg**, a well-known program for video, and ffmpeg takes the photo. Camera packages for Go exist, but many need a C compiler and extra system files. ffmpeg is one install on all three systems, and it can also read a video file, so you can test without a camera.

### What happens

1. Your program chooses the right ffmpeg settings for the system.
2. ffmpeg opens the camera. If the camera has a light, it normally goes on.
3. The first second is skipped, because the first pictures are often too dark.
4. One picture is saved in `photos/`.
5. ffmpeg ends, and that turns the camera off.

### Who gives permission

| System | What you need | If the answer is no |
|---|---|---|
| Mac | macOS asks if the app you typed the command in, such as Terminal or VS Code, may use the camera | No photo is saved. Change it in **System Settings**, **Privacy & Security**, **Camera**, then restart that app |
| Windows | Camera access for desktop apps must be on in **Settings**, **Privacy & security**, **Camera** | No photo is saved. Turn it on and try again |
| Linux | Your user must be allowed to read `/dev/video0`. There is usually no question | You see "Permission denied". On many systems, members of the `video` group have access |

### Install ffmpeg

- Mac with Homebrew: `brew install ffmpeg`
- Windows: `winget install Gyan.FFmpeg`
- Ubuntu or Debian: `sudo apt install ffmpeg`

Open a new terminal and check it with `ffmpeg -version`.

### The files

- `cmd/photo/main.go` reads your choices and starts the work.
- `internal/camera/` knows ffmpeg and nothing about folders.
- `internal/album/` knows where photos go and nothing about cameras.
- `photos/` is made by the program. Do not put your photos in git.

**`camera/go.mod`**

```
module example.com/camera

go 1.22
```

**`camera/internal/camera/camera.go`**

```go
package camera

import (
	"errors"
	"fmt"
	"os"
	"os/exec"
)

func Device(system, name string) ([]string, error) {
	switch system {
	case "linux":
		if name == "" {
			name = "/dev/video0"
		}
		return []string{"-f", "v4l2", "-i", name}, nil
	case "darwin":
		if name == "" {
			name = "0"
		}
		return []string{"-f", "avfoundation", "-framerate", "30", "-i", name}, nil
	case "windows":
		if name == "" {
			return nil, errors.New("write the name of your camera after -camera")
		}
		return []string{"-f", "dshow", "-i", "video=" + name}, nil
	}
	return nil, fmt.Errorf("this program does not know the camera on %s", system)
}

func Video(path string) []string {
	return []string{"-i", path}
}

func TakePhoto(source []string, photo string) error {
	args := []string{"-nostdin", "-n", "-hide_banner", "-loglevel", "error"}
	args = append(args, source...)
	args = append(args, "-ss", "1", "-frames:v", "1", "-update", "1", photo)

	command := exec.Command("ffmpeg", args...)
	command.Stderr = os.Stderr
	err := command.Run()
	if errors.Is(err, exec.ErrNotFound) {
		return errors.New("install ffmpeg first, then open a new terminal")
	}
	if err != nil {
		return fmt.Errorf("ffmpeg could not take the photo: %w", err)
	}
	if _, err := os.Stat(photo); err != nil {
		return errors.New("ffmpeg got no picture from the camera")
	}
	return nil
}
```

**`camera/internal/album/album.go`**

```go
package album

import (
	"os"
	"path/filepath"
	"time"
)

func NewPhotoPath(folder string) (string, error) {
	if err := os.MkdirAll(folder, 0o700); err != nil {
		return "", err
	}
	name := time.Now().Format("2006-01-02_15-04-05") + ".jpg"
	return filepath.Join(folder, name), nil
}
```

**`camera/cmd/photo/main.go`**

```go
package main

import (
	"flag"
	"fmt"
	"os"
	"runtime"

	"example.com/camera/internal/album"
	"example.com/camera/internal/camera"
)

func main() {
	name := flag.String("camera", "", "which camera to use")
	video := flag.String("video", "", "use this video file and leave the camera off")
	flag.Parse()

	photo, err := takePhoto(*name, *video)
	if err != nil {
		fmt.Fprintln(os.Stderr, "Error:", err)
		os.Exit(1)
	}
	fmt.Println("Saved", photo)
}

func takePhoto(name, video string) (string, error) {
	source := camera.Video(video)
	if video == "" {
		device, err := camera.Device(runtime.GOOS, name)
		if err != nil {
			return "", err
		}
		source = device
	}

	photo, err := album.NewPhotoPath("photos")
	if err != nil {
		return "", err
	}
	return photo, camera.TakePhoto(source, photo)
}
```

**`camera/internal/camera/camera_test.go`**

```go
package camera

import (
	"slices"
	"testing"
)

func TestDeviceKeepsNameInOneArgument(t *testing.T) {
	got, err := Device("windows", "My Camera")
	if err != nil {
		t.Fatal(err)
	}
	want := []string{"-f", "dshow", "-i", "video=My Camera"}
	if !slices.Equal(got, want) {
		t.Fatalf("got %q, want %q", got, want)
	}
}

func TestDeviceRefusesUnknownSystem(t *testing.T) {
	if _, err := Device("toaster", ""); err == nil {
		t.Fatal("an unknown system was accepted")
	}
}
```

### The important lines

| Code | What it does |
|---|---|
| `"example.com/camera/internal/camera"` | Imports the package from the other folder: the module name in `go.mod`, then the folder |
| `camera.TakePhoto(source, photo)` | Package name, dot, function. `TakePhoto` has a capital letter, so other folders can use it |
| `runtime.GOOS` | The name of the system: `linux`, `darwin` (Mac) or `windows` |
| `exec.Command("ffmpeg", args...)` | Starts ffmpeg. Each argument is sent on its own and no shell reads them, so a space or `;` in a camera name cannot start another command |
| `"-ss", "1"` | Skips the first second |
| `"-frames:v", "1"` | Saves one picture and stops |
| `"-n"` | Never replaces a file that already exists |
| `command.Stderr = os.Stderr` | Shows ffmpeg's own error messages in your terminal |
| `0o700` | On Mac and Linux, only your user can open the photo folder |
| `"2006-01-02_15-04-05"` | How Go describes a date format: write this exact example date in the shape you want |

### Try it without a camera

Make a three-second test video, then use it in place of the camera:

```sh
ffmpeg -f lavfi -i testsrc=duration=3:size=640x480:rate=10 -pix_fmt yuv420p test.mp4
go run ./cmd/photo -video test.mp4
```

```
Saved photos/2026-12-24_02-17-12.jpg
```

Open the file. You should see coloured bars and a number. Your file name has your own date and time.

### Use the real camera

On Mac and Linux, this uses the first camera:

```sh
go run ./cmd/photo
```

On Windows, first ask for the camera names, then use yours:

```sh
ffmpeg -list_devices true -f dshow -i dummy
go run ./cmd/photo -camera "Integrated Camera"
```

The first command ends with an error even when it works, because `dummy` is not a camera. Read the names above the error.

For another camera on a Mac, find its number with `ffmpeg -f avfoundation -list_devices true -i ""` and write it after `-camera`. On Linux, list them with `ls /dev/video*` and try `-camera /dev/video2`.

The camera is off when the program has ended. To stop early, press Ctrl+C.

**Checked on Linux:** the test video, the first, third and fourth errors below and the tests, which you run with `go test ./...`. **Not checked:** a real camera, Mac and Windows. The camera settings for those come from the ffmpeg documentation.

### If the camera does not work

| You see | Try |
|---|---|
| `install ffmpeg first, then open a new terminal` | Do what it says, then run `ffmpeg -version` |
| `write the name of your camera after -camera` | On Windows, use the list command above |
| `Cannot open video device /dev/no-such-camera: No such file or directory` | That camera is not there. Run `ls /dev/video*` |
| `ffmpeg could not take the photo: exit status 254` | Read the lines above it. They are from ffmpeg and say why |
| `Device or resource busy` | Close other apps that use the camera |

## Files

This program opens every `.txt` file in a folder, counts the words and writes a list to `report.md`. Go can open the files your user can open. There is normally no question, but macOS may ask before a terminal reads folders such as Documents. If you say no, the program shows an error.

The letters are data, so they have their own folder, apart from the code.

**`files/go.mod`**

```
module example.com/files

go 1.22
```

**`files/letters/one.txt`**

```txt
Dear Sam,
See you on Friday.
```

**`files/letters/two.txt`**

```txt
Hello Kim,
Thank you for the cake.
It was very good.
```

**`files/internal/letters/letters.go`**

```go
package letters

import (
	"os"
	"path/filepath"
	"strings"
)

type Letter struct {
	Name  string
	Words int
}

func Read(folder string) ([]Letter, error) {
	entries, err := os.ReadDir(folder)
	if err != nil {
		return nil, err
	}

	found := []Letter{}
	for _, entry := range entries {
		if entry.IsDir() || filepath.Ext(entry.Name()) != ".txt" {
			continue
		}
		text, err := os.ReadFile(filepath.Join(folder, entry.Name()))
		if err != nil {
			return nil, err
		}
		words := len(strings.Fields(string(text)))
		found = append(found, Letter{Name: entry.Name(), Words: words})
	}
	return found, nil
}
```

**`files/cmd/report/main.go`**

```go
package main

import (
	"fmt"
	"os"
	"strings"

	"example.com/files/internal/letters"
)

func main() {
	if len(os.Args) != 2 {
		fmt.Fprintln(os.Stderr, "Write one folder, such as: letters")
		os.Exit(1)
	}
	if err := writeReport(os.Args[1], "report.md"); err != nil {
		fmt.Fprintln(os.Stderr, "Error:", err)
		os.Exit(1)
	}
	fmt.Println("Wrote report.md")
}

func writeReport(folder, report string) error {
	found, err := letters.Read(folder)
	if err != nil {
		return err
	}
	var text strings.Builder
	for _, letter := range found {
		fmt.Fprintf(&text, "- %s: %d words\n", letter.Name, letter.Words)
	}
	return os.WriteFile(report, []byte(text.String()), 0o600)
}
```

- `filepath.Join(folder, name)` puts `/` or `\` between the parts, as the system needs.
- `strings.Fields` cuts text into words at spaces and new lines.
- `os.ReadFile` and `os.WriteFile` also close the file for you.
- `os.WriteFile` **replaces an old file with the same name.**
- `0o600` means only your user can read and change a new file, on Mac and Linux.

Run it, then open `report.md`:

```sh
go run ./cmd/report letters
```

```
- one.txt: 6 words
- two.txt: 11 words
```

With a folder that does not exist, you see:

```
Error: open nothing: no such file or directory
```

Windows words this error differently. A path such as `letters` starts from the folder your terminal is in, not from the folder of the code.

`permission denied` means your user may not open that file or folder. Pick one of your own.

## Saving data

A variable is gone when the program ends. This program keeps notes in `notes.json`, in the folder where you run it. The code that knows about the file is in `internal/store/`, so you could change to a database later without changing the rest.

**`notes/go.mod`**

```
module example.com/notes

go 1.22
```

**`notes/internal/store/store.go`**

```go
package store

import (
	"encoding/json"
	"errors"
	"fmt"
	"os"
)

type Note struct {
	Text string `json:"text"`
}

func Load(path string) ([]Note, error) {
	data, err := os.ReadFile(path)
	if errors.Is(err, os.ErrNotExist) {
		return []Note{}, nil
	}
	if err != nil {
		return nil, err
	}
	var notes []Note
	if err := json.Unmarshal(data, &notes); err != nil {
		return nil, fmt.Errorf("%s is not valid: %w", path, err)
	}
	return notes, nil
}

func Save(path string, notes []Note) error {
	data, err := json.MarshalIndent(notes, "", "  ")
	if err != nil {
		return err
	}
	draft := path + ".new"
	if err := os.WriteFile(draft, data, 0o600); err != nil {
		return err
	}
	return os.Rename(draft, path)
}
```

**`notes/internal/store/store_test.go`**

```go
package store

import (
	"path/filepath"
	"slices"
	"testing"
)

func TestSavedNotesComeBack(t *testing.T) {
	path := filepath.Join(t.TempDir(), "notes.json")
	want := []Note{{Text: "Buy milk"}, {Text: "Call Kim"}}
	if err := Save(path, want); err != nil {
		t.Fatal(err)
	}
	got, err := Load(path)
	if err != nil {
		t.Fatal(err)
	}
	if !slices.Equal(got, want) {
		t.Fatalf("got %v, want %v", got, want)
	}
}
```

**`notes/cmd/notes/main.go`**

```go
package main

import (
	"fmt"
	"os"
	"strings"

	"example.com/notes/internal/store"
)

const file = "notes.json"

func main() {
	if err := run(os.Args[1:]); err != nil {
		fmt.Fprintln(os.Stderr, "Error:", err)
		os.Exit(1)
	}
}

func run(words []string) error {
	notes, err := store.Load(file)
	if err != nil {
		return err
	}
	if len(words) > 0 {
		notes = append(notes, store.Note{Text: strings.Join(words, " ")})
		if err := store.Save(file, notes); err != nil {
			return err
		}
	}
	for index, note := range notes {
		fmt.Println(index+1, note.Text)
	}
	return nil
}
```

- `json:"text"` is the name of the field in the file. The Go field needs a capital letter, or the JSON package cannot see it.
- When there is no file yet, `Load` gives an empty list. That is normal on the first run.
- When the file is broken, `Load` gives an error, so the program does not write over your old notes.
- `Save` writes a second file first, then renames it. If writing fails halfway, the old notes are still there.
- `t.TempDir()` gives the test its own folder, so it never touches your real notes.

```sh
go run ./cmd/notes Buy milk
go run ./cmd/notes Call Kim
go run ./cmd/notes
```

The last command shows that both notes were kept:

```
1 Buy milk
2 Call Kim
```

Run `go test ./...` to check saving and loading. To delete all notes, delete `notes.json`. If the file is damaged, you see:

```
Error: notes.json is not valid: invalid character 'b' looking for beginning of value
```

Two copies of the program at the same moment can lose a note. When many people save at once, use a database. Do not keep passwords in this file, because it is plain text.

## Calling a web API

This program asks Open-Meteo for the temperature at a place. It needs no key. It does not read your location: you type the place, and those numbers are sent to the service. There is no permission question, but a firewall can block the connection.

**`weather/go.mod`**

```
module example.com/weather

go 1.22
```

**`weather/internal/weather/weather.go`**

```go
package weather

import (
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strconv"
	"time"
)

const Service = "https://api.open-meteo.com"

type report struct {
	Current *struct {
		Temperature float64 `json:"temperature_2m"`
	} `json:"current"`
}

func Temperature(service string, latitude, longitude float64) (float64, error) {
	query := url.Values{}
	query.Set("latitude", strconv.FormatFloat(latitude, 'f', 2, 64))
	query.Set("longitude", strconv.FormatFloat(longitude, 'f', 2, 64))
	query.Set("current", "temperature_2m")

	client := http.Client{Timeout: 10 * time.Second}
	response, err := client.Get(service + "/v1/forecast?" + query.Encode())
	if err != nil {
		return 0, err
	}
	defer response.Body.Close()
	if response.StatusCode != http.StatusOK {
		return 0, fmt.Errorf("the weather service answered %s", response.Status)
	}

	var answer report
	body := io.LimitReader(response.Body, 1_000_000)
	if err := json.NewDecoder(body).Decode(&answer); err != nil {
		return 0, fmt.Errorf("the answer is not the JSON we expect: %w", err)
	}
	if answer.Current == nil {
		return 0, errors.New("the answer has no temperature")
	}
	return answer.Current.Temperature, nil
}
```

**`weather/internal/weather/weather_test.go`**

```go
package weather

import (
	"fmt"
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestTemperatureReadsTheAnswer(t *testing.T) {
	service := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Query().Get("latitude") != "21.03" {
			http.Error(w, "wrong latitude", http.StatusBadRequest)
			return
		}
		fmt.Fprint(w, `{"current":{"temperature_2m":19.5}}`)
	}))
	defer service.Close()

	got, err := Temperature(service.URL, 21.03, 105.85)
	if err != nil {
		t.Fatal(err)
	}
	if got != 19.5 {
		t.Fatalf("got %v, want 19.5", got)
	}
}

func TestTemperatureReportsBadStatus(t *testing.T) {
	service := httptest.NewServer(http.NotFoundHandler())
	defer service.Close()

	if _, err := Temperature(service.URL, 21.03, 105.85); err == nil {
		t.Fatal("status 404 was accepted")
	}
}
```

**`weather/cmd/weather/main.go`**

```go
package main

import (
	"errors"
	"fmt"
	"os"
	"strconv"

	"example.com/weather/internal/weather"
)

func main() {
	if err := run(os.Args[1:]); err != nil {
		fmt.Fprintln(os.Stderr, "Error:", err)
		os.Exit(1)
	}
}

func run(place []string) error {
	if len(place) != 2 {
		return errors.New("write a latitude and a longitude, such as: 21.03 105.85")
	}
	latitude, err := strconv.ParseFloat(place[0], 64)
	if err != nil {
		return err
	}
	longitude, err := strconv.ParseFloat(place[1], 64)
	if err != nil {
		return err
	}
	degrees, err := weather.Temperature(weather.Service, latitude, longitude)
	if err != nil {
		return err
	}
	fmt.Printf("It is %.1f °C there now\n", degrees)
	return nil
}
```

- `url.Values` builds the part after `?` safely. Do not join user text into an address yourself.
- `Timeout` stops waiting after 10 seconds. Without it, the program could wait forever.
- `defer response.Body.Close()` closes the answer when the function ends.
- Status `404` or `500` is not an `err` in Go. That is why the code checks `StatusCode`.
- `io.LimitReader` stops reading after about 1 MB.
- `*struct` can be `nil`, so the code can see when the answer has no `current` part.

The two numbers are latitude and longitude. These are for Hanoi:

```sh
go run ./cmd/weather 21.03 105.85
```

```
It is 15.5 °C there now
```

Your number will be different. A place that cannot exist, such as `200 10`, gives:

```
Error: the weather service answered 400 Bad Request
```

The tests start a small fake service on your own computer, so `go test ./...` works without the internet. If you see `no such host`, check your connection. It works the same on Windows, Mac and Linux. See [How an API works](../how-apis-work.md) for methods and status numbers.

## Arguments and input

Arguments are the words after the program name. This program divides a bill. When you leave out the amount, it asks for it. The sums are in `internal/split/`, apart from the typing and printing, so they are easy to test.

**`bill/go.mod`**

```
module example.com/bill

go 1.22
```

**`bill/internal/split/split.go`**

```go
package split

import (
	"errors"
	"math"
	"strconv"
	"strings"
)

func ParseMoney(text string) (int, error) {
	amount, err := strconv.ParseFloat(strings.TrimSpace(text), 64)
	if err != nil || !(amount > 0 && amount <= 1_000_000) {
		return 0, errors.New("write an amount above 0, such as 48.50")
	}
	return int(math.Round(amount * 100)), nil
}

func Share(cents, tip, people int) (int, error) {
	if tip < 0 || tip > 100 {
		return 0, errors.New("the tip must be from 0 to 100")
	}
	if people < 1 || people > 1000 {
		return 0, errors.New("the number of people must be from 1 to 1000")
	}
	total := cents * (100 + tip)
	parts := 100 * people
	return (total + parts - 1) / parts, nil
}
```

**`bill/internal/split/split_test.go`**

```go
package split

import "testing"

func TestShareRoundsUp(t *testing.T) {
	got, err := Share(1000, 0, 3)
	if err != nil {
		t.Fatal(err)
	}
	if got != 334 {
		t.Fatalf("got %d, want 334", got)
	}
}

func TestParseMoneyRefusesText(t *testing.T) {
	for _, text := range []string{"", "ten", "-5", "NaN", "Inf"} {
		if _, err := ParseMoney(text); err == nil {
			t.Fatalf("%q was accepted", text)
		}
	}
}
```

**`bill/cmd/bill/main.go`**

```go
package main

import (
	"bufio"
	"errors"
	"flag"
	"fmt"
	"os"

	"example.com/bill/internal/split"
)

func main() {
	people := flag.Int("people", 2, "how many people pay")
	tip := flag.Int("tip", 0, "tip in percent")
	flag.Parse()

	if err := run(flag.Args(), *tip, *people); err != nil {
		fmt.Fprintln(os.Stderr, "Error:", err)
		os.Exit(1)
	}
}

func run(words []string, tip, people int) error {
	if len(words) > 1 {
		return errors.New("write -people and -tip before the amount")
	}
	amount := ""
	if len(words) == 1 {
		amount = words[0]
	} else {
		fmt.Print("How much is the bill? ")
		input := bufio.NewScanner(os.Stdin)
		if !input.Scan() {
			return errors.New("no amount was given")
		}
		amount = input.Text()
	}
	cents, err := split.ParseMoney(amount)
	if err != nil {
		return err
	}
	share, err := split.Share(cents, tip, people)
	if err != nil {
		return err
	}
	fmt.Printf("Each person pays %d.%02d\n", share/100, share%100)
	return nil
}
```

- `flag.Int("people", 2, "...")` makes `-people`. It is `2` when the user does not write it.
- `*people` reads the value that `flag` stored.
- `flag.Parse()` must run before you use the values.
- `flag.Args()` has the words that are left after the options.
- `bufio.NewScanner(os.Stdin)` reads one line from the keyboard.
- Money is kept as whole cents, because numbers with a decimal point can be slightly off.
- `Share` rounds up, so the group never pays too little.

```sh
go run ./cmd/bill -people 3 -tip 10 48.50
```

```
Each person pays 17.79
```

Run `go run ./cmd/bill` alone and type `20` when it asks. With two people, each pays 10.00. In Go, options come before other words. In the wrong order, you see:

```
Error: write -people and -tip before the amount
```

With `-people two`, you see `invalid value "two" for flag -people: parse error`. `go run ./cmd/bill -help` lists the options. Check the rules with `go test ./...`.

## Time and schedules

This program shows a message every day at the time you choose. It uses the clock and time zone of your computer and needs no permission.

**`reminder/go.mod`**

```
module example.com/reminder

go 1.22
```

**`reminder/internal/schedule/schedule.go`**

```go
package schedule

import (
	"fmt"
	"time"
)

func Next(now time.Time, clock string) (time.Time, error) {
	at, err := time.Parse("15:04", clock)
	if err != nil {
		return time.Time{}, fmt.Errorf("write the time as 08:30, not %q", clock)
	}
	next := time.Date(now.Year(), now.Month(), now.Day(), at.Hour(), at.Minute(), 0, 0, now.Location())
	if !next.After(now) {
		next = time.Date(now.Year(), now.Month(), now.Day()+1, at.Hour(), at.Minute(), 0, 0, now.Location())
	}
	return next, nil
}
```

**`reminder/internal/schedule/schedule_test.go`**

```go
package schedule

import (
	"testing"
	"time"
)

func TestNext(t *testing.T) {
	now := time.Date(2026, time.December, 31, 9, 0, 0, 0, time.UTC)

	today, err := Next(now, "17:00")
	if err != nil {
		t.Fatal(err)
	}
	if today.Format(time.DateTime) != "2026-12-31 17:00:00" {
		t.Fatalf("got %v", today)
	}

	tomorrow, err := Next(now, "08:30")
	if err != nil {
		t.Fatal(err)
	}
	if tomorrow.Format(time.DateTime) != "2027-01-01 08:30:00" {
		t.Fatalf("got %v", tomorrow)
	}
}
```

**`reminder/cmd/reminder/main.go`**

```go
package main

import (
	"fmt"
	"os"
	"time"

	"example.com/reminder/internal/schedule"
)

func main() {
	if len(os.Args) != 3 {
		fmt.Fprintln(os.Stderr, `Write a time and a message, such as: 08:30 "Drink water"`)
		os.Exit(1)
	}
	clock, message := os.Args[1], os.Args[2]

	for {
		next, err := schedule.Next(time.Now(), clock)
		if err != nil {
			fmt.Fprintln(os.Stderr, "Error:", err)
			os.Exit(1)
		}
		fmt.Println("Waiting until", next.Format("Monday 2 January 15:04"))
		for time.Now().Before(next) {
			time.Sleep(time.Second)
		}
		fmt.Println(message)
	}
}
```

- `"15:04"` is Go's example time. It means hours and minutes on a 24-hour clock.
- `now.Day()+1` is safe on the last day of a month. Go turns 32 December into 1 January.
- The time is given to `Next` as `now`, so the test can choose any date.
- The program looks at the clock once a second, so it is still right after the computer has been asleep.

To check it, write a time one minute from now in place of `02:18`:

```sh
go run ./cmd/reminder 02:18 "Drink water"
```

```
Waiting until Thursday 24 December 02:18
Drink water
Waiting until Friday 25 December 02:18
```

Press Ctrl+C to stop. `8.30` gives:

```
Error: write the time as 08:30, not "8.30"
```

It only works while the program is running. To start a program at a set time without leaving it open, use Task Scheduler on Windows, `launchd` on a Mac or `cron` on Linux.

## A web page

This program is a small web server with a guest book. The messages are kept in memory, so they are gone when you stop it.

**`page/go.mod`**

```
module example.com/page

go 1.22
```

**`page/internal/guestbook/page.html`**

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Guest book</title>
</head>
<body>
<h1>Guest book</h1>
<form method="post" action="/messages">
<label for="message">Your message</label>
<input id="message" name="message" maxlength="200" required>
<button>Send</button>
</form>
<ul>
{{range .}}<li>{{.}}</li>
{{else}}<li>No messages yet</li>
{{end}}</ul>
</body>
</html>
```

**`page/internal/guestbook/guestbook.go`**

```go
package guestbook

import (
	_ "embed"
	"html/template"
	"log"
	"net/http"
	"slices"
	"strings"
	"sync"
	"unicode/utf8"
)

//go:embed page.html
var pageText string

var page = template.Must(template.New("page").Parse(pageText))

type Book struct {
	lock     sync.Mutex
	messages []string
}

func (book *Book) Routes() http.Handler {
	routes := http.NewServeMux()
	routes.HandleFunc("GET /{$}", book.show)
	routes.HandleFunc("POST /messages", book.add)
	return routes
}

func (book *Book) show(w http.ResponseWriter, r *http.Request) {
	book.lock.Lock()
	messages := slices.Clone(book.messages)
	book.lock.Unlock()

	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	if err := page.Execute(w, messages); err != nil {
		log.Println(err)
	}
}

func (book *Book) add(w http.ResponseWriter, r *http.Request) {
	r.Body = http.MaxBytesReader(w, r.Body, 10_000)
	message := strings.TrimSpace(r.FormValue("message"))
	if message == "" || utf8.RuneCountInString(message) > 200 {
		http.Error(w, "Write a message of 1 to 200 characters", http.StatusBadRequest)
		return
	}

	book.lock.Lock()
	book.messages = append(book.messages, message)
	book.lock.Unlock()
	http.Redirect(w, r, "/", http.StatusSeeOther)
}
```

**`page/internal/guestbook/guestbook_test.go`**

```go
package guestbook

import (
	"net/http"
	"net/http/httptest"
	"net/url"
	"strings"
	"testing"
)

func TestMessageIsShownAsText(t *testing.T) {
	routes := (&Book{}).Routes()

	form := url.Values{"message": {"<b>Hello</b>"}}
	post := httptest.NewRequest(http.MethodPost, "/messages", strings.NewReader(form.Encode()))
	post.Header.Set("Content-Type", "application/x-www-form-urlencoded")
	posted := httptest.NewRecorder()
	routes.ServeHTTP(posted, post)
	if posted.Code != http.StatusSeeOther {
		t.Fatalf("got status %d", posted.Code)
	}

	shown := httptest.NewRecorder()
	routes.ServeHTTP(shown, httptest.NewRequest(http.MethodGet, "/", nil))
	if !strings.Contains(shown.Body.String(), "&lt;b&gt;Hello&lt;/b&gt;") {
		t.Fatal("the message is missing or not safe")
	}
}

func TestEmptyMessageIsRefused(t *testing.T) {
	post := httptest.NewRequest(http.MethodPost, "/messages", strings.NewReader("message="))
	post.Header.Set("Content-Type", "application/x-www-form-urlencoded")
	answer := httptest.NewRecorder()
	(&Book{}).Routes().ServeHTTP(answer, post)
	if answer.Code != http.StatusBadRequest {
		t.Fatalf("got status %d", answer.Code)
	}
}
```

**`page/cmd/page/main.go`**

```go
package main

import (
	"log"
	"net/http"
	"os"
	"time"

	"example.com/page/internal/guestbook"
)

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	server := http.Server{
		Addr:              "127.0.0.1:" + port,
		Handler:           (&guestbook.Book{}).Routes(),
		ReadHeaderTimeout: 5 * time.Second,
	}
	log.Println("Open http://localhost:" + port)
	log.Fatal(server.ListenAndServe())
}
```

- `//go:embed page.html` is an instruction to Go, not a note. It puts the page inside the built program. The file must be in the same folder as the Go file or below it.
- `{{range .}}` repeats a line for each message, and `{{.}}` shows it. `html/template` makes the text safe, so `<b>` is shown as text and does not become part of the page.
- `GET /{$}` answers only at `/`. `POST /messages` gets the form.
- `lock` lets one request at a time use the list. A Go server answers many requests at once.
- `MaxBytesReader` refuses very large forms.
- `127.0.0.1` means only your own computer can open the page.

```sh
go run ./cmd/page
```

Open `http://localhost:8080`, write a message and press **Send**. It appears in the list. Try `<b>Hi</b>` too: you should see the signs. Press Ctrl+C to stop the server.

If you see `address already in use`, another program has that port. Use another one with `PORT=8081 go run ./cmd/page` on Mac and Linux. In PowerShell, run `$env:PORT="8081"` first.

There is no login. Add one before you let other people reach it.

## What was checked

All programs and tests here were run on Linux with Go 1.27.5. The page was opened in a browser and the form was sent. Nothing was run on Mac or Windows.

To put a Go program online or give it to others, see [Go app structure, stack and publishing](../languages/go.md).
