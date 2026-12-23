# Go app structure, stack and publishing

This page shows how to build an app in Go, from an empty folder to a live server. The example is a small web server, and you will see how it is structured. A terminal tool uses the same folders. [Pick another language](../structure-a-web-app.md#pick-a-language)

## What you can make

| You want to make | Recommended stack | What you need | Where to publish |
|---|---|---|---|
| A web server or API | Go's own `net/http` and PostgreSQL | Go, a GitHub account | [Render](#publish-it): free to try, paid for real use |
| A terminal tool | Go's own `flag` package | Go, a GitHub account | [GitHub](#a-terminal-tool): free |
| A package for other Go developers | Go's own library and tests | Go, a public GitHub project | [pkg.go.dev](#a-package): free |

## Recommended stack

For a web server: **Hover over a name** to see what you write with it.

- [Go standard library](#recommended-stack "Write: web addresses, answers and JSON. Files: .go."): `net/http` is enough for most small servers, so there is nothing extra to install.
- [html/template](#recommended-stack "Write: HTML pages with values from Go in them."): it comes with Go and makes text from users safe to show.
- [PostgreSQL and pgx](#recommended-stack "Stores: users, posts, orders and other data. You write SQL."): PostgreSQL is a common choice, and pgx is a well-known way to use it from Go.
- [go test](#recommended-stack "Write: tests that check your code. Files: ending in _test.go."): it comes with Go.

## Folders

**Hover over a name** to see what it can contain.

- [`cmd/`](#what-goes-where "Can contain: one folder for each program you can run. Not here: code that several programs share.")
  - [`cmd/myapp/main.go`](#what-goes-where "Can contain: package main and the main function that starts the app. Not here: every feature in one long file.")
- [`internal/`](#what-goes-where "Can contain: code only this project may import. Not here: code you want other projects to use.")
  - [`internal/posts/posts.go`](#what-goes-where "Can contain: the code for one topic, here posts. Not here: code for unrelated topics.")
  - [`internal/posts/posts_test.go`](#what-goes-where "Can contain: tests for posts.go, right next to it. Not here: code the app needs to run.")
- [`go.mod`](#what-goes-where "Can contain: the module name, Go version and packages. Not here: code or passwords.")
- [`go.sum`](#what-goes-where "Can contain: checks that packages have not changed; Go writes it. Not here: your own edits.")

## What goes where

| Name | Can contain | Does not belong |
|---|---|---|
| `cmd/` | One folder for each program you can run | Code that several programs share |
| `cmd/myapp/main.go` | Package main and the main function that starts the app | Every feature in one long file |
| `internal/` | Code only this project may import | Code you want other projects to use |
| `internal/posts/posts.go` | The code for one topic, here posts | Code for unrelated topics |
| `internal/posts/posts_test.go` | Tests for posts.go, right next to it | Code the app needs to run |
| `go.mod` | The module name, Go version and packages | Code or passwords |
| `go.sum` | Checks that packages have not changed; Go writes it | Your own edits |

## Rules and habits

Go enforces `internal/`, `go.mod` and names ending in `_test.go`. `cmd/` is a habit. A tiny app can be just `go.mod` and `main.go`.

## Start it

**Shortcut:** press **Create an app** in the Codexandria side bar to get a ready folder with starter files.

1. Install Go from `go.dev/dl`.
2. Make the project. Use your own GitHub name, so other people can install it later:

```sh
mkdir myapp
cd myapp
go mod init github.com/your-name/myapp
mkdir -p cmd/myapp
```

3. Make `cmd/myapp/main.go`:

```go
package main

import (
	"fmt"
	"log"
	"net/http"
	"os"
)

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	http.HandleFunc("GET /{$}", func(w http.ResponseWriter, r *http.Request) {
		fmt.Fprintln(w, "Hello")
	})
	log.Println("Open http://localhost:" + port)
	log.Fatal(http.ListenAndServe(":"+port, nil))
}
```

4. Run `go run ./cmd/myapp` and open `http://localhost:8080`.

`go.sum` appears when you add your first package.

## Get it ready

```sh
go mod tidy
go vet ./...
go test ./...
go build -o app ./cmd/myapp
```

The last command makes one file, `app`, that runs without Go installed.

Read secrets from the environment, for example `os.Getenv("DATABASE_URL")`. Do not write them in the code.

- [ ] The tests pass.
- [ ] No password is in the code or on GitHub.
- [ ] The built file `app` is in `.gitignore`.
- [ ] The server reads its port from `PORT`.
- [ ] SQL uses placeholders such as `$1`. Never join user text into SQL.

## Publish it

### A web server on Render

Render has a free plan for trying things out. A free app sleeps after 15 minutes without visitors. Always-on apps started at $7 a month, plus any database (checked December 2026). See the current price at `render.com/pricing`.

1. Put the project on GitHub.
2. At `dashboard.render.com`, make a **Web Service** from your GitHub project and choose **Go** as the language.
3. Set the build command to `go build -tags netgo -ldflags '-s -w' -o app ./cmd/myapp`.
4. Set the start command to `./app`.
5. Add your secrets under environment variables. Render sets `PORT` for you.
6. Deploy, then open the address Render gives you.

If you save data, use a database outside the app. Render deletes local files on each deploy, and its free databases expire after 30 days.

### A terminal tool

People with Go can install it straight from GitHub:

1. Put the project in a public GitHub project.
2. Add a version:

```sh
git tag v0.1.0
git push origin v0.1.0
```

3. Other people run `go install github.com/your-name/myapp/cmd/myapp@latest`.

For people without Go, build one file for each system and upload them to **Releases** on GitHub:

```sh
GOOS=windows GOARCH=amd64 go build -o myapp.exe ./cmd/myapp
GOOS=darwin GOARCH=arm64 go build -o myapp-mac ./cmd/myapp
GOOS=linux GOARCH=amd64 go build -o myapp-linux ./cmd/myapp
```

These commands are for macOS and Linux terminals. Windows and macOS warn people about unsigned downloads.

### A package

1. Put the code in the main folder or a named folder. Other projects cannot import `internal/`.
2. Add a licence, a public GitHub project and a version tag, as above.
3. Run `GOPROXY=proxy.golang.org go list -m github.com/your-name/myapp@v0.1.0`. The package then appears on `pkg.go.dev`, sometimes after a few minutes.

Do not move or reuse a tag after you publish it. Make a new version.

## If it does not work

- **"go.mod file not found":** go to the folder that has `go.mod`, or run `go mod init` first.
- **"address already in use":** stop the other program, or start with `PORT=8081 go run ./cmd/myapp`.
- **"use of internal package not allowed":** another project is trying to import `internal/`. Move that code out if you want to share it.
- **Render says no open port was found:** check that the server uses `PORT` and does not listen only on `localhost`.
