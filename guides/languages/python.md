# Python app structure, stack and publishing

How to build an app in Python: what to use, how it is structured, and how to publish it. The main example is a small web app made with Flask. [Pick another language](../structure-a-web-app.md#pick-a-language)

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

**Hover over a name** to see what it can contain.

- [`myapp/`](#what-goes-where "Can contain: your own code; use your app's name. Not here: tests, passwords or installed packages.")
  - [`myapp/__init__.py`](#what-goes-where "Can contain: the code that creates the app. Not here: every feature in one long file.")
  - [`myapp/routes.py`](#what-goes-where "Can contain: which web address runs which function. Not here: long database code.")
  - [`myapp/models.py`](#what-goes-where "Can contain: what your data looks like, such as a user or a post. Not here: HTML or web addresses.")
  - [`myapp/templates/`](#what-goes-where "Can contain: HTML pages that Flask fills in. Not here: images, CSS or database code.")
  - [`myapp/static/`](#what-goes-where "Can contain: images, CSS and browser JavaScript. Not here: passwords; anyone can open these files.")
- [`tests/`](#what-goes-where "Can contain: files such as test_routes.py that check your code. Not here: code the app needs to run.")
- [`.venv/`](#what-goes-where "Can contain: the packages installed for this project. Not here: your own code, or anything you save in git.")
- [`pyproject.toml`](#what-goes-where "Can contain: the app's name, packages and tool settings. Not here: code or passwords.")
- [`requirements.txt`](#what-goes-where "Can contain: the packages the server must install. Not here: code or passwords.")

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
