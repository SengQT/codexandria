# TypeScript with real things: camera, files and more

Small web pages that use the real parts of a phone or computer. Each section is its own project, and you can run it as it is. If words such as `import` or `await` are new to you, read [the language guide](typescript.md) first.

| You want | Use | Section |
|---|---|---|
| Show the camera and take a photo | `getUserMedia` | [Camera](#camera) |
| Record sound | `getUserMedia` and `MediaRecorder` | [Microphone](#microphone) |
| Find where the person is | `navigator.geolocation` | [Location](#location) |
| Open and save a text file | `<input type="file">` and `Blob` | [Files](#files) |
| Keep something after the page closes | `localStorage` | [Saving data](#saving-data) |
| Get data from the internet | `fetch` | [Web API](#web-api) |
| Copy and paste | `navigator.clipboard` | [Clipboard](#clipboard) |

All of these are built into the browser. You install only two tools: **TypeScript**, which checks your types, and **Vite**, which turns your `.ts` files into JavaScript that a browser can run. You need Node.js 22.12 or newer. The examples were checked in December 2026.

## Camera

A page that shows the camera, takes a photo, lets you save it and turns the camera off.

### What happens

1. The person presses **Start camera**.
2. The browser, not your code, asks if this page may use the camera.
3. If they say yes, your code gets a stream, which is live video, and shows it in a `<video>`.
4. **Take photo** copies one picture out of the video.
5. **Stop camera** turns the camera off.

If they say no, `getUserMedia` fails with an error named `NotAllowedError`. Your code cannot ask around that. It can only explain how to allow the camera.

**The address matters.** Browsers give the camera only to pages on `https` or on `localhost`, which means your own computer. On a plain `http` address, `navigator.mediaDevices` does not exist.

### Where the files go

- `camera/`
  - `index.html`: the page, with the buttons and the video. Vite looks for it here.
  - `package.json`: the tools and commands
  - `tsconfig.json`: the settings for TypeScript
  - `src/`: all your code
    - `main.ts`: connects the buttons to the code. The page loads this file.
    - `camera/camera.ts`: start, take a photo, stop. It knows nothing about buttons, so you can use it in another app.
    - `text/camera-message.ts`: turns an error into a sentence a person understands

### The settings

**`camera/package.json`**

```json
{
  "name": "browser-example",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build"
  },
  "devDependencies": {
    "typescript": "^7.1.2",
    "vite": "^8.4.5"
  }
}
```

**`camera/tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "es2023",
    "module": "esnext",
    "moduleResolution": "bundler",
    "lib": ["ES2023", "DOM"],
    "strict": true,
    "noEmit": true,
    "allowImportingTsExtensions": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true
  },
  "include": ["src"]
}
```

- `"lib": ["ES2023", "DOM"]` tells TypeScript about the language and about browser things such as `HTMLVideoElement`.
- `"strict": true` turns on the useful checks.
- `"moduleResolution": "bundler"` and `"allowImportingTsExtensions": true` fit Vite, and let you write `.ts` in imports.
- `"noEmit": true` means that TypeScript only checks. Vite makes the JavaScript.

### The page

**`camera/index.html`**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Camera</title>
    <style>
      video, img { display: block; max-width: 100%; }
      [hidden] { display: none; }
    </style>
  </head>
  <body>
    <h1>Camera</h1>
    <button id="start" type="button">Start camera</button>
    <button id="take" type="button" disabled>Take photo</button>
    <button id="stop" type="button" disabled>Stop camera</button>
    <video id="preview" muted playsinline></video>
    <img id="photo" alt="The photo you took" hidden>
    <a id="save" download="photo.jpg" hidden>Save photo</a>
    <p id="message" role="status"></p>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```

- An `id` is a name that your code uses to find a tag.
- `playsinline` keeps the video inside the page on iPhones. `muted` lets it play without sound.
- `role="status"` makes screen readers read new messages aloud.

### The camera code

**`camera/src/camera/camera.ts`**

```ts
export async function startCamera(video: HTMLVideoElement): Promise<void> {
  if (!navigator.mediaDevices) {
    throw new Error('The camera needs an https address or localhost.')
  }
  video.srcObject = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: 'user' },
    audio: false,
  })
  await video.play()
}

export async function takePhoto(video: HTMLVideoElement): Promise<Blob> {
  const canvas = new OffscreenCanvas(video.videoWidth, video.videoHeight)
  const context = canvas.getContext('2d')
  if (!context) {
    throw new Error('This browser cannot draw the photo.')
  }
  context.drawImage(video, 0, 0)
  return canvas.convertToBlob({ type: 'image/jpeg', quality: 0.9 })
}

export function stopCamera(video: HTMLVideoElement): void {
  if (video.srcObject instanceof MediaStream) {
    for (const track of video.srcObject.getTracks()) {
      track.stop()
    }
  }
  video.srcObject = null
}
```

- `export` lets other files use the function.
- `getUserMedia({ video: ..., audio: false })` asks for the camera only. Ask for nothing you do not need.
- `facingMode: 'user'` prefers the front camera. Use `'environment'` for the back camera of a phone.
- `await` waits for the answer. The person may take a minute to decide.
- An `OffscreenCanvas` is a drawing area in memory. `drawImage` copies one picture from the video to it.
- A `Blob` is a piece of file data in memory. Here it is a JPEG photo.
- `track.stop()` turns the camera off. Hiding the video does not.

**`camera/src/text/camera-message.ts`**

```ts
export function cameraMessage(error: unknown): string {
  if (!(error instanceof Error)) return 'The camera did not start.'
  if (error.name === 'NotAllowedError') {
    return 'The camera is blocked. Allow it in the site settings of your browser, then try again.'
  }
  if (error.name === 'NotFoundError') {
    return 'No camera found. Connect one, then try again.'
  }
  if (error.name === 'NotReadableError') {
    return 'The camera is busy. Close other apps that use it, then try again.'
  }
  return error.message
}
```

`unknown` means "we do not know the type yet". TypeScript makes you check it first, which `instanceof Error` does.

### Use both from another folder

**`camera/src/main.ts`**

```ts
import { startCamera, stopCamera, takePhoto } from './camera/camera.ts'
import { cameraMessage } from './text/camera-message.ts'

const startButton = document.querySelector<HTMLButtonElement>('#start')!
const takeButton = document.querySelector<HTMLButtonElement>('#take')!
const stopButton = document.querySelector<HTMLButtonElement>('#stop')!
const preview = document.querySelector<HTMLVideoElement>('#preview')!
const photo = document.querySelector<HTMLImageElement>('#photo')!
const saveLink = document.querySelector<HTMLAnchorElement>('#save')!
const message = document.querySelector<HTMLParagraphElement>('#message')!

function showCameraOn(isOn: boolean): void {
  startButton.disabled = isOn
  takeButton.disabled = !isOn
  stopButton.disabled = !isOn
}

startButton.addEventListener('click', async () => {
  startButton.disabled = true
  message.textContent = 'Waiting for the camera'
  try {
    await startCamera(preview)
    showCameraOn(true)
    message.textContent = 'The camera is on'
  } catch (error) {
    stopCamera(preview)
    showCameraOn(false)
    message.textContent = cameraMessage(error)
  }
})

takeButton.addEventListener('click', async () => {
  try {
    const picture = await takePhoto(preview)
    URL.revokeObjectURL(photo.src)
    photo.src = URL.createObjectURL(picture)
    photo.hidden = false
    saveLink.href = photo.src
    saveLink.hidden = false
    message.textContent = `Photo taken: ${Math.round(picture.size / 1000)} KB`
  } catch (error) {
    message.textContent = cameraMessage(error)
  }
})

stopButton.addEventListener('click', () => {
  stopCamera(preview)
  showCameraOn(false)
  message.textContent = 'The camera is off'
})
```

Look at the first line:

| Part | Meaning |
|---|---|
| `import { ... }` | Get these names from another file |
| `startCamera, stopCamera, takePhoto` | The names, exactly as after `export function` |
| `./` | Start in the folder of this file, which is `src/` |
| `camera/camera.ts` | Go into `camera/` and take `camera.ts` |

More lines worth knowing:

- `querySelector<HTMLButtonElement>('#start')` finds the tag with `id="start"`. The part in `< >` tells TypeScript what kind of tag it is.
- `!` at the end says "I am sure it exists". TypeScript believes you, so check the spelling of the `id`.
- `URL.createObjectURL` makes a temporary address for the photo. `revokeObjectURL` frees the old one.
- If starting fails, `catch` also calls `stopCamera`, so the camera never stays on by accident.

### Run it

In the `camera` folder:

```sh
npm install
npm run dev
```

Open the address it prints, normally `http://localhost:5173`. Press `Ctrl+C` in the terminal to stop.

### Check that it works

1. Press **Start camera** and allow it. You see yourself.
2. Press **Take photo**. The photo appears with its size.
3. Press **Save photo** and open the file.
4. Press **Stop camera**. The camera light goes off.
5. Block the camera in the site settings, next to the address, and press **Start camera** again. You see a message, not a broken page.

Vite does not check types while you work. `npm run build` does, and then it writes the finished page to `dist/`.

### If the camera does not work

| Error name or message | Meaning | Fix |
|---|---|---|
| `NotAllowedError` | The person, the browser or the system said no | Allow it in the site settings. On Windows and Mac, also allow the browser in the privacy settings of the system |
| `NotFoundError` | There is no camera | Connect one |
| `NotReadableError` | The camera is there but cannot be used | Close other apps that use it |
| The camera needs an https address or localhost. | The page is on plain `http` | Use `localhost`, or put the page online with `https` |

### On phones and other systems

It is the same code for Chrome, Edge, Firefox and Safari on Windows, Mac, Linux, Android and iPhone. On a phone, `localhost` is the phone itself, and your computer's address is plain `http`, so the camera is blocked there. To try it on a phone, put the page online with `https` first.

### The same camera in a Next.js app

Make the app with `npx create-next-app@latest`. See [the TypeScript app guide](../languages/typescript.md#start-it). Then:

1. Copy `camera.ts` and `camera-message.ts` to `lib/`. They need no change.
2. Put the screen part in `components/`. It is reused by pages, and it is not a page itself.
3. Show the component in `app/page.tsx`.

In `components/camera.tsx`:

```tsx
'use client'

import { useEffect, useRef, useState } from 'react'
import { startCamera, stopCamera, takePhoto } from '../lib/camera'
import { cameraMessage } from '../lib/camera-message'

export function Camera() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isOn, setIsOn] = useState(false)
  const [photo, setPhoto] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    const video = videoRef.current
    return () => {
      if (video) stopCamera(video)
    }
  }, [])

  useEffect(() => {
    return () => URL.revokeObjectURL(photo)
  }, [photo])

  async function start() {
    const video = videoRef.current
    if (!video) return
    try {
      await startCamera(video)
      if (!video.isConnected) {
        stopCamera(video)
        return
      }
      setIsOn(true)
      setMessage('The camera is on')
    } catch (error) {
      stopCamera(video)
      setMessage(cameraMessage(error))
    }
  }

  async function take() {
    const video = videoRef.current
    if (!video) return
    try {
      setPhoto(URL.createObjectURL(await takePhoto(video)))
    } catch (error) {
      setMessage(cameraMessage(error))
    }
  }

  function stop() {
    if (videoRef.current) stopCamera(videoRef.current)
    setIsOn(false)
    setMessage('The camera is off')
  }

  return (
    <section>
      <button type="button" onClick={start} disabled={isOn}>Start camera</button>
      <button type="button" onClick={take} disabled={!isOn}>Take photo</button>
      <button type="button" onClick={stop} disabled={!isOn}>Stop camera</button>
      <video ref={videoRef} muted playsInline />
      <p role="status">{message}</p>
      {photo && <a href={photo} download="photo.jpg">Save photo</a>}
    </section>
  )
}
```

In `app/page.tsx`:

```tsx
import { Camera } from '../components/camera'

export default function Page() {
  return (
    <main>
      <h1>Camera</h1>
      <Camera />
    </main>
  )
}
```

- `'use client'` must be the first line. The camera, clicks and `useState` exist only in the browser, not on the server.
- `useRef` holds the video tag. It is used here in place of `querySelector`.
- The first `useEffect` returns a function that React runs when the person leaves the page. It turns the camera off.
- `isConnected` is false if the person left while the browser was still asking. Then the camera is turned off again.
- `../lib/camera` goes up one folder and into `lib/`. Next.js finds the file without `.ts`.

## Start the other projects

Each one below is its own folder. Add the files shown, then run `npm install` and `npm run dev` there. `package.json` and `tsconfig.json` are the same as for the camera. They are repeated so that every folder works alone.

## Microphone

Records your voice and plays it back. The browser asks for permission. If the person says no, the page shows a message and stays off.

`index.html` is the page, `src/main.ts` handles the buttons, and `src/audio/` holds the recording code, away from the buttons.

**`microphone/package.json`**

```json
{
  "name": "browser-example",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build"
  },
  "devDependencies": {
    "typescript": "^7.1.2",
    "vite": "^8.4.5"
  }
}
```

**`microphone/tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "es2023",
    "module": "esnext",
    "moduleResolution": "bundler",
    "lib": ["ES2023", "DOM"],
    "strict": true,
    "noEmit": true,
    "allowImportingTsExtensions": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true
  },
  "include": ["src"]
}
```

**`microphone/index.html`**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Microphone</title>
  </head>
  <body>
    <h1>Microphone</h1>
    <button id="record" type="button">Record</button>
    <button id="stop" type="button" disabled>Stop</button>
    <audio id="player" controls hidden></audio>
    <p id="message" role="status"></p>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```

**`microphone/src/audio/record.ts`**

```ts
export async function startRecording(onFinish: (sound: Blob) => void): Promise<MediaRecorder> {
  if (!navigator.mediaDevices) {
    throw new Error('The microphone needs an https address or localhost.')
  }
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
  const recorder = new MediaRecorder(stream)
  recorder.addEventListener('dataavailable', (event) => {
    for (const track of stream.getTracks()) {
      track.stop()
    }
    onFinish(event.data)
  })
  recorder.start()
  return recorder
}
```

**`microphone/src/main.ts`**

```ts
import { startRecording } from './audio/record.ts'

const recordButton = document.querySelector<HTMLButtonElement>('#record')!
const stopButton = document.querySelector<HTMLButtonElement>('#stop')!
const player = document.querySelector<HTMLAudioElement>('#player')!
const message = document.querySelector<HTMLParagraphElement>('#message')!

let recorder: MediaRecorder | undefined

function showSound(sound: Blob): void {
  URL.revokeObjectURL(player.src)
  player.src = URL.createObjectURL(sound)
  player.hidden = false
  recordButton.disabled = false
  stopButton.disabled = true
  message.textContent = `The microphone is off. Recorded ${Math.round(sound.size / 1000)} KB`
}

recordButton.addEventListener('click', async () => {
  recordButton.disabled = true
  message.textContent = 'Waiting for the microphone'
  try {
    recorder = await startRecording(showSound)
    stopButton.disabled = false
    message.textContent = 'Recording'
  } catch (error) {
    recordButton.disabled = false
    message.textContent = `Could not record. ${error instanceof Error ? error.message : ''}`
  }
})

stopButton.addEventListener('click', () => {
  recorder?.stop()
})
```

- `onFinish: (sound: Blob) => void` means "give me a function that takes a sound and returns nothing". It is called when the recording is ready.
- `dataavailable` happens after `recorder.stop()`. `track.stop()` then turns the microphone off.
- `recorder?.stop()` means "stop it, if there is one".

**Check it:** press **Record**, speak, press **Stop**, then play it. The microphone sign in the browser tab goes away.

**Common errors:** the same names as for the camera, such as `NotAllowedError` and `NotFoundError`.

**Differences:** browsers save sound in different formats, often WebM in Chrome and MP4 in Safari. Read `sound.type` before you give the file a name.

## Location

Shows where the device is. The browser asks first. A location is private: ask only after a button press, and do not save it without a reason.

`src/location/` holds the code that asks. `src/main.ts` shows the answer.

**`location/package.json`**

```json
{
  "name": "browser-example",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build"
  },
  "devDependencies": {
    "typescript": "^7.1.2",
    "vite": "^8.4.5"
  }
}
```

**`location/tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "es2023",
    "module": "esnext",
    "moduleResolution": "bundler",
    "lib": ["ES2023", "DOM"],
    "strict": true,
    "noEmit": true,
    "allowImportingTsExtensions": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true
  },
  "include": ["src"]
}
```

**`location/index.html`**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Location</title>
  </head>
  <body>
    <h1>Location</h1>
    <button id="find" type="button">Find my location</button>
    <a id="map" target="_blank" rel="noreferrer" hidden>Open the map</a>
    <p id="message" role="status"></p>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```

**`location/src/location/find-location.ts`**

```ts
export function findLocation(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 10_000 })
  })
}

export function locationMessage(error: unknown): string {
  if (!(error instanceof GeolocationPositionError)) return 'Something went wrong.'
  if (error.code === error.PERMISSION_DENIED) {
    return 'Location is blocked. Allow it in the site settings of your browser, then try again.'
  }
  if (error.code === error.TIMEOUT) return 'It took too long. Try again.'
  return 'Your device could not find its location.'
}
```

**`location/src/main.ts`**

```ts
import { findLocation, locationMessage } from './location/find-location.ts'

const findButton = document.querySelector<HTMLButtonElement>('#find')!
const mapLink = document.querySelector<HTMLAnchorElement>('#map')!
const message = document.querySelector<HTMLParagraphElement>('#message')!

findButton.addEventListener('click', async () => {
  findButton.disabled = true
  message.textContent = 'Looking for your location'
  try {
    const { latitude, longitude, accuracy } = (await findLocation()).coords
    message.textContent = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}, within ${Math.round(accuracy)} metres`
    mapLink.href = `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=15/${latitude}/${longitude}`
    mapLink.hidden = false
  } catch (error) {
    message.textContent = locationMessage(error)
  }
  findButton.disabled = false
})
```

- `getCurrentPosition` is older and does not work with `await`. `new Promise` wraps it: `resolve` gives the answer and `reject` gives the error.
- `10_000` is 10000 milliseconds, which is 10 seconds. The `_` only makes it easier to read.
- It asks once, so there is nothing to turn off.
- The map link sends the location to OpenStreetMap, but only when somebody clicks it.

**Check it:** press the button, allow it, and compare the map with where you are.

**Differences:** a phone with GPS is often close. A computer guesses from networks, so it can be far off. `accuracy` says how far, in metres. The location service of the system must be on too.

## Files

Opens a text file, lets you change it, and saves a copy. A page can never look through your files. It sees only the file the person picks, so there is no permission question. If they cancel, nothing happens.

`src/files/` reads and saves. `src/main.ts` connects it to the page.

**`files/package.json`**

```json
{
  "name": "browser-example",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build"
  },
  "devDependencies": {
    "typescript": "^7.1.2",
    "vite": "^8.4.5"
  }
}
```

**`files/tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "es2023",
    "module": "esnext",
    "moduleResolution": "bundler",
    "lib": ["ES2023", "DOM"],
    "strict": true,
    "noEmit": true,
    "allowImportingTsExtensions": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true
  },
  "include": ["src"]
}
```

**`files/index.html`**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Files</title>
  </head>
  <body>
    <h1>Files</h1>
    <p>
      <label for="file">Open a text file</label>
      <input id="file" type="file" accept=".txt,text/plain">
    </p>
    <p>
      <label for="text">Text</label>
      <textarea id="text" rows="10" cols="40"></textarea>
    </p>
    <button id="save" type="button">Save a copy</button>
    <p id="message" role="status"></p>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```

