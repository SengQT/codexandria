# How to build a browser extension

A browser extension is a small set of web files that adds something to the browser. It is made with HTML, CSS and JavaScript. This one shows how many words the open page has and how long it takes to read. It works in Chrome, Edge, Brave and Firefox.

## What you need

| For | You need | Cost |
|---|---|---|
| Building it | A browser and a text editor | Free |
| Chrome Web Store | A Google account with 2-Step Verification | US$5, one time |
| Firefox Add-ons | A Mozilla account | Look on its site. We did not check |

Chrome's fee and the 2-Step Verification rule were checked December 2026.

## How the parts talk

| Part | Runs | Can do |
|---|---|---|
| Popup | While the small window is open | Show buttons and results |
| Content script | Inside the web page | Read and change that page |
| Background script | When something happens, then it stops | Listen for events, such as a new tab |

The example needs only a popup:

1. You click the icon. The browser opens `popup.html`.
2. `popup.js` asks the browser to run a small function in the open page.
3. The function counts the words and returns the number.
4. The popup shows it.

The popup and the page cannot see each other's variables. Only the returned value travels between them.

## Folders

**Hover over a name** to see what it is for. **Click it** to see the code.

- [`manifest.json`](#manifestjson "Can contain: the name, version, permissions and which files to use. Not here: code or comments.")
- [`popup.html`](#popuphtml "Can contain: what the small window shows. Not here: JavaScript inside the page. The browser blocks it.")
- [`popup.js`](#popupjs "Can contain: what happens when the window opens. Not here: keys or passwords. Everyone can read this file.")
- [`icons/`](#icons "Can contain: PNG icons. The Chrome Web Store needs one of 128 by 128.")

## The example

Make a folder with these files. There is nothing to install.

### `manifest.json`

```json
{
  "manifest_version": 3,
  "name": "Reading time",
  "version": "1.0.0",
  "description": "Shows how many words a page has and how long it takes to read.",
  "permissions": ["activeTab", "scripting"],
  "action": {
    "default_title": "Reading time",
    "default_popup": "popup.html"
  },
  "browser_specific_settings": {
    "gecko": {
      "id": "reading-time@example.com",
      "strict_min_version": "140.0",
      "data_collection_permissions": { "required": ["none"] }
    }
  }
}
```

- `manifest_version` must be `3`. It is the current version.
- `browser_specific_settings` is for Firefox. `id` looks like an email address but does not have to be one. New Firefox extensions must say which data they collect, and `none` means nothing.
- Chrome does not know `browser_specific_settings` and may show a warning about it. You can ignore that.

### `popup.html`

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Reading time</title>
  <style>body { width: 14rem; font-family: system-ui, sans-serif; }</style>
</head>
<body>
  <p id="result" role="status">Counting...</p>
  <script src="popup.js"></script>
</body>
</html>
```

### `popup.js`

```js
const WORDS_PER_MINUTE = 200

function countWords() {
  return document.body.innerText.split(/\s+/).filter(Boolean).length
}

async function showReadingTime() {
  const result = document.getElementById('result')
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
    const [{ result: words }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: countWords,
    })
    const minutes = Math.max(1, Math.round(words / WORDS_PER_MINUTE))
    result.textContent = `${words} words, about ${minutes} min`
  } catch {
    result.textContent = 'The browser does not allow extensions on this page.'
  }
}

showReadingTime()
```

`countWords` runs in the page, not in the popup, so it cannot use `WORDS_PER_MINUTE`. It splits at spaces, so it does not count well in languages without spaces, such as Chinese or Thai.

### `icons/`

The example works without icons. To add them, make PNG files and put this in `manifest.json`:

```json
{
  "icons": { "48": "icons/48.png", "128": "icons/128.png" }
}
```

### Try it

**Chrome, Edge or Brave:** open `chrome://extensions`, turn on **Developer mode**, choose **Load unpacked** and pick the folder. After a change, press the reload arrow on the extension's card.

**Firefox:** open `about:debugging#/runtime/this-firefox`, choose **Load Temporary Add-on** and pick `manifest.json`. It is gone after you close Firefox.

Open a normal web page and click the icon. It does not work on pages such as `chrome://settings` or the extension store. Browsers block that.

Checked for this guide: the files with `web-ext lint`, and the word counting. The popup was not clicked in a real browser.

## Ask for the fewest permissions

| Permission | Lets you | Ask for it when |
|---|---|---|
| `activeTab` | Use the open page, only after a click | Almost always enough |
| `scripting` | Run a function in a page | You read or change pages |
| `storage` | Save settings | You have settings |
| `tabs` | See the address and title of every tab | You really need all tabs |
| `"host_permissions": ["<all_urls>"]` | Read and change every website, at any time | Almost never |

People see a warning for the big ones, and the store asks why you need them. If a new version asks for more, some browsers turn the extension off until the person agrees.

## Publish it

Check it first. This finds mistakes in the files:

```sh
npx web-ext lint
```

For this example it shows no errors and one warning, about Firefox for Android older than version 142. You can ignore it if you only make the extension for computers.

Then make a zip. `manifest.json` must be at the top of the zip, not inside a folder:

```sh
zip -r ../reading-time.zip . -x '.git/*'
```

### Chrome Web Store

1. Register at the Chrome Web Store developer dashboard and pay the fee.
2. Turn on 2-Step Verification. You cannot publish without it.
3. Upload the zip. Add a description, a 128 by 128 icon and screenshots.
4. Say what the extension does, why it needs each permission, and which data it uses.
5. Send it for review. Wide permissions can make it take longer.

### Firefox Add-ons

1. Sign in at addons.mozilla.org and open the Developer Hub.
2. Upload the zip. Choose whether to list it on the site or share it yourself.
3. If you use a build tool, also upload the original code.

Normal Firefox only installs extensions signed by Mozilla, also when you share the file yourself.

For an update, raise `version` in `manifest.json` and upload a new zip.

## Keep it safe

- Show text from pages with `textContent`, never `innerHTML`.
- Keep all code in the extension. Stores do not allow code loaded from another server.
- Do not put keys in it. Anyone can open the files. Call your own server instead, and keep the key there.
- Treat messages from a web page as untrusted. The page may be trying to trick your extension.
- Collect no data unless the feature needs it, and then say so.
- Protect your developer account. Whoever takes it can send an update to all your users.

## If it does not work

| You see | Try |
|---|---|
| `Manifest file is missing or unreadable` | Pick the folder that has `manifest.json` directly in it |
| `Cannot access contents of the page` | Ask for `activeTab`, and open the popup with a click on the icon |
| `Cannot access a chrome:// URL` | Try a normal website |
| `Refused to execute inline script` | Move the JavaScript to its own file |
| Nothing changes after an edit | Reload the extension, then the page |
| You need to see errors in the popup | Right-click the popup and choose **Inspect** |
