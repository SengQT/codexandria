# Learn Go: types, functions, folders and imports

Go is a small language for web servers, tools for the terminal and programs that do many things at once. It builds one file that runs without Go installed. This page teaches it with one project, a shop that prints a receipt. It starts with one line and ends with several folders and a test.

## Install it and run the first file

1. Install Go from `go.dev/dl`. Open a new terminal and check it with `go version`.
2. Make the project:

```sh
mkdir shop
cd shop
go mod init example.com/shop
```

The last command makes `go.mod`, the file that names your project. Go calls a project a **module**. `example.com/shop` is a name, not a real website.

3. Make a folder `first`, and in it a file `main.go`. The name above each block on this page is the place of the file, so `shop/first/main.go` is in `first`, which is in `shop`. Type this:

**`shop/first/main.go`**

```go
package main

import "fmt"

func main() {
	fmt.Println("Welcome to the shop")
}
```

4. In the terminal, still in `shop`, run it:

```sh
go run ./first
```

```
Welcome to the shop
```

`./first` means "the folder `first` inside this folder". Run every command on this page from `shop`.

| Line | Meaning |
|---|---|
| `package main` | This folder is a program you can start |
| `import "fmt"` | Use `fmt`, a package that comes with Go. It prints text |
| `func main() {` | The start of the program. Go runs what is between `{` and `}` |

Go has a fixed layout for code. `gofmt -w .` fixes the layout of all your files. VS Code does it when you save, if you have the Go extension.

## Read a line of code

```go
total := delivery("Hanoi", 3)
```

| Sign | Name | What it says |
|---|---|---|
| `total` | variable | A name for a value, so you can use it later |
| `:=` | make and fill | Make a new name on the left and put the value from the right in it |
| `delivery` | function | Code with a name. Here it runs |
| `( )` | round brackets | What you give to the function goes in here |
| `"Hanoi"` | text | Text is always between double quotes |
| `,` | comma | Separates the things you give |
| `3` | number | Numbers have no quotes |

The end of the line ends the instruction. Go needs no `;`. Later, `total = 5` with only `=` puts a new value in the name that already exists.

## Values and types

Every value has a **type**, which says what kind of thing it is. Go finds the type from the value.

**`shop/values/main.go`**

```go
package main

import "fmt"

func main() {
	name := "apple"
	price := 120
	weight := 0.25
	fresh := true
	fmt.Println(name, price, weight, fresh)

	basket := []string{"apple", "bread"}
	basket = append(basket, "milk")
	fmt.Println("First:", basket[0])
	fmt.Println("How many:", len(basket))

	prices := map[string]int{"apple": 120, "bread": 250}
	prices["milk"] = 99
	fmt.Println("Milk costs", prices["milk"])

	cheese, found := prices["cheese"]
	fmt.Println("Cheese:", cheese, found)

	var note string
	fmt.Printf("The note is %q\n", note)
}
```

Run `go run ./values`:

```
apple 120 0.25 true
First: apple
How many: 3
Milk costs 99
Cheese: 0 false
The note is ""
```

| You write | Type | Good for |
|---|---|---|
| `"apple"` | `string` | Text |
| `120` | `int` | Whole numbers. Use cents for money |
| `0.25` | `float64` | Numbers with a decimal point |
| `true`, `false` | `bool` | Yes or no |
| `[]string{"apple", "bread"}` | `[]string`, a **slice** | A list in order. Counting starts at 0, so `basket[0]` is the first |
| `map[string]int{"apple": 120}` | `map[string]int` | Find a value by its name. Here the names are text and the values whole numbers |

- `append` gives back a longer list. Save it again with `basket = append(basket, "milk")`.
- `cheese, found := prices["cheese"]` gives two values: the price, and `true` or `false` for "was it there". Without the second one, you cannot tell a missing price from a price of 0.
- `%q` in `Printf` is a place for a text with quotes around it. `\n` starts a new line.

### "Nothing" in Go

A variable without a value is not empty space. It starts at the **zero value** of its type: `0`, `""` or `false`. That is why `note` above is `""`.

