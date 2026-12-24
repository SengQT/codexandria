# HTML and CSS packages: Tailwind, Bootstrap, Pico and what else to use

HTML and CSS need no packages, but some can save you time. This page says how to get them, which one is useful for what, and how the main ones look in code.

**Just starting?** You need no package at all, or `@picocss/pico` for a tidy look. The rest of this page is for looking things up later.

The examples on this page were run on Linux in December 2026, and the pages were opened in Chromium.

## Get a package

Use `npm`, which comes with Node.js. Then copy the file you need into your project, so your site does not need another company's server:

```sh
npm init -y
npm install @picocss/pico
mkdir -p css
cp node_modules/@picocss/pico/css/pico.min.css css/
```

| You want to | Command |
|---|---|
| Add a package | `npm install bootstrap` |
| Update it | `npm update`, then copy the file again |
| Remove it | `npm uninstall bootstrap`, then delete the copy |

Do not put `node_modules/` online or in git. List it in [`.gitignore`](../files/gitignore.md). Installing needs internet. The copied file does not.

## Which package for what

### How it looks

Pick one of these. Two together get in each other's way.

| Package | Useful for | Skip it when |
|---|---|---|
| `@picocss/pico` | Plain HTML that looks tidy at once | You want your own look everywhere |
| `bootstrap` | Ready-made menus, cards and pop-ups | You need a few styles |
| `tailwindcss` | Your own look, written as class names | You are still learning CSS. Learn that first |

### What it does

| Package | Useful for | Skip it when |
|---|---|---|
| `htmx.org` | Loading a part of the page from your server | You have no server |
| `alpinejs` | Small things that open, close and change | `<details>` or `<dialog>` is enough |
| `react` | A screen where many things change. See [npm packages](npm.md#react) | The page only shows text and images |
| `swiper` | Photos to swipe through | A row that scrolls is enough: `overflow-x: auto` |
| `leaflet` | Maps | A link to a map is enough |
| `chart.js` | Charts | A table says it clearly |

### Icons and fonts

| Package | Useful for |
|---|---|
| `lucide-static` | Simple icons as `.svg` files |
| `@fontsource/inter` | The font Inter, served from your own site. Other fonts have the same kind of name |

### Checking your pages

| Package | Useful for |
|---|---|
| `prettier` | Tidying HTML and CSS |
| `stylelint` | Finding mistakes in CSS |
| `html-validate` | Finding mistakes in HTML |

### Already in the browser

| You need | Use |
|---|---|
| Things next to each other | `display: flex` or `display: grid` |
| A pop-up window | `<dialog>`, opened with `showModal()` in JavaScript |
| A part that opens and closes | `<details>` and `<summary>` |
| A field that must be filled in | `required` on the `<input>` |
| One colour used in many places | `--green: #15803d;` and `var(--green)` |
| Dark mode | `color-scheme: light dark;`, and `light-dark(white, black)` for your own colours |

## Pico CSS

Pico styles normal HTML tags, so you write almost no class names. Save this as `index.html`, next to the `css` folder:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Plant shop</title>
    <link rel="stylesheet" href="css/pico.min.css">
  </head>
  <body>
    <main class="container">
      <h1>Plant shop</h1>
      <form method="post" action="/subscribe">
        <label>Your email <input type="email" name="email" autocomplete="email" required></label>
        <button>Tell me about new plants</button>
      </form>
    </main>
  </body>
</html>
```

`container` puts the page in the middle, with space at the sides. The form needs a server that answers `/subscribe` before it can save anything.

## Bootstrap

```sh
npm install bootstrap
mkdir -p css js
cp node_modules/bootstrap/dist/css/bootstrap.min.css css/
cp node_modules/bootstrap/dist/js/bootstrap.bundle.min.js js/
```

Save this as `index.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Plants</title>
    <link rel="stylesheet" href="css/bootstrap.min.css">
    <script src="js/bootstrap.bundle.min.js" defer></script>
  </head>
  <body>
    <main class="container">
      <h1>Plants</h1>
      <div class="row">
        <div class="col-12 col-md-6">Basil</div>
        <div class="col-12 col-md-6">Mint</div>
      </div>
      <button class="btn btn-primary" type="button">Buy</button>
    </main>
  </body>
</html>
```

A row has 12 parts. `col-12` uses the full width on a phone, and `col-md-6` uses half on a wider screen. The script is only for parts that move, such as menus and pop-ups.

## Tailwind CSS

Tailwind reads your HTML and makes a CSS file with only the classes you used.

```sh
npm install tailwindcss @tailwindcss/cli
```

Put this in `src/input.css`:

```css
@import "tailwindcss";
```

Run this while you work:

```sh
npx @tailwindcss/cli -i ./src/input.css -o ./css/style.css --watch
```

Save this as `index.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Plants</title>
    <link rel="stylesheet" href="css/style.css">
  </head>
  <body>
    <button type="button" class="rounded bg-green-700 px-4 py-2 text-white hover:bg-green-800">Buy</button>
  </body>
</html>
```

| Class | What it does |
|---|---|
| `rounded` | Round corners |
| `bg-green-700` | A dark green background |
| `px-4` and `py-2` | Space inside: left and right, then top and bottom |
| `hover:bg-green-800` | Darker when the mouse is on it |

**Not like this:** changing `css/style.css` by hand. Tailwind writes over it.

## htmx

```sh
npm install htmx.org
mkdir -p js
cp node_modules/htmx.org/dist/htmx.min.js js/
```

Put these in a page:

```html
<script src="js/htmx.min.js" defer></script>
<button type="button" hx-get="/plants" hx-target="#plants">Show plants</button>
<ul id="plants" aria-live="polite"></ul>
```

A click asks your server for `/plants` and puts the answer in the list. The server must send HTML, such as `<li>Basil</li>`, not JSON. If people typed the names, let your server's template make them safe first. Otherwise someone can put a script in a name.

## Next

- [Build and publish a website](../languages/html-css.md).
- [npm packages](npm.md).
