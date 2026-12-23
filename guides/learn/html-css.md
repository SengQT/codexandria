# Learn HTML and CSS: tags, styles, folders and links

You will build a small site for a café: a home page and a menu page that share the same styles. You need a browser and an editor such as VS Code, and nothing else.

## What HTML and CSS are for

- **HTML** says what is on a page: this is a heading, this is a link, this is a picture.
- **CSS** says how it looks: colours, sizes, spacing and places.

They describe a page, and the browser draws it. For things that calculate or change after a click, you need [JavaScript](../languages/javascript.md).

### Your first file

Make a folder named `cafe` and open it in VS Code with **File**, then **Open Folder**. Make a folder named `practice` in it and save this file there:

**`cafe/practice/first.html`**

```html
<!DOCTYPE html>
<html lang="en">
<meta charset="utf-8">
<title>First page</title>
<h1>Corner Café</h1>
<p>Open every day from 8 to 18.</p>
```

Find the file on your computer and double-click it. The browser shows a big heading and a line of text.

Change `18` to `20`, save, and press `F5` in the browser. That is the whole routine: write, save, load again, look.

## How to read a line

This line makes a link:

```html
<a href="pages/menu.html">See the menu</a>
```

| Sign | What it says |
|---|---|
| `<` and `>` | Start and end of a tag. A tag is an instruction for the browser. People do not see it |
| `a` | The name of the tag. `a` makes a link |
| `href` | An attribute: an extra fact about this tag. Here, where the link goes |
| `=` | Here comes the value |
| `"pages/menu.html"` | The value, in quotes |
| `See the menu` | What people see and click |
| `</a>` | The end of the link. The `/` makes it a closing tag |

From `<a` to `</a>` is one element. `<img>`, `<input>`, `<meta>` and `<link>` have nothing inside, so they have no closing tag.

This is a CSS rule. It makes headings brown:

```css
h1 {
  color: brown;
}
```

| Sign | What it says |
|---|---|
| `h1` | The selector: which elements to style. Here every `<h1>` |
| `{` and `}` | Start and end of the rule |
| `color` | The property: what to change |
| `:` | Between the property and its value |
| `brown` | The value |
| `;` | The end of this line. Do not forget it |

## Tags and attributes

| Tag | Use it for |
|---|---|
| `<h1>` to `<h6>` | Headings. One `<h1>` for the page, `<h2>` for its parts |
| `<p>` | A paragraph of text |
| `<a href="...">` | A link |
| `<img src="..." alt="...">` | A picture |
| `<ul>` or `<ol>`, with `<li>` | A list with dots, or with numbers. Each item is an `<li>` |
| `<strong>` | Important words |
| `<form>`, `<label>`, `<input>`, `<button>` | Questions for the visitor |
| `<header>`, `<nav>`, `<main>`, `<footer>` | The big parts of a page |
| `<section>` | One part of a page, with its own heading |
| `<div>` | A box without a meaning. Use it when no other tag fits |

Choose a tag for what it means, not for how it looks. CSS can change the look. Screen readers, which read pages aloud, use the meaning.

| Attribute | What it says |
|---|---|
| `href` | Where a link or a style file is |
| `src` | Where a picture or a script is |
| `alt` | What a picture shows, in words. Write `alt=""` when it is only decoration |
| `class` | A name you choose, for CSS. Many elements can have the same one |
| `id` | A name for one element. Use it once on a page |

Elements go inside each other like boxes. Close the inner one first:

```html
<p>Try our <strong>carrot cake</strong> today.</p>
```

To show `<` or `&` as text, write `&lt;` or `&amp;`. New lines and extra spaces in the file count as one space on the page.

## How a page is built

| Part | What it does |
|---|---|
| `<!DOCTYPE html>` | Says "this is a modern page". Always the first line |
| `<html lang="en">` | Holds everything. `en` is English. Write the language of your text |
| `<head>` | Facts about the page. Not shown in the page |
| `<meta charset="utf-8">` | Makes letters such as `é` work |
| `<meta name="viewport" ...>` | Uses the real width of a phone. Without it, phones show a tiny desktop page |
| `<title>` | The name in the browser tab |
| `<link rel="stylesheet" ...>` | Loads a CSS file |
| `<body>` | Everything people see |

