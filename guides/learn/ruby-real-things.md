# Ruby with real things: camera, files and more

Six small projects. Each one is a folder of its own and works without the others. Read [Learn Ruby](ruby.md) first if `require_relative` and methods are new to you.

| You want to | Use | Section |
|---|---|---|
| Take a photo and keep it | The browser takes it, Ruby checks and saves it | [Camera](#camera) |
| Let people send a file | Sinatra and a form | [Upload a file](#upload-a-file) |
| Show a form and remember what people write | SQLite | [Save form data](#save-form-data) |
| Get data from another website | `Net::HTTP` | [Call a web API](#call-a-web-api) |
| Make a command for the terminal | `OptionParser` | [Read arguments in the terminal](#read-arguments-in-the-terminal) |
| Run something every day | cron or Task Scheduler | [Run it on a schedule](#run-it-on-a-schedule) |

## Before you start

You need Ruby 3.3 or newer. The first three projects are small websites. They use Sinatra, a gem that links web addresses to Ruby code, and Puma, a web server. Rails can do all of this too, but it has many more files to learn.

`bundle install` may have to build Puma on your computer. On Linux that needs a compiler, on Ubuntu `sudo apt install build-essential ruby-dev`. On Windows, install Ruby with DevKit.

The projects were run with Ruby 4.0 on Linux. They were not run on Windows, a Mac or a phone, and no real camera was used, only a test camera in a browser.

### Start and stop a web project

Each web project is started in the same way. For the camera:

```sh
cd camera
bundle install
bundle exec puma -b tcp://127.0.0.1:4567
```

`-b tcp://127.0.0.1:4567` means that only your own computer can reach it. Open `http://localhost:4567`. Stop it with `Ctrl+C`. After you change Ruby code, stop it and start it again.

Every web project has these files:

| File | What it does |
|---|---|
| `Gemfile` | Lists the gems |
| `config.ru` | Tells Puma which app to start |
| `config/puma.rb` | Settings for Puma. Here: the biggest request it accepts |
| `app.rb` | Says which address runs which code |
| `lib/` | Does the work |
| `views/` | Pages, in ERB: HTML with values from Ruby in it |
| `public/` | Files that everyone may open, such as JavaScript |
| `storage/` | What people sent. No web address leads here |

### Stop other websites

Another website could make your visitor's browser send something to your page. This trick is called CSRF. With each `POST`, a browser says which site it comes from, in the header `Origin`. Sinatra compares it with your own address. This line in `app.rb` makes it stop the request when they differ:

```ruby
set :protection, reaction: :deny
```

The other website then gets `403 Forbidden`. Do not leave the line out. Without it, Sinatra only forgets who the visitor is and still runs your code.

### What none of these pages has

There is no login. On your own computer that is fine. Before you put one online, add a login, or anyone can fill your disk and see what others sent. Also set `APP_ENV=production` there, so that visitors do not see details of errors.

## Camera

Ruby runs on the server, so it cannot reach the visitor's camera. The browser takes the picture and Ruby receives it.

1. The visitor clicks **Start camera**.
2. The browser asks whether this page may use the camera. Your code cannot skip or change that question.
3. After yes, the page shows live video. After no, it shows a message, and nothing else happens.
4. **Take photo** copies one picture from the video and sends it to the server.
5. Sinatra checks where the request came from. Your code checks the size and what the file really is.
6. Ruby gives the picture a new name and saves it where browsers cannot open it directly.
7. The page asks for `/photos/` and that name, and shows the picture.

### Where the camera files go

- [`camera/app.rb`](#the-web-addresses "Can contain: which address runs which code. Not here: how a photo is checked.")
- [`camera/lib/photos.rb`](#check-and-save-the-photo "Can contain: checking, saving and finding photos. Not here: HTML or web addresses.")
- [`camera/views/index.erb`](#the-camera-page "Can contain: the page. Not here: long Ruby code.")
- [`camera/public/camera.js`](#the-camera-script "Can contain: code that runs in the browser. Not here: secrets, because everyone can read it.")
- [`camera/storage/`](#check-and-save-the-photo "Can contain: the saved photos. Not here: code.")

### The setup files

**`camera/Gemfile`**

```ruby
source "https://rubygems.org"

gem "erubi", "~> 1.13"
gem "puma", "~> 8.2"
gem "sinatra", "~> 4.2"
```

**`camera/config.ru`**

```ruby
require_relative "app"

run Sinatra::Application
```

**`camera/config/puma.rb`**

```ruby
http_content_length_limit 3 * 1024 * 1024
```

Puma refuses requests over 3 MB while they arrive. Without this line, a huge file would fill your disk before your own code can check it.

### The web addresses

**`camera/app.rb`**

```ruby
require "sinatra"
require_relative "lib/photos"

set :erb, escape_html: true
set :protection, reaction: :deny

get "/" do
  erb :index, locals: { names: Photos.all }
end

post "/photos" do
  content_type :text
  name = Photos.save(params[:photo])
  status 201
  name
rescue Photos::Refused => error
  halt 400, error.message
end

get "/photos/:name" do
  path = Photos.path(params[:name])
  halt 404, "No such photo." unless path

  send_file path
end
```

- `require_relative "lib/photos"` connects two folders. It starts in `camera/`, where `app.rb` is, goes down into `lib/` and loads `photos.rb`. After it, this file can use `Photos.save`.
- `set :erb, escape_html: true` turns signs such as `<` into harmless text in every page. It needs the gem `erubi`.
- `set :protection, reaction: :deny` stops requests from other websites. See [Stop other websites](#stop-other-websites).
- `params` holds what the visitor sent. `:name` in an address means "any value here".
- `send_file` sends the picture with the type that fits its ending. Sinatra also sends the header `X-Content-Type-Options: nosniff`, which tells the browser to believe that type.

### Check and save the photo

**`camera/lib/photos.rb`**

```ruby
require "securerandom"
require "tempfile"

module Photos
  class Refused < StandardError; end

  FOLDER = File.expand_path("../storage", __dir__)
  MAX_BYTES = 2 * 1024 * 1024
  BEGINNINGS = {
    "jpg" => "\xFF\xD8\xFF".b,
    "png" => "\x89PNG\r\n\x1A\n".b
  }

  def self.save(upload)
    file = upload[:tempfile] if upload.is_a?(Hash)
    raise Refused, "No photo arrived." unless file.is_a?(Tempfile)
    raise Refused, "The photo is larger than 2 MB." if file.size > MAX_BYTES

    data = file.read.b
    ending = BEGINNINGS.keys.find { |key| data.start_with?(BEGINNINGS[key]) }
    raise Refused, "Send a JPEG or PNG photo." unless ending

    name = "#{SecureRandom.hex(16)}.#{ending}"
    File.binwrite(File.join(FOLDER, name), data)
    name
  end

  def self.path(name)
    return unless name.match?(/\A\h{32}\.(jpg|png)\z/)

    path = File.join(FOLDER, name)
    path if File.file?(path)
  end

  def self.all
    Dir.glob("*.{jpg,png}", base: FOLDER)
       .sort_by { |name| File.mtime(File.join(FOLDER, name)) }
       .reverse
  end
end
```

Everything a visitor sends can be a trick, also when your own page made it. These lines protect you:

| Line | Protects against |
|---|---|
| `is_a?(Tempfile)` | A visitor who sends the text `/etc/passwd` where a file should be |
| `MAX_BYTES` | Big files |
| `BEGINNINGS` | A program with the name `cat.jpg`. Every JPEG and PNG file starts with the same few bytes, and the code looks at those, not at the name |
| `SecureRandom.hex(16)` | Bad names. The visitor's file name is never used, so `../../app.rb` does nothing |
| `FOLDER` | Opening an uploaded file directly. The folder is outside `public/` |
| `match?` in `path` | Asking for other files. Only names that look like ours are allowed. `\h` is one of 0 to 9 and a to f |

The check looks only at the beginning. Someone can still hide other data behind it. That is why the browser is always told that this is a picture.

`.b` means "treat this as bytes, not as text". `class Refused < StandardError; end` makes your own kind of error, so that `app.rb` rescues only this one.

Photos need a folder. This small file makes sure that the folder exists and that git skips the photos in it:

**`camera/storage/.gitignore`**

```text
*
!.gitignore
```

### The camera page

**`camera/views/index.erb`**

```erb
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
  <script type="module" src="/camera.js"></script>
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
    <% names.each do |name| %>
      <img src="/photos/<%= name %>" alt="Saved photo">
    <% end %>
  </div>
</body>
</html>
```

`<% %>` runs Ruby. `<%= %>` also prints the result. `names` comes from `locals:` in `app.rb`.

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
    const response = await fetch('/photos', { method: 'POST', body: form })
    const answer = await response.text()
    if (!response.ok) throw new Error(answer)

    const image = document.createElement('img')
    image.src = `/photos/${encodeURIComponent(answer)}`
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
- `FormData` sends the file the same way a form does. `'photo'` is the name Ruby finds it under, as `params[:photo]`.
- `track.stop()` turns the camera off. Hiding the video does not. Closing the page also turns it off.

### Run and check the camera

```sh
cd camera
bundle install
bundle exec puma -b tcp://127.0.0.1:4567
```

- [ ] Open `http://localhost:4567`, click **Start camera** and allow it. The picture moves.
- [ ] Click **Take photo**. The photo appears under **Photos**, and a new file is in `camera/storage/`.
- [ ] Reload the page. The photo is still there.
- [ ] Click **Stop camera**. The light of the camera goes out.
- [ ] Reload, start again and say no. The page says that the camera is blocked.

Now send a fake picture. Keep the server running, open a second terminal and run this in Git Bash on Windows, or any terminal on Mac and Linux:

```sh
echo "I am not a photo" > fake.jpg
curl -F "photo=@fake.jpg" http://localhost:4567/photos
```

```text
Send a JPEG or PNG photo.
```

And this is what another website gets:

```sh
curl -H "Origin: https://example.com" -F "photo=@fake.jpg" http://localhost:4567/photos
```

```text
Forbidden
```

A program such as `curl` can leave the header out, because it is not a browser. The check protects your visitors' browsers. It does not replace a login.

### When the camera or the upload does not work

| You see | Why | Fix |
|---|---|---|
| "The camera is blocked" | Someone said no before, and the browser remembers it | Click the sign next to the page address and allow the camera |
| "No camera was found" | There is none, or it is switched off | Connect it |
| "The camera did not start" | Often another app is using it | Close that app |
| "The camera needs a page with https" | You opened `http://` with an address that is not `localhost` | Use `localhost`, or put the site online with `https` |
| "Not saved: Failed to fetch" | The server is not running, or Puma stopped a request over 3 MB | Start it, or send less |
| `Errno::ENOENT` or `Errno::EACCES` in the terminal | `camera/storage/` is missing, or Ruby may not write there | Make the folder, or change who may write to it |

- **Windows and Mac:** the system has its own switch for the camera, in the privacy settings. It must be on for your browser.
- **Phones:** a phone cannot open `localhost` on your computer. Put the site online with `https` first.

## Upload a file

A shop owner sends a price list from a spreadsheet, and the page shows it as a table. The file is CSV: one product on each line, with a comma between name and price.

1. The visitor picks a file and clicks **Upload**. The browser gives the page only the picked file. There is no question about permission.
2. Sinatra puts it in a temporary file and tells you about it in `params`.
3. Your code checks the size and every line.
4. Only a good file replaces the old list.

`lib/prices.rb` knows the rules for a price list. `app.rb` has the addresses, and `views/` the form and the table.

**`price-list/Gemfile`**

```ruby
source "https://rubygems.org"

gem "csv", "~> 3.3"
gem "erubi", "~> 1.13"
gem "puma", "~> 8.2"
gem "sinatra", "~> 4.2"
```

**`price-list/config.ru`**

```ruby
require_relative "app"

run Sinatra::Application
```

**`price-list/config/puma.rb`**

```ruby
http_content_length_limit 1024 * 1024
```

**`price-list/storage/.gitignore`**

```text
*
!.gitignore
```

These four files do the same jobs as in the [camera project](#the-setup-files).

**`price-list/lib/prices.rb`**

```ruby
require "csv"
require "tempfile"

module Prices
  class Refused < StandardError; end

  FILE = File.expand_path("../storage/prices.csv", __dir__)
  MAX_BYTES = 100 * 1024

  def self.save(upload)
    file = upload[:tempfile] if upload.is_a?(Hash)
    raise Refused, "Pick a file first." unless file.is_a?(Tempfile)
    raise Refused, "The file is larger than 100 KB." if file.size > MAX_BYTES

    text = file.read.force_encoding("UTF-8")
    raise Refused, "Save the file as CSV with UTF-8 text." unless text.valid_encoding?

    text = text.delete_prefix("\uFEFF")
    parse(text)
    File.write(FILE, text)
  end

  def self.all
    File.exist?(FILE) ? parse(File.read(FILE, encoding: "UTF-8")) : []
  end

  def self.parse(text)
    first, *rows = CSV.parse(text)
    raise Refused, "The first line must be: name,price" unless first == ["name", "price"]

    rows.each.with_index(2) do |(name, price, *rest), number|
      good = rest.empty? && !name.to_s.strip.empty? && price.to_s.match?(/\A\d{1,6}\.\d{2}\z/)
      raise Refused, "Row #{number} must look like: Bread,3.20" unless good
    end
  rescue CSV::MalformedCSVError
    raise Refused, "This is not a CSV file."
  end
end
```

- A CSV file has no special beginning, so you cannot see what it is from the first bytes. Reading every row is the check.
- Some spreadsheets put an invisible sign, `\uFEFF`, at the start. `delete_prefix` removes it.
- `save` runs `parse` only to check. If a row is wrong, it raises, and the old list stays.
- `first, *rows` puts the first row in `first` and all others in `rows`.
- `FILE` is a name you chose. The visitor's file name is not used.

**`price-list/app.rb`**

```ruby
require "sinatra"
require_relative "lib/prices"

set :erb, escape_html: true
set :protection, reaction: :deny

get "/" do
  erb :index, locals: { prices: Prices.all, message: "" }
end

post "/" do
  Prices.save(params[:prices])
  redirect "/"
rescue Prices::Refused => error
  status 400
  erb :index, locals: { prices: Prices.all, message: error.message }
end
```

After a good upload, `redirect` sends the browser to the page again. A reload then does not send the file twice.

**`price-list/views/index.erb`**

```erb
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Prices</title>
</head>
<body>
  <h1>Prices</h1>
  <form method="post" action="/" enctype="multipart/form-data">
    <label>Price list (CSV) <input type="file" name="prices" accept=".csv" required></label>
    <button>Upload</button>
  </form>
  <p role="alert"><%= message %></p>
  <table>
    <tr><th>Name</th><th>Price</th></tr>
    <% prices.each do |name, price| %>
      <tr>
        <td><%= name %></td>
        <td><%= price %></td>
      </tr>
    <% end %>
  </table>
</body>
</html>
```

`enctype="multipart/form-data"` is needed for files. Without it, only the file name is sent. `accept=".csv"` helps the visitor to find the file. It is not a check.

### Run and check the upload

Make a file `prices.csv`:

```text
name,price
Bread,3.20
"Tea, green",2.75
```

```sh
cd price-list
bundle install
bundle exec puma -b tcp://127.0.0.1:4567
```

- [ ] Open `http://localhost:4567` and upload `prices.csv`. The table shows two products.
- [ ] Change `3.20` to `cheap` and upload again. You see "Row 2 must look like: Bread,3.20", and the old table is still there.
- [ ] Use `<b>Bread</b>` as a name. The page shows those letters and no bold text.

| You see | Fix |
|---|---|
| "The first line must be: name,price" | Your spreadsheet may use `;` between columns. Choose the comma when you save, or change it in a text editor |
| "Save the file as CSV with UTF-8 text" | Choose the CSV type that says UTF-8. An `.xlsx` file is not CSV |
| "Pick a file first" after you picked one | Check `enctype`, and that `name="prices"` is the same word as in `params[:prices]` |
| `cannot load such file -- csv` in the terminal | Since Ruby 3.4, `csv` is a separate gem. Keep it in the `Gemfile` and start with `bundle exec` |

To start over, stop the server and delete `price-list/storage/prices.csv`.

## Save form data

A guest book. People write a name and a message, and everyone sees the list. SQLite is a database in one file. There is no extra program to start.

- `lib/database.rb` opens the database and makes the table.
- `lib/messages.rb` adds and reads messages. It gets the database from the file next to it.
- `storage/` gets the database file. It is not in `public/`, or anyone could download it.

**`guestbook/Gemfile`**

```ruby
source "https://rubygems.org"

gem "erubi", "~> 1.13"
gem "puma", "~> 8.2"
gem "sinatra", "~> 4.2"
gem "sqlite3", "~> 2.11"
```

**`guestbook/config.ru`**

```ruby
require_relative "app"

run Sinatra::Application
```

**`guestbook/config/puma.rb`**

```ruby
http_content_length_limit 100 * 1024
```

**`guestbook/storage/.gitignore`**

```text
*
!.gitignore
```

**`guestbook/lib/database.rb`**

```ruby
require "sqlite3"

module Database
  FILE = File.expand_path("../storage/guestbook.db", __dir__)

  def self.open
    SQLite3::Database.new(FILE, results_as_hash: true) do |database|
      database.busy_timeout = 2000
      database.execute(<<~SQL)
        CREATE TABLE IF NOT EXISTS messages (
          id INTEGER PRIMARY KEY,
          name TEXT NOT NULL,
          message TEXT NOT NULL,
          created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
      SQL
      return yield(database)
    end
  end
end
```

- `<<~SQL` starts a text of many lines. It ends at the line with only `SQL`.
- `yield(database)` gives the open database to the block. After the block, the file is closed again.
- `busy_timeout` waits up to 2 seconds when someone else is writing at the same moment.

**`guestbook/lib/messages.rb`**

```ruby
require_relative "database"

module Messages
  class Refused < StandardError; end

  def self.add(name, message)
    name = clean("Name", name, 50)
    message = clean("Message", message, 500)

    Database.open do |database|
      database.execute("INSERT INTO messages (name, message) VALUES (?, ?)", [name, message])
    end
  end

  def self.newest
    Database.open do |database|
      database.execute("SELECT name, message, created_at FROM messages ORDER BY id DESC LIMIT 50")
    end
  end

  def self.clean(field, text, max_length)
    text = text.to_s.scrub.strip
    return text if text.length.between?(1, max_length)

    raise Refused, "#{field} must have 1 to #{max_length} characters."
  end
end
```

The important part is the two `?` signs. They are parameters: empty places in the SQL. The values go separately, in the list, so the database never reads them as commands.

**Not like this:** `"INSERT INTO messages (name) VALUES ('#{name}')"`. A visitor could write SQL in the name field and change your data. This is called SQL injection.

`scrub` replaces broken letters, which would otherwise stop the page from showing.

**`guestbook/app.rb`**

```ruby
require "sinatra"
require_relative "lib/messages"

set :erb, escape_html: true
set :protection, reaction: :deny

get "/" do
  erb :index, locals: { entries: Messages.newest, problem: "" }
end

post "/" do
  Messages.add(params[:name], params[:message])
  redirect "/"
rescue Messages::Refused => error
  status 400
  erb :index, locals: { entries: Messages.newest, problem: error.message }
end
```

**`guestbook/views/index.erb`**

```erb
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Guest book</title>
  <style>
    .message { white-space: pre-line; }
  </style>
</head>
<body>
  <h1>Guest book</h1>
  <form method="post" action="/">
    <p><label>Name <input name="name" required maxlength="50"></label></p>
    <p><label>Message <textarea name="message" required maxlength="500"></textarea></label></p>
    <button>Send</button>
  </form>
  <p role="alert"><%= problem %></p>
  <% entries.each do |entry| %>
    <article>
      <h2><%= entry["name"] %></h2>
      <p class="message"><%= entry["message"] %></p>
      <small><%= entry["created_at"] %> UTC</small>
    </article>
  <% end %>
</body>
</html>
```

`required` and `maxlength` help the visitor. Ruby checks again, because anyone can send a request without your form. `<%= %>` is safe here because of `escape_html: true`. Never print a visitor's text with `<%==`, which switches that off.

### Run and check the guest book

```sh
cd guestbook
bundle install
bundle exec puma -b tcp://127.0.0.1:4567
```

- [ ] Write a message. It appears, and it is still there after you restart the server.
- [ ] Write `<script>alert(1)</script>` as the message. You see it as text, and no window opens.
- [ ] Write `'); DROP TABLE messages; --` as the name. It is saved as a strange name, and nothing breaks.

| You see in the terminal | Fix |
|---|---|
| `unable to open database file` | The folder `guestbook/storage/` is missing, or Ruby may not write there |
| `no such column` | You changed the table in the code, but the old file has the old table. If it holds only test data, delete `guestbook.db` |
| `Address already in use` | Another server still runs on port 4567. Stop it with `Ctrl+C` in its terminal |

## Call a web API

This script asks Open-Meteo, a weather service, for the temperature. It needs no key for private, non-commercial use, and no gem. If web APIs are new to you, read [How an API works](../how-apis-work.md).

- `lib/temperature.rb` asks the service and checks the answer.
- `weather.rb` is what you start. It shows the result or a short message.

**`weather/lib/temperature.rb`**

```ruby
require "json"
require "net/http"

module Temperature
  def self.at(latitude, longitude)
    uri = URI("https://api.open-meteo.com/v1/forecast")
    uri.query = URI.encode_www_form(latitude:, longitude:, current: "temperature_2m")

    response = Net::HTTP.start(uri.host, uri.port, use_ssl: true, open_timeout: 5, read_timeout: 10) do |http|
      http.get(uri.request_uri)
    end
    raise "The weather service answered with #{response.code}" unless response.is_a?(Net::HTTPSuccess)

    JSON.parse(response.body).fetch("current").fetch("temperature_2m")
  end
end
```

**`weather/weather.rb`**

```ruby
require_relative "lib/temperature"

begin
  puts "Hanoi: #{Temperature.at(21.03, 105.85)} degrees Celsius"
rescue SocketError, SystemCallError, Timeout::Error => error
  abort "No answer: #{error.message}"
rescue RuntimeError => error
  abort error.message
end
```

| Part | Meaning |
|---|---|
| `encode_www_form` | Makes the part after `?` and takes care of special signs |
| `latitude:` | Short for `latitude: latitude` |
| `use_ssl: true` | Use `https` |
| `open_timeout`, `read_timeout` | Give up when nothing comes for that many seconds |
| `JSON.parse` | Turns JSON text into a hash |
| `abort` | Prints the message as an error and stops the script |

Run it:

```sh
ruby weather/weather.rb
```

It showed this in December. Your number will be different:

```text
Hanoi: 15.4 degrees Celsius
```

To check the error message, turn off your internet connection and run it again:

```text
No answer: Failed to open TCP connection to api.open-meteo.com:443 (getaddrinfo(3): Temporary failure in name resolution)
```

**When a service gives you a key,** keep it out of your code. Read it with `ENV.fetch("WEATHER_KEY")` and send it in a header: `http.get(uri.request_uri, { "Authorization" => "Bearer #{key}" })`.

## Read arguments in the terminal

This script shows the biggest files in a folder. It only reads and never changes anything. What you type after the file name is called the arguments. `OptionParser` comes with Ruby and reads them for you.

**`big-files/lib/scan.rb`**

```ruby
module Scan
  def self.biggest(folder, count)
    Dir.glob("**/*", base: folder)
       .map { |name| [name, File.join(folder, name)] }
       .select { |_, path| File.file?(path) }
       .map { |name, path| [File.size(path), name] }
       .max(count)
  end
end
```

`"**/*"` means every file in this folder and in all folders below it. It leaves out names that start with a dot.

**`big-files/big_files.rb`**

```ruby
require "optparse"
require_relative "lib/scan"

count = 5

parser = OptionParser.new do |options|
  options.banner = "Use: ruby big_files.rb [options] FOLDER"
  options.on("-n", "--number NUMBER", Integer, "How many files to show (5)") { |number| count = number }
end

begin
  parser.parse!
rescue OptionParser::ParseError => error
  abort "#{error.message}\n#{parser}"
end

folder = ARGV.first
abort parser.to_s unless folder && File.directory?(folder) && count.positive?

Scan.biggest(folder, count).each do |size, name|
  puts "#{(size / 1024.0).round(1)} KB  #{name}"
end
```

Try it on the folder above, which holds the projects of this page:

```sh
cd big-files
ruby big_files.rb --number 3 ..
```

It prints one line for each file, with the biggest first:

```text
200.0 KB  pictures/cat.png
1.5 KB  notes.txt
```

`--help` comes for free:

```text
Use: ruby big_files.rb [options] FOLDER
    -n, --number NUMBER              How many files to show (5)
```

And a wrong value gives a clear message:

```sh
ruby big_files.rb --number many ..
```

```text
invalid argument: --number many
```

- `ARGV` is the list of arguments. `parse!` takes the options out of it, so only the folder is left.
- `Integer` makes `OptionParser` check that it is a whole number.
- A folder with spaces in its name needs quotes in the terminal.
- To ask a question while the script runs, use `print "Your name: "` and `name = $stdin.gets.to_s.chomp`. `chomp` removes the Enter at the end.

## Run it on a schedule

This script copies one file to a backup folder, with the date in the name, and keeps the newest 7 copies. The computer starts it every day. Ruby does not have to run in between.

**`backup/lib/backup.rb`**

```ruby
require "date"
require "fileutils"

module Backup
  KEEP = 7

  def self.run(file, folder, today: Date.today)
    ending = File.extname(file)
    name = File.basename(file, ending)

    FileUtils.mkdir_p(folder)
    copy = File.join(folder, "#{name}-#{today}#{ending}")
    FileUtils.cp(file, copy)

    pattern = /\A#{Regexp.escape(name)}-\d{4}-\d{2}-\d{2}#{Regexp.escape(ending)}\z/
    copies = Dir.children(folder).grep(pattern).sort
    FileUtils.rm(copies[0...-KEEP].map { |old| File.join(folder, old) }) if copies.length > KEEP

    copy
  end
end
```

**`backup/backup.rb`**

```ruby
require_relative "lib/backup"

file, folder = ARGV
abort "Use: ruby backup.rb FILE BACKUP_FOLDER" unless file && folder && File.file?(file)

puts "Saved #{Backup.run(file, folder)}"
```

- The dates are written as year, month, day. So sorting by name also sorts by time.
- `pattern` matches only names that this script makes. Your other files in that folder stay.
- `copies[0...-KEEP]` is everything except the last 7.

Because it deletes old copies, test that part first. This test uses a temporary folder that disappears at the end:

**`backup/test/backup_test.rb`**

```ruby
require "minitest/autorun"
require "tmpdir"
require_relative "../lib/backup"

class BackupTest < Minitest::Test
  def test_it_keeps_seven_copies_and_other_files
    Dir.mktmpdir do |folder|
      file = File.join(folder, "notes.txt")
      copies = File.join(folder, "copies")
      File.write(file, "hello")
      FileUtils.mkdir_p(copies)
      File.write(File.join(copies, "notes-old.txt"), "mine")

      10.times { |day| Backup.run(file, copies, today: Date.new(2026, 12, 1) + day) }

      expected = (4..10).map { |day| format("notes-2026-12-%02d.txt", day) } + ["notes-old.txt"]
      assert_equal expected, Dir.children(copies).sort
    end
  end
end
```

```sh
cd backup
ruby test/backup_test.rb
ruby backup.rb backup.rb copies
```

The first command must end with `0 failures, 0 errors, 0 skips`. The second copies the script itself:

```text
Saved copies/backup-2026-12-24.rb
```

### Start it every day

**Linux and Mac.** `cron` is the program that starts things at a time. Find the full path of Ruby with `which ruby`, then run `crontab -e` and add one line:

```text
0 18 * * * /usr/bin/ruby /home/you/backup/backup.rb /home/you/notes.txt /home/you/copies >> /home/you/backup/backup.log 2>&1
```

| Part | Meaning |
|---|---|
| `0 18` | Minute 0, hour 18: at six in the evening |
| `* * *` | Every day, every month, every day of the week |
| `/usr/bin/ruby` | The full path, because cron does not know your terminal's settings |
| `>> ... 2>&1` | Add messages and errors to a file, so that you can see what happened |

To check it, use `* * * * *` for a few minutes. It then runs every minute. Look in `backup.log`, and put the real time back. `crontab -l` shows your lines. To stop it, run `crontab -e` and delete the line. On a Mac, the system may also ask whether `cron` may read your files.

**Windows.** Run this in Command Prompt, with your own paths:

```text
schtasks /Create /SC DAILY /ST 18:00 /TN "Notes backup" /TR "C:\Ruby40-x64\bin\ruby.exe C:\backup\backup.rb C:\notes.txt C:\copies"
```

Start it once with `schtasks /Run /TN "Notes backup"`, and remove it with `schtasks /Delete /TN "Notes backup"`. The Windows commands were not tested here.

| Problem | Fix |
|---|---|
| Nothing happens | The computer must be on at that time. Check that every path is a full path |
| `cannot load such file` in the log, but it works by hand | cron uses another Ruby. Write the path that `which ruby` shows |
| `Use: ruby backup.rb FILE BACKUP_FOLDER` in the log | The first path is wrong, or it has spaces and needs quotes |

## Next

- [Learn Ruby](ruby.md)
- [Ruby app structure, stack and publishing](../languages/ruby.md)
- [Put it online](../build/put-it-online.md)
