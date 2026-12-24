# HTML and CSS app structure, stack and publishing

How to build an app in HTML and CSS: what to use, how it is structured, and how to publish it. The main example is a plain website, with nothing to install. [Which package to use for what](../packages/css.md). [Pick another language](../structure-a-web-app.md#pick-a-language)

## What you can make

| You want to make | Recommended stack | What you need | Where to publish |
|---|---|---|---|
| A personal site, portfolio or project page | HTML and CSS | A browser, a text editor, a free GitHub account | GitHub Pages |
| A site for a business | HTML and CSS | The same, plus your own web address (paid each year) | A host that allows business use, such as Cloudflare Pages |
| A small browser game | HTML, CSS, JavaScript | A browser and a free itch.io account | itch.io |
| A site with logins or saved data | Add a server | HTML and CSS alone cannot do this | See [TypeScript](typescript.md) or [Python](python.md) |

## Recommended stack

- [HTML](#start-it "Write: what is on the page, such as headings, text, links and images. Files: .html."): every website needs it.
- [CSS](#start-it "Write: colours, sizes, spacing and phone layouts. Files: .css."): makes the page look good.
- [JavaScript](#what-goes-where "Write: what happens after a click. Files: .js. Leave it out if you do not need it."): optional.
- [GitHub Pages](#publish-it "Does: puts the files in your GitHub project online."): free for public projects and needs no server.

## Folders

**Hover over a name** to see what it can contain. **Click it** to see an example.

- [`index.html`](#indexhtml "Can contain: the home page. Not here: styles or long scripts; give them their own files.")
- [`about.html`](#abouthtml "Can contain: one more page, at /about.html. Not here: a copy of all your styles.")
- [`css/`](#css "Can contain: files such as style.css that say how pages look. Not here: text or images.")
- [`js/`](#js "Can contain: JavaScript that runs in the browser. Not here: passwords; visitors can read this code.")
- [`images/`](#images "Can contain: pictures and icons. Not here: huge photos straight from a camera.")
- [`.gitignore`](../files/gitignore.md "Can contain: names of files git must skip, such as .DS_Store and Thumbs.db. Not here: the secrets themselves.")

## What goes where

| Name | Can contain | Does not belong |
|---|---|---|
| `index.html` | The home page | Styles or long scripts; give them their own files |
| `about.html` | One more page, at /about.html | A copy of all your styles |
| `css/` | Files such as style.css that say how pages look | Text or images |
| `js/` | JavaScript that runs in the browser | Passwords; visitors can read this code |
| `images/` | Pictures and icons | Huge photos straight from a camera |
| `.gitignore` | Names of files git must skip, such as .DS_Store and Thumbs.db | The secrets themselves |

## Examples

### `index.html`

The home page.

`index.html`:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>My site</title>
  <link rel="stylesheet" href="css/style.css">
</head>
<body>
  <nav><a href="index.html">Home</a> <a href="about.html">About</a></nav>
  <main>
    <h1>Hello</h1>
    <img src="images/cat.jpg" alt="A cat asleep on a chair" width="600" height="400">
    <button id="hello" type="button">Say hello</button>
    <p id="message" role="status"></p>
  </main>
  <script src="js/main.js"></script>
</body>
</html>
```

`<head>` holds facts about the page. `<body>` holds what people see.

**Not like this:** `<h1 style="color: navy">`. Put colours in `css/style.css`, so you change them in one place.

### `about.html`

One more page. Copy `index.html`, then change the title and what is in `<main>`.

`about.html`:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>About - My site</title>
  <link rel="stylesheet" href="css/style.css">
</head>
<body>
  <nav><a href="index.html">Home</a> <a href="about.html">About</a></nav>
  <main>
    <h1>About</h1>
    <p>I make things.</p>
  </main>
</body>
</html>
```

**Not like this:** `About Me.html`. Use small letters and dashes: `about-me.html`. Then the link works everywhere.

### `css/`

How the pages look.

- `css/style.css`: styles for every page
- `css/print.css`: styles for printing, if you need them

`css/style.css`:

```css
body {
  max-width: 40rem;
  margin: 2rem auto;
  padding: 0 1rem;
  font-family: system-ui, sans-serif;
}

nav a {
  margin-right: 1rem;
}

img {
  max-width: 100%;
  height: auto;
}

@media (prefers-color-scheme: dark) {
  :root {
    color-scheme: dark;
  }
}
```

Each block says what to style, then how: `property: value;`. `nav a` means every link inside the menu.

**Not like this:** `<style>` inside a `.css` file. That tag belongs in HTML. A `.css` file has only the rules.

### `js/`

What happens after a click or while someone types.

- `js/main.js`: code for every page

`js/main.js`:

```js
const button = document.querySelector('#hello')
const message = document.querySelector('#message')

button?.addEventListener('click', () => {
  message.textContent = 'Hello!'
})
```

`#hello` finds the element with `id="hello"`. The `?` means "only if this page has the button".

**Not like this:** a password or key in here. Every visitor can read this file. Secrets need a server, as in the [JavaScript guide](javascript.md).

### `images/`

Pictures and icons.

- `images/cat.jpg`: a photo
- `images/logo.svg`: a logo that stays sharp at any size

| Use | For |
|---|---|
| `.jpg` or `.webp` | Photos |
| `.png` | Screenshots, or pictures with a see-through background |
| `.svg` | Logos and icons |

**Not like this:** a photo straight from the camera, 6000 pixels wide. Make it about as wide as you show it, or up to twice that for sharp screens.

## Rules and habits

Web servers usually open `index.html` first. All other names are habits. Use small letters and no spaces in file names, because `Photo.jpg` and `photo.jpg` are different files online.

## Start it

**Shortcut:** press **Create an app** in the Codexandria side bar to get a ready folder with starter files.

You only need a browser and a text editor such as VS Code. Make a folder with these two files.

`index.html`:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>My site</title>
  <link rel="stylesheet" href="css/style.css">
</head>
<body>
  <main>
    <h1>Hello</h1>
    <p>This is my site.</p>
  </main>
</body>
</html>
```

`css/style.css`:

```css
body {
  max-width: 40rem;
  margin: 2rem auto;
  padding: 0 1rem;
  font-family: system-ui, sans-serif;
}
```

Double-click `index.html` to open it.

## Get it ready

There is no build command. Check your HTML for mistakes at validator.w3.org.

Never put a password or key in HTML, CSS or JavaScript. Every visitor can read those files.

- [ ] Every link and image works.
- [ ] Links start with a name such as `css/style.css`, not with `/` or `C:\`.
- [ ] Every image that matters has `alt` text.
- [ ] The site is easy to read on a phone.
- [ ] Each page has its own `<title>`.

## Publish it

### Personal site on GitHub Pages

1. Create a public repository on GitHub.
2. Upload your files, with `index.html` at the top level.
3. Open **Settings**, then **Pages**.
4. Under the source, choose **Deploy from a branch**, then `main` and `/ (root)`. Save.
5. Wait a few minutes and open the address shown there. It looks like `https://your-name.github.io/your-repository/`.
6. Upload changed files whenever you want to update it.

This is free for public repositories. The site can be up to 1 GB. GitHub does not allow Pages for running an online shop or business. Checked December 2026.

### Business site

Use a host whose rules allow business sites, such as Cloudflare Pages. Connect your GitHub project, leave the build command empty, and add your own web address. Read the host's current limits and prices first.

### Browser game

Zip your files with `index.html` at the top level. Make a new project on itch.io, choose the kind that is played in the browser, and upload the zip. You can publish for free.

## If it does not work

- **The page has no style.** Check the path in `<link>`. It must match the folder and file name exactly.
- **Images work on your computer but not online.** Capital letters matter online, and paths such as `C:\photos` do not work.
- **GitHub Pages shows 404.** Check that `index.html` is at the top level and that you chose the right branch. Then wait a few minutes.
- **You still see the old page.** Press `Ctrl+Shift+R` to load it again.
