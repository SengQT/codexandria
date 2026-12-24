# C# app structure, stack and publishing

This page shows how to build an app in C#, from an empty folder to a live website. The example is a web app made with ASP.NET Core and Razor Pages, and you will see how it is structured. [Which package to use for what](../packages/nuget.md). [Pick another language](../structure-a-web-app.md#pick-a-language)

## What you can make

| You want to make | Recommended stack | What you need | Where to publish |
|---|---|---|---|
| A web app | ASP.NET Core, Razor Pages and Entity Framework Core | The .NET 10 SDK, an Azure account, the Azure CLI | [Azure App Service](#publish-it): has a free plan |
| A Windows desktop app | WPF | A Windows computer, Visual Studio, a Microsoft Store developer account | [Microsoft Store](#a-windows-desktop-app): free for one person |
| A game | Unity | Unity Hub, 8 GB of memory or more, an itch.io account | [itch.io](#a-unity-game): free. Steam: $100 a game |
| A terminal tool | A .NET console app | The .NET SDK, a NuGet account | [NuGet](#a-terminal-tool): free |

## Recommended stack

For a web app: **Hover over a name** to see what you write with it.

- [ASP.NET Core](#recommended-stack "Write: how the app starts, web addresses and login. Files: .cs."): it is the standard way to make websites in C# and runs on Windows, macOS and Linux.
- [Razor Pages](#recommended-stack "Write: HTML pages with C# in them. Files: .cshtml and .cshtml.cs."): each page and its code sit side by side.
- [Entity Framework Core](#recommended-stack "Write: classes that become database tables. Files: .cs."): you can save data without writing much SQL.
- [SQLite, then Azure SQL](#recommended-stack "Stores: users, posts, orders and other data."): SQLite is one file and easy to start with. Azure SQL suits a live site.
- [xUnit](#recommended-stack "Write: tests that check your code. Goes in: its own project."): `dotnet test` runs it.

## Folders

**Hover over a name** to see what it can contain. **Click it** to see an example.

- [`Program.cs`](#programcs "Can contain: the code that starts the app and sets it up. Not here: every feature in one long file.")
- [`Pages/`](#pages "Can contain: Razor pages: .cshtml for the screen and .cshtml.cs for its code. Not here: long database code.")
- [`Models/`](#models "Can contain: classes for your data, such as User or Post. Not here: HTML.")
- [`Services/`](#services "Can contain: the rules and real work of the app. Not here: HTML or styles.")
- [`wwwroot/`](#wwwroot "Can contain: images, CSS and JavaScript that anyone may download. Not here: passwords or C# code.")
- [`appsettings.json`](#appsettingsjson "Can contain: settings such as how much to log. Not here: real passwords.")
- [`MyApp.csproj`](#myappcsproj "Can contain: the .NET version and package names. Not here: app code or passwords.")
- [`bin/ and obj/`](#bin-and-obj "Can contain: what the build makes. Not here: your own files, or anything you save in git.")
- [`.gitignore`](../files/gitignore.md "Can contain: names of files git must skip, such as bin/ and obj/. Not here: the secrets themselves. Click for examples.")

## What goes where

| Name | Can contain | Does not belong |
|---|---|---|
| `Program.cs` | The code that starts the app and sets it up | Every feature in one long file |
| `Pages/` | Razor pages: .cshtml for the screen and .cshtml.cs for its code | Long database code |
| `Models/` | Classes for your data, such as User or Post | HTML |
| `Services/` | The rules and real work of the app | HTML or styles |
| `wwwroot/` | Images, CSS and JavaScript that anyone may download | Passwords or C# code |
| `appsettings.json` | Settings such as how much to log | Real passwords |
| `MyApp.csproj` | The .NET version and package names | App code or passwords |
| `bin/ and obj/` | What the build makes | Your own files, or anything you save in git |
| `.gitignore` | Names of files git must skip, such as `bin/` and `obj/` | The secrets themselves |

## Examples

These examples fit together. They make a page at `/Posts` that shows posts and saves new ones. They keep the posts in memory, so the posts are gone after a restart.

### `Program.cs`

The start of the app.

```csharp
using MyApp.Services;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddRazorPages();
builder.Services.AddSingleton<PostService>();

var app = builder.Build();

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Error");
    app.UseHsts();
}

app.UseHttpsRedirection();
app.MapStaticAssets();
app.MapRazorPages();
app.Run();
```

`AddSingleton` makes one `PostService` and gives it to every page that asks.

**Not like this:** the rules for posts written in `Program.cs`. They go in `Services/`.

### `Pages/`

Each page has two files. The address is the file name, so `Pages/Posts.cshtml` opens at `/Posts`.

`Pages/Posts.cshtml` is what people see:

```cshtml
@page
@model MyApp.Pages.PostsModel

<h1>Posts</h1>
@foreach (var post in Model.Posts)
{
    <p>@post.Title</p>
}

<form method="post">
    <label asp-for="Title"></label>
    <input asp-for="Title">
    <span asp-validation-for="Title"></span>
    <button>Save</button>
</form>
```

`Pages/Posts.cshtml.cs` is its code:

```csharp
using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
using MyApp.Models;
using MyApp.Services;

namespace MyApp.Pages;

public class PostsModel(PostService service) : PageModel
{
    public IReadOnlyList<Post> Posts => service.All();

    [BindProperty, Required, StringLength(100)]
    public string Title { get; set; } = "";

    public IActionResult OnPost()
    {
        if (!ModelState.IsValid) return Page();
        service.Add(Title);
        return RedirectToPage();
    }
}
```

As written, anyone can add a post. Add a login before a real launch.

**Not like this:** `@Html.Raw(post.Title)`. It lets a visitor's text run as code on your page. Write `@post.Title`.

### `Models/`

Classes for your data.

`Models/Post.cs`:

```csharp
namespace MyApp.Models;

public record Post(string Title, DateTime CreatedAt);
```

**Not like this:** `public string Html => $"<p>{Title}</p>";` in a model. HTML goes in `Pages/`.

### `Services/`

The rules and real work of the app.

`Services/PostService.cs`:

```csharp
using System.Collections.Concurrent;
using MyApp.Models;

namespace MyApp.Services;

public class PostService
{
    private readonly ConcurrentQueue<Post> posts = new();

    public IReadOnlyList<Post> All() => posts.ToArray();

    public void Add(string title) => posts.Enqueue(new Post(title.Trim(), DateTime.UtcNow));
}
```

To keep posts after a restart, change this class to use a database, with a package from the [`MyApp.csproj`](#myappcsproj) table.

**Not like this:** `new PostService()` inside a page. Each page would get its own empty list. Ask for it in the class, as `PostsModel` does.

### `wwwroot/`

Files that visitors can open directly.

- `wwwroot/css/site.css` opens at `/css/site.css`.
- `wwwroot/js/site.js` runs in the browser.
- `wwwroot/images/cat.png` opens at `/images/cat.png`.

In a page, write `<img src="~/images/cat.png" alt="A cat">`. The `~/` means `wwwroot`.

**Not like this:** `wwwroot/users.db`. Anyone could download it.

### `appsettings.json`

Settings that are safe to share.

```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Information"
    }
  },
  "Weather": {
    "City": "London"
  }
}
```

Read a value with `builder.Configuration["Weather:City"]` in `Program.cs`. The `:` means "inside".

Keep secrets outside the project folder. On your computer:

```sh
dotnet user-secrets init
dotnet user-secrets set "Weather:Key" "your-key"
```

Your code reads `builder.Configuration["Weather:Key"]` in the same way. On the live site, set an environment variable called `Weather__Key`, with two underscores. If you do make a settings file with secrets, list it in `.gitignore`.

**Not like this:** `"Key": "abc123"` in `appsettings.json`. This file goes into git, so everyone with the code can read it.

### `MyApp.csproj`

The .NET version and packages. The easy way to add a package is a command:

```sh
dotnet add package Microsoft.EntityFrameworkCore.Sqlite --version "10.*"
```

By hand, add a line and then run `dotnet restore`:

```xml
<Project Sdk="Microsoft.NET.Sdk.Web">

  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>

  <ItemGroup>
    <PackageReference Include="Microsoft.EntityFrameworkCore.Sqlite" Version="10.*" />
  </ItemGroup>

</Project>
```

| Sign | Means |
|---|---|
| `10.0.4` | This version. A newer one is used only if another package needs it |
| `10.*` | The newest version that starts with 10 |
| `[10.0.4]` | Exactly this one |

Packages from Microsoft that belong to .NET should start with the same number as your .NET. With `net10.0`, use `10.*`. Version 11 needs .NET 11.

| You need | Package |
|---|---|
| A small database in one file | `Microsoft.EntityFrameworkCore.Sqlite` |
| Commands that create tables | `Microsoft.EntityFrameworkCore.Design` |
| PostgreSQL | `Npgsql.EntityFrameworkCore.PostgreSQL` |
| Logins | `Microsoft.AspNetCore.Identity.EntityFrameworkCore` |
| Better logs | `Serilog.AspNetCore` |
| Sending email | `MailKit` |
| Reading CSV files | `CsvHelper` |

**Not like this:** version 11 of an Entity Framework package in a `net10.0` app. The install fails. Use `10.*`.

### `bin/ and obj/`

`dotnet build` makes both folders. `bin/` has the finished app and `obj/` has parts the build uses. Do not save them in git. If a build acts strangely, delete both and run:

```sh
dotnet build
```

**Not like this:** changing a settings file inside `bin/`. The next build can replace it. Change the one next to `Program.cs`.

## Rules and habits

`Pages/` and `wwwroot/` are the names ASP.NET Core uses by default. `Models/` and `Services/` are habits.

## Start it

1. Install the .NET SDK from `dotnet.microsoft.com/download`. Version 10 has support until November 2028 (checked December 2026).
2. Run:

```sh
dotnet new webapp -n MyApp
cd MyApp
dotnet new gitignore
dotnet watch
```

Your browser opens the app. Pages update when you save a file.

To add a page, run `dotnet new page -n About -o Pages --namespace MyApp.Pages`, then open `/About`.

## Get it ready

Make a test project next to your app, not inside it:

```sh
cd ..
dotnet new xunit -n MyApp.Tests
dotnet add MyApp.Tests reference MyApp
dotnet test MyApp.Tests
```

Build the version for real users from the `MyApp` folder:

```sh
cd MyApp
dotnet publish --configuration Release --output publish
```

Keep secrets out of the project folder:

```sh
dotnet user-secrets init
dotnet user-secrets set "ApiKey" "your-key-here"
```

- [ ] The tests pass.
- [ ] No real password is in `appsettings.json`.
- [ ] `bin/`, `obj/` and `publish/` are not on GitHub.
- [ ] Every form checks `ModelState.IsValid` on the server.
- [ ] Pages for logged-in users have `[Authorize]`.

## Publish it

### A web app on Azure App Service

The **F1** plan is free but has tight limits. Other plans cost money every month. Azure asks for a payment card when you sign up. See the current price at `azure.microsoft.com/pricing`.

1. Make an Azure account and install the Azure CLI.
2. Sign in and make a place for the app. Change `your-app-name` to a name nobody else uses:

```sh
az login
az group create --name myResourceGroup --location eastus
az appservice plan create --name myPlan --resource-group myResourceGroup --sku F1 --is-linux
az webapp create --name your-app-name --resource-group myResourceGroup --plan myPlan --runtime "DOTNETCORE:10.0"
```

3. Build the app and zip what is inside the `publish` folder, not the folder itself:

```sh
dotnet publish --configuration Release --output publish
cd publish && zip -r ../app.zip . && cd ..
```

On Windows, use `Compress-Archive -Path publish\* -DestinationPath app.zip` in PowerShell for the second line.

4. Send it to Azure:

```sh
az webapp deploy --resource-group myResourceGroup --name your-app-name --src-path app.zip --type zip
```

5. In the Azure website, open your app and add your secrets under **Environment variables**.
6. Open the address shown on the app's overview page.

To remove everything and stop any cost, run `az group delete --name myResourceGroup`. This deletes the app and all its data in that group.

### A Windows desktop app

1. On Windows, run `dotnet new wpf -n MyApp`, or make a **WPF Application** in Visual Studio.
2. To share it as one file, run:

```sh
dotnet publish -c Release -r win-x64 --self-contained -p:PublishSingleFile=true
```

3. To use the Microsoft Store, sign up at `storedeveloper.microsoft.com`. It was free for one person from that page, and $99 once for a company (checked December 2026).
4. In Visual Studio, add a **Windows Application Packaging Project** and make an MSIX package.
5. Upload the package and wait for the review. The Store signs MSIX packages for you.

If you share the `.exe` yourself, Windows may warn people unless you buy a signing certificate.

### A Unity game

Unity has its own structure. Your C# scripts, images and sounds all go in `Assets/`. Do not edit `Library/`, because Unity makes it.

1. Install Unity Hub from `unity.com`, then install a Unity version marked LTS with **Web Build Support**.
2. Unity Personal is free if you or your company made no more than $200,000 in the last 12 months, including money raised (checked December 2026).
3. Choose **File > Build Profiles**, pick **Web** and build.
4. Zip what is inside the build folder. `index.html` must be at the top of the zip.
5. At `itch.io`, make a new project, set its kind to **HTML**, upload the zip and tick the box to play it in the browser.

Steam charged $100 for each game, and pays it back after the game earns $1,000. Its store page must be public for at least two weeks before release (checked December 2026).

### A terminal tool

1. Run `dotnet new console -n MyTool`.
2. In `MyTool.csproj`, inside `<PropertyGroup>`, add `<PackAsTool>true</PackAsTool>` and a `<PackageId>` that nobody else uses.
3. Run `dotnet pack`.
4. Make an account at `nuget.org` and upload the `.nupkg` file there.
5. Other people install it with `dotnet tool install --global` and your package name.

## If it does not work

- **"The current .NET SDK does not support targeting":** the project needs a newer SDK. Install it, or change `TargetFramework` in the `.csproj` file.
- **The Azure page shows an error or the default page:** check that you zipped what is inside `publish`, not the folder itself. Then read **Log stream** in Azure.
- **Azure says the name is taken or the plan is not available:** use another app name, or another place instead of `eastus`.
- **The Unity game does not load on itch.io:** set **Compression Format** to **Disabled** in the Web player settings and build again.
