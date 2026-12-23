# PHP app structure, stack and publishing

This page shows how to build an app in PHP, from an empty folder to a live website. The example is a web app made with Laravel, and you will see how it is structured. [Pick another language](../structure-a-web-app.md#pick-a-language)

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

**Hover over a name** to see what it can contain.

- [`app/`](#what-goes-where "Can contain: your PHP classes. Not here: HTML pages, images or passwords.")
  - [`app/Http/Controllers/`](#what-goes-where "Can contain: classes that answer web requests. Not here: long HTML.")
  - [`app/Models/`](#what-goes-where "Can contain: classes for your data, such as User or Post. Not here: HTML or web addresses.")
- [`routes/web.php`](#what-goes-where "Can contain: which web address runs which code. Not here: long features.")
- [`resources/views/`](#what-goes-where "Can contain: Blade pages that make the HTML. Not here: database code.")
- [`database/migrations/`](#what-goes-where "Can contain: steps that create or change tables. Not here: the data itself, or passwords.")
- [`public/`](#what-goes-where "Can contain: index.php, images, CSS and files anyone may download. Not here: passwords or private files.")
- [`tests/`](#what-goes-where "Can contain: code that checks your code. Not here: code the app needs to run.")
- [`vendor/`](#what-goes-where "Can contain: packages that Composer installed. Not here: your own code; Composer can replace it.")
- [`.env`](#what-goes-where "Can contain: passwords, keys and the database address. Not here: anything you put on GitHub.")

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