The first file left out some of these to stay short. From now on, write them all.

## Selectors, colours and sizes

| Write | Styles |
|---|---|
| `p` | Every `<p>` |
| `.price` | Everything with `class="price"` |
| `#hours` | The one element with `id="hours"` |
| `nav a` | Every link inside a `<nav>` |
| `h1, h2` | Every `<h1>` and every `<h2>` |
| `a:hover` | A link while the mouse is over it |

Use classes most of the time. One element can have more than one: `class="card special"`. If two rules disagree, an `id` beats a class, and a class beats a tag. If both are the same, the later rule wins.

| Kind of value | Example | Use it for |
|---|---|---|
| Word | `bold` | A choice from a fixed list |
| Colour | `brown`, `#6b3f1d` | `#` and six signs: two each for red, green and blue |
| `rem` | `1.5rem` | Text and spaces. `1rem` is the person's normal text size, often 16 pixels |
| `px` | `1px` | Thin lines |
| `%` | `100%` | A part of the box around it |
| Your own name | `var(--accent)` | A value you use in many places |

A name of your own starts with `--`. Write `--accent: #6b3f1d;` once in the rule for `:root`, which is the whole page. Then `color: var(--accent);` works everywhere, and you change the colour in one place.

## The box model

Every element is a box with four layers, from the inside to the outside:

1. **Content:** the text or picture.
2. **`padding`:** empty space inside the border. The background colour shows here.
3. **`border`:** a line around it.
4. **`margin`:** empty space outside, between this box and the next.

```css
.card {
  width: 200px;
  padding: 20px;
  border: 2px solid gray;
}
```

This card is 244 pixels wide: 200 for the content, 20 on each side for the padding and 2 on each side for the border. With the next rule, the width includes padding and border, and the card is 200 pixels wide:

```css
* {
  box-sizing: border-box;
}
```

`*` means every element. `padding: 1rem 2rem` means `1rem` above and below, and `2rem` left and right.

## Put boxes next to each other

Headings and paragraphs go below each other. Two tools change that. Put them on the box **around** the things you want to place.

**Flex** is for one row, such as a menu bar:

```css
nav {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}
```

`gap` is the space between the items. `flex-wrap: wrap` lets them go to a new line when there is no room.

**Grid** is for rows and columns, such as cards:

```css
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
  gap: 1rem;
}
```

Each column is at least `14rem` wide and may grow. `1fr` is one equal share of the free space. `auto-fit` makes as many columns as fit, so a phone gets one and a desktop gets more.

CSS also has something like "if", called a media query. The rules inside `@media (min-width: 50rem) { }` count only when the window is at least `50rem` wide.

HTML and CSS have no loops and no functions of your own. Ten menu items are ten pieces of HTML that you write. To make them from a list, use JavaScript or a server.

## Where things go

**Hover over a name** to see what it can contain. **Click it** to see the file.

