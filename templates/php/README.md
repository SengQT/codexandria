# {{name}}

You need PHP 8.3 or newer and Composer.

## Start it

```sh
composer install
php -r "copy('.env.example', '.env');"
php artisan key:generate
php artisan serve
```

Open http://localhost:8000. To add an address, add a line in `routes/web.php`. The styles are in `public/style.css`, so you do not need Node.js.

Run the tests with `php artisan test`.
