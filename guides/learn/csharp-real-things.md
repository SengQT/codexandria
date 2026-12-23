# C# with real things: camera, files and more

Each part is a small project of its own. Make its folder, put the files in it, and run it. New to C#? Read [Learn C#](csharp.md) first.

You need the .NET 10 SDK. The examples were run on Linux in December 2026. Windows, macOS and a real camera were not tested. The camera code was tested with a video file.

| You want | Use | Go to |
|---|---|---|
| A photo from the camera | The `OpenCvSharp4` package | [Camera](#camera) |
| Read and write files | `File`, part of .NET | [Files](#files) |
| Keep data after a restart | The `Microsoft.Data.Sqlite` package | [Saving data](#saving-data) |
| Get data from a website | `HttpClient`, part of .NET | [Calling a web API](#calling-a-web-api) |
| Do something again and again | `PeriodicTimer`, part of .NET | [Time and schedules](#time-and-schedules) |
| Read what the user types | `args` and `Console.ReadLine` | [Arguments and input](#arguments-and-input) |
| A page in the browser | ASP.NET Core, part of the .NET SDK | [A small web page](#a-small-web-page) |

## Camera

.NET has no camera code of its own for a terminal program. `OpenCvSharp4` lets C# use OpenCV, a well-known library for cameras and pictures.

What happens:

1. Your program asks for camera `0`, the first one.
2. The system decides if the program may use it. See [permission](#permission).
3. The camera starts, and its light goes on if it has one.
4. The program reads some pictures and throws them away, because the first ones are often dark.
5. It saves one picture as a file.
6. It closes the camera, and the light goes off.

### Where the files go

- `camera/Camera.csproj`: the packages
- `camera/Program.cs`: reads what the user typed and shows errors
- `camera/Devices/PhotoCamera.cs`: the only file that knows about the camera

The camera code has its own folder, so you can use it in another program or change the library without touching the rest.

**`camera/Camera.csproj`**

```xml
<Project Sdk="Microsoft.NET.Sdk">

  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>

  <ItemGroup>
    <PackageReference Include="OpenCvSharp4" Version="4.14.0.20261127" />
  </ItemGroup>

  <ItemGroup Condition="$([MSBuild]::IsOSPlatform('Windows'))">
    <PackageReference Include="OpenCvSharp4.runtime.win" Version="4.14.0.20261127" />
  </ItemGroup>

  <ItemGroup Condition="$([MSBuild]::IsOSPlatform('Linux'))">
    <PackageReference Include="OpenCvSharp4.official.runtime.linux-x64" Version="4.14.0.20261127" />
  </ItemGroup>

  <ItemGroup Condition="$([MSBuild]::IsOSPlatform('OSX'))">
    <PackageReference Include="OpenCvSharp4.runtime.osx.arm64" Version="4.14.0.20261127" />
    <PackageReference Include="OpenCvSharp4.runtime.osx.x64" Version="4.14.0.20261127" />
  </ItemGroup>

</Project>
```

`OpenCvSharp4` is the C# part. OpenCV itself is a second package, and it is different for each system. A `Condition` means "only on this system", so the same project file fits all of them.

| System | What else you need |
|---|---|
| Windows | Nothing on a normal Windows |
| Linux | An Intel or AMD computer, and GTK 3. Most desktops have it. If not, install `libgtk-3-0` on Ubuntu or Debian (`libgtk-3-0t64` on Ubuntu 24.04 and newer) |
| macOS | Nothing |

**`camera/Devices/PhotoCamera.cs`**

```csharp
using OpenCvSharp;

namespace Camera.Devices;

public static class PhotoCamera
{
    private const int WarmUpPictures = 10;

    public static void TakePhoto(string source, string photoPath)
    {
        using var camera = Open(source);
        if (!camera.IsOpened())
        {
            throw new IOException($"Cannot open {source}.");
        }

        using var picture = new Mat();
        for (int count = 0; count <= WarmUpPictures; count++)
        {
            if (!camera.Read(picture) || picture.Empty())
            {
                throw new IOException($"{source} opened, but gave no picture.");
            }
        }

        if (!Cv2.ImWrite(photoPath, picture))
        {
            throw new IOException($"Cannot save {photoPath}.");
        }
    }

    private static VideoCapture Open(string source)
    {
        if (int.TryParse(source, out int number))
        {
            return new VideoCapture(number);
        }
        if (!File.Exists(source))
        {
            throw new FileNotFoundException($"There is no video called {source}.");
        }
        return new VideoCapture(source);
    }
}
```

**`camera/Program.cs`**

```csharp
using Camera.Devices;

if (args.Length != 1)
{
    Console.Error.WriteLine("Write a camera number, such as 0, or the name of a video file.");
    return 1;
}

string photoPath = $"photo-{DateTime.Now:yyyyMMdd-HHmmss}.jpg";

try
{
    PhotoCamera.TakePhoto(args[0], photoPath);
    Console.WriteLine($"Saved {photoPath}");
    return 0;
}
catch (IOException error)
{
    Console.Error.WriteLine(error.Message);
    return 1;
}
```

`using Camera.Devices;` connects the two files. It is the namespace at the top of `PhotoCamera.cs`. `TakePhoto` is `public`, so `Program.cs` may call it. `Open` is `private`, because only `PhotoCamera` needs it.

| Line | What it does |
|---|---|
| `using var camera = ...` | Turns the camera off at the end of the method, also after an error |
| `new VideoCapture(number)` | Opens a camera. 0 is the first, 1 the second |
| `camera.IsOpened()` | OpenCV does not throw when there is no camera, so you must ask |
| `new Mat()` | An empty picture. `Read` fills it |
| `Cv2.ImWrite` | Saves it. The `.jpg` at the end picks the kind of file |

### Run it

```sh
cd camera
dotnet run -- 0
```

It says `Saved` and a file name. Open that file to check it.

**No camera, or you do not want to use it?** Give it a short video of at least 11 pictures instead:

```sh
dotnet run -- test.mp4
```

Any video file from your phone works if OpenCV can read its format. If you have `ffmpeg`, this makes a test video:

```sh
ffmpeg -f lavfi -i testsrc=duration=2:size=640x480:rate=10 -pix_fmt yuv420p test.mp4
```

### Permission

| System | Who asks | When the answer is no |
|---|---|---|
| Windows | Nobody asks. A switch decides: **Settings > Privacy & security > Camera**, then **Let desktop apps access your camera** | `Cannot open 0.` or no picture |
| macOS | The Mac asks the first time, in the name of your terminal app. If the first run fails, allow it and run again | `Cannot open 0.` Change it in **System Settings > Privacy & Security > Camera** |
| Linux | Nobody asks. Your user must be allowed to use `/dev/video0`. On some systems that means being in the `video` group | `Cannot open 0.` |

### If it does not work

| You see | Try |
|---|---|
| `Cannot open 0.` | Close other programs that use the camera, check the permission, or try `1`. OpenCV may print its own warnings first |
| `DllNotFoundException` with `OpenCvSharpExtern` | On Linux, one line of the message names a missing file, such as `libdrm.so.2` or `libgtk-3.so.0`. Install the package that has it. On other systems, there may be no OpenCV package for your kind of computer |
| A dark photo | Make `WarmUpPictures` bigger |

## Files

This program reads a shopping list, sorts it and saves a second file. No permission question appears. The program can use the files that your user can use.

**`files/Files.csproj`**

```xml
<Project Sdk="Microsoft.NET.Sdk">

  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>

</Project>
```

**`files/shopping.txt`**

```text
milk
bread

apples
```

**`files/Program.cs`**

```csharp
try
{
    string[] lines = await File.ReadAllLinesAsync("shopping.txt");
    string[] items = lines
        .Select(line => line.Trim())
        .Where(line => line != "")
        .Order()
        .ToArray();

    await File.WriteAllLinesAsync("shopping-sorted.txt", items);
    Console.WriteLine($"Saved {items.Length} items");
    return 0;
}
catch (Exception error) when (error is IOException or UnauthorizedAccessException)
{
    Console.Error.WriteLine(error.Message);
    return 1;
}
```

Run `dotnet run` in the `files` folder. It prints `Saved 3 items`, and `shopping-sorted.txt` starts with `apples`.

- `"shopping.txt"` means "in the folder where the terminal is", not "next to the code". That is why a program can work in one folder and fail in another.
- `WriteAllLines` replaces the whole file without asking. Use `AppendAllLines` to add to the end.
- Build paths with `Path.Combine("data", "shopping.txt")`. It uses the right sign on each system.
- `UnauthorizedAccessException` means your user may not open that file.

## Saving data

SQLite is a small database in one file. It needs no server.

**`saving/Saving.csproj`**

```xml
<Project Sdk="Microsoft.NET.Sdk">

  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>

  <ItemGroup>
    <PackageReference Include="Microsoft.Data.Sqlite" Version="10.0.16" />
  </ItemGroup>

</Project>
```

**`saving/Data/NoteStore.cs`**

```csharp
using Microsoft.Data.Sqlite;

namespace Saving.Data;

public sealed class NoteStore : IDisposable
{
    private readonly SqliteConnection connection;

    public NoteStore(string path)
    {
        connection = new SqliteConnection($"Data Source={path}");
        connection.Open();
        using var command = connection.CreateCommand();
        command.CommandText = "CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY, text TEXT NOT NULL)";
        command.ExecuteNonQuery();
    }

    public void Add(string text)
    {
        using var command = connection.CreateCommand();
        command.CommandText = "INSERT INTO notes (text) VALUES ($text)";
        command.Parameters.AddWithValue("$text", text);
        command.ExecuteNonQuery();
    }

    public List<string> All()
    {
        using var command = connection.CreateCommand();
        command.CommandText = "SELECT text FROM notes ORDER BY id";
        using var reader = command.ExecuteReader();
        var notes = new List<string>();
        while (reader.Read())
        {
            notes.Add(reader.GetString(0));
        }
        return notes;
    }

    public void Dispose() => connection.Dispose();
}
```

**`saving/Program.cs`**

```csharp
using Saving.Data;

using var store = new NoteStore("notes.db");

if (args.Length > 0)
{
    store.Add(string.Join(" ", args));
}

foreach (string note in store.All())
{
    Console.WriteLine(note);
}
```

```sh
dotnet run -- Buy milk
dotnet run -- "It's Sam's birthday"
dotnet run
```

The last command shows both notes, so they were kept.

- `$text` is a place for a value. `AddWithValue` fills it. **Never** build the SQL with `+` or `$"..."` from what a user typed. A `'` breaks it, and someone could run their own commands.
- `IDisposable` and `Dispose` let `using var store` close the database by itself.
- To start again, delete `notes.db`. Put `*.db` in `.gitignore`.

## Calling a web API

This asks Open-Meteo for the weather. It needs no key and is free for use that does not make money (check their terms).

**`weather/Weather.csproj`**

```xml
<Project Sdk="Microsoft.NET.Sdk">

  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>

</Project>
```

**`weather/Program.cs`**

```csharp
using System.Net.Http.Json;
using System.Text.Json.Serialization;

const string address = "https://api.open-meteo.com/v1/forecast?latitude=51.5&longitude=-0.12&current=temperature_2m";

using var client = new HttpClient { Timeout = TimeSpan.FromSeconds(10) };

try
{
    var forecast = await client.GetFromJsonAsync<Forecast>(address);
    if (forecast?.Current is null)
    {
        Console.Error.WriteLine("The answer had no weather in it.");
        return 1;
    }
    Console.WriteLine($"London: {forecast.Current.Temperature} °C");
    return 0;
}
catch (HttpRequestException error)
{
    Console.Error.WriteLine($"The request failed: {error.Message}");
    return 1;
}
catch (TaskCanceledException)
{
    Console.Error.WriteLine("The website took too long.");
    return 1;
}

record Forecast(Current? Current);

record Current([property: JsonPropertyName("temperature_2m")] double Temperature);
```

`dotnet run` prints `London:` and the temperature now. The website answers with JSON, which is data as text:

```json
{"current":{"temperature_2m":11.9}}
```

The real answer has more in it. `GetFromJsonAsync` puts the parts you named in your records and skips the rest. `JsonPropertyName` gives the name used in the JSON when yours is different.

To check the error message, turn off your internet and run it again. If an API needs a key, read it with `Environment.GetEnvironmentVariable("API_KEY")`. Do not write it in the code.

## Time and schedules

This does something every two seconds until you press `Ctrl+C`.

**`schedule/Schedule.csproj`**

```xml
<Project Sdk="Microsoft.NET.Sdk">

  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>

</Project>
```

**`schedule/Program.cs`**

```csharp
using var stop = new CancellationTokenSource();
Console.CancelKeyPress += (_, pressed) =>
{
    pressed.Cancel = true;
    stop.Cancel();
};

using var timer = new PeriodicTimer(TimeSpan.FromSeconds(2));

try
{
    while (await timer.WaitForNextTickAsync(stop.Token))
    {
        Console.WriteLine($"{DateTime.Now:HH:mm:ss} Time to look away from the screen");
    }
}
catch (OperationCanceledException)
{
    Console.WriteLine("Stopped");
}
```

`stop` is how one part of the program tells another to end. `pressed.Cancel = true` means "do not kill the program, I will end it myself", so you see `Stopped`.

The timer works only while the program runs. For something daily, let the system start your program: **Task Scheduler** on Windows, `cron` on Linux, `launchd` on macOS. To save a moment in time, use `DateTimeOffset.UtcNow`, which is the same everywhere.

## Arguments and input

Arguments are the words after the command. This program uses them, or asks if there are none.

**`tip/Tip.csproj`**

```xml
<Project Sdk="Microsoft.NET.Sdk">

  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>

</Project>
```

**`tip/Program.cs`**

```csharp
using System.Globalization;

string? input = args.Length > 0 ? args[0] : Ask("Price: ");

if (!decimal.TryParse(input, NumberStyles.AllowDecimalPoint, CultureInfo.InvariantCulture, out decimal price)
    || price > 1_000_000m)
{
    Console.Error.WriteLine("Write a price such as 48.50");
    return 1;
}

decimal total = price * 1.10m;
Console.WriteLine($"With a 10% tip: {total.ToString("0.00", CultureInfo.InvariantCulture)}");
return 0;

string? Ask(string question)
{
    Console.Write(question);
    return Console.ReadLine();
}
```

```sh
dotnet run -- 48.50
```

```text
With a 10% tip: 53.35
```

Try `dotnet run -- hello`. You get the message and not a crash. `InvariantCulture` makes the decimal sign a point on every computer. The `--` keeps `dotnet` from reading your words as its own options.

## A small web page

One C# program can send a page and answer its requests. This one keeps a shopping list in memory, so it is empty again after a restart.

**`page/Page.csproj`**

```xml
<Project Sdk="Microsoft.NET.Sdk.Web">

  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>

</Project>
```

**`page/Program.cs`**

```csharp
using System.Collections.Concurrent;

var app = WebApplication.CreateBuilder(args).Build();
var items = new ConcurrentQueue<string>();

app.UseDefaultFiles();
app.UseStaticFiles();

app.MapGet("/api/items", () => items);

app.MapPost("/api/items", (NewItem item) =>
{
    string name = item.Name?.Trim() ?? "";
    if (name.Length is 0 or > 100)
    {
        return Results.BadRequest(new { error = "Write 1 to 100 letters" });
    }
    if (items.Count >= 1000)
    {
        return Results.BadRequest(new { error = "The list is full" });
    }
    items.Enqueue(name);
    return Results.Created("/api/items", new { name });
});

app.Run("http://localhost:5050");

record NewItem(string? Name);
```

**`page/wwwroot/index.html`**

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width">
  <title>Shopping list</title>
</head>
<body>
  <h1>Shopping list</h1>
  <form>
    <label>Item <input name="name" maxlength="100" required></label>
    <button>Add</button>
  </form>
  <p role="status"></p>
  <ul></ul>
  <script src="list.js"></script>
</body>
</html>
```

**`page/wwwroot/list.js`**

```js
const form = document.querySelector('form')
const list = document.querySelector('ul')
const message = document.querySelector('p')

async function showItems() {
  const response = await fetch('/api/items')
  if (!response.ok) throw new Error('Could not load the list')
  const items = await response.json()
  list.replaceChildren(...items.map((item) => {
    const row = document.createElement('li')
    row.textContent = item
    return row
  }))
}

async function addItem() {
  const response = await fetch('/api/items', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: form.elements.name.value }),
  })
  if (!response.ok) throw new Error((await response.json()).error)
  form.reset()
  message.textContent = ''
  await showItems()
}

form.addEventListener('submit', (event) => {
  event.preventDefault()
  addItem().catch((error) => { message.textContent = error.message })
})

showItems().catch((error) => { message.textContent = error.message })
```

Run `dotnet run` and open `http://localhost:5050`. Add an item. Stop the program with `Ctrl+C`.

- `wwwroot` holds what the browser may download. Never put secrets there.
- The server checks the item again, because anyone can send a request without your page.
- `textContent` shows the item as text. With `innerHTML`, someone's text could run as code.
- `localhost` means only this computer can open it. There is no login, so do not put it online like this.

If you see `address already in use`, another program has port 5050. Stop it or change the number.

## Where to go next

[Build and publish a whole C# app](../languages/csharp.md), or go back to [Learn C#](csharp.md).