- [`index.html`](#indexhtml "Can contain: the home page. Not here: styles; they have their own file.")
- [`pages/`](#pagesmenuhtml "Can contain: the other pages, such as menu.html. Not here: the home page.")
- [`css/`](#cssstylecss "Can contain: files that say how pages look. Not here: text or HTML tags.")
- [`images/`](#imagescupsvg "Can contain: pictures and icons. Not here: huge photos straight from a camera.")
- [`practice/`](#your-first-file "Can contain: small files to try things. Not here: pages of the real site.")

Web servers usually open `index.html` first. The other names are habits. Use small letters, no spaces, and `-` between words: `opening-hours.html`. A small site can also keep all its pages next to `index.html`, as in [the app guide](../languages/html-css.md#folders).

### `index.html`

**`cafe/index.html`**

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Corner Café</title>
  <link rel="stylesheet" href="css/style.css">
</head>
<body>
  <nav>
    <a href="index.html">Home</a>
    <a href="pages/menu.html">Menu</a>
  </nav>
  <main>
    <h1>Corner Café</h1>
    <img src="images/cup.svg" alt="A brown coffee cup" width="160" height="120">
    <p>Fresh coffee and cake in a quiet street.</p>
    <h2 id="hours">Opening hours</h2>
    <p>Every day from 8 to 18.</p>
  </main>
</body>
</html>
```

`width` and `height` keep the place free while the picture loads, so the text does not jump.

### `pages/menu.html`

**`cafe/pages/menu.html`**

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Menu - Corner Café</title>
  <link rel="stylesheet" href="../css/style.css">
</head>
<body>
  <nav>
    <a href="../index.html">Home</a>
    <a href="menu.html">Menu</a>
  </nav>
  <main>
    <h1>Menu</h1>
    <div class="cards">
      <section class="card">
        <h2>Coffee</h2>
        <p>Small or large, with milk if you like.</p>
        <p class="price">$2.50</p>
      </section>
      <section class="card">
        <h2>Tea</h2>
        <p>Green, black or mint.</p>
        <p class="price">$2.00</p>
      </section>
      <section class="card">
        <h2>Carrot cake</h2>
        <p>Baked every morning.</p>
        <p class="price">$4.00</p>
      </section>
    </div>
    <p>See our <a href="../index.html#hours">opening hours</a>.</p>
  </main>
</body>
</html>
```

### `css/style.css`

**`cafe/css/style.css`**

```css
:root {
  --accent: #6b3f1d;
}

* {
  box-sizing: border-box;
}

body {
  max-width: 60rem;
  margin: 0 auto;
  padding: 1rem;
  color: #222222;
  background: #fffdf9;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
}

nav {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

a,
h1,
h2 {
  color: var(--accent);
}

img {
  max-width: 100%;
  height: auto;
}

.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
  gap: 1rem;
}

.card {
  padding: 1rem;
  border: 1px solid #d8c8b8;
}

.price {
  font-weight: bold;
}

@media (min-width: 50rem) {
  body {
    font-size: 1.125rem;
  }
}
```

### `images/cup.svg`

An `.svg` picture is text that describes shapes, so you can save this one yourself. Photos are `.jpg` or `.webp` files.

**`cafe/images/cup.svg`**

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120">
  <rect x="30" y="30" width="80" height="70" rx="12" fill="#6b3f1d"/>
  <path d="M110 45h12a16 16 0 0 1 0 32h-12" fill="none" stroke="#6b3f1d" stroke-width="10"/>
</svg>
```

Double-click `index.html` and click **Menu**. Three cards show next to each other. Make the window narrow, and they go below each other.

## Use a file from another folder

Both pages use the same `style.css`. Each page has its own path to it, because a path starts at the file you write it in.

In `index.html`:

```html
<link rel="stylesheet" href="css/style.css">
```

In `pages/menu.html`:

```html
<link rel="stylesheet" href="../css/style.css">
```

| Sign | What it says |
|---|---|
| `<link` | This page belongs together with another file |
| `rel="stylesheet"` | The other file is a style file |
| `href=` | Here comes the path |
| `../` | Go up one folder, from `pages` to `cafe` |
| `css/` | Go down into the folder `css` |
| `style.css` | The file, with its ending |

It works the same for pages and pictures:

| Where is the other file? | You are in | You want | Write |
|---|---|---|---|
| Same folder | `pages/menu.html` | `pages/about.html` | `about.html` |
| A folder below | `index.html` | `pages/menu.html` | `pages/menu.html` |
| A folder above | `pages/menu.html` | `index.html` | `../index.html` |
| A folder next to yours | `pages/menu.html` | `images/cup.svg` | `../images/cup.svg` |
| A place on another page | `pages/menu.html` | `id="hours"` in `index.html` | `../index.html#hours` |
| Another website | anywhere | the Wikipedia home page | `https://www.wikipedia.org/` |

`about.html` is only an example here. In a CSS file, the path starts at the **CSS file**, not at the page.

You do not have to export anything in HTML. That also means visitors can open every file you put online, so never put anything secret there.

To use a style file someone else made, save it in `css/` and link it **before** your own file, so that your rules win.

### When the path is wrong

The page still opens, but without style, or with the description in place of the picture. To see why, press `F12` and open **Console**. For a page opened from your computer, Chrome says this when the path in `pages/menu.html` is `css/style.css`:

```text
Failed to load resource: net::ERR_FILE_NOT_FOUND    .../cafe/pages/css/style.css
```

Compare the path with your folders. Here `pages/css` does not exist.

| Mistake | What to write |
|---|---|
| `css/style.css` in `pages/menu.html` | `../css/style.css` |
| `/css/style.css`. A `/` at the start means the top of the website, or of your disk | `css/style.css` or `../css/style.css` |
| `C:\site\css\style.css`. Only your computer has that | `css/style.css` |
| `css/Style.css`. Works on Windows, often not online | The same capital letters as the file |

## Mistakes and how to find them

HTML and CSS almost never stop with an error. The browser skips what it does not understand. Here only the first line has a typing mistake, so the heading is italic but not green:

```css
h1 {
  colr: green;
  font-style: italic;
}
```

If you forget a `;`, you lose more. Now neither line works, because the browser reads both as one value:

```css
h1 {
  color: green
  font-style: italic;
}
```

To look inside, right-click the element and choose **Inspect**. **Styles** shows every rule for it. A line that is crossed out does not count: another rule won, or the browser did not understand it.

## Test the page

The W3C, a group that writes web standards, has a free checker.

1. Open [validator.w3.org](https://validator.w3.org/) and choose **Validate by File Upload**.
2. Pick `index.html` and start the check.

It lists each error with its line, or says that there are none. Now remove `</strong>`, `</h1>` or another closing tag and check again to see what a mistake looks like. One mistake can give several messages. Fix the first one, then check again.

The checker does not see everything. Also do this by hand:

- [ ] Click every link on every page.
- [ ] Make the window as narrow as a phone. Nothing should need scrolling to the side.
- [ ] Press `Tab` again and again. You must reach every link and see where you are.

## Try it yourself

The answers are [at the end](#answers).

1. **Add an item.** Put mint lemonade for $3.00 on the menu page. Check: there are four cards.
2. **Make one card special.** Give the carrot cake card a thicker border with a second class. Check: only that card changes.
3. **Use the picture again.** Show the cup on the menu page. Check: you see the cup, not its description.

## If it does not work

| You see | Try |
|---|---|
| No style at all | Check the path in `<link>` and `rel="stylesheet"` |
| A rule does nothing | Right-click, **Inspect**. Check the spelling and the `;` on the line before |
| `.price` styles nothing | In CSS, write the point. In HTML, write `class="price"` without it |
| The description shows, not the picture | The path or the ending in `src` is wrong |
| `CafÃ©` and not `Café` | `<meta charset="utf-8">` is missing |
| Everything after one place is a link or bold | `</a>` or `</strong>` is missing |
| You still see the old page | Save the file, then press `Ctrl+Shift+R`, or `Cmd+Shift+R` on a Mac |

## Next

- [HTML and CSS with real things](html-css-real-things.md): camera, forms, phone and map links, dark mode and printing.
- [HTML and CSS app structure, stack and publishing](../languages/html-css.md): put your site online.

## Answers

**1.** In `pages/menu.html`, before the `</div>` that closes the cards:

```html
      <section class="card">
        <h2>Mint lemonade</h2>
        <p>Cold and not too sweet.</p>
        <p class="price">$3.00</p>
      </section>
```

**2.** In `pages/menu.html`, change the first line of the card to `<section class="card special">`. Add this at the end of `css/style.css`:

```css
.special {
  border: 3px solid var(--accent);
}
```

**3.** In `pages/menu.html`, under the `<h1>`. The path starts with `../`:

```html
    <img src="../images/cup.svg" alt="A brown coffee cup" width="160" height="120">
```