**`files/src/files/text-file.ts`**

```ts
const maxBytes = 1_000_000

export async function readTextFile(file: File): Promise<string> {
  if (file.size > maxBytes) {
    throw new Error('This file is too big. The limit is 1 MB.')
  }
  const bytes = await file.arrayBuffer()
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    throw new Error('This is not a UTF-8 text file.')
  }
}

export function saveTextFile(name: string, text: string): void {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }))
  link.download = name
  link.click()
}
```

**`files/src/main.ts`**

```ts
import { readTextFile, saveTextFile } from './files/text-file.ts'

const fileInput = document.querySelector<HTMLInputElement>('#file')!
const textArea = document.querySelector<HTMLTextAreaElement>('#text')!
const saveButton = document.querySelector<HTMLButtonElement>('#save')!
const message = document.querySelector<HTMLParagraphElement>('#message')!

fileInput.addEventListener('change', async () => {
  const file = fileInput.files?.[0]
  if (!file) return
  try {
    textArea.value = await readTextFile(file)
    message.textContent = `Opened ${file.name}`
  } catch (error) {
    message.textContent = error instanceof Error ? error.message : 'Could not open the file.'
  }
})

saveButton.addEventListener('click', () => {
  saveTextFile('copy.txt', textArea.value)
  message.textContent = 'Saved as copy.txt'
})
```