Some types can be `nil`, which means "nothing here". You will see it most with errors: `err == nil` means nothing went wrong.

## If, loops, functions and your own types

**`shop/choices/main.go`**

```go
package main

import "fmt"

type Item struct {
	Name     string
	Price    int
	Quantity int
}

func (item Item) Total() int {
	return item.Price * item.Quantity
}

func delivery(total int) int {
	if total >= 2000 {
		return 0
	} else if total >= 1000 {
		return 299
	}
	return 499
}

func main() {
	items := []Item{
		{Name: "apple", Price: 120, Quantity: 3},
		{Name: "bread", Price: 250, Quantity: 1},
	}

	total := 0
	for index, item := range items {
		fmt.Println(index+1, item.Name, item.Total())
		total += item.Total()
	}
	fmt.Println("Total:", total)
	fmt.Println("Delivery:", delivery(total))

	for left := 3; left > 0; left-- {
		fmt.Println("Closing in", left)
	}
}
```

Run `go run ./choices`:

```
1 apple 360
2 bread 250
Total: 610
Delivery: 499
Closing in 3
Closing in 2
Closing in 1
```

**Your own type.** A `struct` keeps values that belong together. `Item` has three fields. `Item{Name: "apple", Price: 120, Quantity: 3}` makes one, and `item.Name` reads one field.

**Functions.** Take the first line of `delivery` apart:

| Part | Meaning |
|---|---|
| `func` | Here comes a function |
| `delivery` | Its name |
| `(total int)` | What goes in: a whole number, called `total` inside the function |
| `int` | What comes out: a whole number |
| `return 0` | Give back this value and stop the function |

`func (item Item) Total() int` is a **method**: a function that belongs to a type. You call it with a dot, as in `item.Total()`.

**If.** The condition has no round brackets, and `{` must be on the same line.

| You write | It is true when |
|---|---|
| `a == b` | They are the same. One `=` stores, two compare |
| `a != b` | They are different |
| `a >= b` | a is the same or bigger |
| `a && b` | Both are true |
| `a \|\| b` | At least one is true |
| `!a` | a is false |

**Loops.** Go has only `for`.

- `for index, item := range items` runs once for each thing in the list. Write `_` in place of a name you do not need.
- `for left := 3; left > 0; left--` has a start, a condition and a step. `left--` takes one away.
- `total += 5` is short for `total = total + 5`.

## Where things go

The small folders `first`, `values`, `choices` and `waiting` are for practice. You can delete them later. The real shop looks like this. **Hover over a name** to see what it can contain. **Click it** to see the code.

