# Learn PHP: types, functions, folders and imports

This page teaches PHP from the first line. You build a small shop that adds up a shopping cart. For a whole web app made with Laravel, read [PHP app structure](../languages/php.md).

**On this page**

1. [Install PHP and run a file](#install-php-and-run-a-file)
2. [How to read a line](#how-to-read-a-line)
3. [Values and types](#values-and-types)
4. [Choices and loops](#choices-and-loops)
5. [Functions](#functions)
6. [Your own classes](#your-own-classes)
7. [Where things go](#where-things-go)
8. [Use a function from another folder](#use-a-function-from-another-folder)
9. [Use a class from another folder](#use-a-class-from-another-folder)
10. [Use a package someone else made](#use-a-package-someone-else-made)
11. [Errors](#errors)
12. [Waiting for slow things](#waiting-for-slow-things)
13. [Write a test](#write-a-test)
14. [Try it yourself](#try-it-yourself)
15. [If it does not work](#if-it-does-not-work)

## Install PHP and run a file

PHP is a language for websites. It runs on a server, makes a page and sends it to the browser. The visitor never sees your PHP code. PHP can also run in a terminal, and this page does that, because it is the easiest way to learn.

You need two things:

| Program | What it does | Where to get it |
|---|---|---|
| PHP 8.4 or newer | Runs your code | `php.net/downloads` shows the steps for each system |
| Composer | Downloads packages and finds your classes | `getcomposer.org/download` |

Open a new terminal and check both:

```sh
php --version
composer --version
```

Make a folder named `shop` and open it in your editor. Every file on this page goes inside `shop`.

**`hello.php`**

```php
<?php

$shop = 'Corner Shop';

echo "Welcome to $shop\n";
```

Run it from inside the `shop` folder:

```sh
php hello.php
```

You see:

```text
Welcome to Corner Shop
```

`<?php` must be the very first thing in the file. It says "PHP code starts here". Without it, PHP prints your code as plain text. Leave out the closing `?>` in files that hold only PHP.

The examples were run with PHP 8.6 on Linux. They were not run on Windows or Mac.

## How to read a line

```php
$line = strtoupper($name) . ' x ' . $amount;
```

Start on the right side of `=`: make the name big letters, add ` x `, add the amount, and keep the result in `$line`.

| Sign | Meaning |
|---|---|
| `$line` | A variable: a name for a value. Every variable starts with `$` |
| `=` | Put the value on the right into the name on the left. It does not mean "is equal to" |
| `strtoupper` | The name of a function that comes with PHP. It has no `$` |
| `( )` | Run the function. What is inside goes into it |
| `.` | Joins two pieces of text |
| `' x '` | Text. The quotes show where it starts and ends |
| `;` | The end of the instruction |

You will also see these:

| Sign | Meaning |
|---|---|
| `{ }` | A block: lines that belong together |
| `[ ]` | An array, or one value from an array |
| `=>` | Links a key to a value: `'Bread' => 320` |
| `->` | Uses something inside an object: `$cart->add(...)` |
| `::` | Uses something that belongs to a class itself: `Price::text(320)` |
| `\` | Separates the parts of a class name: `Shop\Product` |

## Values and types

A type says what kind of value something is.

| Type | Example | Use it for |
|---|---|---|
| `string` | `'Bread'` | Text |
| `int` | `320` | Whole numbers |
| `float` | `0.5` | Numbers with a point |
| `bool` | `true` or `false` | Yes or no |
| `array` | `['Bread', 'Milk']` | A list, or keys with values |
| `null` | `null` | Nothing here |

**`values.php`**

```php
<?php

$name = 'Bread';
$cents = 320;
$weight = 0.5;
$inStock = true;
$oldPrice = null;

$names = ['Bread', 'Milk', 'Eggs'];
$prices = ['Bread' => 320, 'Milk' => 150];

$names[] = 'Apples';
$prices['Eggs'] = 499;

echo "$name costs $cents cents\n";
echo 'First: ', $names[0], "\n";
echo 'How many: ', count($names), "\n";
echo 'Milk costs ', $prices['Milk'], "\n";
echo 'Tea costs ', $prices['Tea'] ?? 'nothing, we do not sell it', "\n";
echo 'Old price: ', $oldPrice ?? 'none', "\n";

var_dump($weight, $inStock);
```

`php values.php` shows:

```text
Bread costs 320 cents
First: Bread
How many: 4
Milk costs 150
Tea costs nothing, we do not sell it
Old price: none
float(0.5)
bool(true)
```

- **Counting starts at 0.** The first item is `$names[0]`.
- **`$names[] = ...`** adds to the end of a list.
- **`??`** means "or, if that is missing or `null`, use this".
- **`var_dump()`** shows a value and its type. Use it when a result surprises you.
- **Double quotes** put variables into the text and turn `\n` into a new line. **Single quotes** do not.
- **Money is in cents**, as a whole number. A `float` cannot hold every price exactly: in PHP, `0.1 + 0.2 === 0.3` is `false`.

To compare, use `===`. It checks the value and the type. `==` changes types first, so `'5' == 5` is true, which hides mistakes.

## Choices and loops

**`stock.php`**

```php
<?php

$stock = ['Bread' => 4, 'Milk' => 0, 'Eggs' => 12];

foreach ($stock as $name => $amount) {
    if ($amount === 0) {
        echo "$name is sold out\n";
    } elseif ($amount < 5) {
        echo "$name: only $amount left\n";
    } else {
        echo "$name: in stock\n";
    }
}

for ($number = 1; $number <= 3; $number++) {
    echo "Shelf $number checked\n";
}
```

`php stock.php` shows:

```text
Bread: only 4 left
Milk is sold out
Eggs: in stock
Shelf 1 checked
Shelf 2 checked
Shelf 3 checked
```

- **`foreach`** runs the block once for each item. `$stock as $name => $amount` gives you the key and the value. For a plain list, write `foreach ($names as $name)`.
- **`if`** runs its block only when the part in `( )` is true. PHP checks from the top and stops at the first match.
- **`for`** counts. It has three parts: start, keep going while, and what to do after each round. `$number++` adds 1.

| Sign | True when |
|---|---|
| `===`, `!==` | The same, not the same |
| `<`, `<=`, `>`, `>=` | Smaller, smaller or same, bigger, bigger or same |
| `&&` | Both sides are true |
| <code>&#124;&#124;</code> | One side or both are true |
| `!` | Turns true into false, and false into true |

## Functions

A function is a named piece of work. Values go in, and one value comes out.

**`functions.php`**

```php
<?php

declare(strict_types=1);

function priceText(int $cents): string
{
    return number_format($cents / 100, 2) . ' EUR';
}

function total(array $prices, int $discountPercent = 0): int
{
    $sum = array_sum($prices);

    return $sum - intdiv($sum * $discountPercent, 100);
}

$prices = [320, 150, 499];

echo priceText(total($prices)), "\n";
echo priceText(total($prices, discountPercent: 10)), "\n";
```

`php functions.php` shows:

```text
9.69 EUR
8.73 EUR
```

| Part | Meaning |
|---|---|
| `function priceText` | Makes a function with this name |
| `(int $cents)` | One value goes in. It must be a whole number |
| `: string` | Text comes out |
| `return` | Gives the result back and leaves the function |
| `int $discountPercent = 0` | You may leave this one out. Then it is `0` |
| `discountPercent: 10` | Says by name which value you are giving |

`declare(strict_types=1);` goes at the top of a file. With it, PHP does not quietly turn text into a number for you. `priceText('320')` then stops with:

```text
Uncaught TypeError: priceText(): Argument #1 ($cents) must be of type int, string given
```

A function sees only its own variables. It cannot see `$prices` from the rest of the file, so you pass values in through `( )`.

## Your own classes

A class describes one kind of thing: what it knows and what it can do. An object is one thing made from that class.

**`classes.php`**

```php
<?php

declare(strict_types=1);

class Shelf
{
    private array $names = [];

    public function __construct(public readonly string $label)
    {
    }

    public function put(string $name): void
    {
        $this->names[] = $name;
    }

    public function count(): int
    {
        return count($this->names);
    }
}

$shelf = new Shelf('Fruit');
$shelf->put('Apples');
$shelf->put('Pears');

echo $shelf->label, ': ', $shelf->count(), "\n";
```

`php classes.php` shows:

```text
Fruit: 2
```

| Part | Meaning |
|---|---|
| `new Shelf('Fruit')` | Makes an object and runs `__construct` with `'Fruit'` |
| `$this` | The object you are inside |
| `public` | Code outside the class may use it |
| `private` | Only code inside the class may use it |
| `public readonly string $label` | Keeps the value in the object as `$shelf->label`. It cannot be changed later |
| `: void` | Nothing comes out |

`$names` is private, so other code must use `put()`. That way the class stays in control of its own data.

## Where things go

At the end of this page your folder has these parts. **Hover over a name** to see what it can contain. **Click it** to go to the part that explains it.

- [`shop/`](#install-php-and-run-a-file "Can contain: your whole project. Not here: other projects.")
  - [`main.php`](#use-a-class-from-another-folder "Can contain: the few lines that start the program. Not here: long rules or classes.")
  - [`money.php`](#the-same-folder "Can contain: small functions that belong together. Not here: code that prints something when it is loaded.")
  - [`helpers/`](#a-folder-below "Can contain: more files with functions. Not here: classes, which go in src/.")
  - [`reports/`](#a-folder-above "Can contain: scripts you start by hand. Not here: functions that other files need.")
  - [`src/`](#use-a-class-from-another-folder "Can contain: your classes, one in each file. Not here: pages, pictures or passwords.")
    - [`src/Product.php`](#use-a-class-from-another-folder "Can contain: the class Shop\Product. Not here: a second class.")
    - [`src/Checkout/`](#use-a-class-from-another-folder "Can contain: classes named Shop\Checkout\... Not here: classes with another namespace.")
  - [`tests/`](#write-a-test "Can contain: code that checks your code. Not here: code the shop needs to run.")
  - [`vendor/`](#use-a-package-someone-else-made "Can contain: packages that Composer downloaded. Not here: your own code, because Composer can replace it.")
  - [`composer.json`](#use-a-class-from-another-folder "Can contain: the packages you need and where your classes are. Not here: PHP code, comments or passwords.")

A project with web pages also has a `public/` folder. Only that folder can be opened in a browser. [PHP with real things](php-real-things.md) uses one.

Save `composer.json` and `composer.lock` in git. Do not save `vendor/`, because `composer install` makes it again.

## Use a function from another folder

PHP does not look into your other files by itself. You must say which file you need. For functions, the word is `require_once`.

### The same folder

`money.php` holds the function. It only defines something, and prints nothing.

**`money.php`**

```php
<?php

declare(strict_types=1);

function priceText(int $cents): string
{
    return number_format($cents / 100, 2) . ' EUR';
}
```

`receipt.php` uses it.

**`receipt.php`**

```php
<?php

declare(strict_types=1);

require_once __DIR__ . '/money.php';

echo 'Bread: ', priceText(320), "\n";
```

`php receipt.php` shows:

```text
Bread: 3.20 EUR
```

This line connects the two files:

```php
require_once __DIR__ . '/money.php';
```

| Part | Meaning |
|---|---|
| `require_once` | Load that file now, but only the first time. If it is missing, stop |
| `__DIR__` | The full path of the folder that **this** file is in. Two underscores on each side |
| `.` | Joins the two pieces of text |
| `'/money.php'` | The way from this folder to the file. It starts with `/` because `__DIR__` does not end with one |

You do not export anything. After `require_once`, every function in that file can be used. Its name must be different from all your other function names.

### A folder below

**`helpers/discount.php`**

```php
<?php

declare(strict_types=1);

function withDiscount(int $cents, int $percent): int
{
    return $cents - intdiv($cents * $percent, 100);
}
```

**`sale.php`**

```php
<?php

declare(strict_types=1);

require_once __DIR__ . '/money.php';
require_once __DIR__ . '/helpers/discount.php';

echo 'Bread today: ', priceText(withDiscount(320, 25)), "\n";
```

`php sale.php` shows:

```text
Bread today: 2.40 EUR
```

To go down into a folder, write its name and a `/`.

### A folder above

**`reports/today.php`**

```php
<?php

declare(strict_types=1);

require_once __DIR__ . '/../money.php';
require_once __DIR__ . '/../helpers/discount.php';

$sales = [320, 150, 499];

echo 'Sold today: ', priceText(array_sum($sales)), "\n";
echo 'With 10% off: ', priceText(withDiscount(array_sum($sales), 10)), "\n";
```

`php reports/today.php` shows:

```text
Sold today: 9.69 EUR
With 10% off: 8.73 EUR
```

`..` means "one folder up". From `reports/`, `/../money.php` goes up to `shop/` and finds `money.php`. `/../helpers/discount.php` goes up and then down into `helpers/`. For two folders up, write `/../../`.

### Mistakes with `require_once`

**The path is wrong.** Here `helpers/` was forgotten:

```text
Warning: require_once(): Failed to open stream: No such file or directory in /shop/sale.php on line 6
Fatal error: Uncaught Error: Failed opening required '/shop/discount.php' (include_path='.:') in /shop/sale.php:6
```

PHP shows the full path it tried. Compare it with your real folders, letter by letter.

**`__DIR__` is missing.** `require_once '../money.php';` usually starts from the folder your terminal is in, not from the file. It works from one folder and fails from another. Always start with `__DIR__`.

**You forgot the line.** PHP does not know the function:

```text
Uncaught Error: Call to undefined function withDiscount()
```

**The same function twice.** `functions.php` also has a `priceText`, so loading both files stops with:

```text
Fatal error: Cannot redeclare function priceText() (previously declared in /shop/money.php:5) in /shop/functions.php on line 5
```

Keep each function in one file only.

## Use a class from another folder

A bigger project has many classes. Writing `require_once` for each one is a lot of work, so PHP projects let Composer find them. This is called autoloading: a class file is loaded when you first use the class.

It works because of one rule: **the name of the class says where its file is.**

| Full class name | File |
|---|---|
| `Shop\Product` | `src/Product.php` |
| `Shop\Price` | `src/Price.php` |
| `Shop\Checkout\Cart` | `src/Checkout/Cart.php` |

The part before the last `\` is the namespace. It is like a folder for names, so your `Cart` and someone else's `Cart` do not clash.

You write the rule in `composer.json`:

**`composer.json`**

```json
{
    "require": {
        "php": "^8.4",
        "league/csv": "^9.31"
    },
    "require-dev": {
        "phpunit/phpunit": "^13.5"
    },
    "autoload": {
        "psr-4": {
            "Shop\\": "src/"
        }
    }
}
```

`"Shop\\": "src/"` says: names that start with `Shop\` are in `src/`. JSON needs `\\` for one `\`. PSR-4 is the name of this rule. The packages under `require` and `require-dev` are used later on this page.

Now run this once inside `shop`:

```sh
composer install
```

It makes the folder `vendor/` with a file `vendor/autoload.php`. That file knows how to find your classes.

**`src/Product.php`**

```php
<?php

declare(strict_types=1);

namespace Shop;

final class Product
{
    public function __construct(
        public readonly string $name,
        public readonly int $cents,
    ) {
    }
}
```

**`src/Price.php`**

```php
<?php

declare(strict_types=1);

namespace Shop;

final class Price
{
    public static function text(int $cents): string
    {
        return number_format($cents / 100, 2) . ' EUR';
    }
}
```

`static` means you can use it without making an object: `Price::text(320)`. `final` means no other class can extend this one.

**`src/Checkout/Cart.php`**

```php
<?php

declare(strict_types=1);

namespace Shop\Checkout;

use InvalidArgumentException;
use Shop\Product;

final class Cart
{
    private array $lines = [];

    public function add(Product $product, int $amount): void
    {
        if ($amount < 1) {
            throw new InvalidArgumentException("The amount must be 1 or more, not $amount");
        }

        $this->lines[] = ['product' => $product, 'amount' => $amount];
    }

    public function lines(): array
    {
        return $this->lines;
    }

    public function totalCents(): int
    {
        $total = 0;

        foreach ($this->lines as $line) {
            $total += $line['product']->cents * $line['amount'];
        }

        return $total;
    }
}
```

**`main.php`**

```php
<?php

declare(strict_types=1);

use Shop\Checkout\Cart;
use Shop\Price;
use Shop\Product;

require_once __DIR__ . '/vendor/autoload.php';

$cart = new Cart();
$cart->add(new Product('Bread', 320), 2);
$cart->add(new Product('Milk', 150), 1);

foreach ($cart->lines() as $line) {
    echo $line['amount'], ' x ', $line['product']->name, "\n";
}

echo 'Total: ', Price::text($cart->totalCents()), "\n";
```

`php main.php` shows:

```text
2 x Bread
1 x Milk
Total: 7.90 EUR
```

Two lines connect the files. The first one is needed once, in the file you start:

```php
require_once __DIR__ . '/vendor/autoload.php';
```

The second one is needed in every file that uses the class:

```php
use Shop\Checkout\Cart;
```

| Part | Meaning |
|---|---|
| `use` | From here on, the short name `Cart` means this class. It does not load the file yet |
| `Shop` | The start of the name. `composer.json` says it is `src/` |
| `\Checkout` | The folder `Checkout` in `src/` |
| `\Cart` | The class `Cart`, in the file `Cart.php` |

`Cart.php` uses the class `Product` from the folder above it. The line is still `use Shop\Product;`. With `use`, you write the full name from the start, never `..`.

### What other files may use

| Word | Who may use it |
|---|---|
| `public` | Every file |
| `protected` | This class and classes that extend it |
| `private` | This class only |

If you leave the word out in front of a function, it is `public`.

### Mistakes with classes

**You forgot `use`.** Without `use Shop\Product;` in `main.php`, PHP looks for a class with no namespace:

```text
Uncaught Error: Class "Product" not found
```

**You forgot `use` inside a namespace.** Without `use InvalidArgumentException;` in `Cart.php`, PHP looks in the namespace of the file. You only notice it when that line runs, here with an amount of 0:

```text
Uncaught Error: Class "Shop\Checkout\InvalidArgumentException" not found
```

**The folder or file name does not match.** If the folder is `src/checkout/` with a small `c`, you see:

```text
Uncaught Error: Class "Shop\Checkout\Cart" not found
```

Windows and most Macs do not care about big and small letters in file names, so it can work there and fail on a Linux server. Make them exactly the same as the class name.

**You changed `autoload` in `composer.json`.** Run `composer dump-autoload`, or Composer keeps using the old rule.

**You used something private.** `$cart->lines` without `()` asks for the private value:

```text
Uncaught Error: Cannot access private property Shop\Checkout\Cart::$lines
```

Use the public function `lines()` instead.

This rule finds classes only, not plain functions. For functions, keep `require_once`, or make them `static` functions in a class, as in `Price`.

## Use a package someone else made

Packages are listed at `packagist.org`. This command adds one to `composer.json` and downloads it to `vendor/`:

```sh
composer require league/csv
```

You already have this one from `composer install`. It writes CSV, a simple table format that spreadsheets can open.

**`export.php`**

```php
<?php

declare(strict_types=1);

use League\Csv\Writer;
use Shop\Price;
use Shop\Product;

require_once __DIR__ . '/vendor/autoload.php';

$products = [new Product('Bread', 320), new Product('Tea, green', 275)];

$csv = Writer::fromString();
$csv->insertOne(['name', 'price']);

foreach ($products as $product) {
    $csv->insertOne([$product->name, Price::text($product->cents)]);
}

echo $csv->toString();
```

`php export.php` shows:

```text
name,price
Bread,"3.20 EUR"
"Tea, green","2.75 EUR"
```

The package put quotes around `Tea, green`, because the comma would look like a new column.

The class name `League\Csv\Writer` is not always the same as the package name `league/csv`. The documentation of the package shows the right `use` line. If `vendor/` is missing, you see this:

```text
Fatal error: Uncaught Error: Failed opening required '/shop/vendor/autoload.php' (include_path='.:')
```

Run `composer install`.

## Errors

When something is wrong, code can throw an exception. It stops the current work. You can catch it and do something useful.

**`errors.php`**

```php
<?php

declare(strict_types=1);

use Shop\Checkout\Cart;
use Shop\Product;

require_once __DIR__ . '/vendor/autoload.php';

$cart = new Cart();

try {
    $cart->add(new Product('Bread', 320), 0);
} catch (InvalidArgumentException $error) {
    echo 'Not added: ', $error->getMessage(), "\n";
}

echo "The shop is still open\n";
```

`php errors.php` shows:

```text
Not added: The amount must be 1 or more, not 0
The shop is still open
```

- **`try`** holds the lines that may fail.
- **`catch`** runs only when that kind of exception was thrown.
- **`getMessage()`** gives the text that was written after `throw new`.

Catch only what you can handle. If nobody catches it, PHP stops and tells you everything:

```text
Fatal error: Uncaught InvalidArgumentException: The amount must be 1 or more, not 0 in /shop/src/Checkout/Cart.php:17
Stack trace:
#0 /shop/errors.php(12): Shop\Checkout\Cart->add(Object(Shop\Product), 0)
#1 {main}
  thrown in /shop/src/Checkout/Cart.php on line 17
```

Read it like this:

1. **`InvalidArgumentException`** is the kind of problem, and the text after it says what is wrong.
2. **`Cart.php`** and the number after it say where it was noticed: file and line.
3. **`#0 ...`** is who called that code. The mistake is often there.

Your terminal may show the message twice, once starting with `PHP Fatal error`. It is the same error, once for the screen and once for the log.

## Waiting for slow things

PHP does one thing after the other. When it reads a file or asks another website, it waits for the answer before it runs the next line. You need no special word for that.

**`slow.php`**

```php
<?php

declare(strict_types=1);

function askSupplier(string $name): string
{
    usleep(300_000);

    return "$name is ready";
}

$start = microtime(true);

echo askSupplier('Bread'), "\n";
echo askSupplier('Milk'), "\n";

echo 'Seconds: ', round(microtime(true) - $start, 1), "\n";
```

`usleep(300_000)` waits 300,000 millionths of a second, so 0.3 seconds. It stands for a slow website. `php slow.php` shows:

```text
Bread is ready
Milk is ready
Seconds: 0.6
```

Two waits of 0.3 seconds take 0.6 seconds. On a live website, other visitors do not have to wait for this one, because the web server runs several copies of PHP side by side. Still, always set a time limit when you ask another website. [Call a web API](php-real-things.md#call-a-web-api) shows how.

## Write a test

A test is code that checks your code. PHPUnit runs tests. It is already in your `composer.json` under `require-dev`, which means it is only for you and not for the live site.

**`tests/CartTest.php`**

```php
<?php

declare(strict_types=1);

use PHPUnit\Framework\TestCase;
use Shop\Checkout\Cart;
use Shop\Product;

final class CartTest extends TestCase
{
    public function test_it_adds_up_the_total(): void
    {
        $cart = new Cart();
        $cart->add(new Product('Bread', 320), 2);
        $cart->add(new Product('Milk', 150), 1);

        $this->assertSame(790, $cart->totalCents());
    }

    public function test_it_refuses_zero_items(): void
    {
        $this->expectException(InvalidArgumentException::class);

        (new Cart())->add(new Product('Bread', 320), 0);
    }
}
```

Run all tests in the folder `tests/`:

```sh
php vendor/bin/phpunit --bootstrap vendor/autoload.php tests
```

When they pass:

```text
PHPUnit 13.5.5 by Sebastian Bergmann and contributors.

Runtime:       PHP 8.6.1

..                                                                  2 / 2 (100%)

Time: 00:00.001, Memory: 22.00 MB

OK (2 tests, 2 assertions)
```

Each dot is one test that passed. Now change `790` to `800` and run it again. It fails and shows both numbers:

```text
There was 1 failure:

1) CartTest::test_it_adds_up_the_total
Failed asserting that 790 is identical to 800.

/shop/tests/CartTest.php:17

FAILURES!
Tests: 2, Assertions: 2, Failures: 1.
```

- The file name ends in `Test.php`, and each function name starts with `test`.
- `assertSame(expected, actual)` passes when both are the same value and type.
- `extends TestCase` gives your class all the checks that come with PHPUnit.

## Try it yourself

Write each one yourself first. The [answers](#answers) are at the end.

**1. Cheap things.** Make `cheap.php`. Start with `$prices = ['Bread' => 320, 'Milk' => 150, 'Eggs' => 499];` and print only what costs less than 350 cents. Check: `php cheap.php` shows exactly

```text
Bread: 320
Milk: 150
```

**2. A function from another folder.** Make `helpers/greeting.php` with a function `greeting(string $name): string`. Use it in `reports/hello.php`. Check: `php reports/hello.php` shows

```text
Good morning, Lan
```

**3. A class in the right folder.** Make a class `Shop\Stock\Crate`. You make one with a number of items, `new Crate(5)`. `take(int $amount)` takes some out, and `left()` says how many are left. When someone takes more than there are, throw an `InvalidArgumentException` with a clear message. Check: put this in `crate.php`:

**`crate.php`**

```php
<?php

declare(strict_types=1);

use Shop\Stock\Crate;

require_once __DIR__ . '/vendor/autoload.php';

$crate = new Crate(5);
$crate->take(2);

echo 'Left: ', $crate->left(), "\n";
```

`php crate.php` must show:

```text
Left: 3
```

**4. A test for your class.** Make `tests/CrateTest.php` with two tests: one for taking 2 of 5, one for taking 6 of 5. Check: PHPUnit now says

```text
OK (4 tests, 4 assertions)
```

## If it does not work

| You see | Do this |
|---|---|
| `php: command not found`, or "is not recognized" on Windows | PHP is not installed, or its folder is not in your `PATH`. Open a new terminal after installing |
| `Could not open input file: hello.php` | Your terminal is in the wrong folder. Go to `shop` with `cd` |
| The code itself is printed | `<?php` is missing at the top |
| `syntax error, unexpected token "echo"` | Look at the end of the line **above** the one it names. A `;` is often missing |
| `Undefined variable $x` | The name is spelled differently, or the variable is outside the function |
| `Undefined array key "Tea"` | That key is not in the array. Check the spelling or use `??` |
| `Failed to open stream: No such file or directory` | The path after `require_once` is wrong. See [Mistakes with require_once](#mistakes-with-require_once) |
| `Call to undefined function` | The file with the function is not loaded, or the name is wrong |
| `Class "..." not found` | See [Mistakes with classes](#mistakes-with-classes) |
| `Call to a member function add() on null` | The variable before `->` is empty. Check where it gets its value |
| `strict_types declaration must be the very first statement in the script` | Put `declare(strict_types=1);` right after `<?php` |

## Answers

**1.**

**`cheap.php`**

```php
<?php

$prices = ['Bread' => 320, 'Milk' => 150, 'Eggs' => 499];

foreach ($prices as $name => $cents) {
    if ($cents < 350) {
        echo "$name: $cents\n";
    }
}
```

**2.** `reports/` and `helpers/` are next to each other, so go up first.

**`helpers/greeting.php`**

```php
<?php

declare(strict_types=1);

function greeting(string $name): string
{
    return "Good morning, $name";
}
```

**`reports/hello.php`**

```php
<?php

declare(strict_types=1);

require_once __DIR__ . '/../helpers/greeting.php';

echo greeting('Lan'), "\n";
```

**3.** The name `Shop\Stock\Crate` means the file is `src/Stock/Crate.php`.

**`src/Stock/Crate.php`**

```php
<?php

declare(strict_types=1);

namespace Shop\Stock;

use InvalidArgumentException;

final class Crate
{
    public function __construct(private int $items)
    {
    }

    public function take(int $amount): void
    {
        if ($amount < 1 || $amount > $this->items) {
            throw new InvalidArgumentException("Cannot take $amount, there are $this->items");
        }

        $this->items -= $amount;
    }

    public function left(): int
    {
        return $this->items;
    }
}
```

**4.**

**`tests/CrateTest.php`**

```php
<?php

declare(strict_types=1);

use PHPUnit\Framework\TestCase;
use Shop\Stock\Crate;

final class CrateTest extends TestCase
{
    public function test_it_counts_what_is_left(): void
    {
        $crate = new Crate(5);
        $crate->take(2);

        $this->assertSame(3, $crate->left());
    }

    public function test_it_cannot_give_more_than_it_has(): void
    {
        $this->expectException(InvalidArgumentException::class);

        (new Crate(5))->take(6);
    }
}
```

## Next

- [PHP with real things: camera, files and more](php-real-things.md)
- [PHP app structure, stack and publishing](../languages/php.md)
