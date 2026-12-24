# NuGet packages for C#: Entity Framework, CsvHelper and what else to use

A package is code someone else wrote that you can use in your app. C# packages come from NuGet, and the `dotnet` command installs them. This page says how to install packages, which one is useful for what, and how the main ones look in code.

**Just starting?** You need ASP.NET Core, which comes with .NET, and `Microsoft.EntityFrameworkCore.Sqlite` to save data. The rest of this page is for looking things up later.

The examples on this page were run on Linux in December 2026.

## Install a package

Run these in the folder that has the `.csproj` file. Installing needs internet.

| You want to | Command |
|---|---|
| Add a package | `dotnet add package CsvHelper` |
| Add a certain version | `dotnet add package Microsoft.EntityFrameworkCore.Sqlite --version "10.*"` |
| Install everything the project lists | `dotnet restore` |
| Remove a package | `dotnet remove package CsvHelper` |
| See what is installed | `dotnet list package` |
| See which are old | `dotnet list package --outdated` |
| Look for known security problems | `dotnet list package --vulnerable --include-transitive` |

In Visual Studio, right-click the project and pick **Manage NuGet Packages**. The packages are listed in the `.csproj` file.

## Which package for what

### Web and data

| Package | Useful for | Skip it when |
|---|---|---|
| `Microsoft.EntityFrameworkCore.Sqlite` | Saving C# classes in a database file | You save nothing |
| `Npgsql.EntityFrameworkCore.PostgreSQL` | The same, with PostgreSQL | SQLite is enough |
| `Microsoft.EntityFrameworkCore.Design` | Commands that create and change tables | You only try things out |
| `Microsoft.Data.Sqlite` | SQLite with your own SQL | You use Entity Framework |
| `Dapper` | Your own SQL, with C# classes as the answer | You do not know SQL yet |
| `Microsoft.AspNetCore.Identity.EntityFrameworkCore` | Logins | Nobody needs an account |
| `Polly` | Trying again when a web call fails | One try is enough |

Never join text from people into SQL. Pass it as a separate value, as [add a database](../add-a-database.md) shows.

### Files, email and logs

| Package | Useful for | Skip it when |
|---|---|---|
| `CsvHelper` | CSV files, also with commas inside quotes | You have no CSV files |
| `ClosedXML` | Excel files | The file is CSV |
| `MailKit` | Sending email | Your email service has its own package |
| `Serilog.AspNetCore` | Logs in files or other services | Logs in the terminal are enough |
| `OpenCvSharp4` | The camera, and finding things in images. It also needs a [package for your system](../learn/csharp-real-things.md) | You only show images |

### Tools and tests

| Package | Useful for |
|---|---|
| `Spectre.Console` | Colours, tables and questions in the terminal |
| `System.CommandLine` | Options and commands in a terminal tool |
| `xunit` | Tests. This is version 2. The newer one is `xunit.v3` |
| `NSubstitute` | Stand-ins for other classes in tests |

### Already in .NET

| You need | Use |
|---|---|
| A website or an API | ASP.NET Core |
| JSON | `System.Text.Json` |
| To call a web address | `HttpClient` |
| Files and folders | `File` and `Directory` |
| Dates | `DateOnly` and `DateTimeOffset` |

Unity, for games, is a program of its own and not a NuGet package.

## ASP.NET Core

It comes with .NET, so there is nothing to install:

```sh
dotnet new web -o PlantApi
cd PlantApi
```

Put this in `Program.cs`:

```csharp
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

app.MapGet("/plants/{id:int}", (int id) =>
    id == 1 ? Results.Ok(new Plant(1, "Basil")) : Results.NotFound());

app.Run();

record Plant(int Id, string Name);
```

Start it with `dotnet run`, and open the address it shows with `/plants/1` at the end.

| You make | Use |
|---|---|
| An API for other programs | `MapGet` and `MapPost`, as above |
| A website with pages | Razor Pages: `dotnet new webapp` |
| Pages that change, written in C# | Blazor: `dotnet new blazor` |

## Entity Framework Core

```sh
dotnet new console -o Plants
cd Plants
dotnet add package Microsoft.EntityFrameworkCore.Sqlite --version "10.*"
```

The first number of the version must fit your .NET version. For `net10.0`, use 10.

```csharp
using Microsoft.EntityFrameworkCore;

using var db = new PlantContext();
db.Database.EnsureCreated();

db.Plants.Add(new Plant { Name = "Basil" });
db.SaveChanges();

foreach (var plant in db.Plants.Where(plant => plant.Name.StartsWith("B")))
{
    Console.WriteLine($"{plant.Id} {plant.Name}");
}

class Plant
{
    public int Id { get; set; }
    public required string Name { get; set; }
}

class PlantContext : DbContext
{
    public DbSet<Plant> Plants => Set<Plant>();

    protected override void OnConfiguring(DbContextOptionsBuilder options) =>
        options.UseSqlite("Data Source=plants.db");
}
```

- `DbSet<Plant>` is the table.
- Nothing is saved until you call `SaveChanges()`.
- `EnsureCreated()` is for trying things out. A real app uses **migrations**, which change a table later without losing data.

**Not like this:** `db.Plants.ToList().Where(...)`. It loads the whole table first. Put `Where` before `ToList`.

## CsvHelper

```sh
dotnet add package CsvHelper
```

With this in `plants.csv`:

```
Name,Days
Basil,2
"Mint, green",3
```

```csharp
using CsvHelper;

using var csv = CsvReader.FromFile("plants.csv");

while (csv.Read())
{
    Console.WriteLine($"{csv.GetString("Name")}: every {csv.Parse<int>("Days")} days");
}
```

`Read` goes to the next row, and `Parse<int>` turns the text into a number. This is for CsvHelper 34. Older versions start with `new CsvReader(...)`, which does not work here.

## Spectre.Console

```sh
dotnet add package Spectre.Console
```

```csharp
using Spectre.Console;

var table = new Table();
table.AddColumn("Plant");
table.AddColumn("Days");
table.AddRow("Basil", "2");
table.AddRow("Mint", "3");
AnsiConsole.Write(table);
```

## xUnit

```sh
dotnet new xunit -o Plants.Tests
cd Plants.Tests
```

Put this in `UnitTest1.cs` and run `dotnet test`:

```csharp
public class PriceTests
{
    [Theory]
    [InlineData(2, 5, 10)]
    [InlineData(0, 5, 0)]
    public void MultipliesCountAndPrice(int count, int price, int total)
    {
        Assert.Equal(total, count * price);
    }
}
```

`[Theory]` runs the test once for each `[InlineData]` line. In a real test, call your own method.

## Before you install

- Check the owner and the spelling on nuget.org. Fake packages use names that look almost right.
- Read the licence. Some packages are free only for small companies or personal use.

## If it does not work

| You see | Try |
|---|---|
| `error CS0246: The type or namespace name 'CsvHelper' could not be found` | Run `dotnet add package CsvHelper` |
| `error: There are no versions available for the package 'CsvHelpr'.` | The name is wrong. Look it up on nuget.org |

## Next

- [Build and publish a C# app](../languages/csharp.md).
- [Add a database](../add-a-database.md).
