# Go packages: chi, Cobra, SQLite and what else to use

A package is code you can use in your app. Go comes with many, so you need fewer from other people. This page says how to install packages, which one is useful for what, and how the main ones look in code.

**Just starting?** You need no package at all, because Go has a web server, JSON and tests built in. The rest of this page is for looking things up later.

The examples on this page were run on Linux in December 2026.

## Install a package

Run these in the folder that has `go.mod`. For a new folder, run `go mod init example.com/myapp` first. Installing needs internet.

| You want to | Command |
|---|---|
| Add a package | `go get github.com/google/uuid` |
| Add one exact version | `go get github.com/google/uuid@v1.6.0` |
| Remove a package | Delete its `import`, then run `go mod tidy` |
| Download everything the project lists | `go mod download` |
| See which are old | `go list -m -u all` |
| Update everything | `go get -u ./...` |
| Install a tool, not a package for your code | `go install golang.org/x/tools/cmd/goimports@latest` |

`go.mod` lists the packages, and `go.sum` has checks that they did not change. Save both in git.

Many names end in `/v5` or another number. It is part of the name, so do not leave it out.

## Already in Go

Look here first:

| You need | Use |
|---|---|
| A web server, or to call a website | `net/http` |
| JSON and CSV | `encoding/json` and `encoding/csv` |
| HTML pages | `html/template` |
| Tests | `testing` |
| Logs | `log/slog` |
| Options, such as `-days 3` | `flag` |
| Dates and times | `time` |

## Which package for what

### Web and data

| Package | Useful for | Skip it when |
|---|---|---|
| `github.com/go-chi/chi/v5` | Many web addresses with shared checks | You have a few. `net/http` is enough |
| `github.com/gin-gonic/gin` | A bigger web framework that many people use | You want code that looks like plain Go |
| `github.com/coder/websocket` | Messages that arrive at once, such as chat | Asking again every minute is enough |
| `modernc.org/sqlite` | A database in one file | Many servers share the data |
| `github.com/jackc/pgx/v5` | PostgreSQL | SQLite is enough |
| `gorm.io/gorm` | A database without writing SQL | You know SQL. `database/sql` is clearer |
| `golang.org/x/crypto/bcrypt` | Storing passwords safely | People log in with Google or GitHub |

### Tools and small jobs

| Package | Useful for | Skip it when |
|---|---|---|
| `github.com/spf13/cobra` | Commands, such as `plants add` | You only have options. Use `flag` |
| `charm.land/bubbletea/v2` | Screens inside the terminal | You print a few lines |
| `github.com/google/uuid` | Unique ids | The database can count 1, 2, 3 |
| `github.com/joho/godotenv` | Reading a `.env` file. Keep that file out of git | You set the values in the terminal |
| `golang.org/x/sync/errgroup` | Doing several things at once, and stopping at an error | You do one thing after another |
| `github.com/stretchr/testify` | Shorter checks in tests | `if got != want` is enough |
| `github.com/hajimehoshi/ebiten/v2` | 2D games | You make no game |

## net/http or chi?

Without a package:

```go
package main

import (
	"fmt"
	"log"
	"net/http"
)

func main() {
	http.HandleFunc("GET /plants/{id}", func(w http.ResponseWriter, r *http.Request) {
		fmt.Fprintln(w, "Plant", r.PathValue("id"))
	})
	log.Fatal(http.ListenAndServe("localhost:8080", nil))
}
```

With chi, you can put shared code around many addresses:

```sh
go get github.com/go-chi/chi/v5
```

```go
package main

import (
	"fmt"
	"log"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
)

func main() {
	router := chi.NewRouter()
	router.Use(middleware.Logger)
	router.Use(middleware.Recoverer)

	router.Route("/plants", func(plants chi.Router) {
		plants.Get("/", func(w http.ResponseWriter, r *http.Request) {
			fmt.Fprintln(w, "All plants")
		})
		plants.Get("/{id}", func(w http.ResponseWriter, r *http.Request) {
			fmt.Fprintln(w, "Plant", chi.URLParam(r, "id"))
		})
	})

	log.Fatal(http.ListenAndServe("localhost:8080", router))
}
```

`Use` adds **middleware**: code that runs for every request. `Logger` writes each request to the terminal. `Recoverer` answers with an error when your code panics.

## Cobra

```sh
go get github.com/spf13/cobra
```

```go
package main

import (
	"fmt"
	"os"

	"github.com/spf13/cobra"
)

func main() {
	root := &cobra.Command{Use: "plants"}

	var days int
	add := &cobra.Command{
		Use:   "add name",
		Short: "Add a plant",
		Args:  cobra.ExactArgs(1),
		Run: func(cmd *cobra.Command, args []string) {
			fmt.Printf("Added %s, water every %d days\n", args[0], days)
		},
	}
	add.Flags().IntVar(&days, "days", 2, "days between watering")
	root.AddCommand(add)

	if err := root.Execute(); err != nil {
		os.Exit(1)
	}
}
```

Run `go run . add Basil --days 3`. Cobra also makes `--help` for you.

## SQLite

```sh
go get modernc.org/sqlite
```

```go
package main

import (
	"database/sql"
	"fmt"
	"log"

	_ "modernc.org/sqlite"
)

func main() {
	db, err := sql.Open("sqlite", "plants.db")
	if err != nil {
		log.Fatal(err)
	}
	defer db.Close()

	if _, err := db.Exec("CREATE TABLE IF NOT EXISTS plants (id INTEGER PRIMARY KEY, name TEXT NOT NULL)"); err != nil {
		log.Fatal(err)
	}
	if _, err := db.Exec("INSERT INTO plants (name) VALUES (?)", "Basil"); err != nil {
		log.Fatal(err)
	}

	var count int
	if err := db.QueryRow("SELECT COUNT(*) FROM plants").Scan(&count); err != nil {
		log.Fatal(err)
	}
	fmt.Println("Plants:", count)
}
```

Each run adds one more plant. The `_` before the import means: load it, but I will not call it by name. `database/sql` uses it for you.

**Not like this:** `"INSERT INTO plants (name) VALUES ('" + name + "')"`. Someone can send SQL as the name. Use `?`.

## errgroup

```sh
go get golang.org/x/sync
```

```go
package main

import (
	"fmt"
	"log"
	"net/http"
	"time"

	"golang.org/x/sync/errgroup"
)

func main() {
	client := http.Client{Timeout: 10 * time.Second}
	var group errgroup.Group
	for _, address := range []string{"https://example.com", "https://go.dev"} {
		group.Go(func() error {
			response, err := client.Get(address)
			if err != nil {
				return err
			}
			defer response.Body.Close()
			fmt.Println(address, response.Status)
			return nil
		})
	}
	if err := group.Wait(); err != nil {
		log.Fatal(err)
	}
}
```

Both websites are called at the same time, and each has 10 seconds to answer. `Wait` waits for all of them and gives you the first error.

## Before you install

- Check the full name on pkg.go.dev, with the owner in it. Fake packages use names that look almost right.
- Read the examples there. Most packages have some.

## If it does not work

| You see | Try |
|---|---|
| `no required module provides package golang.org/x/sync/errgroup; to add it:` | Run the `go get` line below the message |
| `remote: Repository not found.` | The name is wrong. Copy it from pkg.go.dev |

## Next

- [Build and publish a Go app](../languages/go.md).
- [Add a database](../add-a-database.md).
