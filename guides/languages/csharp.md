# C# app structure, stack and publishing

This page shows how to build an app in C#, from an empty folder to a live website. The example is a web app made with ASP.NET Core and Razor Pages, and you will see how it is structured. [Pick another language](../structure-a-web-app.md#pick-a-language)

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

**Hover over a name** to see what it can contain.

- [`Program.cs`](#what-goes-where "Can contain: the code that starts the app and sets it up. Not here: every feature in one long file.")
- [`Pages/`](#what-goes-where "Can contain: Razor pages: .cshtml for the screen and .cshtml.cs for its code. Not here: long database code.")
- [`Models/`](#what-goes-where "Can contain: classes for your data, such as User or Post. Not here: HTML.")
- [`Services/`](#what-goes-where "Can contain: the rules and real work of the app. Not here: HTML or styles.")
- [`wwwroot/`](#what-goes-where "Can contain: images, CSS and JavaScript that anyone may download. Not here: passwords or C# code.")
- [`appsettings.json`](#what-goes-where "Can contain: settings such as how much to log. Not here: real passwords.")
- [`MyApp.csproj`](#what-goes-where "Can contain: the .NET version and package names. Not here: app code or passwords.")
- [`bin/ and obj/`](#what-goes-where "Can contain: what the build makes. Not here: your own files, or anything you save in git.")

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