- `accept` only helps the person pick. It does not protect you, so the code checks the size and the content too.
- `fatal: true` makes the decoder fail when the file is not text, such as a photo.
- `files?.[0]` is the first file, or `undefined` if there is none.

**Check it:** open a `.txt` file, change a word, save, and open `copy.txt` from your downloads folder. Then rename a photo to `photo.txt` and open it. You see "This is not a UTF-8 text file."

**Differences:** the browser decides where the copy goes, and may ask. The original file never changes.

## Saving data

Notes that are still there after you close the page. `localStorage` keeps text in this browser, on this device. It needs no permission.

`src/storage/` is the only place that knows how notes are saved. If you use a database later, you change only that file.

**`saving/package.json`**

```json
{
  "name": "browser-example",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build"
  },
  "devDependencies": {
    "typescript": "^7.1.2",
    "vite": "^8.4.5"
  }
}
```

**`saving/tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "es2023",
    "module": "esnext",
    "moduleResolution": "bundler",
    "lib": ["ES2023", "DOM"],
    "strict": true,
    "noEmit": true,
    "allowImportingTsExtensions": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true
  },
  "include": ["src"]
}
```

**`saving/index.html`**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Notes</title>
  </head>
  <body>
    <h1>Notes</h1>
    <form id="form">
      <label for="note">New note</label>
      <input id="note" maxlength="200" required>
      <button id="add">Add</button>
    </form>
    <ul id="list"></ul>
    <p id="message" role="status"></p>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```

**`saving/src/storage/notes.ts`**

```ts
const key = 'notes'

