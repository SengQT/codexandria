# pip packages for Python: Flask, FastAPI, pandas and what else to use

A package is code someone else wrote that you can use in your app. `pip` installs them, and it comes with most Python installs. This page says how to install packages, which one is useful for what, and how the main ones look in code.

**Just starting?** You need `requests`, `flask` and `pytest`. The rest of this page is for looking things up later.

The examples on this page were run on Linux in December 2026.

## Install a package

First make a **virtual environment**: a folder that keeps the packages of this project away from other projects.

```sh
python -m venv .venv
source .venv/bin/activate
```

On Windows PowerShell, the second line is `.venv\Scripts\Activate.ps1`. Turn it on again in every new terminal. Installing needs internet.

| You want to | Command |
|---|---|
| Add a package | `pip install requests` |
| Add one exact version | `pip install "flask==3.1.3"` |
| Install everything the project lists | `pip install -r requirements.txt` |
| Write down what is installed | `pip freeze > requirements.txt` |
| Remove a package | `pip uninstall requests` |
| See which are old | `pip list --outdated` |
| Update a package | `pip install --upgrade requests` |

Then use it in your code:

```python
import requests
```

If you see `externally-managed-environment`, the virtual environment is off. Turn it on and try again.

**uv** is a newer and faster tool for the same job. In a project made with `uv init`, `uv add requests` installs a package and writes it in `pyproject.toml`.

## The name can differ

Some packages have one name to install and another to import:

| Install | Import |
|---|---|
| `beautifulsoup4` | `bs4` |
| `opencv-python` | `cv2` |
| `pillow` | `PIL` |
| `python-dotenv` | `dotenv` |
| `python-telegram-bot` | `telegram` |
| `scikit-learn` | `sklearn` |

## Which package for what

### Websites and servers

| Package | Useful for | Skip it when |
|---|---|---|
| `flask` | A small website | You want logins and an admin page ready-made |
| `fastapi` | An API that checks the data people send | You mostly show HTML pages |
| `django` | A big website with logins and an admin page | You have a few pages. It is a lot to learn |
| `gunicorn` | Running Flask or Django online | You use Windows, where it does not run |
| `flask-login` | Logins in Flask | You use Django, which has them |
| `flask-wtf` | Safe forms in Flask | You use Django, which has them |

### Data from the web

| Package | Useful for | Skip it when |
|---|---|---|
| `requests` | Calling a website or an API | Your code uses `async`. Use `httpx` |
| `beautifulsoup4` | Reading text out of a web page | The site has an API. Use that |
| `playwright` | Pages that need a real browser. Run `playwright install` once to get the browsers | `requests` already gets the text |

### Tables, maths and AI

| Package | Useful for | Skip it when |
|---|---|---|
| `pandas` | Tables: filter, group and add up | A small CSV file. The built-in `csv` is enough |
| `numpy` | Fast maths on long lists of numbers | You have a few numbers |
| `matplotlib` | Charts saved as images | A table says it clearly |
| `openpyxl` | Reading and writing Excel files | The file is CSV |
| `scikit-learn` | Learning from tables, such as guessing a price | A simple rule works |
| `torch` | Neural networks | `scikit-learn` is enough. This one is very large |
| `openai`, `anthropic` | Calling an AI service | You need no AI. Most of these services cost money |
| `streamlit` | A page with data and charts, without HTML | You want full control of the look |

### Databases and files

| Package | Useful for |
|---|---|
| `sqlalchemy` | A database through Python classes |
| `alembic` | Changing the tables of an SQLAlchemy app without losing data |
| `"psycopg[binary]"` | PostgreSQL, with your own SQL. The import is `psycopg` |
| `pillow` | Making images smaller, cutting and turning them |
| `pypdf` | Reading, joining and splitting PDF files |
| `python-dotenv` | Reading keys from a `.env` file. Keep that file out of git |
| `argon2-cffi` | Storing passwords safely. Django does it for you |

Never join text from people into SQL. Pass it as a separate value, as [add a database](../add-a-database.md) shows.

### Bots, tools and devices

| Package | Useful for |
|---|---|
| `python-telegram-bot` | [Telegram bots](../build/telegram-bot.md) |
| `discord.py` | [Discord bots](../build/discord-bot.md) |
| `rich` | Colours and tables in the terminal |
| `typer` | Terminal tools with commands and options |
| `schedule` | Running a function every hour or day |
| `opencv-python` | The camera, and finding things in images |
| `sounddevice` | Recording and playing sound |
| `pygame` | Small 2D games |
| `pyinstaller` | Turning your program into an app others can start |

### Checking your code

| Package | Useful for |
|---|---|
| `pytest` | Tests |
| `ruff` | Finding mistakes and tidying code |
| `mypy` | Checking types |

