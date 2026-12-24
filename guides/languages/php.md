# PHP app structure, stack and publishing

This page shows how to build an app in PHP, from an empty folder to a live website. The example is a web app made with Laravel, and you will see how it is structured. [Which package to use for what](../packages/composer.md). [Pick another language](../structure-a-web-app.md#pick-a-language)

## What you can make

| You want to make | Recommended stack | What you need | Where to publish |
|---|---|---|---|
| A web app or online shop | Laravel, Blade, Tailwind CSS and a database | PHP 8.3 or newer, Composer, Node.js, a GitHub account | [Laravel Cloud](#publish-it): from $5 a month |
| A WordPress plugin | PHP and WordPress | A WordPress site on your computer, a WordPress.org account with two-factor login | [WordPress.org](#a-wordpress-plugin): free |
| A package for other PHP developers | PHP, Composer and PHPUnit | PHP, Composer, a public GitHub project, a Packagist account | [Packagist](#a-package): free |

## Recommended stack

For a web app: **Hover over a name** to see what you write with it.

- [Laravel](#recommended-stack "Write: web addresses, login, forms and saving data. Files: .php."): it includes most things a web app needs.
- [Blade](#recommended-stack "Write: HTML pages with values from PHP in them. Files: .blade.php."): it comes with Laravel and is close to plain HTML.
- [Tailwind CSS](#recommended-stack "Write: how the page looks, with ready-made class names."): new Laravel projects are set up for it.
- [SQLite, then PostgreSQL](#recommended-stack "Stores: users, posts, orders and other data."): SQLite needs no setup on your computer. PostgreSQL suits a live site.
- [PHPUnit or Pest](#recommended-stack "Write: tests that check your code. Files: in tests/."): `php artisan test` runs either one.

## Folders

**Hover over a name** to see what it can contain. **Click it** to see an example.

- [`app/`](#app "Can contain: your PHP classes. Not here: HTML pages, images or passwords.")
  - [`app/Http/Controllers/`](#apphttpcontrollers "Can contain: classes that answer web requests. Not here: long HTML.")
  - [`app/Models/`](#appmodels "Can contain: classes for your data, such as User or Post. Not here: HTML or web addresses.")
- [`routes/web.php`](#routeswebphp "Can contain: which web address runs which code. Not here: long features.")
- [`resources/views/`](#resourcesviews "Can contain: Blade pages that make the HTML. Not here: database code.")
- [`database/migrations/`](#databasemigrations "Can contain: steps that create or change tables. Not here: the data itself, or passwords.")
- [`public/`](#public "Can contain: index.php, images, CSS and files anyone may download. Not here: passwords or private files.")
- [`tests/`](#tests "Can contain: code that checks your code. Not here: code the app needs to run.")
- [`vendor/`](#vendor "Can contain: packages that Composer installed. Not here: your own code; Composer can replace it.")
- [`.env`](#env "Can contain: passwords, keys and the database address. Not here: anything you put on GitHub.")
- [`composer.json`](#composerjson "Can contain: package names and versions. Not here: code, comments or passwords.")
- [`.gitignore`](../files/gitignore.md "Can contain: names of files git must skip, such as .env and vendor/. Not here: the secrets themselves. Click for examples.")

## What goes where

| Name | Can contain | Does not belong |
|---|---|---|
| `app/` | Your PHP classes | HTML pages, images or passwords |
| `app/Http/Controllers/` | Classes that answer web requests | Long HTML |
| `app/Models/` | Classes for your data, such as User or Post | HTML or web addresses |
| `routes/web.php` | Which web address runs which code | Long features |
| `resources/views/` | Blade pages that make the HTML | Database code |
| `database/migrations/` | Steps that create or change tables | The data itself, or passwords |
| `public/` | `index.php`, images, CSS and files anyone may download | Passwords or private files |
| `tests/` | Code that checks your code | Code the app needs to run |
| `vendor/` | Packages that Composer installed | Your own code; Composer can replace it |
| `.env` | Passwords, keys and the database address | Anything you put on GitHub |
| `composer.json` | Package names and versions | Code, comments or passwords |
| `.gitignore` | Names of files git must skip, such as `.env` and `vendor/` | The secrets themselves |

## Examples

These examples fit together. They make a page at `/posts` that shows posts and saves new ones.

### `app/`

Your PHP classes. Laravel finds a class by its folder and name, so `App\Models\Post` must be in `app/Models/Post.php`.

- `app/Http/Controllers/PostController.php` answers requests about posts.
- `app/Models/Post.php` is one post.
- `app/Services/Weather.php` could ask another website for data.

**Not like this:** `app/home.html`. Pages go in `resources/views/`.

### `app/Http/Controllers/`

A controller takes a request, asks for data and picks the answer. Make one with `php artisan make:controller PostController`.

`app/Http/Controllers/PostController.php`:

```php
<?php

namespace App\Http\Controllers;

use App\Models\Post;
use Illuminate\Http\Request;

class PostController extends Controller
{
    public function index()
    {
        return view('posts.index', ['posts' => Post::latest()->get()]);
    }

    public function store(Request $request)
    {
        $data = $request->validate(['title' => 'required|string|max:100']);
        Post::create($data);

        return redirect('/posts');
    }
}
```

**Not like this:** `echo '<h1>Posts</h1>';` in a controller. HTML goes in `resources/views/`.

### `app/Models/`

A model is one kind of data. `Post` uses the table `posts`. Make both with `php artisan make:model Post -m`.

`app/Models/Post.php`:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Post extends Model
{
    protected $fillable = ['title'];
}
```

`$fillable` lists what a form may fill in.

**Not like this:** `protected $guarded = [];` together with `Post::create($request->all())`. A visitor could then fill in any column, such as an owner or a price.

### `routes/web.php`

The list of web addresses.

```php
<?php

use App\Http\Controllers\PostController;
use Illuminate\Support\Facades\Route;

Route::get('/', fn () => view('welcome'));
Route::get('/posts', [PostController::class, 'index']);
Route::post('/posts', [PostController::class, 'store']);
```

`get` shows something. `post` sends something. As written, anyone can add a post. When you have logins, add `->middleware('auth')` to the last line.

**Not like this:** twenty lines of work inside a route. Put them in a controller.

### `resources/views/`

Blade pages. The name `posts.index` means `resources/views/posts/index.blade.php`.

```blade
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Posts</title>
</head>
<body>
  <h1>Posts</h1>
  @foreach ($posts as $post)
    <p>{{ $post->title }}</p>
  @endforeach

  <form method="post" action="/posts">
    @csrf
    <label>Title <input name="title" required maxlength="100"></label>
    <button>Save</button>
  </form>
</body>
</html>
```

`{{ }}` shows text safely. `@csrf` proves that the form came from your site.

**Not like this:** `{!! $post->title !!}`. It lets a visitor's text run as code on your page. Use `{{ }}`.

### `database/migrations/`

One file for each change to the tables. Laravel puts the date in the name, such as `2026_12_24_100000_create_posts_table.php`, because the order matters.

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('posts', function (Blueprint $table) {
            $table->id();
            $table->string('title', 100);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('posts');
    }
};
```

Run it with `php artisan migrate`.

**Not like this:** changing a migration that already ran on the live site. It will not run again. Make a new one, such as `php artisan make:migration add_body_to_posts_table`.

### `public/`

The only folder visitors can reach directly.

- `public/index.php` starts Laravel. Leave it alone.
- `public/images/cat.png` opens at `/images/cat.png`. In a page, write `{{ asset('images/cat.png') }}`.
- `public/build/` is made by `npm run build`.

**Not like this:** `public/backup.sql`. Anyone could download your data.

### `tests/`

Code that checks your code.

`tests/Feature/PostTest.php`:

```php
<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PostTest extends TestCase
{
    use RefreshDatabase;

    public function test_a_post_needs_a_title(): void
    {
        $this->post('/posts', ['title' => ''])->assertSessionHasErrors('title');
    }

    public function test_a_post_is_saved(): void
    {
        $this->post('/posts', ['title' => 'Hello'])->assertRedirect('/posts');
        $this->assertDatabaseHas('posts', ['title' => 'Hello']);
    }
}
```

Run them with `php artisan test`.

**Not like this:** a test that uses the live database. `RefreshDatabase` empties the tables, so use a separate test database. New Laravel apps set one up in `phpunit.xml`.

### `vendor/`

Composer makes this folder from `composer.json` and `composer.lock`. Do not save it in git. If it is missing or broken, delete it and run:

```sh
composer install
```

**Not like this:** fixing a bug inside `vendor/`. The next install removes your fix. Change your own code or update the package.

### `.env`

Settings that differ on each computer, one `NAME=value` on each line.

```
APP_NAME="My app"
APP_DEBUG=true
DB_CONNECTION=sqlite
WEATHER_KEY=your-key-here
```

- No spaces around `=`.
- Use quotes when the value has a space.
- On the live site, set `APP_DEBUG=false`.

Read it once, in `config/services.php`:

```php
'weather' => ['key' => env('WEATHER_KEY')],
```

Then use `config('services.weather.key')` in your code. Laravel's `.gitignore` already lists `.env`. Share `.env.example` with the same names and no real values.

**Not like this:** `env('WEATHER_KEY')` in a controller. After `php artisan config:cache` on the live site, it gives nothing. Use `config()`.

### `composer.json`

The packages your app needs. The easy way to add one is a command:

```sh
composer require laravel/socialite
composer require --dev barryvdh/laravel-debugbar
```

`--dev` means only for your computer. By hand, add a line and then run `composer update laravel/socialite`:

```json
{
  "require": {
    "php": "^8.3",
    "laravel/framework": "^13.0",
    "laravel/socialite": "^5.33"
  },
  "require-dev": {
    "barryvdh/laravel-debugbar": "^4.4"
  }
}
```

This shows only the package part of the file. Put a comma after every line except the last one in a group. JSON has no comments.

| Sign | Means | Allows |
|---|---|---|
| `^5.33` | 5.33 or newer, but not 6 | 5.34, 5.99 |
| `~5.33.0` | Small fixes only | 5.33.1, not 5.34 |
| `5.33.0` | Exactly this one | 5.33.0 |
| `*` | Anything | Do not use it |

Save `composer.lock` in git too. It keeps the exact versions.

| You need | Package |
|---|---|
| Login with Google or GitHub | `laravel/socialite` |
| Login for a phone app or an API | `laravel/sanctum` |
| Pages that change without much JavaScript | `livewire/livewire` |
| Roles such as admin and editor | `spatie/laravel-permission` |
| Resizing images | `intervention/image` |
| Seeing slow database calls while you build | `barryvdh/laravel-debugbar`, with `--dev` |

**Not like this:** `"laravel/framework": "*"`. A big new version could break your app without warning.

## Rules and habits

These are the folders Laravel makes for you, and it expects most of them. Plain PHP has no fixed structure.

## Start it

1. Install PHP, Composer and the `laravel` command. The page at `laravel.com/docs/installation` has one command for each system.
2. Install Node.js from `nodejs.org`. It builds the CSS and JavaScript.
3. Open a new terminal and run:

```sh
laravel new myapp
cd myapp
npm install && npm run build
composer run dev
```

Open `http://localhost:8000`. Laravel makes a SQLite database for you, so you can save data right away.

To add a table and its class, run `php artisan make:model Post -m`, edit the new file in `database/migrations/`, then run `php artisan migrate`.

## Get it ready

```sh
php artisan test
npm run build
```

Keep secrets in `.env` on your computer. On the live site, type them into the host's settings page.

- [ ] The tests pass.
- [ ] `.env` is not on GitHub.
- [ ] The live site uses `APP_ENV=production` and `APP_DEBUG=false`. Debug pages can show secrets to visitors.
- [ ] Every form checks its input with `validate()`.
- [ ] Pages for logged-in users check who is asking.

## Publish it

### A web app on Laravel Cloud

The Starter plan was $5 a month plus usage, with $5 of usage included and the first month free (checked December 2026). See the current price at `laravel.com/cloud/pricing`.

1. Put the project on GitHub. Check that `.env` is not in it.
2. Make an account at `cloud.laravel.com` and choose **New application**.
3. Connect GitHub and pick your project.
4. Set the deploy command to `php artisan migrate --force`. It updates the tables each time you publish.
5. Run `php artisan key:generate --show` on your computer. Add the result in the site's settings as `APP_KEY`. Add your other secrets there too.
6. Add a MySQL or Postgres database on the same screen. Laravel Cloud fills in its address and password.
7. Click **Deploy**, then open the address it gives you.

A name such as `myapp.com` costs extra each year from a domain seller.

### A WordPress plugin

Publishing is free. A person reviews each new plugin.

1. Make a folder with a main `.php` file and a `readme.txt`. Use a licence that fits the GPL.
2. Run the **Plugin Check** plugin on your own site and fix every error.
3. Turn on two-factor login for your WordPress.org account. It is required.
4. Send a zip at `wordpress.org/plugins/developers/add/`.
5. After approval, upload the files with Subversion (SVN), the tool WordPress.org uses.

### A package

1. Add a `composer.json` with a name and description, then run `composer validate`.
2. Put the code in a public GitHub project and add a version tag, such as `v1.0.0`.
3. Log in at `packagist.org`, choose **Submit** and paste the project address.

## If it does not work

- **"Vite manifest not found":** run `npm install`, then `npm run build`.
- **"No application encryption key":** run `php artisan key:generate`. On a live site, set `APP_KEY`.
- **"No such table":** run `php artisan migrate`.
- **Error 500 on the live site:** read the logs on your host. Do not turn on `APP_DEBUG` there.