- [`go.mod`](#gomod-and-gosum "Can contain: the module name, Go version and packages. Not here: code or passwords.")
- [`go.sum`](#gomod-and-gosum "Can contain: checks that packages have not changed; Go writes it. Not here: your own edits.")
- [`cmd/`](#a-package-someone-else-made "Can contain: one folder for each program you can start. Not here: code that several programs share.")
  - [`cmd/shop/main.go`](#a-package-someone-else-made "Can contain: package main and the main function. Not here: every feature in one long file.")
- [`internal/`](#use-a-function-from-another-folder "Can contain: packages only this project may import. Not here: code you want other projects to use.")
  - [`internal/money/money.go`](#one-package-one-folder "Can contain: how money is written. Not here: what the shop sells.")
  - [`internal/basket/basket.go`](#a-folder-below "Can contain: items, prices and the total. Not here: printing or reading what the user typed.")
  - [`internal/basket/delivery.go`](#the-same-folder "Can contain: the delivery price, part of the same package as basket.go. Not here: a different package name.")
  - [`internal/basket/basket_test.go`](#write-a-test "Can contain: tests for this package. Not here: code the program needs.")
  - [`internal/basket/discount/discount.go`](#a-folder-above-or-next-door "Can contain: the discount rule, a package of its own. Not here: an import of basket, which would make a circle.")

## Use a function from another folder

Three rules explain almost everything:

1. **One folder is one package.** All Go files in it start with the same `package` line. Tests may add `_test` to it.
2. **A capital letter means public.** `Format` can be used from other folders. `format` can be used only in its own folder.
3. **An import is the module name from `go.mod`, then the folder.** It never starts with `./` or `../`.

### One package, one folder

This is the smallest useful package. It turns 859 cents into `$8.59`.

**`shop/internal/money/money.go`**

```go
package money

import "fmt"

func Format(cents int) string {
	return fmt.Sprintf("$%d.%02d", cents/100, cents%100)
}
```

`cents/100` gives the whole dollars. `cents%100` gives what is left. `%02d` writes that with two digits.

Another file uses it like this:

```go
import "example.com/shop/internal/money"

fmt.Println(money.Format(859))
```

| Part | Meaning |
|---|---|
| `example.com/shop` | The module name, exactly as in `go.mod` |
| `/internal/money` | The folder, seen from `go.mod`. Not the file name |
| `money` | The package name. It is the name you write in front of the dot |
| `.` | "from this package" |
| `Format` | The function. The capital letter makes it public |

Types, fields and constants follow the same rule: `basket.Item` and `item.Price` work from other folders because of their capital letters.

### The same folder

Files in one folder see everything in each other. You do not import anything, and small letters are fine.

**`shop/internal/basket/delivery.go`**

```go
package basket

func delivery(total int) int {
	if total >= 2000 {
		return 0
	}
	return 499
}
```

`basket.go`, next to it, just calls `delivery(total)`.

### A folder below

`basket.go` uses the package in the folder `discount`, which is inside `basket`. It still writes the full path.

**`shop/internal/basket/basket.go`**

```go
package basket

import (
	"fmt"
	"strconv"
	"strings"

	"example.com/shop/internal/basket/discount"
)

type Item struct {
	Name     string
	Price    int
	Quantity int
}

var prices = map[string]int{"apple": 120, "bread": 250, "milk": 99}

func Parse(text string) (Item, error) {
	name, amount, found := strings.Cut(text, ":")
	if !found {
		return Item{}, fmt.Errorf("write %q as name:quantity, such as apple:3", text)
	}
	price, known := prices[name]
	if !known {
		return Item{}, fmt.Errorf("we do not sell %q", name)
	}
	quantity, err := strconv.Atoi(amount)
	if err != nil {
		return Item{}, fmt.Errorf("quantity of %s: %w", name, err)
	}
	if quantity < 1 || quantity > 1000 {
		return Item{}, fmt.Errorf("quantity of %s must be from 1 to 1000", name)
	}
	return Item{Name: name, Price: price, Quantity: quantity}, nil
}

func Total(items []Item) int {
	total := 0
	for _, item := range items {
		total += item.Price * item.Quantity
	}
	total -= discount.For(total)
	return total + delivery(total)
}
```

- The import line is `"example.com/shop/internal/basket/discount"`, and the call is `discount.For(total)`.
- `strings.Cut("apple:3", ":")` cuts the text at the first `:` and gives the two parts and "was there a `:`".
- `(Item, error)` means the function gives back two values. More about that in [Errors](#errors).
- `const` in the next file is a value that never changes.

### A folder above, or next door

`discount.go` needs `money`, which is not below it. In other languages you might write `../../money`. In Go, the line looks the same as everywhere else:

**`shop/internal/basket/discount/discount.go`**

```go
package discount

import "example.com/shop/internal/money"

const startsAt = 3000

func For(total int) int {
	if total < startsAt {
		return 0
	}
	return total / 10
}

func Rule() string {
	return "10% off from " + money.Format(startsAt)
}
```

There is one limit. `basket` imports `discount`, so `discount` must not import `basket`. Go does not allow a circle. If both need something, put it in a third package, as `money` is here.

### A package someone else made

A receipt needs a number that is never the same twice. The package `github.com/google/uuid` makes one. Download it from the `shop` folder:

```sh
go get github.com/google/uuid
```

Now the program that puts it all together:

**`shop/cmd/shop/main.go`**

```go
package main

import (
	"fmt"
	"os"

	"example.com/shop/internal/basket"
	"example.com/shop/internal/basket/discount"
	"example.com/shop/internal/money"
	"github.com/google/uuid"
)

func main() {
	if len(os.Args) < 2 {
		fmt.Fprintln(os.Stderr, "Write what you want to buy, such as: apple:3 bread:1")
		os.Exit(1)
	}

	items := []basket.Item{}
	for _, text := range os.Args[1:] {
		item, err := basket.Parse(text)
		if err != nil {
			fmt.Fprintln(os.Stderr, "Error:", err)
			os.Exit(1)
		}
		items = append(items, item)
	}

	fmt.Println("Receipt", uuid.NewString())
	for _, item := range items {
		fmt.Println(item.Quantity, item.Name, money.Format(item.Price*item.Quantity))
	}
	fmt.Println("Total with delivery:", money.Format(basket.Total(items)))
	fmt.Println(discount.Rule())
}
```

- Packages from Go have short names, such as `os`. Packages from others start with a web address.
- One pair of `( )` holds all the imports. The empty line between groups is a habit.
- `os.Args` is the list of words the user typed. The first one is the program itself, so `os.Args[1:]` means "from the second one on".
- `os.Stderr` is the place for error messages. `os.Exit(1)` stops the program and tells the terminal that it failed.

```sh
go run ./cmd/shop apple:3 bread:1
```

```
Receipt ce1a9787-6557-4e80-a020-054e256c2af0
3 apple $3.60
1 bread $2.50
Total with delivery: $11.09
10% off from $30.00
```

Your receipt number will be different. That is its job.

### go.mod and go.sum

After `go get` and `go mod tidy`, the project file looks like this:

**`shop/go.mod`**

```
module example.com/shop

go 1.22

require github.com/google/uuid v1.6.0
```

Your Go version line may show a newer number. Go also made `go.sum`, which checks that the download was not changed. Do not type it yourself, but keep it in git:

**`shop/go.sum`**

```
github.com/google/uuid v1.6.0 h1:NIvaJDMOsjHA8n1jAhLSgzrAzy1Hgr+hNrb57e+94F0=
github.com/google/uuid v1.6.0/go.mod h1:TIyPZe4MgqvfeYDBFedMoGGpEw/LqOeaOT+nhxU+yHo=
```

`go mod tidy` adds packages your code uses and removes those it does not use.

### Common mistakes

**A small letter.** The code says `money.format`:

```
# example.com/shop/cmd/shop
cmd/shop/main.go:33:44: undefined: money.format (but have Format)
```

Write `money.Format`. If the function itself is called `format`, change its name to `Format` where it is made.

**A path with dots.** The import says `"../../internal/money"`:

```
cmd/shop/main.go:9:2: "../../internal/money" is relative, but relative import paths are not supported in module mode
cmd/shop/main.go:9:2: local import "../../internal/money" in non-local package
```

Write the full name: `"example.com/shop/internal/money"`.

**The module name is missing.** The import says `"internal/money"`:

```
cmd/shop/main.go:9:2: package internal/money is not in std (/usr/lib/go/src/internal/money)
```

"std" is Go's own library. Go looks there when the first part of the path has no dot in it. Put `example.com/shop/` in front.

**A folder is missing in the path.** The import says `"example.com/shop/money"`:

```
cmd/shop/main.go:9:2: no required module provides package example.com/shop/money; to add it:
	go get example.com/shop/money
```

Do not run that `go get`. The folder is `internal/money`, so fix the path.

**The import is missing:**

```
# example.com/shop/cmd/shop
cmd/shop/main.go:30:41: undefined: money
cmd/shop/main.go:32:38: undefined: money
```

Add the import line. With the Go extension, VS Code often adds it when you save.

**The package was not downloaded:**

```
cmd/shop/main.go:10:2: no required module provides package github.com/google/uuid; to add it:
	go get github.com/google/uuid
```

This time, do run the `go get` line.

**A circle.** `discount` imports `basket`:

```
package example.com/shop/cmd/shop
	imports example.com/shop/internal/basket from main.go
	imports example.com/shop/internal/basket/discount from basket.go
	imports example.com/shop/internal/basket from discount.go: import cycle not allowed
```

Move the shared part to a third package.

**Two packages in one folder.** A new file says `package delivery`, but its folder is `basket`:

```
cmd/shop/main.go:7:2: found packages basket (basket.go) and delivery (other.go) in .../shop/internal/basket
```

Use the same `package` line, or make a new folder.

**`internal` from another project:**

```
package example.com/other
	main.go:6:2: use of internal package example.com/shop/internal/money not allowed
```

Only code in `shop` may use `shop/internal/`. To share a package with other projects, move it out of `internal/`.

**Only one file was started.** `go run first/main.go` leaves out the other files in that folder:

```
# command-line-arguments
first/main.go:6:14: undefined: hello
```

Give the folder: `go run ./first`.

## Errors

Go does not jump away when something goes wrong. A function gives the error back as a normal value, usually the last one, and you check it:

```go
item, err := basket.Parse(text)
if err != nil {
	fmt.Fprintln(os.Stderr, "Error:", err)
	os.Exit(1)
}
```

`nil` means "no error". So `err != nil` means "there is an error".

Run `go run ./cmd/shop cheese:1`:

```
Error: we do not sell "cheese"
```

That text comes from `fmt.Errorf` in `basket.go`. `go run` also adds a line, `exit status 1`. Now try `apple:x`:

```
Error: quantity of apple: strconv.Atoi: parsing "x": invalid syntax
```

Read it from left to right. Your own words come first: which item. Then comes the reason from Go: `strconv.Atoi`, which turns text into a number, got `"x"`. The `%w` in `Errorf` puts the first error inside the new one.

Do not write `item, _ := basket.Parse(text)`. The `_` throws the error away, and the program goes on with an empty item.

A **panic** is different. It is a mistake in the code, and it stops the program. This is `basket[5]` in a list of three:

```
panic: runtime error: index out of range [5] with length 3

goroutine 1 [running]:
main.main()
	.../shop/values/main.go:14 +0x126
```

Look for the first line with your own file. `values/main.go:14` means line 14.

## Wait for slow things

A call to another computer can take a second. Go can start several and wait for all of them. Here `time.Sleep` plays the slow part.

**`shop/waiting/main.go`**

```go
package main

import (
	"fmt"
	"time"
)

func askShop(name string, answers chan string) {
	time.Sleep(time.Second)
	answers <- name + " has apples"
}

func main() {
	start := time.Now()
	shops := []string{"North", "South", "West"}
	answers := make(chan string)

	for _, shop := range shops {
		go askShop(shop, answers)
	}
	for range shops {
		fmt.Println(<-answers)
	}
	fmt.Println("Seconds:", int(time.Since(start).Seconds()))
}
```

Run `go run ./waiting`:

```
South has apples
West has apples
North has apples
Seconds: 1
```

Three waits of one second took one second, because they ran at the same time. The order can change each time.

- `go askShop(...)` starts the function and does not wait for it. This is a **goroutine**.
- `make(chan string)` makes a **channel**, a pipe that carries text from one goroutine to another.
- `answers <- name` puts a value in. `<-answers` waits until one comes out.
- `main` must wait. When `main` ends, the whole program ends, even if goroutines are still busy.

If you wait for four answers and only three come, Go tells you:

```
fatal error: all goroutines are asleep - deadlock!

goroutine 1 [chan receive]:
main.main()
	.../shop/waiting/main.go:22 +0x167
```

Do not let two goroutines change the same variable or map. Send the values through a channel. You do not need goroutines in your first programs.

## Write a test

A test is code that checks your code. The file is in the same folder, its name ends in `_test.go`, and each test starts with `Test`.

**`shop/internal/basket/basket_test.go`**

```go
package basket

import "testing"

func TestTotalAddsDelivery(t *testing.T) {
	items := []Item{{Name: "apple", Price: 120, Quantity: 3}}
	got := Total(items)
	if got != 859 {
		t.Fatalf("got %d, want 859", got)
	}
}

func TestParseRefusesUnknownItem(t *testing.T) {
	_, err := Parse("cheese:1")
	if err == nil {
		t.Fatal("cheese was accepted")
	}
}
```

Three apples cost 360 and delivery is 499, so the total must be 859. `t.Fatalf` marks the test as failed and stops it.

```sh
go test ./internal/basket
```

```
ok  	example.com/shop/internal/basket	(cached)
```

`ok` means every test passed. The time will differ, and `(cached)` means nothing changed since the last run. `go test ./...` runs the tests in all folders. Folders without tests say `[no test files]`, and that is fine.

If the test expected 860, you would see:

```
--- FAIL: TestTotalAddsDelivery (0.00s)
    basket_test.go:9: got 859, want 860
FAIL
FAIL	example.com/shop/internal/basket	0.004s
FAIL
```

`basket_test.go:9` is the file and line. "got" is what the code gave.

`go vet ./...` looks for common mistakes that still compile. No output means it found none.

## Try it yourself

Answers are [at the end](#answers).

1. **Sell eggs** for 320 cents. Check: `go run ./cmd/shop eggs:2` shows a total of `$11.39`.
2. **Count the things.** Write a function in `basket.go` that adds up all quantities, and print the number. Check: `apple:3 bread:1` shows `Things: 4`.
3. **Make a new package** in `internal/greeting/` that gives `Welcome, Sam` for the name `Sam`. Print it at the top of the receipt. Check: the first line is `Welcome, Sam`.
4. **Test free delivery.** Twenty apples cost 2400, so delivery is free. Check: `go test ./internal/basket` says `ok`. Then change `2400` to `2401` in the test: it must fail.

## If it does not work

| You see | What to do |
|---|---|
| `go: command not found` | Install Go and open a new terminal |
| `go: go.mod file not found in current directory or any parent directory` | You are in the wrong folder. Go to `shop` with `cd` |
| `package example.com/shop/internal/money is not a main package` | You can only run a folder with `package main`. Run `go run ./cmd/shop` |
| `declared and not used: price` | Use the variable or remove it. Go does not allow unused ones in a function |
| `"os" imported and not used` | Remove the import |
| `undefined: price` | The name does not exist here. Check the spelling, and make it with `:=` first |
| `undefined: fmt.println (but have Println)` | Capital letter: `Println` |
| `mismatched types untyped string and untyped int` | You joined text and a number with `+`. Use a comma: `fmt.Println("Price:", 120)` |
| `more than one character in rune literal` | Text needs double quotes `"`, not `'` |
| `unexpected semicolon or newline before {` | Put `{` on the same line as `func`, `if` or `for` |
| `non-declaration statement outside function body` | Move the line into a function. `:=` works only there |
| `panic: assignment to entry in nil map` | Make the map first: `prices := map[string]int{}` |

These messages are from Go 1.27.5 on Linux. Other versions can word them differently.

**Next:** [Go with real things](go-real-things.md) uses the camera, files, the internet and more. To choose tools and publish your program, see [Go app structure, stack and publishing](../languages/go.md).

## Answers

**1. Sell eggs.** In `internal/basket/basket.go`:

```go
var prices = map[string]int{"apple": 120, "bread": 250, "milk": 99, "eggs": 320}
```

Two boxes cost 640. With 499 for delivery, that is 1139.

**2. Count the things.** Add this to `internal/basket/basket.go`:

```go
func Count(items []Item) int {
	count := 0
	for _, item := range items {
		count += item.Quantity
	}
	return count
}
```

In `cmd/shop/main.go`, before the last line of `main`:

```go
fmt.Println("Things:", basket.Count(items))
```

**3. A new package.** Make `internal/greeting/greeting.go`:

```go
package greeting

func For(name string) string {
	return "Welcome, " + name
}
```

In `cmd/shop/main.go`, add `"example.com/shop/internal/greeting"` to the imports, and this line before the receipt number:

```go
fmt.Println(greeting.For("Sam"))
```

**4. Test free delivery.** Add this to `internal/basket/basket_test.go`:

```go
func TestDeliveryIsFreeForBigBaskets(t *testing.T) {
	items := []Item{{Name: "apple", Price: 120, Quantity: 20}}
	got := Total(items)
	if got != 2400 {
		t.Fatalf("got %d, want 2400", got)
	}
}
```
