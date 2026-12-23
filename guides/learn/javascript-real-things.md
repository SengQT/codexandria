# JavaScript with real things: camera, files and more

Seven small pages that use what a computer or phone can do. Each one is plain HTML and JavaScript, with no build tool and nothing to install in the project. Read [the first page](javascript.md) if `import` and `await` are new to you.

| You want to | Use | Section |
|---|---|---|
| Show the camera and take a photo | `navigator.mediaDevices.getUserMedia` | [Camera](#camera) |
| Record a voice | `getUserMedia` and `MediaRecorder` | [Microphone](#microphone) |
| Know where the person is | `navigator.geolocation` | [Location](#location) |
| Open and save a file | `<input type="file">` and a download link | [Files](#files) |
| Remember things after a reload | `localStorage` | [Saving data](#saving-data) |
| Get data from a server | `fetch` | [Web API](#web-api) |
| Copy and paste | `navigator.clipboard` | [Clipboard](#clipboard) |

## Before you start

### Open the page through a server

Do not double-click these pages. A page opened as a file has an address that starts with `file://`, and the browser does not load `import` files there. Start a small server on your own computer instead. Go to the folder that has the project folders in it, such as `camera`, and run:

```sh
npx http-server camera -a 127.0.0.1 -p 8080 -c-1
```

- `npx` downloads the tool `http-server` the first time and runs it. It comes with Node.js.
- `camera` is the folder to show. For the other sections, write that folder name.
- `-a 127.0.0.1` means only your own computer can open it. `-c-1` means the browser always gets your newest files.

Open `http://localhost:8080`. Stop the server with `Ctrl+C` in the terminal.

### The https rule

The camera, microphone, location and clipboard work only on a page with `https://`, or on `localhost`, which is your own computer. On a normal `http://` address the browser hides them. So a phone cannot test the page through your computer's address, such as `http://192.168.1.20:8080`. Put the page online first. [GitHub Pages](../languages/html-css.md#publish-it) is free and uses `https`.

### Who asks for permission

Your code asks the browser. The browser asks the person. You cannot change that question or skip it. Ask only after a click on a button that says what will happen, so that the question makes sense.

If the person says no, the browser may remember it and not ask again. Then only the person can change it, with the button next to the page address.

### See what went wrong

Press `F12` and open **Console**. JavaScript errors are there. In a module, one wrong import stops the whole page, and buttons do nothing. So look there first.

## Camera

What happens, step by step:

1. The person clicks **Start camera**.
2. The browser asks whether this page may use the camera.
3. If the answer is yes, the light of the camera goes on and the picture shows on the page.
4. **Take photo** copies one picture from the video.
5. **Stop camera** turns the camera off, and the light goes out.

If the answer is no, or there is no camera, the page says so and the person can try again. The photo stays in the browser. Nothing is sent anywhere.

### Where the files go

- [`camera/`](#the-page "Can contain: one small project. Not here: the files of the other sections.")
  - [`index.html`](#the-page "Can contain: what is on the page. Not here: long scripts or styles.")
  - [`css/style.css`](#the-page "Can contain: how the page looks. Not here: text or code.")
  - [`js/main.js`](#the-buttons "Can contain: what each button does. Not here: how a camera works.")
  - [`js/messages.js`](#the-messages "Can contain: sentences for people. Not here: buttons.")
  - [`js/devices/camera.js`](#the-camera-file "Can contain: start, stop and take a photo. Not here: buttons or messages, so another page can use it too.")

### The page

**`camera/index.html`**

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Camera</title>
  <link rel="stylesheet" href="css/style.css">
  <script type="module" src="js/main.js"></script>
</head>
<body>
  <main>
    <h1>Camera</h1>
    <p>
      <button id="start" type="button">Start camera</button>
      <button id="photo" type="button" disabled>Take photo</button>
      <button id="stop" type="button" disabled>Stop camera</button>
    </p>
    <p id="message" role="status">The camera is off.</p>
    <video id="preview" muted playsinline></video>
    <div id="result" hidden>
      <p><a id="save">Save photo</a></p>
    </div>
  </main>
</body>
</html>
```

`type="module"` turns on `import` and also waits until the page is ready. `playsinline` keeps the video inside the page on an iPhone. `role="status"` makes a screen reader read a new message aloud.

**`camera/css/style.css`**

```css
body {
  max-width: 40rem;
  margin: 2rem auto;
  padding: 0 1rem;
  font-family: system-ui, sans-serif;
}

button {
  min-height: 3rem;
  padding: 0 1rem;
  font: inherit;
}

video,
img {
  display: block;
  width: 100%;
  height: auto;
}
```

### The camera file

**`camera/js/devices/camera.js`**

```js
export async function startCamera(video) {
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: 'user' },
    audio: false,
  })
  video.srcObject = stream
  await video.play()
  return stream
}

export function stopCamera(video) {
  if (!video.srcObject) return
  for (const track of video.srcObject.getTracks()) {
    track.stop()
  }
  video.srcObject = null
}

export function takePhoto(video) {
  const canvas = document.createElement('canvas')
  canvas.width = video.videoWidth
  canvas.height = video.videoHeight
  canvas.getContext('2d').drawImage(video, 0, 0)

  return new Promise((resolve, reject) => {
    canvas.toBlob((photo) => {
      if (photo) resolve(photo)
      else reject(new Error('The browser could not make the photo.'))
    }, 'image/jpeg')
  })
}
```

- `getUserMedia` asks for the camera. It gives back a stream, which is live video. `audio: false` means it does not ask for the microphone.
- `facingMode: 'user'` prefers the camera that looks at the person. Write `'environment'` for the one on the back of a phone. A laptop with one camera uses that one.
- A stream has tracks, here one video track. `track.stop()` is what turns the camera off. Hiding the video does not do that.
- `takePhoto` draws one picture on a canvas, which is a drawing area nobody sees. `toBlob` makes a JPEG file from it. A blob is a file that is only in memory.
- `toBlob` is older than `await`. It calls a function when it is ready. `new Promise` wraps it, so that you can write `await takePhoto(video)`.

### The messages

**`camera/js/messages.js`**

```js
const messages = {
  NotAllowedError: 'The camera is blocked. Allow it for this page in your browser, then try again.',
  NotFoundError: 'No camera was found. Connect one, then try again.',
  NotReadableError: 'The camera did not start. Close other apps that use it, then try again.',
}

export function explainCameraError(error) {
  return messages[error.name] ?? `The camera did not work: ${error.message}`
}
```

### The buttons

**`camera/js/main.js`**

```js
import { startCamera, stopCamera, takePhoto } from './devices/camera.js'
import { explainCameraError } from './messages.js'

const startButton = document.querySelector('#start')
const photoButton = document.querySelector('#photo')
const stopButton = document.querySelector('#stop')
const message = document.querySelector('#message')
const preview = document.querySelector('#preview')
const result = document.querySelector('#result')
const saveLink = document.querySelector('#save')

const picture = document.createElement('img')
picture.alt = 'The photo you took'

function showOff(text) {
  stopCamera(preview)
  startButton.disabled = false
  photoButton.disabled = true
  stopButton.disabled = true
  message.textContent = text
}

startButton.addEventListener('click', async () => {
  startButton.disabled = true
  message.textContent = 'Waiting for permission.'
  try {
    const stream = await startCamera(preview)
    stream.getVideoTracks()[0].addEventListener('ended', () => {
      showOff('The camera was disconnected.')
    })
    photoButton.disabled = false
    stopButton.disabled = false
    message.textContent = 'The camera is on.'
  } catch (error) {
    showOff(explainCameraError(error))
  }
})

photoButton.addEventListener('click', async () => {
  try {
    const photo = await takePhoto(preview)
    URL.revokeObjectURL(picture.src)
    picture.src = URL.createObjectURL(photo)
    saveLink.href = picture.src
    saveLink.download = 'photo.jpg'
    result.prepend(picture)
    result.hidden = false
    message.textContent = 'Photo taken.'
  } catch (error) {
    message.textContent = error.message
  }
})

stopButton.addEventListener('click', () => showOff('The camera is off.'))

if (!navigator.mediaDevices) {
  startButton.disabled = true
  message.textContent = 'The camera needs a page with https, or localhost.'
}
```

The first two lines connect the folders:

| Sign | What it says |
|---|---|
| `{ startCamera, stopCamera, takePhoto }` | Three functions that `camera.js` exports |
| `'./devices/camera.js'` | Start in `js/`, where `main.js` is, and go down into `devices/` |
| `'./messages.js'` | A file in the same folder as `main.js` |

To use a function from `messages.js` inside `camera.js`, you would go up one folder: `'../messages.js'`.

Other lines to know:

- `document.querySelector('#start')` finds the element with `id="start"` on the page.
- `document.createElement('img')` makes a picture element, and `result.prepend(picture)` puts it on the page, at the top of `result`.
- `addEventListener('click', ...)` keeps a function and runs it at each click.
- `URL.createObjectURL(photo)` makes an address for the photo that works only in this page. `revokeObjectURL` gives the memory of the old photo back.
- `ended` happens when someone pulls out the camera or takes the permission back.
- `showOff` always stops the camera too. So it also goes off when something fails halfway.

### Run it and check it

```sh
npx http-server camera -a 127.0.0.1 -p 8080 -c-1
```

- [ ] Click **Start camera** and allow it. The picture moves.
- [ ] Click **Take photo**. A still picture shows below, and **Save photo** downloads `photo.jpg`.
- [ ] Click **Stop camera**. The light goes out, and the browser no longer shows its camera sign.
- [ ] Reload, click **Start camera** and say no. The page says that the camera is blocked.

### When the camera does not work

| Name of the error | Why | Fix |
|---|---|---|
| `NotAllowedError` | The person or the system said no | Allow it with the button next to the page address |
| `NotFoundError` | There is no camera | Connect one |
| `NotReadableError` | The camera is there but does not start | Close other apps that use it |
| `TypeError: Cannot read properties of undefined (reading 'getUserMedia')` | The page is not on `https` or `localhost` | See [the https rule](#the-https-rule) |

- **Windows:** in Settings, under privacy, camera access for desktop apps must be on. Often only one app can use the camera at a time.
- **Mac:** in System Settings, under Privacy & Security, then Camera, your browser must be on.
- **Linux:** a browser installed as Flatpak or Snap may need its own permission.
- **Phones:** the system also asks once for the browser itself. When you change to another app, the video can stop.

## Microphone

1. The person clicks **Record**, and the browser asks whether this page may use the microphone.
2. After yes, `MediaRecorder` collects the sound.
3. **Stop** ends the recording, turns the microphone off and shows a player.

If the answer is no, nothing is recorded and the page says so. The sound stays in the browser.

`main.js` has the buttons. `devices/recorder.js` knows about sound, so another page can use it too.

**`microphone/index.html`**

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Microphone</title>
  <script type="module" src="js/main.js"></script>
</head>
<body>
  <main>
    <h1>Microphone</h1>
    <button id="record" type="button">Record</button>
    <button id="stop" type="button" disabled>Stop</button>
    <p id="message" role="status">The microphone is off.</p>
    <audio id="player" controls hidden></audio>
  </main>
</body>
</html>
```

**`microphone/js/devices/recorder.js`**

```js
export async function startRecording() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
  const recorder = new MediaRecorder(stream)
  const pieces = []

  recorder.addEventListener('dataavailable', (event) => pieces.push(event.data))

  const finished = new Promise((resolve) => {
    recorder.addEventListener('stop', () => {
      for (const track of stream.getTracks()) {
        track.stop()
      }
      resolve(new Blob(pieces, { type: recorder.mimeType }))
    })
  })

  recorder.start()
  return { recorder, finished }
}
```

**`microphone/js/main.js`**

```js
import { startRecording } from './devices/recorder.js'

const recordButton = document.querySelector('#record')
const stopButton = document.querySelector('#stop')
const message = document.querySelector('#message')
const player = document.querySelector('#player')

recordButton.addEventListener('click', async () => {
  recordButton.disabled = true
  message.textContent = 'Waiting for permission.'
  try {
    const { recorder, finished } = await startRecording()
    stopButton.onclick = () => recorder.stop()
    stopButton.disabled = false
    message.textContent = 'Recording.'

    const sound = await finished
    URL.revokeObjectURL(player.src)
    player.src = URL.createObjectURL(sound)
    player.hidden = false
    message.textContent = 'The microphone is off.'
  } catch (error) {
    message.textContent = error.name === 'NotAllowedError'
      ? 'The microphone is blocked. Allow it for this page in your browser.'
      : `The microphone did not work: ${error.message}`
  }
  stopButton.disabled = true
  recordButton.disabled = false
})
```

- The sound comes in pieces. `new Blob(pieces, ...)` joins them into one file.
- `finished` is a promise. `await finished` waits until the person clicks **Stop**, or until the microphone is pulled out.
- `question ? a : b` is a short `if`: `a` when the answer is yes, `b` when it is no.
- `recorder.mimeType` is the kind of file. It is not the same in every browser, so do not write `.mp3` or `.webm` yourself.

**Run it:** `npx http-server microphone -a 127.0.0.1 -p 8080 -c-1`. Record a few seconds, stop, and press play. The microphone sign in the browser must be gone after **Stop**.

**Common errors** have the same names as for [the camera](#when-the-camera-does-not-work). If the recording is silent, the system uses another microphone. Choose the right one in the system's sound settings. The settings for permission on Windows, Mac and Linux are in the same places too, under Microphone.

## Location

1. The person clicks **Where am I?**, and the browser asks whether this page may know the location.
2. After yes, the browser works out the place from GPS, Wi-Fi or the network. This can take a few seconds.
3. The page gets two numbers, latitude and longitude, and how exact they are in metres.

If the answer is no, the page says so. A good page then lets the person type a place.

This page asks once. It does not follow the person, so there is nothing to turn off after it. Location is private: ask only when you need it, and do not save it without a reason.

**`location/index.html`**

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Location</title>
  <script type="module" src="js/main.js"></script>
</head>
<body>
  <main>
    <h1>Location</h1>
    <button id="find" type="button">Where am I?</button>
    <p id="message" role="status"></p>
    <a id="map" hidden>Open the map</a>
  </main>
</body>
</html>
```

**`location/js/devices/location.js`**

```js
export function getLocation() {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 15000 })
  })
}
```

**`location/js/main.js`**

```js
import { getLocation } from './devices/location.js'

const messages = {
  1: 'The location is blocked. Allow it for this page in your browser.',
  2: 'Your device could not find the location.',
  3: 'It took too long. Try again.',
}

const button = document.querySelector('#find')
const message = document.querySelector('#message')
const map = document.querySelector('#map')

button.addEventListener('click', async () => {
  button.disabled = true
  message.textContent = 'Looking for your location.'
  try {
    const { coords } = await getLocation()
    const latitude = coords.latitude.toFixed(5)
    const longitude = coords.longitude.toFixed(5)
    message.textContent = `${latitude}, ${longitude}, within ${Math.round(coords.accuracy)} metres`
    map.href = `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=15/${latitude}/${longitude}`
    map.hidden = false
  } catch (error) {
    message.textContent = messages[error.code]
  }
  button.disabled = false
})
```

- `getCurrentPosition` wants two functions: one for success and one for failure. The promise gives it `resolve` and `reject`.
- `timeout: 15000` means: give up after 15000 milliseconds, which is 15 seconds.
- `error.code` is a number from 1 to 3 here, not a name as with the camera.
- Clicking the map link sends the place to OpenStreetMap. Before the click, your code sends it nowhere. The browser itself may ask an online service to work it out.

**Run it:** `npx http-server location -a 127.0.0.1 -p 8080 -c-1`. Click, allow it, open the map and see whether it is right. To try another place, open the developer tools in Chrome with `F12`, press `Ctrl+Shift+P` (`Cmd+Shift+P` on a Mac), type `sensors` and choose a city.

**Systems:** a phone with GPS can be right within metres. A computer guesses from Wi-Fi or the network, and can be wrong by kilometres. Location must also be on in the settings of Windows, Mac or the phone. If it is off there, you get code 1 or 2.

## Files

A page cannot look through someone's files. It gets only the file that the person picks. So there is no permission question: picking is the permission. If the person closes the window without picking, nothing happens.

This page opens a text file, lets you change it, and saves it as a new file in the download folder.

**`files/index.html`**

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Files</title>
  <script type="module" src="js/main.js"></script>
</head>
<body>
  <main>
    <h1>Files</h1>
    <p>
      <label for="file">Text file, up to 1 MB</label>
      <input id="file" type="file" accept=".txt,.md,.csv">
    </p>
    <p id="message" role="status"></p>
    <p>
      <label for="text">Text</label><br>
      <textarea id="text" rows="12" cols="40"></textarea>
    </p>
    <button id="save" type="button">Save as a new file</button>
  </main>
</body>
</html>
```

**`files/js/files/text-files.js`**

```js
const maxBytes = 1_000_000

export async function readTextFile(file) {
  if (file.size > maxBytes) throw new Error('This file is too big. The limit is 1 MB.')
  const bytes = await file.arrayBuffer()
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    throw new Error('This is not a UTF-8 text file.')
  }
}

export function saveTextFile(name, text) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }))
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000)
}
```

**`files/js/main.js`**

```js
import { readTextFile, saveTextFile } from './files/text-files.js'

const input = document.querySelector('#file')
const message = document.querySelector('#message')
const text = document.querySelector('#text')

input.addEventListener('change', async () => {
  const file = input.files[0]
  if (!file) return
  try {
    text.value = await readTextFile(file)
    message.textContent = `Opened ${file.name}`
  } catch (error) {
    message.textContent = error.message
  }
})

document.querySelector('#save').addEventListener('click', () => {
  saveTextFile(input.files[0]?.name ?? 'new.txt', text.value)
  message.textContent = 'Look in your download folder.'
})
```

- `accept` only filters what the file window shows. A person can still pick something else, so the code checks again.
- UTF-8 is the usual way to store text as bytes. `fatal: true` makes the decoder fail on other data, such as a photo, and not show strange signs.
- `1_000_000` is one million. The `_` is only there to make it easy to read.
- `input.files[0]?.name` means: take the name if there is a file, and `undefined` if not.
- Your code writes `text.value` and `textContent`, never `innerHTML`. With `innerHTML`, a file with HTML in it could run code in your page.
- The address of the new file is given back after a minute, when the download has started for sure.

**Run it:** `npx http-server files -a 127.0.0.1 -p 8080 -c-1`. Open a small `.txt` file, add a word, save, and open the new file from your download folder. The old file is not changed.

**Common errors:** nothing happens when you pick the same file twice, because `change` runs only for a new choice. An old text file from Windows may not be UTF-8. Save it again as UTF-8 in your editor.

**Systems:** it works the same on Windows, Mac and Linux. On an iPhone, the new file goes to the Files app.

## Saving data

`localStorage` keeps texts in the browser, for this page's address, on this device. They are still there after a reload or a restart. There is no permission question. It is not for secrets: every script on the page can read it, and the person can delete it.

This page keeps a shopping list.

**`saving/index.html`**

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Shopping list</title>
  <script type="module" src="js/main.js"></script>
</head>
<body>
  <main>
    <h1>Shopping list</h1>
    <form id="form">
      <label for="name">Item</label>
      <input id="name" required maxlength="50" autocomplete="off">
      <button>Add</button>
    </form>
    <p id="message" role="status"></p>
    <ul id="list"></ul>
  </main>
</body>
</html>
```

**`saving/js/storage/items.js`**

```js
const key = 'shopping-list'

export function loadItems() {
  return JSON.parse(localStorage.getItem(key) ?? '[]')
}

export function saveItems(items) {
  localStorage.setItem(key, JSON.stringify(items))
}
```

**`saving/js/main.js`**

```js
import { loadItems, saveItems } from './storage/items.js'

const form = document.querySelector('#form')
const input = document.querySelector('#name')
const message = document.querySelector('#message')
const list = document.querySelector('#list')

function show(items) {
  list.replaceChildren()
  for (const [index, item] of items.entries()) {
    const row = document.createElement('li')
    const removeButton = document.createElement('button')
    removeButton.textContent = `Remove ${item}`
    removeButton.addEventListener('click', () => change(items.toSpliced(index, 1)))
    row.append(`${item} `, removeButton)
    list.append(row)
  }
}

function change(items) {
  try {
    saveItems(items)
    show(items)
    message.textContent = 'Saved.'
  } catch (error) {
    message.textContent = `Not saved: ${error.message}`
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault()
  const name = input.value.trim()
  if (!name) return
  change([...loadItems(), name])
  form.reset()
})

show(loadItems())
```

- `localStorage` keeps only text. `JSON.stringify` turns a list into text, and `JSON.parse` turns it back.
- `?? '[]'` is for the first visit, when nothing is saved yet. `[]` is an empty list.
- `[...loadItems(), name]` makes a new list: all the old items, then the new one.
- `toSpliced(index, 1)` gives a new list without the item at that place.
- `preventDefault` stops the browser from loading the page again, which is what a form normally does.

**Run it:** `npx http-server saving -a 127.0.0.1 -p 8080 -c-1`. Add two items and reload. They are still there. In Chrome, press `F12` and open **Application**, then **Local storage**, to see the text.

**Delete it all:** in the console, run `localStorage.clear()`.

**Common errors:** `QuotaExceededError` means the storage is full. Browsers give about 5 MB. For photos or much data, look up IndexedDB. `SyntaxError` from `JSON.parse` means the saved text is damaged, often because you changed it by hand. Delete it.

**Systems:** the same everywhere. In a private window it is deleted when you close it. Safari can delete it after seven days without a visit. It does not travel to the person's other devices. That needs a server with [a database](../add-a-database.md).

## Web API

A web API is an address that answers with data. [How an API works](../how-apis-work.md) explains the requests. This page asks Open-Meteo for the temperature in a city. It is free for non-commercial use and needs no key.

There is no permission question. Your code can only read answers from servers that allow other pages to ask. This rule is called CORS, and Open-Meteo allows it.

**`weather/index.html`**

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Weather</title>
  <script type="module" src="js/main.js"></script>
</head>
<body>
  <main>
    <h1>Weather</h1>
    <label for="city">City</label>
    <select id="city">
      <option value="21.03,105.85">Hanoi</option>
      <option value="-1.29,36.82">Nairobi</option>
      <option value="48.85,2.35">Paris</option>
    </select>
    <button id="ask" type="button">Show temperature</button>
    <p id="message" role="status"></p>
    <p>Weather data by <a href="https://open-meteo.com/">Open-Meteo.com</a></p>
  </main>
</body>
</html>
```

**`weather/js/services/weather.js`**

```js
export async function getTemperature(latitude, longitude) {
  const url = new URL('https://api.open-meteo.com/v1/forecast')
  url.searchParams.set('latitude', latitude)
  url.searchParams.set('longitude', longitude)
  url.searchParams.set('current', 'temperature_2m')

  const response = await fetch(url, { signal: AbortSignal.timeout(10_000) })
  if (!response.ok) throw new Error(`The weather server answered ${response.status}.`)
  const data = await response.json()
  return data.current.temperature_2m
}
```

**`weather/js/main.js`**

```js
import { getTemperature } from './services/weather.js'

const city = document.querySelector('#city')
const button = document.querySelector('#ask')
const message = document.querySelector('#message')

button.addEventListener('click', async () => {
  const name = city.selectedOptions[0].textContent
  const [latitude, longitude] = city.value.split(',')
  button.disabled = true
  message.textContent = 'Asking.'
  try {
    const temperature = await getTemperature(latitude, longitude)
    message.textContent = `${name}: ${temperature} °C`
  } catch (error) {
    message.textContent = `No weather now. ${error.message}`
  }
  button.disabled = false
})
```

- `searchParams.set` puts the values after the `?` in the address and takes care of special signs.
- `fetch` sends the request. It does not fail on answers such as `404` or `500`, so the code checks `response.ok`.
- `AbortSignal.timeout(10_000)` gives up after 10 seconds.
- `response.json()` turns the text of the answer into an object.

**Run it:** `npx http-server weather -a 127.0.0.1 -p 8080 -c-1`. Pick a city and click. Then turn off your internet connection and click again. The page must show a message, not stay empty.

**Common errors:**

| You see | Why |
|---|---|
| `Failed to fetch` in Chrome | No connection, a wrong address, or the server does not allow your page (CORS). The console says which one |
| `signal timed out` in Chrome | No answer in 10 seconds |
| `The weather server answered 400.` | A value in the address is wrong |

**Keys:** many APIs want a secret key. Never put it in these files, because every visitor can read them. Let your own server ask, as in the [JavaScript app guide](../languages/javascript.md#env).

**Systems:** the same everywhere.

## Clipboard

Copying works right after a click, usually without a question. Pasting is more private. Chrome asks for permission. Firefox and Safari show a small **Paste** button that the person must click. If the person says no, the page says so.

**`clipboard/index.html`**

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Clipboard</title>
  <script type="module" src="js/main.js"></script>
</head>
<body>
  <main>
    <h1>Clipboard</h1>
    <p>
      <label for="text">Text</label>
      <input id="text" value="Bread, milk and eggs">
    </p>
    <button id="copy" type="button">Copy</button>
    <button id="paste" type="button">Paste</button>
    <p id="message" role="status"></p>
  </main>
</body>
</html>
```

**`clipboard/js/main.js`**

```js
const text = document.querySelector('#text')
const message = document.querySelector('#message')

document.querySelector('#copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(text.value)
    message.textContent = 'Copied.'
  } catch {
    message.textContent = 'Not copied. Select the text and press Ctrl+C, or Cmd+C on a Mac.'
  }
})

document.querySelector('#paste').addEventListener('click', async () => {
  try {
    text.value = await navigator.clipboard.readText()
    message.textContent = 'Pasted.'
  } catch {
    message.textContent = 'Not pasted. Click in the text and press Ctrl+V, or Cmd+V on a Mac.'
  }
})
```

This page is so small that one file is enough. Make a second file when a second page needs the same function.

**Run it:** `npx http-server clipboard -a 127.0.0.1 -p 8080 -c-1`. Click **Copy**, then paste into another program. Copy something there, come back and click **Paste**.

**Common errors:** `NotAllowedError` means the person said no, or your code did not run right after a click. `Cannot read properties of undefined (reading 'writeText')` means the page is not on `https` or `localhost`.

**Systems:** the same everywhere, except for the question before pasting.

## What was tested

December 2026, Electron 42, which uses the same browser engine as Chrome, on Linux. The camera and the microphone were the browser's built-in test devices, the location was a set place, and the clipboard was a stand-in. Tested: yes, no and no camera, a page without `https`, the photo and the sound themselves, that both devices turn off, files that are too big or not text, full storage, and the weather with and without a connection.

Not tested: real cameras and microphones, phones, Firefox, Safari, Windows and Mac. What this page says about them comes from what the browsers and systems document.

## Next

- [Learn JavaScript](javascript.md): the language, folders and imports.
- [JavaScript app structure, stack and publishing](../languages/javascript.md): put your page online.
