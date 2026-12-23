# HTML and CSS with real things: camera, files and more

Four small pages that use what a phone or computer can do, with almost no JavaScript. Read [the first page](html-css.md) if tags, classes and paths are new to you.

| You want to | Use | Section |
|---|---|---|
| Take or pick a photo | `<input type="file" capture>` | [Camera](#camera) |
| Ask questions and check the answers | `<form>` with `required` and `type` | [Forms](#forms) |
| Call, write or show the way | `tel:`, `mailto:` and map links | [Phone, mail and maps](#phone-mail-and-maps) |
| Fit phones, dark mode and paper | `@media` and `light-dark()` | [Phone, dark mode and paper](#phone-dark-mode-and-paper) |

You can open these pages with a double-click. To try them on a phone, put them online first, for example on [GitHub Pages](../languages/html-css.md#publish-it).

## Where JavaScript becomes necessary

| HTML and CSS can | You need JavaScript to |
|---|---|
| Open the camera app of a phone and give the photo to a form | Show live video in the page, or show the photo before it is sent |
| Check that an answer is there and looks right | Compare two answers, or ask a server while someone types |
| Follow the dark setting of the system | Add a button for dark mode that is remembered |

To **keep** an answer or a photo, you need a server. HTML can send it, but not store it.

## Camera

1. The person taps the file button.
2. On most phones, the camera app opens. On a computer, a window to pick a file opens, because computers ignore `capture`.
3. The person takes a photo and accepts it. The page gets this one photo and nothing else.
4. A few lines of JavaScript show it on the page.

The page gets no access to the camera itself, so there is no question from the page. The phone may ask once whether the browser may use the camera. If the person says no or goes back, no photo is chosen. The camera app turns the camera off by itself.

### Where the files go

- [`camera/`](#the-files "Can contain: one small project. Not here: the files of the other sections.")
  - [`index.html`](#the-files "Can contain: what is on the page. Not here: styles or scripts.")
  - [`css/style.css`](#the-files "Can contain: how the page looks. Not here: text.")
  - [`js/preview.js`](#the-files "Can contain: the code that shows the photo. The page also works without it.")

### The files

**`camera/index.html`**

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Photo</title>
  <link rel="stylesheet" href="css/style.css">
  <script src="js/preview.js" defer></script>
</head>
<body>
  <main>
    <h1>Photo</h1>
    <label for="photo">Take a photo</label>
    <input id="photo" name="photo" type="file" accept="image/*" capture="environment">
    <p id="message" role="status"></p>
  </main>
</body>
</html>
```

**`camera/css/style.css`**

```css
body {
  max-width: 40rem;
  margin: 2rem auto;
  padding: 0 1rem;
  font-family: system-ui, sans-serif;
}

label,
input,
img {
  display: block;
  max-width: 100%;
  margin-bottom: 1rem;
}
```

**`camera/js/preview.js`**

```js
const input = document.querySelector('#photo')
const message = document.querySelector('#message')
const preview = document.createElement('img')
preview.alt = 'Your photo'

input.addEventListener('change', () => {
  const photo = input.files[0]
  URL.revokeObjectURL(preview.src)
  preview.remove()
  message.textContent = ''
  if (!photo) return
  preview.src = URL.createObjectURL(photo)
  message.after(preview)
})

preview.addEventListener('error', () => {
  preview.remove()
  message.textContent = 'This file is not a picture that the browser can show.'
})
```

- `accept="image/*"` asks for pictures of any kind. It is only a filter. A person can still pick another file.
- `capture="environment"` prefers the camera on the back. Write `user` for the one on the front. Leave out `capture` if people should also be able to pick an old photo.
- `<link href="css/style.css">` and `<script src="js/preview.js">` start in the folder of `index.html` and go down one folder.
- `defer` runs the script when the page is ready.
- `createElement('img')` makes a picture element. `message.after(preview)` puts it on the page, under the message.
- `createObjectURL` makes an address for the photo that works only in this page. The photo is not sent anywhere.

### Send the photo

Sending needs a form and a server that answers at the address in `action`:

```html
<form action="/photos" method="post" enctype="multipart/form-data">
  <input name="photo" type="file" accept="image/*" capture="environment" required>
  <button>Send photo</button>
</form>
```

Without `enctype`, only the file name is sent. The server must check the size and the type again.

### Check it

- [ ] On a computer, pick a picture. It shows on the page.
- [ ] On a phone, tap the button. The camera opens, and the photo shows after you accept it.
- [ ] Pick a text file, if your system lets you. The page says that it is not a picture.

**Common errors:** if the phone shows its photos and not the camera, that browser ignores `capture`. If nothing shows after you pick, check the path to `js/preview.js`. An iPhone photo of the type HEIC does not show in every browser.

## Forms

The browser can check answers by itself. When something is wrong, it does not send the form. It goes to the first wrong field and shows a message in the person's language. There is no permission question.

`thanks.html` is next to `index.html`, because the form goes there.

**`booking/index.html`**

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Book a table</title>
  <link rel="stylesheet" href="css/form.css">
</head>
<body>
  <main>
    <h1>Book a table</h1>
    <form action="thanks.html" method="get">
      <label for="email">Email</label>
      <input id="email" name="email" type="email" autocomplete="email" required>

      <label for="people">People, 1 to 8</label>
      <input id="people" name="people" type="number" min="1" max="8" required>

      <label for="day">Day</label>
      <input id="day" name="day" type="date" required>

      <label for="code">Booking code, 4 digits (optional)</label>
      <input id="code" name="code" inputmode="numeric" pattern="[0-9]{4}" title="4 digits, such as 0482">

      <button>Book</button>
    </form>
  </main>
</body>
</html>
```

**`booking/thanks.html`**

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Thank you</title>
  <link rel="stylesheet" href="css/form.css">
</head>
<body>
  <main>
    <h1>Thank you</h1>
    <p><a href="index.html">Back to the form</a></p>
  </main>
</body>
</html>
```

**`booking/css/form.css`**

```css
body {
  max-width: 30rem;
  margin: 2rem auto;
  padding: 0 1rem;
  font-family: system-ui, sans-serif;
}

label {
  display: block;
  margin-top: 1rem;
}

input,
button {
  box-sizing: border-box;
  width: 100%;
  min-height: 3rem;
  padding: 0 0.75rem;
  border: 1px solid #767676;
  font: inherit;
}

button {
  margin-top: 1.5rem;
}

input:user-invalid {
  border: 3px solid #b3261e;
}
```

- `for="email"` belongs to `id="email"`. A click on the word goes to the field, and a screen reader reads the word.
- `name` is the name of the answer when it is sent. A field without `name` is not sent.
- `required` means it must not be empty. `min`, `max` and `pattern` say what is allowed. `title` explains the pattern.
- `:user-invalid` styles a wrong field only after the person used it or tried to send.

**Check it:** press **Book** with nothing filled in. In English, Chrome says `"Please fill out this field."` For `sam` as the email it says `"Please include an '@' in the email address. 'sam' is missing an '@'."` With good answers, the thank you page opens.

This form saves nothing. `method="get"` puts the answers in the page address, so you can see them there. For real answers use `method="post"` and a server, and let the server check everything again. Anyone can go around the checks in the page.

**Systems:** the date field and its picker look different in every browser and on every phone. The answer that is sent is always like `2026-12-31`.

## Phone, mail and maps

A link can open another app. The page does not call or send by itself. The person still has to press the button in that app, and that is the permission. If they go back, nothing happens.

**`contact/index.html`**

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Contact</title>
</head>
<body>
  <main>
    <h1>Contact</h1>
    <ul>
      <li><a href="tel:+12025550143">Call +1 202 555 0143</a></li>
      <li><a href="mailto:hello@example.com?subject=Book%20a%20table">Write to hello@example.com</a></li>
      <li><a href="https://www.openstreetmap.org/?mlat=48.8584&amp;mlon=2.2945#map=17/48.8584/2.2945">Show the Eiffel Tower on the map</a></li>
    </ul>
  </main>
</body>
</html>
```

- `tel:` needs the number with `+` and the country, without spaces.
- `mailto:` can also fill in the subject. A space is written as `%20`.
- In the map link, `mlat` and `mlon` set the marker. `17` is how close the map is. `&` is written as `&amp;` inside HTML.

**Check it:** click each link. On a computer without a phone or mail app, the first two may do nothing. So always show the number and the address as text too, as here. A mail address on a public page can also get spam.

## Phone, dark mode and paper

One page can fit a phone, a desktop, dark mode and paper. The browser knows the width, the setting of the system and when it prints. It asks nobody.

**`recipe/index.html`**

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <title>Pancakes</title>
  <link rel="stylesheet" href="css/style.css">
  <link rel="stylesheet" href="css/print.css" media="print">
</head>
<body>
  <nav><a href="index.html">All recipes</a></nav>
  <main>
    <h1>Pancakes</h1>
    <div class="parts">
      <section>
        <h2>You need</h2>
        <ul>
          <li>200 g flour</li>
          <li>2 eggs</li>
          <li>400 ml milk</li>
        </ul>
      </section>
      <section>
        <h2>Do this</h2>
        <ol>
          <li>Mix everything until it is smooth.</li>
          <li>Wait 20 minutes.</li>
          <li>Bake thin pancakes in a hot pan.</li>
        </ol>
      </section>
    </div>
  </main>
</body>
</html>
```

**`recipe/css/style.css`**

```css
:root {
  color-scheme: light dark;
}

body {
  max-width: 60rem;
  margin: 0 auto;
  padding: 1rem;
  color: light-dark(#222222, #eeeeee);
  background: light-dark(#ffffff, #1b1b1b);
  font-family: system-ui, sans-serif;
  line-height: 1.5;
}

a {
  color: light-dark(#0b57d0, #a8c7fa);
}

@media (min-width: 45rem) {
  .parts {
    display: grid;
    grid-template-columns: 1fr 2fr;
    gap: 2rem;
  }
}
```

**`recipe/css/print.css`**

```css
@page {
  margin: 2cm;
}

:root {
  color-scheme: light;
}

nav {
  display: none;
}
```

- `color-scheme: light dark` says that the page is ready for both. Buttons and scroll bars then change too.
- `light-dark(a, b)` uses the first colour in light mode and the second in dark mode.
- The parts are below each other. From `45rem` wide, the grid puts them next to each other, and the second one gets twice the space.
- `media="print"` makes `print.css` count only on paper. It sets light colours and hides the menu, because nobody can click on paper.

**Check it:**

- [ ] Make the window narrow. The two parts go below each other.
- [ ] Turn on dark mode in your system. The page follows at once.
- [ ] Press `Ctrl+P`, or `Cmd+P` on a Mac. The preview has no menu.

**Common errors:** if everything stays below each other on a wide screen, check that `.parts` has the same name in HTML and CSS. If a phone shows the wide page very small, `<meta name="viewport" ...>` is missing. `light-dark()` needs a browser from 2024 or later. Older ones ignore those lines and use their normal colours.

## What was tested

December 2026, Electron 42, which uses the same browser engine as Chrome, on Linux: all pages at phone and desktop width, a test picture and a wrong file for the camera page, wrong and good answers in the form, dark mode, and printing to PDF. The HTML and CSS were also checked with the W3C's checker.

Not tested: a real phone and its camera app, Firefox, Safari, Windows and Mac, and opening the phone, mail and map apps. What this page says about them comes from what the browsers document.

## Next

- [Learn HTML and CSS](html-css.md): tags, styles, folders and paths.
- [HTML and CSS app structure, stack and publishing](../languages/html-css.md): put your page online.