export function loadNotes(): string[] {
  const text = localStorage.getItem(key)
  if (text === null) return []
  const data: unknown = JSON.parse(text)
  if (!Array.isArray(data) || !data.every((note) => typeof note === 'string')) {
    throw new Error('The saved notes are not a list of texts.')
  }
  return data
}

export function saveNotes(notes: string[]): void {
  localStorage.setItem(key, JSON.stringify(notes))
}
```

**`saving/src/main.ts`**

```ts
import { loadNotes, saveNotes } from './storage/notes.ts'

const form = document.querySelector<HTMLFormElement>('#form')!
const noteInput = document.querySelector<HTMLInputElement>('#note')!
const addButton = document.querySelector<HTMLButtonElement>('#add')!
const list = document.querySelector<HTMLUListElement>('#list')!
const message = document.querySelector<HTMLParagraphElement>('#message')!

let notes: string[] = []

function showNotes(): void {
  list.replaceChildren(
    ...notes.map((note, index) => {
      const item = document.createElement('li')
      const removeButton = document.createElement('button')
      removeButton.textContent = `Remove ${note}`
      removeButton.addEventListener('click', () => {
        changeNotes(notes.filter((_, other) => other !== index))
      })
      item.append(note, ' ', removeButton)
      return item
    }),
  )
}

