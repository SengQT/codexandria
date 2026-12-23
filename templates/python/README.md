# {{name}}

## Start it

```sh
python -m venv .venv
source .venv/bin/activate
pip install -e .
flask --app myapp run --debug
```

On Windows, use `.venv\Scripts\activate` for the second line.

Open http://localhost:5000. To add an address, add a function in `myapp/routes.py`.

Run the tests with `python -m unittest discover tests`.
