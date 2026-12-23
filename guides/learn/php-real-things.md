# PHP with real things: camera, files and more

Six small projects. Each one is a folder of its own and works without the others. Read [Learn PHP](php.md) first if `require_once` and functions are new to you.

| You want to | Use | Section |
|---|---|---|
| Take a photo and keep it | The browser takes it, PHP checks and saves it | [Camera](#camera) |
| Let people send a file | `$_FILES` | [Upload a file](#upload-a-file) |
| Show a form and remember what people write | SQLite and PDO | [Save form data](#save-form-data) |
| Get data from another website | cURL | [Call a web API](#call-a-web-api) |
| Send an email | Symfony Mailer | [Send mail](#send-mail) |
| Make a command for the terminal | `$argv` | [Read arguments in the terminal](#read-arguments-in-the-terminal) |

## Before you start

You need PHP 8.4 or newer. This command lists the parts of PHP that are switched on:

```sh
php -m
```

Look for `curl`, `fileinfo`, `openssl` and `pdo_sqlite`. If one is not in the list:

- **Windows:** open `php.ini` in your PHP folder and remove the `;` in front of `extension=curl` and the others. If there is no `php.ini`, copy `php.ini-development` to that name first.
- **Linux:** install the missing part. On Ubuntu they are `php-curl` and `php-sqlite3`.

The projects were run with PHP 8.6 on Linux. They were not run on Windows, a Mac or a phone, and no real camera was used, only a test camera in a browser.

### Start and stop a web project

PHP has a small web server for your own computer:

```sh
php -d display_errors=0 -S localhost:8000 -t camera/public
```

| Part | Meaning |
|---|---|
| `-d display_errors=0` | Do not show error details to visitors. They still appear in your terminal |
| `-S localhost:8000` | Start a server that only your own computer can reach |
| `-t camera/public` | Visitors can open only what is in this folder |

Run it from the folder that contains `camera/`, and open `http://localhost:8000`. Stop it with `Ctrl+C`. It is only for building. On a live site a real web server does this job, and it must also show only the `public/` folder.

### What none of these pages has

There is no login. On your own computer that is fine. Before you put one online, add a login, or anyone can fill your disk and see what others sent.

## Camera

PHP runs on the server, so it cannot reach the visitor's camera. The browser takes the picture and PHP receives it.

1. The visitor clicks **Start camera**.
2. The browser asks whether this page may use the camera. Your code cannot skip or change that question.
3. After yes, the page shows live video. After no, it shows a message, and nothing else happens.
4. **Take photo** copies one picture from the video and sends it to the server.
5. PHP checks where the request came from, the size, and what the file really is.
6. PHP gives the picture a new name and saves it where browsers cannot open it directly.
7. The page asks `photo.php` for the picture and shows it.

### Where the camera files go

- [`camera/public/`](#the-camera-page "Can contain: files that a browser may open. Not here: saved photos or private files.")
  - [`index.php`](#the-camera-page "Can contain: the page. Not here: how photos are checked.")
  - [`camera.js`](#the-camera-script "Can contain: code that runs in the browser. Not here: secrets, because everyone can read it.")
  - [`upload.php`](#receive-and-show-the-photo "Can contain: receiving one photo. Not here: HTML.")
  - [`photo.php`](#receive-and-show-the-photo "Can contain: sending one photo to the browser. Not here: saving.")
- [`camera/src/`](#check-and-save-the-photo "Can contain: functions that the pages use. Not here: files a browser opens.")
- [`camera/storage/`](#check-and-save-the-photo "Can contain: the saved photos. Not here: code.")

### The camera page

**`camera/public/index.php`**

```php
<?php

declare(strict_types=1);

require_once __DIR__ . '/../src/photos.php';

?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Camera</title>
  <style>
    body { max-width: 40rem; margin: 2rem auto; padding: 0 1rem; font-family: system-ui, sans-serif; }
    video, img { width: 100%; }
  </style>
  <script type="module" src="camera.js"></script>
</head>
<body>
  <h1>Camera</h1>
  <button id="start" type="button">Start camera</button>
  <button id="take" type="button" disabled>Take photo</button>
  <button id="stop" type="button" disabled>Stop camera</button>
  <p id="message" role="status">The camera is off.</p>
  <video id="video" muted playsinline></video>
  <h2>Photos</h2>
  <div id="photos">
    <?php foreach (listPhotos() as $name): ?>
      <img src="photo.php?name=<?= htmlspecialchars($name) ?>" alt="Saved photo">
    <?php endforeach ?>
  </div>
</body>
</html>
```

The line with `require_once` connects two folders. `__DIR__` is `camera/public`, `/..` goes up to `camera`, and `/src/photos.php` goes down to the functions. After it, this page can use `listPhotos()`.

`<?= ... ?>` prints a value into the HTML. `htmlspecialchars()` turns signs such as `<` into harmless text. Use it around every value you print.

### The camera script

**`camera/public/camera.js`**

```js
const startButton = document.querySelector('#start')
const takeButton = document.querySelector('#take')
const stopButton = document.querySelector('#stop')
const message = document.querySelector('#message')
const video = document.querySelector('#video')
const photos = document.querySelector('#photos')

const reasons = {
  NotAllowedError: 'The camera is blocked. Allow it for this page in your browser, then try again.',
  NotFoundError: 'No camera was found. Connect one, then try again.',
  NotReadableError: 'The camera did not start. Close other apps that use it, then try again.',
}

function showButtons(cameraIsOn) {
  startButton.disabled = cameraIsOn
  takeButton.disabled = !cameraIsOn
  stopButton.disabled = !cameraIsOn
}

function takePicture() {
  const canvas = document.createElement('canvas')
  canvas.width = video.videoWidth
  canvas.height = video.videoHeight
  canvas.getContext('2d').drawImage(video, 0, 0)
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85))
}

startButton.addEventListener('click', async () => {
  startButton.disabled = true
  try {
    video.srcObject = await navigator.mediaDevices.getUserMedia({ video: true, audio: false })
    await video.play()
    showButtons(true)
    message.textContent = 'The camera is on.'
  } catch (error) {
    showButtons(false)
    message.textContent = reasons[error.name] ?? `The camera did not work: ${error.message}`
  }
})

takeButton.addEventListener('click', async () => {
  takeButton.disabled = true
  try {
    const form = new FormData()
    form.append('photo', await takePicture(), 'photo.jpg')
    const response = await fetch('upload.php', { method: 'POST', body: form })
    const answer = await response.text()
    if (!response.ok) throw new Error(answer)

    const image = document.createElement('img')
    image.src = `photo.php?name=${encodeURIComponent(answer)}`
    image.alt = 'Saved photo'
    photos.prepend(image)
    message.textContent = 'The photo is saved.'
  } catch (error) {
    message.textContent = `Not saved: ${error.message}`
  }
  takeButton.disabled = !video.srcObject
})

stopButton.addEventListener('click', () => {
  video.srcObject.getTracks().forEach((track) => track.stop())
  video.srcObject = null
  showButtons(false)
  message.textContent = 'The camera is off.'
})

if (!navigator.mediaDevices) {
  startButton.disabled = true
  message.textContent = 'The camera needs a page with https, or localhost.'
}
```

- `getUserMedia` makes the browser ask for the camera. `audio: false` means it does not ask for the microphone.
- `takePicture` draws one picture on a canvas, a drawing area nobody sees, and makes a JPEG file from it.
- `FormData` sends the file the same way a form does. `'photo'` is the name PHP finds it under.
- `track.stop()` turns the camera off. Hiding the video does not. Closing the page also turns it off.

### Check and save the photo

**`camera/src/photos.php`**

```php
<?php

declare(strict_types=1);

const PHOTO_FOLDER = __DIR__ . '/../storage';
const PHOTO_MAX_BYTES = 2 * 1024 * 1024;
const PHOTO_ENDINGS = ['image/jpeg' => 'jpg', 'image/png' => 'png'];

function savePhoto(array $upload): string
{
    if ($upload['error'] === UPLOAD_ERR_INI_SIZE || $upload['size'] > PHOTO_MAX_BYTES) {
        throw new InvalidArgumentException('The photo is larger than 2 MB.');
    }

    if ($upload['error'] !== UPLOAD_ERR_OK) {
        throw new InvalidArgumentException('No photo arrived.');
    }

    $type = (new finfo(FILEINFO_MIME_TYPE))->file($upload['tmp_name']);

    if (!isset(PHOTO_ENDINGS[$type])) {
        throw new InvalidArgumentException('Send a JPEG or PNG photo.');
    }

    $name = bin2hex(random_bytes(16)) . '.' . PHOTO_ENDINGS[$type];

    if (!move_uploaded_file($upload['tmp_name'], PHOTO_FOLDER . '/' . $name)) {
        throw new RuntimeException('Could not write to the storage folder.');
    }

    return $name;
}

function photoPath(mixed $name): ?string
{
    if (!is_string($name) || !preg_match('/\A[0-9a-f]{32}\.(jpg|png)\z/', $name)) {
        return null;
    }

    $path = PHOTO_FOLDER . '/' . $name;

    return is_file($path) ? $path : null;
}

function listPhotos(): array
{
    $paths = glob(PHOTO_FOLDER . '/*');
    usort($paths, fn (string $a, string $b): int => filemtime($b) <=> filemtime($a));

    return array_map(basename(...), $paths);
}
```

Everything a visitor sends can be a trick, also when your own page made it. These lines protect you:

| Line | Protects against |
|---|---|
| `PHOTO_MAX_BYTES` | Huge files. PHP itself also has a limit, `upload_max_filesize`, which is 2 MB if you do not change it |
| `finfo` | A program with the name `cat.jpg`. It looks at the content of the file, not at its name |
| `random_bytes(16)` | Bad names. The visitor's file name is never used, so `../../index.php` does nothing |
| `PHOTO_FOLDER` | Running an uploaded file. The folder is outside `public/`, so no web address leads to it |
| `preg_match` in `photoPath` | Asking for other files. Only names that look like ours are allowed |

`finfo` checks how the file begins. Someone can still hide other data behind a real beginning. That is why `photo.php` below always tells the browser that this is a picture.

Photos need a folder. This small file makes sure that the folder exists and that git skips the photos in it:

**`camera/storage/.gitignore`**

```text
*
!.gitignore
```

**`camera/src/same_site.php`**

```php
<?php

declare(strict_types=1);

function stopOtherSites(): void
{
    if (($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '') !== 'same-origin') {
        http_response_code(403);
        exit('This request did not come from our own page.');
    }
}
```

Another website could make your visitor's browser send something to your page. This trick is called CSRF. Browsers say where a request comes from in the header `Sec-Fetch-Site`, and a web page cannot fake it. `same-origin` means your own page sent it. Everything else is stopped, also very old browsers that do not send the header.

Browsers send it only on `https` and on `localhost`. So a live site needs `https`, which the camera needs too.

### Receive and show the photo

**`camera/public/upload.php`**

```php
<?php

declare(strict_types=1);

require_once __DIR__ . '/../src/photos.php';
require_once __DIR__ . '/../src/same_site.php';

header('Content-Type: text/plain; charset=utf-8');
stopOtherSites();

try {
    $name = savePhoto($_FILES['photo'] ?? ['error' => UPLOAD_ERR_NO_FILE, 'size' => 0]);
    http_response_code(201);
    echo $name;
} catch (InvalidArgumentException $error) {
    http_response_code(400);
    echo $error->getMessage();
}
```

**`camera/public/photo.php`**

```php
<?php

declare(strict_types=1);

require_once __DIR__ . '/../src/photos.php';

$path = photoPath($_GET['name'] ?? null);

if ($path === null) {
    http_response_code(404);
    exit('No such photo.');
}

header('Content-Type: ' . (str_ends_with($path, '.png') ? 'image/png' : 'image/jpeg'));
header('X-Content-Type-Options: nosniff');
readfile($path);
```

`nosniff` tells the browser to believe the type you give and not to guess another one.

### Run and check the camera

```sh
php -d display_errors=0 -S localhost:8000 -t camera/public
```

- [ ] Open `http://localhost:8000`, click **Start camera** and allow it. The picture moves.
- [ ] Click **Take photo**. The photo appears under **Photos**, and a new file is in `camera/storage/`.
- [ ] Reload the page. The photo is still there.
- [ ] Click **Stop camera**. The light of the camera goes out.
- [ ] Reload, start again and say no. The page says that the camera is blocked.

Now send a fake picture. Keep the server running, open a second terminal and run this in Git Bash on Windows, or any terminal on Mac and Linux:

```sh
echo "I am not a photo" > fake.jpg
curl -H "Sec-Fetch-Site: same-origin" -F "photo=@fake.jpg" http://localhost:8000/upload.php
```

```text
Send a JPEG or PNG photo.
```

Without the `-H` part, the server answers:

```text
This request did not come from our own page.
```

`curl` can pretend to be your page, because it is not a browser. The header protects your visitors' browsers. It does not replace a login.

### When the camera or the upload does not work

| You see | Why | Fix |
|---|---|---|
| "The camera is blocked" | Someone said no before, and the browser remembers it | Click the sign next to the page address and allow the camera |
| "No camera was found" | There is none, or it is switched off | Connect it |
| "The camera did not start" | Often another app is using it | Close that app |
| "The camera needs a page with https" | You opened `http://` with an address that is not `localhost` | Use `localhost`, or put the site online with `https` |
| "No photo arrived" | The form sent no file, or not under the name `photo` | Check the name in `form.append('photo', ...)` |
| "Request Entity Too Large" | The request was bigger than `post_max_size`, which is 8 MB if you do not change it. PHP stops it before your code runs | Send a smaller file |
| `move_uploaded_file(...): Failed to open stream` in the terminal | `camera/storage/` is missing, or PHP may not write there | Make the folder, or change who may write to it |

- **Windows and Mac:** the system has its own switch for the camera, in the privacy settings. It must be on for your browser.
- **Phones:** a phone cannot open `localhost` on your computer. Put the site online with `https` first.

## Upload a file

A shop owner sends a price list from a spreadsheet, and the page shows it as a table. The file is CSV: one product on each line, with a comma between name and price.

1. The visitor picks a file and clicks **Upload**. The browser gives the page only the picked file. There is no question about permission.
2. PHP puts the upload in a temporary place and tells you about it in `$_FILES`.
3. Your code checks the size and every line.
4. Only a good file replaces the old list.

`src/prices.php` knows the rules for a price list. `public/index.php` has the form and the table. The list is saved in `storage/`, where no web address leads to it.

**`price-list/src/prices.php`**

```php
<?php

declare(strict_types=1);

const PRICE_FILE = __DIR__ . '/../storage/prices.csv';
const PRICE_MAX_BYTES = 100 * 1024;

function readPrices(string $path): array
{
    $text = preg_replace('/\A\x{FEFF}/u', '', file_get_contents($path));

    if ($text === null) {
        throw new InvalidArgumentException('Save the file as CSV with UTF-8 text.');
    }

    $lines = preg_split('/\R/', trim($text));

    if (array_shift($lines) !== 'name,price') {
        throw new InvalidArgumentException('The first line must be: name,price');
    }

    $prices = [];

    foreach ($lines as $index => $line) {
        $row = str_getcsv($line, escape: '');

        if (count($row) !== 2 || trim($row[0]) === '' || !preg_match('/\A\d{1,6}\.\d{2}\z/', $row[1])) {
            throw new InvalidArgumentException('Line ' . $index + 2 . ' must look like: Bread,3.20');
        }

        $prices[] = ['name' => $row[0], 'price' => $row[1]];
    }

    return $prices;
}

function savePrices(array $upload): void
{
    if ($upload['error'] === UPLOAD_ERR_INI_SIZE || $upload['size'] > PRICE_MAX_BYTES) {
        throw new InvalidArgumentException('The file is larger than 100 KB.');
    }

    if ($upload['error'] !== UPLOAD_ERR_OK) {
        throw new InvalidArgumentException('Pick a file first.');
    }

    readPrices($upload['tmp_name']);

    if (!move_uploaded_file($upload['tmp_name'], PRICE_FILE)) {
        throw new RuntimeException('Could not write to the storage folder.');
    }
}
```

- A CSV file has no special beginning, so `finfo` cannot prove what it is. Reading every line is the check.
- Some spreadsheets put an invisible sign, `\x{FEFF}`, at the start. The first line of `readPrices` removes it. It also gives `null` when the text is not UTF-8.
- `savePrices` runs `readPrices` only to check. If a line is wrong, it throws, and the old list stays.
- `PRICE_FILE` is a name you chose. The visitor's file name is not used.

**`price-list/src/same_site.php`**

```php
<?php

declare(strict_types=1);

function stopOtherSites(): void
{
    if (($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '') !== 'same-origin') {
        http_response_code(403);
        exit('This request did not come from our own page.');
    }
}
```

This is the same file as in the camera project. [Check and save the photo](#check-and-save-the-photo) explains it.

**`price-list/storage/.gitignore`**

```text
*
!.gitignore
```

**`price-list/public/index.php`**

```php
<?php

declare(strict_types=1);

require_once __DIR__ . '/../src/prices.php';
require_once __DIR__ . '/../src/same_site.php';

$message = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    stopOtherSites();

    try {
        savePrices($_FILES['prices'] ?? ['error' => UPLOAD_ERR_NO_FILE, 'size' => 0]);
        header('Location: /', true, 303);
        exit;
    } catch (InvalidArgumentException $error) {
        http_response_code(400);
        $message = $error->getMessage();
    }
}

$prices = is_file(PRICE_FILE) ? readPrices(PRICE_FILE) : [];

?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Prices</title>
</head>
<body>
  <h1>Prices</h1>
  <form method="post" enctype="multipart/form-data">
    <label>Price list (CSV) <input type="file" name="prices" accept=".csv" required></label>
    <button>Upload</button>
  </form>
  <p role="alert"><?= htmlspecialchars($message) ?></p>
  <table>
    <tr><th>Name</th><th>Price</th></tr>
    <?php foreach ($prices as $product): ?>
      <tr>
        <td><?= htmlspecialchars($product['name']) ?></td>
        <td><?= htmlspecialchars($product['price']) ?></td>
      </tr>
    <?php endforeach ?>
  </table>
</body>
</html>
```

- `enctype="multipart/form-data"` is needed for files. Without it, only the file name is sent.
- `accept=".csv"` only helps the visitor to find the file. It is not a check.
- After a good upload, `Location: /` with number 303 sends the browser to the page again. A reload then does not send the file twice.

### Run and check the upload

Make a file `prices.csv`:

```text
name,price
Bread,3.20
"Tea, green",2.75
```

```sh
php -d display_errors=0 -S localhost:8000 -t price-list/public
```

- [ ] Upload `prices.csv`. The table shows two products.
- [ ] Change `3.20` to `cheap` and upload again. You see "Line 2 must look like: Bread,3.20", and the old table is still there.
- [ ] Use `<b>Bread</b>` as a name. The page shows those letters and no bold text.

| You see | Fix |
|---|---|
| "The first line must be: name,price" | Your spreadsheet may use `;` between columns. Choose the comma when you save, or change it in a text editor |
| "Save the file as CSV with UTF-8 text" | Choose the CSV type that says UTF-8. An `.xlsx` file is not CSV |
| "Pick a file first" after you picked one | Check `enctype`, and that `name="prices"` is the same word as in `$_FILES['prices']` |

To start over, stop the server and delete `price-list/storage/prices.csv`.

## Save form data

A guest book. People write a name and a message, and everyone sees the list. SQLite is a database in one file. It comes with PHP, and there is no extra program to start.

- `src/database.php` opens the database and makes the table.
- `src/messages.php` adds and reads messages. Only this file contains SQL, the language of databases.
- `public/index.php` is the page.
- `storage/` gets the database file. It is not in `public/`, or anyone could download it.

**`guestbook/src/database.php`**

```php
<?php

declare(strict_types=1);

function openDatabase(): PDO
{
    $database = new PDO('sqlite:' . __DIR__ . '/../storage/guestbook.db');
    $database->exec('
        CREATE TABLE IF NOT EXISTS messages (
            id INTEGER PRIMARY KEY,
            name TEXT NOT NULL,
            message TEXT NOT NULL,
            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
    ');

    return $database;
}
```

**`guestbook/src/messages.php`**

```php
<?php

declare(strict_types=1);

function cleanText(string $field, mixed $text, int $maxLength): string
{
    $text = is_string($text) ? trim($text) : '';

    if (!preg_match('/\A.{1,' . $maxLength . '}\z/su', $text)) {
        throw new InvalidArgumentException("$field must have 1 to $maxLength characters.");
    }

    return $text;
}

function addMessage(PDO $database, string $name, string $message): void
{
    $statement = $database->prepare('INSERT INTO messages (name, message) VALUES (:name, :message)');
    $statement->execute(['name' => $name, 'message' => $message]);
}

function newestMessages(PDO $database): array
{
    return $database
        ->query('SELECT name, message, created_at FROM messages ORDER BY id DESC LIMIT 50')
        ->fetchAll(PDO::FETCH_ASSOC);
}
```

The important part is `:name` and `:message`. They are parameters: empty places in the SQL. `execute` sends the values separately, so the database never reads them as commands.

**Not like this:** `"INSERT INTO messages (name) VALUES ('$name')"`. A visitor could write SQL in the name field and change your data. This is called SQL injection.

**`guestbook/src/same_site.php`**

```php
<?php

declare(strict_types=1);

function stopOtherSites(): void
{
    if (($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '') !== 'same-origin') {
        http_response_code(403);
        exit('This request did not come from our own page.');
    }
}
```

**`guestbook/storage/.gitignore`**

```text
*
!.gitignore
```

**`guestbook/public/index.php`**

```php
<?php

declare(strict_types=1);

require_once __DIR__ . '/../src/database.php';
require_once __DIR__ . '/../src/messages.php';
require_once __DIR__ . '/../src/same_site.php';

$database = openDatabase();
$problem = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    stopOtherSites();

    try {
        addMessage(
            $database,
            cleanText('Name', $_POST['name'] ?? null, 50),
            cleanText('Message', $_POST['message'] ?? null, 500),
        );
        header('Location: /', true, 303);
        exit;
    } catch (InvalidArgumentException $error) {
        http_response_code(400);
        $problem = $error->getMessage();
    }
}

?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Guest book</title>
</head>
<body>
  <h1>Guest book</h1>
  <form method="post">
    <p><label>Name <input name="name" required maxlength="50"></label></p>
    <p><label>Message <textarea name="message" required maxlength="500"></textarea></label></p>
    <button>Send</button>
  </form>
  <p role="alert"><?= htmlspecialchars($problem) ?></p>
  <?php foreach (newestMessages($database) as $entry): ?>
    <article>
      <h2><?= htmlspecialchars($entry['name']) ?></h2>
      <p><?= nl2br(htmlspecialchars($entry['message'])) ?></p>
      <small><?= htmlspecialchars($entry['created_at']) ?> UTC</small>
    </article>
  <?php endforeach ?>
</body>
</html>
```

- `$_POST` holds what the form sent. The words in it are the `name="..."` of each field.
- `required` and `maxlength` help the visitor. PHP checks again, because anyone can send a request without your form.
- `nl2br` shows line breaks. It comes after `htmlspecialchars`, never before.

### Run and check the guest book

```sh
php -d display_errors=0 -S localhost:8000 -t guestbook/public
```

- [ ] Write a message. It appears, and it is still there after you restart the server.
- [ ] Write `<script>alert(1)</script>` as the message. You see it as text, and no window opens.
- [ ] Write `'); DROP TABLE messages; --` as the name. It is saved as a strange name, and nothing breaks.

| You see in the terminal | Fix |
|---|---|
| `could not find driver` | Switch on `pdo_sqlite`. See [Before you start](#before-you-start) |
| `unable to open database file` | The folder `guestbook/storage/` is missing, or PHP may not write there |
| `no such column` | You changed the table in the code, but the old file has the old table. If it holds only test data, delete `guestbook.db` |

## Call a web API

This script asks Open-Meteo, a weather service, for the temperature. It needs no key for private, non-commercial use. If web APIs are new to you, read [How an API works](../how-apis-work.md).

- `src/temperature.php` asks the service and checks the answer.
- `weather.php` is what you start. It shows the result or a short message.

**`weather/src/temperature.php`**

```php
<?php

declare(strict_types=1);

function temperatureAt(float $latitude, float $longitude): float
{
    $address = 'https://api.open-meteo.com/v1/forecast?' . http_build_query([
        'latitude' => $latitude,
        'longitude' => $longitude,
        'current' => 'temperature_2m',
    ]);

    $request = curl_init($address);
    curl_setopt_array($request, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 10,
    ]);

    $body = curl_exec($request);

    if ($body === false) {
        throw new RuntimeException('No answer: ' . curl_error($request));
    }

    $status = curl_getinfo($request, CURLINFO_RESPONSE_CODE);

    if ($status !== 200) {
        throw new RuntimeException("The weather service answered with $status");
    }

    $data = json_decode($body, true, flags: JSON_THROW_ON_ERROR);

    return $data['current']['temperature_2m'];
}
```

**`weather/weather.php`**

```php
<?php

declare(strict_types=1);

require_once __DIR__ . '/src/temperature.php';

try {
    $temperature = temperatureAt(21.03, 105.85);
    echo "Hanoi: $temperature degrees Celsius\n";
} catch (RuntimeException | JsonException $error) {
    fwrite(STDERR, $error->getMessage() . "\n");
    exit(1);
}
```

| Part | Meaning |
|---|---|
| `http_build_query` | Makes the part after `?` and takes care of special signs |
| `CURLOPT_RETURNTRANSFER` | Give me the answer as text. Without it, cURL prints it |
| `CURLOPT_TIMEOUT => 10` | Give up after 10 seconds |
| `json_decode(..., true)` | Turns JSON text into a PHP array |
| `STDERR` and `exit(1)` | The terminal's place for errors, and the sign that the script failed |

Run it:

```sh
php weather/weather.php
```

It showed this in December. Your number will be different:

```text
Hanoi: 15.4 degrees Celsius
```

To check the error message, turn off your internet connection and run it again:

```text
No answer: Could not resolve host: api.open-meteo.com
```

If the message is about a "certificate" on Windows, PHP does not know which `https` sites to trust. Follow the note about `curl.cainfo` on the cURL page of `php.net`. Never switch the check off.

**When a service gives you a key,** keep it out of your code. Read it with `getenv('WEATHER_KEY')` and send it in a header, with the option `CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . $key]`.

## Send mail

PHP has a function `mail()`, but it needs a mail program on the computer. Symfony Mailer talks to any mail service and also builds the message correctly.

While you build, use Mailpit. It is a free program that catches every mail and sends none, so no real person gets your tests. Get it at `mailpit.axllent.org`, start it with `mailpit`, and open `http://localhost:8025` to see what it caught.

**`reminder/composer.json`**

```json
{
    "require": {
        "php": "^8.4",
        "symfony/mailer": "^8.2"
    }
}
```

**`reminder/src/reminder.php`**

```php
<?php

declare(strict_types=1);

use Symfony\Component\Mime\Email;

function reminderMail(string $to, string $task): Email
{
    return (new Email())
        ->from('shop@example.com')
        ->to($to)
        ->subject('Reminder')
        ->text("Do not forget: $task");
}
```

**`reminder/send.php`**

```php
<?php

declare(strict_types=1);

use Symfony\Component\Mailer\Exception\TransportExceptionInterface;
use Symfony\Component\Mailer\Mailer;
use Symfony\Component\Mailer\Transport;

require_once __DIR__ . '/vendor/autoload.php';
require_once __DIR__ . '/src/reminder.php';

$to = $argv[1] ?? '';

if (!filter_var($to, FILTER_VALIDATE_EMAIL)) {
    fwrite(STDERR, "Use: php send.php name@example.com\n");
    exit(1);
}

$service = getenv('MAILER_DSN') ?: 'smtp://localhost:1025';

try {
    (new Mailer(Transport::fromDsn($service)))->send(reminderMail($to, 'water the plants'));
    echo "Sent to $to\n";
} catch (TransportExceptionInterface $error) {
    fwrite(STDERR, 'Not sent: ' . $error->getMessage() . "\n");
    exit(1);
}
```

`smtp://localhost:1025` is the address of Mailpit. Run this with Mailpit open:

```sh
cd reminder
composer install
php send.php lan@example.com
```

```text
Sent to lan@example.com
```

The mail is now in Mailpit. If Mailpit is not running, you see:

```text
Not sent: Connection could not be established with host "localhost:1025": stream_socket_client(): Unable to connect to localhost:1025 (Connection refused)
```

For real mail, you need an account with a mail service. It gives you a server, a user name and a password. Put them in the setting `MAILER_DSN`, not in the code:

```sh
MAILER_DSN="smtp://user:password@smtp.example.com:587" php send.php lan@example.com
```

In PowerShell, write `$env:MAILER_DSN = "..."` on its own line first. Signs such as `@` or `/` in the password must be written in URL form: `php -r "echo rawurlencode('your password');"` shows it. The `from` address must be one that your service lets you use. Sending through a real service was not tested here.

## Read arguments in the terminal

A small to-do list for the terminal. What you type after the file name is called the arguments. PHP puts them in the list `$argv`.

**`tasks/src/storage.php`**

```php
<?php

declare(strict_types=1);

const TASK_FILE = __DIR__ . '/../tasks.json';

function loadTasks(): array
{
    if (!is_file(TASK_FILE)) {
        return [];
    }

    return json_decode(file_get_contents(TASK_FILE), true, flags: JSON_THROW_ON_ERROR);
}

function saveTasks(array $tasks): void
{
    $json = json_encode($tasks, JSON_THROW_ON_ERROR | JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);

    if (file_put_contents(TASK_FILE, $json, LOCK_EX) === false) {
        throw new RuntimeException('Could not save tasks.json');
    }
}
```

**`tasks/tasks.php`**

```php
<?php

declare(strict_types=1);

require_once __DIR__ . '/src/storage.php';

$command = $argv[1] ?? '';
$value = trim($argv[2] ?? '');
$tasks = loadTasks();

if ($command === 'list') {
    foreach ($tasks as $index => $task) {
        echo $index + 1, ". $task\n";
    }
} elseif ($command === 'add' && $value !== '') {
    $tasks[] = $value;
    saveTasks($tasks);
    echo "Added: $value\n";
} elseif ($command === 'done' && ctype_digit($value) && isset($tasks[(int) $value - 1])) {
    [$finished] = array_splice($tasks, (int) $value - 1, 1);
    saveTasks($tasks);
    echo "Done: $finished\n";
} else {
    fwrite(STDERR, "Use:\n  php tasks.php list\n  php tasks.php add \"Buy milk\"\n  php tasks.php done 1\n");
    exit(1);
}
```

Run it from the folder `tasks/`:

```sh
php tasks.php add "Buy milk"
php tasks.php add "Call Lan"
php tasks.php done 1
php tasks.php list
```

```text
Added: Buy milk
Added: Call Lan
Done: Buy milk
1. Call Lan
```

- `$argv[0]` is the file name, `$argv[1]` is the first word after it.
- Text with spaces needs quotes in the terminal. Without them, `Buy milk` is two arguments.
- Arguments are always text. `ctype_digit` checks that there are only digits, and `(int)` makes a number.
- People count from 1 and PHP counts from 0, so the code adds and takes away 1.
- `array_splice` takes one item out of the list and closes the gap.
- `exit(1)` tells other programs that something went wrong. A script that ends normally gives `0`.

To ask a question while the script runs, use `$name = readline('Your name: ');`.

| You see | Fix |
|---|---|
| The lines that start with `Use:` | The command is misspelled, or there is no task with that number |
| `Uncaught JsonException: Syntax error` | `tasks.json` was changed by hand and is broken. Repair it, or delete it to start over |

## Next

- [Learn PHP](php.md)
- [PHP app structure, stack and publishing](../languages/php.md)
- [Put it online](../build/put-it-online.md)