function changeNotes(newNotes: string[]): boolean {
  try {
    saveNotes(newNotes)
  } catch {
    message.textContent = 'Not saved. The browser storage is full or blocked.'
    return false
  }
  notes = newNotes
  message.textContent = 'Saved'
  showNotes()
  return true
}

form.addEventListener('submit', (event) => {
  event.preventDefault()
  if (changeNotes([...notes, noteInput.value])) form.reset()
})

try {
  notes = loadNotes()
  showNotes()
} catch {
  addButton.disabled = true
  message.textContent = 'Your saved notes could not be read.'
}
```

- `JSON.stringify` turns the list into text, and `JSON.parse` turns it back.
- `!Array.isArray(data)` checks the saved data, because anyone can change it in the browser tools.
- `item.append(note, ...)` adds the note as text. Never use `innerHTML` for text that people typed. It could run their code.

**Check it:** add a note and reload the page. It is still there. To remove everything, delete the site data in the browser.

**Limits:** about 5 MB for each site. Another browser or device does not see it. Do not keep passwords here. For photos, use IndexedDB, which is made for bigger data.

## Web API

Asks a weather service for the temperature. It needs the internet, but no permission and no key. [How an API works](../how-apis-work.md) explains requests and answers.

`src/weather/` holds the cities and the request. `src/main.ts` shows the result.

**`web-api/package.json`**

```json
{
  "name": "browser-example",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build"
  },
  "devDependencies": {
    "typescript": "^7.1.2",
    "vite": "^8.4.5"
  }
}
```

**`web-api/tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "es2023",
    "module": "esnext",
    "moduleResolution": "bundler",
    "lib": ["ES2023", "DOM"],
    "strict": true,
    "noEmit": true,
    "allowImportingTsExtensions": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true
  },
  "include": ["src"]
}
```

**`web-api/index.html`**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Weather</title>
  </head>
  <body>
    <h1>Weather</h1>
    <label for="city">City</label>
    <select id="city"></select>
    <button id="show" type="button">Show temperature</button>
    <p>Weather data by <a href="https://open-meteo.com/">Open-Meteo.com</a></p>
    <p id="message" role="status"></p>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```

