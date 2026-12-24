# Python app structure, stack and publishing

How to build an app in Python: what to use, how it is structured, and how to publish it. The main example is a small web app made with Flask. [Which package to use for what](../packages/pip.md). [Pick another language](../structure-a-web-app.md#pick-a-language)

## What you can make

| You want to make | Recommended stack | What you need | Where to publish |
|---|---|---|---|
| A web app or API | Flask, PostgreSQL, Gunicorn | Any computer, a current Python 3, a GitHub account | Render |
| A data or AI app | Streamlit | Python and a GitHub account | Streamlit Community Cloud |
| A package or terminal tool | A `pyproject.toml` with Hatchling | Python, a free PyPI account with two-factor authentication | PyPI |
| A desktop app | Tkinter and PyInstaller | Python, and each system you want to support | GitHub Releases |

For a phone app, [Dart](dart.md) or [TypeScript](typescript.md) is an easier choice.

## Recommended stack

- [Python](#start-it "Write: what the app does. Files: .py."): easy to read, with packages for almost everything.
- [Flask](#start-it "Write: which web address runs which function."): small, so you can understand all of it.
- [PostgreSQL](#get-it-ready "Stores: users, posts and other data. Skip it until you must save something."): keeps data after the app stops.
- [Gunicorn](#publish-it "Does: runs your Flask app online. It does not run on Windows."): Flask's own server is only for your computer.
- [Render](#publish-it "Does: runs your app online from your GitHub project."): runs Python apps and has a free plan.

If you want logins and an admin page ready-made, use Django instead of Flask.

## Folders

**Hover over a name** to see what it can contain. **Click it** to see an example.

- [`myapp/`](#myapp "Can contain: your own code; use your app's name. Not here: tests, passwords or installed packages.")
  - [`myapp/__init__.py`](#myapp__init__py "Can contain: the code that creates the app. Not here: every feature in one long file.")
  - [`myapp/routes.py`](#myapproutespy "Can contain: which web address runs which function. Not here: long database code.")
  - [`myapp/models.py`](#myappmodelspy "Can contain: what your data looks like, such as a user or a post. Not here: HTML or web addresses.")
  - [`myapp/templates/`](#myapptemplates "Can contain: HTML pages that Flask fills in. Not here: images, CSS or database code.")
  - [`myapp/static/`](#myappstatic "Can contain: images, CSS and browser JavaScript. Not here: passwords; anyone can open these files.")
- [`tests/`](#tests "Can contain: files such as test_routes.py that check your code. Not here: code the app needs to run.")
- [`.venv/`](#venv "Can contain: the packages installed for this project. Not here: your own code, or anything you save in git.")
- [`pyproject.toml`](#pyprojecttoml "Can contain: the app's name, packages and tool settings. Not here: code or passwords.")
- [`requirements.txt`](#requirementstxt "Can contain: the packages the server must install. Not here: code or passwords.")
- [`.env`](#env "Can contain: passwords and keys for your computer. Not here: anything you put on GitHub.")
- [`.gitignore`](../files/gitignore.md "Can contain: names of files git must skip, such as .venv and .env. Not here: the secrets themselves.")

## What goes where

| Name | Can contain | Does not belong |
|---|---|---|
| `myapp/` | Your own code; use your app's name | Tests, passwords or installed packages |
| `myapp/__init__.py` | The code that creates the app | Every feature in one long file |
| `myapp/routes.py` | Which web address runs which function | Long database code |
| `myapp/models.py` | What your data looks like, such as a user or a post | HTML or web addresses |
| `myapp/templates/` | HTML pages that Flask fills in | Images, CSS or database code |
| `myapp/static/` | Images, CSS and browser JavaScript | Passwords; anyone can open these files |
| `tests/` | Files such as test_routes.py that check your code | Code the app needs to run |
| `.venv/` | The packages installed for this project | Your own code, or anything you save in git |
| `pyproject.toml` | The app's name, packages and tool settings | Code or passwords |
| `requirements.txt` | The packages the server must install | Code or passwords |
| `.env` | Passwords and keys for your computer | Anything you put on GitHub |
| `.gitignore` | Names of files git must skip, such as .venv and .env | The secrets themselves |

## Examples

### `myapp/`

Your own code. Python calls a folder like this a package.

- `myapp/__init__.py`: creates the app
- `myapp/routes.py`: the web addresses
- `myapp/models.py`: your data
- `myapp/templates/` and `myapp/static/`: the pages and their files

**Not like this:** `my-app/`. A dash is not allowed in a name you import. Use `myapp` or `my_app`.

### `myapp/__init__.py`

Creates the app and joins its parts.

`myapp/__init__.py`:

```python
from flask import Flask

from .routes import pages


def create_app():
    app = Flask(__name__)
    app.register_blueprint(pages)
    return app
```

The dot in `.routes` means "from this same folder".

**Not like this:** every page in this file. Put pages in `routes.py`.

### `myapp/routes.py`

Which address runs which function.

`myapp/routes.py`:

```python
from flask import Blueprint, abort, redirect, render_template, request

from .models import add_post, get_posts

pages = Blueprint("pages", __name__)


@pages.get("/")
def home():
    return render_template("home.html", posts=get_posts())


@pages.post("/posts")
def create_post():
    title = request.form.get("title", "").strip()
    if not title:
        abort(400, "Write a title")
    add_post(title)
    return redirect("/")
```

This example lets anyone add a post. In a real app, check who is asking, and add Flask-WTF so that other sites cannot send your forms.

**Not like this:** `return "<h1>" + title + "</h1>"`. Someone can send code as the title. Use a template, which makes the text safe.

### `myapp/models.py`

What your data looks like, and how to read and save it.

`myapp/models.py`:

```python
from dataclasses import dataclass


@dataclass
class Post:
    id: int
    title: str


posts = [Post(1, "My first post")]


def get_posts():
    return posts


def add_post(title):
    post = Post(len(posts) + 1, title)
    posts.append(post)
    return post
```

This list is lost when the app restarts. A real app saves to a database in these same functions.

**Not like this:** `render_template(...)` here. Return the data, and let `routes.py` choose the page.

### `myapp/templates/`

HTML pages with gaps that Flask fills in.

- `myapp/templates/home.html`: the home page

`myapp/templates/home.html`:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Posts</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <h1>Posts</h1>
  <ul>
    {% for post in posts %}
      <li>{{ post.title }}</li>
    {% endfor %}
  </ul>
  <form action="/posts" method="post">
    <label>Title <input name="title" required></label>
    <button>Save</button>
  </form>
</body>
</html>
```

`{{ }}` shows a value. `{% %}` is for loops and choices.

**Not like this:** `{{ post.title | safe }}` with text that people typed. It turns the protection off.

### `myapp/static/`

Files the browser may download.

- `myapp/static/style.css`: opens at `/static/style.css`
- `myapp/static/logo.png`: opens at `/static/logo.png`

Use them in a template like this:

```html
<img src="{{ url_for('static', filename='logo.png') }}" alt="Our logo">
```

**Not like this:** a database file or `.env` in here. Anyone can open files in this folder.

### `tests/`

Checks for your code. File names start with `test_`.

- `tests/test_routes.py`: checks the pages

`tests/test_routes.py`:

```python
import unittest

from myapp import create_app


class RoutesTest(unittest.TestCase):
    def setUp(self):
        self.client = create_app().test_client()

    def test_home(self):
        self.assertEqual(self.client.get("/").status_code, 200)

    def test_empty_title(self):
        response = self.client.post("/posts", data={"title": " "})
        self.assertEqual(response.status_code, 400)
```

Run it with `python -m unittest discover tests`.

**Not like this:** `routes_test_1.py`. That command only finds files that start with `test`.

### `.venv/`

The packages for this one project, kept apart from other projects. This command makes it:

```sh
python -m venv .venv
```

Turn it on every time you open a new terminal:

| Computer | Command |
|---|---|
| Linux or macOS | `source .venv/bin/activate` |
| Windows, PowerShell | `.venv\Scripts\Activate.ps1` |
| Windows, Command Prompt | `.venv\Scripts\activate.bat` |

If it breaks, delete the folder, make it again and install your packages again.

**Not like this:** saving `.venv/` in git, or copying it to another computer. It only works where it was made. List it in [`.gitignore`](../files/gitignore.md).

### `pyproject.toml`

The name of your app and the packages it needs.

`pyproject.toml`:

```toml
[build-system]
requires = ["setuptools"]
build-backend = "setuptools.build_meta"

[project]
name = "myapp"
version = "0.1.0"
dependencies = [
  "flask>=3",
  "python-dotenv>=1",
]

[tool.setuptools]
packages = ["myapp"]

[tool.setuptools.package-data]
myapp = ["templates/*", "static/*"]
```

**Add a package.** `pip install` does not change this file, so do both steps:

1. Write it in `dependencies`: `"requests>=2",`. Put quotes around it and a comma after it.
2. Run `pip install -e .` to install everything in the list.

If you use the tool `uv`, `uv add requests` does both.

**Version signs:**

| You write | You get |
|---|---|
| `"flask"` | Any version |
| `"flask>=3"` | Version 3 or newer, also 4 |
| `"flask>=3,<4"` | Any version 3 |
| `"flask~=3.1"` | 3.1 or newer, but not 4 |
| `"flask==3.1.3"` | Only that one version |

**Good packages to know:**

| You need | Package |
|---|---|
| A website | `flask` |
| An API with automatic checks | `fastapi` |
| To call other websites | `requests` |
| A database | `sqlalchemy` |
| Login | `flask-login` |
| Safe forms | `flask-wtf` |
| Tables of data | `pandas` |
| Tests | `pytest` |
| To find mistakes and tidy code | `ruff` |

Check the spelling on pypi.org before you install. Fake packages use names that look almost right.

**Not like this:** `"flask" "requests"` without a comma. Python's tools join them into one wrong name, or refuse the file.

### `requirements.txt`

The exact packages for the server, one on each line. No quotes and no commas.

`requirements.txt`:

```
flask==3.1.3
gunicorn==27.0.1
python-dotenv==1.2.4
```

Those were the newest versions in December 2026. To make the file from what you have installed:

```sh
pip freeze > requirements.txt
```

To install from it:

```sh
pip install -r requirements.txt
```

**Not like this:** `"flask==3.1.3",`. Quotes and commas belong in `pyproject.toml`.

### `.env`

Secrets for your computer. One `NAME=value` on each line.

`.env`:

```
SECRET_KEY=your-long-random-text
DATABASE_URL=your-database-address
```

The command `flask run` reads this file by itself when `python-dotenv` is installed. Then use it in your code:

```python
import os

secret = os.environ["SECRET_KEY"]
```

The square brackets stop the app with an error when the name is missing. That is better than running without it.

[`.gitignore`](../files/gitignore.md) must list this file. On your host, type the same names in its settings page.

**Not like this:** `SECRET_KEY = "abc123"` in `routes.py`. It ends up in git, where others can find it.

## Rules and habits

Flask looks for `templates/` and `static/` by default. `__init__.py` marks a folder as a Python package. `routes.py` and `models.py` are habits. A web app can use only `requirements.txt`; you need `pyproject.toml` when you publish a package.

## Start it

**Shortcut:** press **Create an app** in the Codexandria side bar to get a ready folder with starter files.

Install Python from python.org, or with your system's package manager, and Git. Then run:

```sh
mkdir my-project
cd my-project
python -m venv .venv
source .venv/bin/activate
pip install flask
```

On Windows, use `.venv\Scripts\activate` in place of the `source` line. If `python` is not found, try `python3`.

Create `myapp/__init__.py`:

```python
from flask import Flask


def create_app():
    app = Flask(__name__)

    @app.get("/")
    def home():
        return "Hello"

    return app
```

Start it:

```sh
flask --app myapp run --debug
```

Open `http://127.0.0.1:5000`.

## Get it ready

Put this in `tests/test_routes.py`:

```python
from myapp import create_app


def test_home():
    response = create_app().test_client().get("/")
    assert response.status_code == 200
```

Then run:

```sh
pip install pytest gunicorn
python -m pytest
pip freeze > requirements.txt
```

There is no build command. Read secrets with `os.environ["SECRET_KEY"]`, and never write them in the code. Add `.venv/` and `.env` to `.gitignore`.

- [ ] The tests pass.
- [ ] `requirements.txt` lists every package, including `gunicorn`.
- [ ] Debug mode is off online. It can let strangers run code on your server.
- [ ] Git does not track `.venv/` or any secrets.
- [ ] The server checks everything people send.

## Publish it

### Web app on Render

1. Push your project to GitHub.
2. Sign in at render.com and create a new web service from that project.
3. Set the build command to `pip install -r requirements.txt`.
4. Set the start command to `gunicorn "myapp:create_app()" --bind 0.0.0.0:$PORT`.
5. Add your secrets as environment variables.
6. Choose a plan and deploy. Open the address you get and test it.

Render's free plan sleeps after 15 minutes without visitors, and the next visit takes about a minute. Files the app saves on the free plan are lost when it sleeps, and a free Postgres database expires after 30 days. Paid plans do not sleep. Checked December 2026; look at the current price before you pay.

### Data app

1. Run `pip install streamlit`, write `app.py`, and try it with `streamlit run app.py`.
2. List your packages in `requirements.txt`, next to `app.py`.
3. Push it to GitHub.
4. Sign in at share.streamlit.io with GitHub and choose your project and `app.py`.

Streamlit Community Cloud is free, with limits on memory and speed. Checked December 2026.

### Package or terminal tool

Start `pyproject.toml` like this:

```toml
[build-system]
requires = ["hatchling"]
build-backend = "hatchling.build"

[project]
name = "your-package-name"
version = "0.1.0"
description = "What it does"
requires-python = ">=3.11"
```

Name the code folder the same as the package, with `_` in place of `-`.

1. Make an account at pypi.org. Confirm your email and turn on two-factor authentication.
2. Run `pip install build twine`, then `python -m build`.
3. Create an API token in your PyPI account settings. You see it only once.
4. Run `twine upload dist/*` and paste the token when asked.
5. For each update, change `version`, delete `dist/`, and build again. You cannot upload the same version twice.

PyPI is free. You can practise on test.pypi.org first, which needs its own account.

### Desktop app

1. Run `pip install pyinstaller`.
2. Run `pyinstaller --windowed myscript.py`. The app appears in `dist/`.
3. Do this on each system you support. PyInstaller on Linux cannot make a Windows app.
4. Zip the result and upload it to a release on GitHub. This is free.

Windows and macOS may warn people about apps that are not signed. Signing for macOS needs the Apple Developer Program, US$99 a year (checked December 2026).

## If it does not work

- **"No module named flask".** Turn on the environment again with the `source` line, then install Flask.
- **"externally-managed-environment".** You are using the system's Python. Make and turn on `.venv` first.
- **Render says no open port was found.** Check that the start command ends with `--bind 0.0.0.0:$PORT`.
- **It works on your computer but not online.** A package is often missing from `requirements.txt`. Run `pip freeze > requirements.txt` again and push.
