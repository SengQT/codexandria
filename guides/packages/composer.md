# Composer packages for PHP: Laravel, Guzzle and what else to use

A package is code someone else wrote that you can use in your app. Composer installs them for PHP. Get it from getcomposer.org. This page says how to install packages, which one is useful for what, and how the main ones look in code.

**Just starting?** You need `laravel/laravel`. The rest of this page is for looking things up later.

The examples on this page were run on Linux in December 2026.

## Install a package

Run these in your project folder. Installing needs internet.

| You want to | Command |
|---|---|
| Add a package | `composer require guzzlehttp/guzzle` |
| Add a tool you only need while you build | `composer require --dev phpunit/phpunit` |
| Install everything the project lists | `composer install` |
| Remove a package | `composer remove guzzlehttp/guzzle` |
| See which are old | `composer outdated` |
| Update within the allowed versions. `^7.9` allows 7.10 but not 8 | `composer update` |
| Look for known security problems | `composer audit` |

In plain PHP, load the packages at the top of your first file. Laravel does this for you:

```php
require __DIR__ . '/vendor/autoload.php';
```

`composer.json` lists the packages. `composer.lock` has the exact versions. Save both in git, but not the folder `vendor/`.

## Which package for what

### Websites

| Package | Useful for | Skip it when |
|---|---|---|
| `laravel/laravel` | A website with logins, email and saved data | You have one or two simple pages |
| `symfony/skeleton` | The same job, in smaller parts you choose | You are new. Laravel is easier to start |
| `slim/slim` | A small API | You also need logins and email. Use Laravel |
| `twig/twig` | HTML pages with gaps to fill in, in plain PHP | You use Laravel, which has Blade |

WordPress, for blogs and shops, is a program of its own and not a package.

### More for Laravel

| Package | Useful for | Skip it when |
|---|---|---|
| `livewire/livewire` | Pages that change without much JavaScript | The page only shows text |
| `filament/filament` | An admin page | You have no admin |
| `laravel/socialite` | Login with Google or GitHub | Email and password are enough |
| `laravel/sanctum` | Login for a phone app or an API | People only use the website |
| `spatie/laravel-permission` | Roles, such as admin and editor | You only have one admin |
| `barryvdh/laravel-debugbar` | Seeing slow database calls while you build. Use `--dev` | The site is online |

### Files, web and email

| Package | Useful for | Skip it when |
|---|---|---|
| `guzzlehttp/guzzle` | Calling an API | You use Laravel. Its `Http` already uses Guzzle |
| `symfony/mailer` | Sending email from plain PHP | You use Laravel, which has it |
| `league/csv` | CSV files | You read a simple file. `fgetcsv` is built in |
| `phpoffice/phpspreadsheet` | Excel files | The file is CSV |
| `intervention/image` | Making images smaller | You never change images |
| `dompdf/dompdf` | Making a PDF from HTML | People can print the page |
| `nesbot/carbon` | Easier dates | `DateTimeImmutable` is enough |
| `vlucas/phpdotenv` | Reading a `.env` file. Keep that file out of git | You use Laravel, which does it |

### Checking your code

| Package | Useful for |
|---|---|
| `phpunit/phpunit` | Tests |
| `pestphp/pest` | Tests that are shorter to write. It uses PHPUnit |
| `phpstan/phpstan` | Finding mistakes without running the code |
| `laravel/pint` | Tidying how the code looks |

### Already in PHP

| You need | Use |
|---|---|
| Safe passwords | `password_hash` and `password_verify` |
| JSON | `json_encode` and `json_decode` |
| A database | `PDO` |
| Dates | `DateTimeImmutable` |

Never join text from people into SQL. Pass it as a separate value, as [add a database](../add-a-database.md) shows.

## Laravel

```sh
composer create-project laravel/laravel plants
cd plants
php artisan make:model Plant --migration
```

In the new file in `database/migrations/`, add this line under `$table->id();`:

```php
$table->string('name');
```

Then run `php artisan migrate`. `app/Models/Plant.php` says which columns a form may fill in:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Plant extends Model
{
    protected $fillable = ['name'];
}
```

`routes/web.php` connects web addresses to code:

```php
<?php

use App\Models\Plant;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/plants', fn () => view('plants', ['plants' => Plant::all()]));

Route::post('/plants', function (Request $request) {
    Plant::create($request->validate(['name' => ['required', 'string', 'max:100']]));

    return redirect('/plants');
});
```

`resources/views/plants.blade.php` is the page:

```blade
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Plants</title>
  </head>
  <body>
    <h1>Plants</h1>
    <ul>
      @foreach ($plants as $plant)
        <li>{{ $plant->name }}</li>
      @endforeach
    </ul>
    <form method="post" action="/plants">
      @csrf
      <label>Name <input name="name" maxlength="100" required></label>
      @error('name')
        <p role="alert">{{ $message }}</p>
      @enderror
      <button>Add</button>
    </form>
  </body>
</html>
```

Start it with `php artisan serve` and open `/plants`.

- `validate` sends people back to the form when the name is missing or too long, and `@error` shows why.
- `{{ }}` makes the text safe to show.
- `@csrf` stops other websites from sending your form.

**Not like this:** `{!! $plant->name !!}`. It shows text as HTML, so someone can put a script in the name.

## Guzzle

```sh
composer require guzzlehttp/guzzle
```

```php
<?php

require __DIR__ . '/vendor/autoload.php';

$client = new GuzzleHttp\Client(['timeout' => 10]);
$response = $client->get('https://api.github.com/repos/laravel/laravel');
$repo = json_decode((string) $response->getBody(), true, flags: JSON_THROW_ON_ERROR);
echo $repo['full_name'], PHP_EOL;
```

It stops after 10 seconds without an answer, and gives an error if the website says no, such as 404.

## league/csv

```sh
composer require league/csv
```

With this in `plants.csv`:

```
name,days
Basil,2
"Mint, green",3
```

```php
<?php

require __DIR__ . '/vendor/autoload.php';

$csv = League\Csv\Reader::from(__DIR__ . '/plants.csv');
$csv->setHeaderOffset(0);
foreach ($csv->getRecords() as $plant) {
    echo "{$plant['name']}: every {$plant['days']} days", PHP_EOL;
}
```

`setHeaderOffset(0)` says that the names of the columns are in the first line.

## PHPUnit

```sh
composer require --dev phpunit/phpunit
```

Put this in `tests/PriceTest.php` and run `vendor/bin/phpunit tests`:

```php
<?php

use PHPUnit\Framework\TestCase;

final class PriceTest extends TestCase
{
    public function test_adds_prices(): void
    {
        $this->assertSame(5, array_sum([2, 3]));
    }
}
```

In a real test, call your own function in place of `array_sum`.

## Before you install

- Laravel already has email, queues, file storage and login checks. Look there first.
- Check the owner and the spelling on packagist.org. Fake packages use names that look almost right.

## If it does not work

| You see | Try |
|---|---|
| `Uncaught Error: Class "GuzzleHttp\Client" not found` | Add the `vendor/autoload.php` line at the top of the file, and run `composer install` |

## Next

- [Build and publish a PHP app](../languages/php.md).
- [Login](../build/login.md).