**`web-api/src/weather/cities.ts`**

```ts
export type City = { name: string; latitude: number; longitude: number }

export const cities: City[] = [
  { name: 'Hanoi', latitude: 21.03, longitude: 105.85 },
  { name: 'Lisbon', latitude: 38.72, longitude: -9.14 },
  { name: 'Nairobi', latitude: -1.29, longitude: 36.82 },
]
```

**`web-api/src/weather/get-temperature.ts`**

```ts
import type { City } from './cities.ts'

export async function getTemperature(city: City): Promise<number> {
  const address = new URL('https://api.open-meteo.com/v1/forecast')
  address.searchParams.set('latitude', String(city.latitude))
  address.searchParams.set('longitude', String(city.longitude))
  address.searchParams.set('current', 'temperature_2m')

  const response = await fetch(address, { signal: AbortSignal.timeout(10_000) })
  if (!response.ok) {
    throw new Error(`The weather service answered ${response.status}.`)
  }
  const data = await response.json()
  const temperature: unknown = data?.current?.temperature_2m
  if (typeof temperature !== 'number') {
    throw new Error('The weather service sent an answer without a temperature.')
  }
  return temperature
}
```

**`web-api/src/main.ts`**

```ts
import { cities } from './weather/cities.ts'
import { getTemperature } from './weather/get-temperature.ts'

const citySelect = document.querySelector<HTMLSelectElement>('#city')!
const showButton = document.querySelector<HTMLButtonElement>('#show')!
const message = document.querySelector<HTMLParagraphElement>('#message')!

for (const city of cities) {
  citySelect.add(new Option(city.name))
}

showButton.addEventListener('click', async () => {
  const city = cities[citySelect.selectedIndex]
  if (!city) return
  showButton.disabled = true
  message.textContent = 'Asking the weather service'
  try {
    message.textContent = `${city.name}: ${await getTemperature(city)} °C`
  } catch (error) {
    message.textContent = `No weather. ${error instanceof Error ? error.message : ''}`
  }
  showButton.disabled = false
})
```