### Already in Python

| You need | Use |
|---|---|
| JSON and CSV | `json` and `csv` |
| A database in one file | `sqlite3` |
| Files and folders | `pathlib` |
| Dates and times | `datetime` |
| Options in a terminal tool | `argparse` |
| To send email | `smtplib` |
| Tests | `unittest` |
| A simple window | `tkinter` |

## Flask, FastAPI or Django?

| You are making | Use |
|---|---|
| Your first small website | Flask |
| An API for a phone app or another program | FastAPI |
| A site with accounts, an admin page and many tables | Django |

## Flask

```sh
pip install flask
```

Put this in `app.py` and run `flask run --debug`:

```python
from flask import Flask

app = Flask(__name__)


@app.get("/")
def home():
    return "Hello"
```

`@app.get("/")` means: run this function when someone opens `/`.

**Not like this:** `--debug` online. It can let strangers run code on your server.

## FastAPI

```sh
pip install "fastapi[standard]"
```

Put this in `main.py` and run `fastapi dev main.py`:

```python
from fastapi import FastAPI
from pydantic import BaseModel, Field

app = FastAPI()


class Plant(BaseModel):
    name: str = Field(min_length=1)
    days: int = Field(gt=0)


plants: list[Plant] = []


@app.get("/plants")
def list_plants() -> list[Plant]:
    return plants


@app.post("/plants", status_code=201)
def add_plant(plant: Plant) -> Plant:
    plants.append(plant)
    return plant
```

If someone sends an empty name, FastAPI answers with an error and your function does not run. Open `/docs` to try each address.

## requests

```sh
pip install requests
```

```python
import requests

response = requests.get("https://api.github.com/repos/python/cpython", timeout=10)
response.raise_for_status()
print(response.json()["description"])
```

- Without `timeout`, the program can wait forever.
- `raise_for_status()` gives an error when the website says no, such as 404.

## Beautiful Soup

```sh
pip install requests beautifulsoup4
```

```python
import requests
from bs4 import BeautifulSoup

response = requests.get("https://quotes.toscrape.com", timeout=10)
response.raise_for_status()
page = BeautifulSoup(response.content, "html.parser")
print(page.h1.get_text(strip=True))
for author in page.select(".author"):
    print(author.get_text())
```

`select` finds parts of the page in the same way as a CSS file does. `quotes.toscrape.com` is made for practice. Read the rules of other websites before you collect their text.

## pandas

```sh
pip install pandas
```

With this in `sales.csv`:

```
city,amount
Lisbon,20
Hanoi,35
Lisbon,15
```

```python
import pandas as pd

sales = pd.read_csv("sales.csv")
print(sales[sales["amount"] > 18])
print(sales.groupby("city")["amount"].sum())
```

The first `print` shows the rows above 18. The second adds up the amounts for each city.

**Not like this:** a `for` loop over every row. Work on the whole column, such as `sales["amount"] * 2`.

## Matplotlib

```sh
pip install matplotlib
```

```python
import matplotlib.pyplot as plt

plt.bar(["Lisbon", "Hanoi"], [35, 35])
plt.ylabel("Sales")
plt.savefig("sales.png")
```

## Pillow

```sh
pip install pillow
```

```python
from PIL import Image

with Image.open("photo.jpg") as photo:
    photo.thumbnail((800, 800))
    photo.save("small.jpg")
```

`thumbnail` makes the photo fit in 800 by 800 and keeps its shape.

## Typer

```sh
pip install typer
```

Put this in `water.py` and run `python water.py Basil --days 3`:

```python
import typer


def main(name: str, days: int = 2):
    print(f"Water {name} every {days} days")


typer.run(main)
```

A value without `=` must be given. A value with `=` becomes an option. You also get `--help`.

## pytest

```sh
pip install pytest
```

Put this in `test_total.py` and run `pytest`:

```python
def total(prices):
    return sum(prices)


def test_total():
    assert total([2, 3]) == 5
```

In a real test, import your own function in place of writing `total` here.

## Before you install

- Look in the list of what Python already has.
- Check the spelling on pypi.org. Fake packages use names that look almost right.
- Installing can run the package's code, so check the name before you press Enter.
- Do not name your own file `requests.py` or `flask.py`. Python then imports your file, not the package.

## If it does not work

| You see | Try |
|---|---|
| `error: externally-managed-environment` | Turn on the virtual environment, then install again |
| `ModuleNotFoundError: No module named 'requests'` | Turn on the virtual environment and install it. Check that the [install name](#the-name-can-differ) is right |
| `No matching distribution found for` | The name is wrong, or the package does not support your Python version. Look it up on pypi.org |

## Next

- [Build and publish a Python app](../languages/python.md).
- [Add a database](../add-a-database.md).
