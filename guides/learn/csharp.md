# Learn C#: types, functions, folders and namespaces

This page teaches C# by reading. You follow one small program, a spending list, from its first line to a project with folders, a second project and a test. You can type along or only read.

Everything here was run with the .NET 10 SDK on Linux in December 2026. The commands are the same on Windows and macOS, but they were not tested there.

- New to it: read from the top.
- Your code does not see another file: go to [Use a function from another folder](#use-a-function-from-another-folder).
- You want the camera, files or a web page: go to [C# with real things](csharp-real-things.md).

## What C# is for

People use C# for websites, Windows apps, Unity games and tools for the terminal. You write text files that end in `.cs`. The compiler checks them and turns them into a program. .NET is what runs that program.

**Install** the .NET 10 SDK from `dotnet.microsoft.com/download`. SDK means the tools for making programs. Then open a new terminal and check it:

```sh
dotnet --version
```

A number that starts with `10` is right. For an editor, use VS Code with the **C# Dev Kit** extension, or Visual Studio on Windows.

## The first file

Make a folder for everything, and a terminal project in it:

```sh
mkdir SpendingApp
cd SpendingApp
dotnet new console -n Spending
cd Spending
```

`dotnet new console` makes two files that matter:

- `Spending.csproj` is the project file. It says which .NET version you use.
- `Program.cs` is the code that runs first.

Open `Program.cs`, remove what is there and type this:

```csharp
Console.WriteLine("Spending this week");
```

Save it, then run it from the `Spending` folder:

```sh
dotnet run
```

It prints:

```text
Spending this week
```

Until the [folders](#where-things-go) part, each example below is a whole `Program.cs`. Replace the old text with it and run it again.

## How to read a line

```csharp
decimal total = 3.50m + 12.00m;
```

Read it as "make a money number called total, and put 3.50 plus 12.00 in it".

| Sign | What it is | What it says |
|---|---|---|
| `decimal` | The type | What kind of value goes in. `decimal` is a number that is exact for money |
| `total` | The name | You choose it |
| `=` | Put in | The value on the right goes into the name on the left. It does not ask "is it the same" |
| `3.50m` | A value | The `m` marks it as a `decimal` |
| `+` | Plus | Adds the two |
| `;` | The end | Every statement ends with it |

And the line from your first program:

| Sign | What it says |
|---|---|
| `Console` | The class for the terminal. A class is a named group of code |
| `.` | "Inside". Take something that belongs to `Console` |
| `WriteLine` | The method, which is a function in a class. It writes one line |
| `(` `)` | Run it now, with what is between them |
| `"..."` | Text, letter by letter |

Two more signs: `{` and `}` go around lines that belong together. Big and small letters matter, so `console.writeline` does not work.

## Values and types

A type says what a value can be. The compiler checks it before the program runs.

| Type | For | Example |
|---|---|---|
| `string` | Text | `"Coffee"` |
| `int` | Whole numbers | `3` |
| `decimal` | Money | `3.50m` |
| `double` | Measured numbers, such as a temperature | `21.5` |
| `bool` | Yes or no | `true` or `false` |
| `DateOnly` | A day | `new DateOnly(2026, 12, 24)` |

```csharp
string name = "Coffee";
int count = 3;
decimal price = 3.50m;
bool paid = true;
var cost = price * count;

Console.WriteLine($"{count} x {name} = {cost}, paid: {paid}");
```

It prints:

```text
3 x Coffee = 10.50, paid: True
```

- `var` means "work out the type yourself". Here `cost` becomes a `decimal`. The type still cannot change later.
- `$"..."` is text with holes. What is in `{ }` is worked out and put in.
- The program uses your computer's language for numbers. On a German computer you see `10,50`.

**Names:** `price` and `itemCount` for values, with a small first letter. `FormatPrice` and `Expense` for methods and types, with a big one. Say what it is: `price`, not `p`.

**Why not `double` for money?** It cannot store every decimal number exactly:

```csharp
Console.WriteLine(0.1 + 0.2 == 0.3);
Console.WriteLine(0.1m + 0.2m == 0.3m);
```

It prints:

```text
False
True
```

### Text

```csharp
string input = "  Coffee ";
string name = input.Trim();

Console.WriteLine(name.Length);
Console.WriteLine(name.ToUpper());
Console.WriteLine(name.Contains("off"));
Console.WriteLine(name + " and cake");
```

It prints:

```text
6
COFFEE
True
Coffee and cake
```

`Trim` does not change `input`. It gives you a new text, so you must keep the answer.

### Numbers

```csharp
Console.WriteLine(7 / 2);
Console.WriteLine(7 % 2);
Console.WriteLine(7 / 2.0m);

if (int.TryParse("12", out int count))
{
    Console.WriteLine(count + 1);
}
```

It prints:

```text
3
1
3.5
13
```

- Two whole numbers give a whole number. The rest is cut off. `%` gives what is left over.
- Text is not a number. `int.TryParse` tries to turn it into one and answers `true` or `false`. `out int count` is where it puts the number.

### Lists

A list holds many values in order. `List<string>` means "a list of text".

```csharp
List<string> names = ["Coffee", "Bus", "Lunch"];
names.Add("Book");
names.Remove("Bus");

Console.WriteLine(names[0]);
Console.WriteLine(names.Count);
Console.WriteLine(string.Join(", ", names));
```

It prints:

```text
Coffee
3
Coffee, Lunch, Book
```

Counting starts at 0, so the first one is `names[0]` and the last is `names[^1]`.

### Keys and values

A dictionary finds a value by its key, as a real one finds a meaning by a word.

```csharp
Dictionary<string, decimal> budgets = new()
{
    ["Food"] = 50m,
    ["Travel"] = 20m,
};
budgets["Fun"] = 15m;

Console.WriteLine(budgets["Food"]);
Console.WriteLine(budgets.GetValueOrDefault("Books"));
```

It prints:

```text
50
0
```

`budgets["Books"]` would stop the program, because that key does not exist. `GetValueOrDefault` gives 0 for a missing number.

### Nothing

`null` means "there is no value here". A type can hold it only if you add `?`.

```csharp
string? note = null;

Console.WriteLine(note ?? "no note");
Console.WriteLine(note?.Length ?? 0);

if (note is not null)
{
    Console.WriteLine(note.ToUpper());
}
```

It prints:

```text
no note
0
```

| Write | Means |
|---|---|
| `string` | There should always be text |
| `string?` | Text, or nothing |
| `note ?? "no note"` | Use `note`. If it is nothing, use the other one |
| `note?.Length` | If `note` is nothing, stop here and give nothing |

If you use `note.Length` without a check, the compiler warns you:

```text
warning CS8602: Dereference of a possibly null reference.
```

Do not ignore it. The program would stop there with a `NullReferenceException`.

## If, loops, functions and types

### If

```csharp
decimal price = 12.00m;

if (price > 10m)
{
    Console.WriteLine("Big");
}
else if (price > 5m)
{
    Console.WriteLine("Medium");
}
else
{
    Console.WriteLine("Small");
}
```

It prints:

```text
Big
```

Compare with `==` (the same), `!=` (not the same), `<`, `>`, `<=` and `>=`. Join two questions with `&&` (and) or `||` (or).

### Loops

`foreach` does something for each item. `for` counts.

```csharp
decimal[] prices = [3.50m, 12.00m, 2.80m];
decimal total = 0m;

foreach (decimal price in prices)
{
    total += price;
}

for (int number = 1; number <= prices.Length; number++)
{
    Console.WriteLine($"{number}: {prices[number - 1]}");
}

Console.WriteLine($"Total: {total}");
```

It prints:

```text
1: 3.50
2: 12.00
3: 2.80
Total: 18.30
```

`total += price` is short for `total = total + price`. `number++` adds 1. `decimal[]` is an array: like a list, but its length cannot change.

### Functions

A function takes something in, does one job and gives something back.

```csharp
decimal AddTip(decimal price, decimal percent = 10m)
{
    return price + price * percent / 100m;
}

Console.WriteLine(AddTip(20m));
Console.WriteLine(AddTip(20m, 15m));
```

It prints:

```text
22
23
```

| Part | What it says |
|---|---|
| `decimal` at the start | What comes out. Write `void` if nothing does |
| `AddTip` | The name |
| `decimal price` | What goes in, with its type |
| `percent = 10m` | Used when the caller leaves it out |
| `return` | Stop here and give this back |

You will also see the short form for one line: `decimal Half(decimal price) => price / 2;`. The `=>` stands for "gives back".

### Your own types

A **record** is a small type for data that belongs together. A **class** is for something that keeps values and has work to do.

```csharp
var week = new Week();
week.Add(new Expense("Coffee", 3.50m));
week.Add(new Expense("Bus", 2.80m));

Console.WriteLine(week.Total);
Console.WriteLine(new Expense("Bus", 2.80m));

record Expense(string Name, decimal Price);

class Week
{
    private readonly List<Expense> expenses = [];

    public decimal Total => expenses.Sum(expense => expense.Price);

    public void Add(Expense expense)
    {
        expenses.Add(expense);
    }
}
```

It prints:

```text
6.30
Expense { Name = Bus, Price = 2.80 }
```

- `new Expense(...)` makes one. A record can print itself, and two records with the same values are equal.
- `private` means only code inside `Week` can touch the list. Others must use `Add`, which is `public`.
- `Total` is a property: you read it like a value, and it is worked out each time.
- `expense => expense.Price` is a tiny function: "for one expense, give its price". `Sum` uses it on each item.
- In `Program.cs`, types come after the lines that run.

## Where things go

One file gets too long. This is the same program in folders. **Hover over a name** to see what it can contain. **Click it** to see the file.

- `SpendingApp/`
  - [`Spending/`](#the-main-project "Can contain: the program you run. Not here: tests, or code that other programs share.")
    - [`Spending.csproj`](#the-main-project "Can contain: the .NET version, packages and links to other projects. Not here: C# code or passwords.")
    - [`Program.cs`](#a-folder-below "Can contain: the start of the program. Not here: every feature in one long file.")
    - [`expenses.csv`](#the-main-project "Can contain: the data the program reads. Not here: code.")
    - [`Models/`](#a-folder-beside-it "Can contain: types that describe your data, such as Expense. Not here: reading files or printing.")
    - [`Services/`](#the-same-folder "Can contain: the rules and the real work. Not here: the start of the program.")
      - [`Files/`](#a-folder-above "Can contain: code that reads or writes files. Not here: sums or rules.")
  - [`Money/`](#another-project "Can contain: code that any program may use. Not here: anything about this one program.")
  - [`Spending.Tests/`](#one-test "Can contain: code that checks your code. Not here: code the program needs to run.")

Only the `.csproj` file is fixed. A project is that file plus every `.cs` file in its folder and in all folders below. You do not list the files. `Models` and `Services` are habits, but most C# people know them.

`bin/` and `obj/` also appear. The build makes them. Do not edit them or save them in git.

**Folder names do not connect anything.** The compiler looks at namespaces. A namespace is the family name of a type, written at the top of the file:

```csharp
namespace Spending.Services.Files;
```

By habit it repeats the folders: the project `Spending`, then `Services`, then `Files`. If you move a file, change this line too. The compiler does not tell you when they differ.

## Use a function from another folder

Three questions decide if your code can see something in another file:

1. **Is it in the same project?** If not, you need a reference to that project or package.
2. **Which namespace is it in?** If it is not yours or one above yours, you need a `using` line.
3. **May you touch it?** Look for `public`, `internal` or `private`.

### A folder beside it

`Models/Expense.cs` holds the data type:

**`SpendingApp/Spending/Models/Expense.cs`**

```csharp
namespace Spending.Models;

public record Expense(string Name, decimal Price, string Category);
```

`Services/Totals.cs` is in another folder and needs it:

**`SpendingApp/Spending/Services/Totals.cs`**

```csharp
using Spending.Models;

namespace Spending.Services;

public static class Totals
{
    public static decimal Sum(IEnumerable<Expense> expenses)
    {
        return expenses.Sum(expense => expense.Price);
    }

    public static Dictionary<string, decimal> ByCategory(IEnumerable<Expense> expenses)
    {
        return expenses
            .GroupBy(expense => expense.Category)
            .ToDictionary(group => group.Key, group => Sum(group));
    }
}
```

This line connects them:

```csharp
using Spending.Models;
```

| Part | What it says |
|---|---|
| `using` | "In this file I use names from" |
| `Spending` | The first part of the namespace, here the project name |
| `.` | Inside it |
| `Models` | The second part, here the folder name |
| `;` | The end |

There is no file name, no `.cs` and no `../`. A `using` names a namespace, not a file. It goes at the top, above `namespace`.

In `Totals`, `static` means you do not need `new`. You write `Totals.Sum(...)`. `IEnumerable<Expense>` means "anything you can go through one by one", so a list and an array both work.

**If you forget the line,** the build stops:

```text
Services/Totals.cs(6,43): error CS0246: The type or namespace name 'Expense' could not be found (are you missing a using directive or an assembly reference?)
```

`(6,43)` is line 6, letter 43. Fix: add `using Spending.Models;`. In VS Code, put the cursor on the red name and press `Ctrl+.`, and it offers to add it.

**If you write the wrong name,** such as `using Spending.Model;`:

```text
Services/Totals.cs(1,16): error CS0234: The type or namespace name 'Model' does not exist in the namespace 'Spending' (are you missing an assembly reference?)
```

Fix: open the other file and copy the name after `namespace`.

### The same folder

`Services/SummaryText.cs` uses `Totals` from the same folder:

**`SpendingApp/Spending/Services/SummaryText.cs`**

```csharp
using Money;
using Spending.Models;

namespace Spending.Services;

public static class SummaryText
{
    public static string Build(IReadOnlyList<Expense> expenses)
    {
        var lines = Totals.ByCategory(expenses)
            .OrderByDescending(pair => pair.Value)
            .Select(pair => $"{pair.Key}: {PriceText.Format(pair.Value)}")
            .Append($"Total: {PriceText.Format(Totals.Sum(expenses))}");
        return string.Join(Environment.NewLine, lines);
    }
}
```

`Totals` needs no `using`, because both files say `namespace Spending.Services;`. They are in the same family. The line `using Money;` is for [another project](#another-project).

### A folder above

`Services/Files/ExpenseReader.cs` uses a rule from `Services/`, one folder up. First the rule:

**`SpendingApp/Spending/Services/ExpenseRules.cs`**

```csharp
using Spending.Models;

namespace Spending.Services;

public static class ExpenseRules
{
    public static bool IsValid(Expense expense)
    {
        return !string.IsNullOrWhiteSpace(expense.Name) && expense.Price > 0;
    }
}
```

Then the reader:

**`SpendingApp/Spending/Services/Files/ExpenseReader.cs`**

```csharp
using CsvHelper;
using Spending.Models;

namespace Spending.Services.Files;

public static class ExpenseReader
{
    public static async Task<List<Expense>> ReadAsync(string path)
    {
        using var csv = CsvReader.FromFile(path);
        var expenses = new List<Expense>();

        try
        {
            while (await csv.ReadAsync())
            {
                var expense = new Expense(
                    csv.GetString("Name"),
                    csv.Parse<decimal>("Price"),
                    csv.GetString("Category"));

                if (!ExpenseRules.IsValid(expense))
                {
                    throw new InvalidDataException($"Expense {expenses.Count + 1} needs a name and a price above 0.");
                }
                expenses.Add(expense);
            }
        }
        catch (Exception error) when (error is FormatException or KeyNotFoundException)
        {
            throw new InvalidDataException($"Expense {expenses.Count + 1} cannot be read. {error.Message}", error);
        }

        return expenses;
    }
}
```

`ExpenseRules` needs no `using`. Code in `Spending.Services.Files` also sees everything in `Spending.Services` and in `Spending`, because its own name starts with those. It works upwards only.

`using` has a second meaning in this file. `using var csv = ...` closes the file by itself at the end of the method, also after an error. `Parse<decimal>` turns the text in that column into a `decimal`. `while` repeats as long as there is another row.

### A folder below

`Program.cs` is at the top and uses code from the folders under it:

**`SpendingApp/Spending/Program.cs`**

```csharp
using Spending.Services;
using Spending.Services.Files;

string path = args.Length > 0 ? args[0] : "expenses.csv";

try
{
    var expenses = await ExpenseReader.ReadAsync(path);
    Console.WriteLine(SummaryText.Build(expenses));
    return 0;
}
catch (FileNotFoundException)
{
    Console.Error.WriteLine($"There is no file called {path}.");
    return 1;
}
catch (InvalidDataException error)
{
    Console.Error.WriteLine(error.Message);
    return 1;
}
```

It needs two `using` lines. `using Spending.Services;` does not include `Spending.Services.Files`. **If you leave the second one out:**

```text
Program.cs(7,26): error CS0103: The name 'ExpenseReader' does not exist in the current context
```

`args` holds the words typed after the command. `condition ? a : b` is a short `if`: use `a` when it is true, else `b`. `return 1` tells the terminal that it went wrong, and 0 means it went well.

### Another project

Two programs can share code if you put it in its own project, called a class library. From `SpendingApp`, you would make it and connect it like this:

```sh
dotnet new classlib -n Money
dotnet add Spending reference Money
```

Delete the `Class1.cs` it makes. The files are:

**`SpendingApp/Money/Money.csproj`**

```xml
<Project Sdk="Microsoft.NET.Sdk">

  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>

</Project>
```

**`SpendingApp/Money/PriceText.cs`**

```csharp
using System.Globalization;

namespace Money;

public static class PriceText
{
    public static string Format(decimal amount)
    {
        return Rounding.ToCents(amount).ToString("N2", CultureInfo.InvariantCulture);
    }
}
```

**`SpendingApp/Money/Rounding.cs`**

```csharp
namespace Money;

internal static class Rounding
{
    internal static decimal ToCents(decimal amount)
    {
        return Math.Round(amount, 2, MidpointRounding.AwayFromZero);
    }
}
```

Now `Spending` needs two things: the reference in its [project file](#the-main-project), and `using Money;` in each file that uses it. You saw that line in `SummaryText.cs`.

| Word | Who can use it |
|---|---|
| `public` | Everyone, also other projects |
| `internal` | Only this project. A class without a word is `internal` |
| `private` | Only this class. A method without a word is `private` |

**If the reference is missing:**

```text
Services/SummaryText.cs(1,7): error CS0246: The type or namespace name 'Money' could not be found (are you missing a using directive or an assembly reference?)
```

Fix: `dotnet add Spending reference Money`. A `using` line alone is not enough.

**If you call `Rounding.ToCents` from the `Spending` project:**

```text
Services/SummaryText.cs(12,44): error CS0122: 'Rounding' is inaccessible due to its protection level
```

It was found, but it is `internal`. Use `PriceText.Format`, or make both the class and the method `public` if other projects really need them.

### A package someone else made

`CsvHelper` reads tables saved as text. Packages come from `nuget.org`. Add one from the `Spending` folder:

```sh
dotnet add package CsvHelper
```

This writes a `PackageReference` line in the project file. Then use it like your own code, with the `using CsvHelper;` line you saw in `ExpenseReader.cs`. The package page says which namespace to use. It is often, but not always, the package name.

Without the package, the error is the same `CS0246`, now for `CsvHelper`.

### The main project

This is the project file with both connections:

**`SpendingApp/Spending/Spending.csproj`**

```xml
<Project Sdk="Microsoft.NET.Sdk">

  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>

  <ItemGroup>
    <ProjectReference Include="..\Money\Money.csproj" />
  </ItemGroup>

  <ItemGroup>
    <PackageReference Include="CsvHelper" Version="34.1.0" />
  </ItemGroup>

</Project>
```

| Line | What it says |
|---|---|
| `OutputType` `Exe` | Make a program you can run. A library does not have this line |
| `ImplicitUsings` | Add common `using` lines by itself. That is why `Console` and `List` work without one |
| `Nullable` | Warn about values that may be nothing |
| `ProjectReference` | Another project of yours. `..` means one folder up. The `\` also works on macOS and Linux |
| `PackageReference` | A package from NuGet, with its version |

The data:

**`SpendingApp/Spending/expenses.csv`**

```csv
Name,Price,Category
Coffee,3.50,Food
Bus,2.80,Travel
Lunch,12.00,Food
```

The first line has the column names that `ExpenseReader` asks for. Run it from the `Spending` folder:

```sh
dotnet run
```

```text
Food: 15.50
Travel: 2.80
Total: 18.30
```

To read another file, write `dotnet run -- other.csv`. What comes after `--` goes to your program.

## Errors

There are two kinds. A **compiler error** stops the build, and nothing runs. An **exception** happens while the program runs, such as a missing file.

`Program.cs` above catches two. Ask for a file that does not exist:

```sh
dotnet run -- missing.csv
```

```text
There is no file called missing.csv.
```

Without the `catch`, the program stops with a message like this. Some lines are left out here:

```text
Unhandled exception. System.IO.FileNotFoundException: Could not find file '/home/you/SpendingApp/Spending/missing.csv'.
File name: '/home/you/SpendingApp/Spending/missing.csv'
   at CsvHelper.CsvReader.FromFile(String path, CsvReaderOptions options, FileOptions fileOptions)
   at Spending.Services.Files.ExpenseReader.ReadAsync(String path) in /home/you/SpendingApp/Spending/Services/Files/ExpenseReader.cs:line 10
```

Read it in this order:

1. After `Unhandled exception.` comes the kind: `FileNotFoundException`.
2. After the `:` comes what happened.
3. Each `at` line is a place in the code. Look for the first one with your own file name. It ends in a line number.

Catch an exception only where you can do something useful, such as tell the user. Never write an empty `catch { }`. It hides the reason.

`throw` makes an exception yourself, as `ExpenseReader` does for a price of 0. Put a wrong price in the file and you see:

```text
Expense 1 needs a name and a price above 0.
```

## Waiting for slow things

Reading a file or asking a website takes time. `await` waits for the answer without blocking the thread, so a window or a web server can do other work meanwhile.

```csharp
Console.WriteLine("Asking for the price");
decimal price = await GetPriceAsync("Coffee");
Console.WriteLine(price);

async Task<decimal> GetPriceAsync(string name)
{
    await Task.Delay(1000);
    return name == "Coffee" ? 3.50m : 0m;
}
```

It prints:

```text
Asking for the price
3.50
```

The second line comes one second later.

| Part | What it says |
|---|---|
| `async` | This method uses `await` |
| `Task<decimal>` | A promise of a `decimal` that comes later. `Task` alone promises only that the work ends |
| `await` | Wait here until it is ready, then take the value out |
| `Async` at the end of a name | A habit that reminds you to write `await` |

If you forget `await`, you get the promise and not the value:

```text
error CS0029: Cannot implicitly convert type 'System.Threading.Tasks.Task<decimal>' to 'decimal'
```

## One test

A test is code that runs your code and checks the answer. It is a project of its own, beside the others. From `SpendingApp`, `dotnet new xunit -n Spending.Tests` makes one. These are its two files:

**`SpendingApp/Spending.Tests/Spending.Tests.csproj`**

```xml
<Project Sdk="Microsoft.NET.Sdk">

  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
    <IsPackable>false</IsPackable>
  </PropertyGroup>

  <ItemGroup>
    <PackageReference Include="Microsoft.NET.Test.Sdk" Version="18.13.0" />
    <PackageReference Include="xunit" Version="2.9.3" />
    <PackageReference Include="xunit.runner.visualstudio" Version="3.1.5" />
  </ItemGroup>

  <ItemGroup>
    <Using Include="Xunit" />
  </ItemGroup>

  <ItemGroup>
    <ProjectReference Include="..\Spending\Spending.csproj" />
  </ItemGroup>

</Project>
```

**`SpendingApp/Spending.Tests/TotalsTests.cs`**

```csharp
using Spending.Models;
using Spending.Services;

namespace Spending.Tests;

public class TotalsTests
{
    [Fact]
    public void ByCategory_adds_prices_in_the_same_category()
    {
        Expense[] expenses =
        [
            new("Coffee", 3.50m, "Food"),
            new("Bus", 2.80m, "Travel"),
            new("Lunch", 12.00m, "Food"),
        ];

        var totals = Totals.ByCategory(expenses);

        Assert.Equal(15.50m, totals["Food"]);
        Assert.Equal(2.80m, totals["Travel"]);
    }
}
```

`[Fact]` marks a method as a test. `Assert.Equal` takes the right answer first, then yours. Run it from `SpendingApp`:

```sh
dotnet test Spending.Tests
```

Passing ends like this:

```text
Passed!  - Failed:     0, Passed:     1, Skipped:     0, Total:     1, Duration: 14 ms - Spending.Tests.dll (net10.0)
```

Change `15.50m` to `99m` and run it again. A failing test shows both numbers:

```text
  Failed Spending.Tests.TotalsTests.ByCategory_adds_prices_in_the_same_category [11 ms]
  Error Message:
   Assert.Equal() Failure: Values differ
Expected: 99
Actual:   15.50
```

Change it back.

## Try it yourself

Do these in the finished project. The [answers](#answers) are at the end.

1. Add a line for a book that costs 9.99 in the category `Fun`. Check: the total is `28.29`.
2. Add `Biggest` to `Totals`. It gives back the expense with the highest price. Print its name in `Program.cs`. Check: you see `Lunch`.
3. Make a new folder `Services/Alerts` with a class `BudgetAlert` and a method `IsOver(decimal total, decimal budget)`. Use it in `Program.cs`. Check: with a budget of 10 you see your warning, and with 100 you do not.
4. Write a test that `ExpenseRules.IsValid` gives `false` for a price of 0. Check: `dotnet test Spending.Tests` says `Passed:     2`.

## If it does not work

| You see | What it means and what to do |
|---|---|
| `CS1002: ; expected` | A `;` is missing at the end of that line or the one before |
| `CS0103: The name '...' does not exist in the current context` | A typing mistake, or a missing `using` line. Check big and small letters |
| `CS0246: The type or namespace name '...' could not be found` | A missing `using`, project reference or package. See [the three questions](#use-a-function-from-another-folder) |
| `CS0122: '...' is inaccessible due to its protection level` | It is `private` or `internal`. Use a `public` method |
| `CS0029: Cannot implicitly convert type 'string' to 'int'` | Text is not a number. Use `int.TryParse` |
| `CS8802: Only one compilation unit can have top-level statements` | Two files have loose lines of code. Only `Program.cs` may. Put the others in a class |
| `Couldn't find a project to run` | You are in the wrong folder. Go to the one with the `.csproj` file |
| An old error stays after you fixed it | Save the file. If it stays, delete `bin/` and `obj/` and build again |

Fix the first error first. The others are often caused by it.

**Next:** [C# with real things: camera, files and more](csharp-real-things.md), or [build and publish a whole C# app](../languages/csharp.md).

## Answers

**1.** Add this line to `expenses.csv`:

```csv
Book,9.99,Fun
```

**2.** In `Totals`:

```csharp
public static Expense Biggest(IEnumerable<Expense> expenses)
{
    return expenses.MaxBy(expense => expense.Price)
        ?? throw new ArgumentException("The list is empty.");
}
```

In `Program.cs`, after the summary:

```csharp
Console.WriteLine(Totals.Biggest(expenses).Name);
```

**3.** `Services/Alerts/BudgetAlert.cs`:

```csharp
namespace Spending.Services.Alerts;

public static class BudgetAlert
{
    public static bool IsOver(decimal total, decimal budget) => total > budget;
}
```

In `Program.cs`, add `using Spending.Services.Alerts;` at the top, and after the summary:

```csharp
if (BudgetAlert.IsOver(Totals.Sum(expenses), 10m))
{
    Console.WriteLine("Over budget");
}
```

**4.** `Spending.Tests/ExpenseRulesTests.cs`:

```csharp
using Spending.Models;
using Spending.Services;

namespace Spending.Tests;

public class ExpenseRulesTests
{
    [Fact]
    public void IsValid_refuses_a_price_of_zero()
    {
        Assert.False(ExpenseRules.IsValid(new Expense("Coffee", 0m, "Food")));
    }
}
```