- `import type { City }` gets only a type. Types vanish when the code runs. See [import type](typescript.md#types-need-import-type).
- `searchParams.set` builds the part after `?` safely.
- `fetch` does not fail on an answer such as `404`, so check `response.ok`.
- `AbortSignal.timeout(10_000)` gives up after 10 seconds.
- The answer comes from outside, so the code checks that the temperature really is a number.

**Check it:** pick a city and press the button. Then turn off your internet and press again. You see a message that starts with "No weather."

**Rules of this service:** Open-Meteo is free for non-commercial use, with fewer than 10,000 requests a day. Checked December 2026.

Never put a secret key in this kind of code. Everyone who opens the page can read it.

## Clipboard

Copies text, and pastes it back.

`src/clipboard/` talks to the clipboard. `src/main.ts` handles the buttons.

**`clipboard/package.json`**

```json
{
  "name": "browser-example",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build"
  },
  "devDependencies": {
    "typescript": "^7.1.2",
    "vite": "^8.4.5"
  }
}
```

**`clipboard/tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "es2023",
    "module": "esnext",
    "moduleResolution": "bundler",
    "lib": ["ES2023", "DOM"],
    "strict": true,
    "noEmit": true,
    "allowImportingTsExtensions": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true
  },
  "include": ["src"]
}
```

**`clipboard/index.html`**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Clipboard</title>
  </head>
  <body>
    <h1>Clipboard</h1>
    <label for="text">Text</label>
    <input id="text" value="Meet me at 6 pm">
    <button id="copy" type="button">Copy</button>
    <button id="paste" type="button">Paste</button>
    <p id="message" role="status"></p>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```

**`clipboard/src/clipboard/clipboard.ts`**

```ts
export async function copyText(text: string): Promise<void> {
  checkClipboard()
  await navigator.clipboard.writeText(text)
}

export async function pasteText(): Promise<string> {
  checkClipboard()
  return navigator.clipboard.readText()
}

function checkClipboard(): void {
  if (!navigator.clipboard) {
    throw new Error('The clipboard needs an https address or localhost.')
  }
}
```

**`clipboard/src/main.ts`**

```ts
import { copyText, pasteText } from './clipboard/clipboard.ts'

const textInput = document.querySelector<HTMLInputElement>('#text')!
const copyButton = document.querySelector<HTMLButtonElement>('#copy')!
const pasteButton = document.querySelector<HTMLButtonElement>('#paste')!
const message = document.querySelector<HTMLParagraphElement>('#message')!

function showError(error: unknown): void {
  message.textContent = `It did not work. ${error instanceof Error ? error.message : ''}`
}

copyButton.addEventListener('click', async () => {
  try {
    await copyText(textInput.value)
    message.textContent = 'Copied'
  } catch (error) {
    showError(error)
  }
})

pasteButton.addEventListener('click', async () => {
  try {
    textInput.value = await pasteText()
    message.textContent = 'Pasted'
  } catch (error) {
    showError(error)
  }
})
```

- Copying normally needs only a button press.
- Pasting is stricter, because the clipboard may hold a password. Chrome asks for permission. Firefox and Safari show a small **Paste** button instead. If the person says no, the code goes to `catch`.

**Check it:** press **Copy** and paste into another app. Then copy something there and press **Paste**.

**Common error:** `NotAllowedError`. Allow it in the site settings, and call it only after a click.

## What was tested

Every project was built, then run in Chromium (Electron 42) on Linux with a made-up camera, microphone and location. That covers taking a photo, turning the devices off, saying no, having no camera, and plain `http`. The Next.js camera was built and run too. The clipboard was tested with a stand-in, not a real one.

Not tested: real devices, Firefox, Safari, Windows, Mac and phones. What this guide says about them comes from public documentation.

Back to [the language guide](typescript.md), or on to [building and publishing a TypeScript app](../languages/typescript.md).
