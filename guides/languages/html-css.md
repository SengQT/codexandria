# HTML and CSS app structure, stack and publishing

How to build an app in HTML and CSS: what to use, how it is structured, and how to publish it. The main example is a plain website, with nothing to install. [Pick another language](../structure-a-web-app.md#pick-a-language)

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

**Hover over a name** to see what it can contain.

- [`index.html`](#what-goes-where "Can contain: the home page. Not here: styles or long scripts; give them their own files.")
- [`about.html`](#what-goes-where "Can contain: one more page, at /about.html. Not here: a copy of all your styles.")
- [`css/`](#what-goes-where "Can contain: files such as style.css that say how pages look. Not here: text or images.")
- [`js/`](#what-goes-where "Can contain: JavaScript that runs in the browser. Not here: passwords; visitors can read this code.")
- [`images/`](#what-goes-where "Can contain: pictures and icons. Not here: huge photos straight from a camera.")

## What goes where

| Name | Can contain | Does not belong |
|---|---|---|
| `index.html` | The home page | Styles or long scripts; give them their own files |
| `about.html` | One more page, at /about.html | A copy of all your styles |
| `css/` | Files such as style.css that say how pages look | Text or images |
| `js/` | JavaScript that runs in the browser | Passwords; visitors can read this code |
| `images/` | Pictures and icons | Huge photos straight from a camera |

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
