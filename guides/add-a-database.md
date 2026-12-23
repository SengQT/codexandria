# Add a database

A database keeps your data when the app stops. Start with SQLite: it is one file, with nothing to set up. Python has it built in, and so does Node.js 24 and newer. Most apps never outgrow it.

This guide builds a small list of books and their authors.

## Decide on the tables

1. Write down what the app remembers: "A book has a title, a year and an author."
2. **Each kind of thing gets a table:** `authors` and `books`. Each row is one author or one book.
3. **Each fact gets a column.** Pick a type for it.
4. **Write each fact in one place only.** The author's name is in `authors`. A book only points to it. When a name changes, you change one row.

| How they belong together | What to do | Example |
|---|---|---|
| One has many | The "many" table gets a column that points to the "one" | `books.author_id` |
| Many have many | Make a table in between with two such columns | `book_tags` with `book_id` and `tag_id` |

Not like this: a column `tags` that holds `"fantasy,old,short"`. You can't search or change that well.

Save this as `migrations/001_start.sql`:

```sql
CREATE TABLE authors (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL
);

CREATE TABLE books (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  year INTEGER CHECK (year > 0),
  author_id INTEGER NOT NULL REFERENCES authors (id)
);

CREATE INDEX books_author_id ON books (author_id);
```

| Word | Meaning |
|---|---|
| `PRIMARY KEY` | The number that names this row. SQLite fills it in |
| `NOT NULL` | It can't be left empty |
| `CHECK` | The database refuses values that break this rule |
| `REFERENCES` | It must be an author that exists |

These rules stay on duty even when your code has a mistake.

Store money as whole cents, not as `19.99`. Store times in UTC, such as `2026-12-24T09:30:00Z`.

## Make it

Install the `sqlite3` program, then:

```sh
sqlite3 -bail books.db < migrations/001_start.sql
sqlite3 books.db
```

The second line opens the database. Type `.tables` to see the tables and `.quit` to leave. Add `*.db` to your [`.gitignore`](files/gitignore.md).

**Important:** SQLite only checks `REFERENCES` when you turn it on, each time you connect:

```sql
PRAGMA foreign_keys = ON;
```

## Add, read, change, delete

```sql
INSERT INTO authors (name) VALUES ('Ursula K. Le Guin');
INSERT INTO books (title, year, author_id) VALUES ('The Dispossessed', 1974, 1);

SELECT title, year FROM books WHERE year < 1980 ORDER BY title LIMIT 20;

UPDATE books SET year = 1975 WHERE id = 1;

DELETE FROM books WHERE id = 1;
```

Read from both tables at once with a join:

```sql
SELECT books.title, authors.name
FROM books
JOIN authors ON authors.id = books.author_id;
```

**`UPDATE` and `DELETE` without `WHERE` hit every row.** Run a `SELECT` with the same `WHERE` first, and look at what comes back.

## Use it from your code

### Python

```python
import sqlite3

db = sqlite3.connect("books.db")
db.execute("PRAGMA foreign_keys = ON")


def add_book(title, year, author_id):
    with db:
        result = db.execute(
            "INSERT INTO books (title, year, author_id) VALUES (?, ?, ?)",
            (title, year, author_id),
        )
    return result.lastrowid


def find_books(title):
    return db.execute("SELECT id, title FROM books WHERE title = ?", (title,)).fetchall()
```

`with db:` saves the change if all went well, and undoes it if there was an error.

### JavaScript

```js
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync('books.db')

export function addBook(title, year, authorId) {
  const result = db
    .prepare('INSERT INTO books (title, year, author_id) VALUES (?, ?, ?)')
    .run(title, year, authorId)
  return result.lastInsertRowid
}

export function findBooks(title) {
  return db.prepare('SELECT id, title FROM books WHERE title = ?').all(title)
}
```

`node:sqlite` turns on the `REFERENCES` check for you.

## Never build SQL out of text

The `?` marks keep the data apart from the command. Without them, a visitor can write commands of their own. This is called SQL injection.

Not like this:

```python
db.execute(f"SELECT id, title FROM books WHERE title = '{title}'")
```

If someone types `' OR '1'='1` as the title, that code returns every book. With `?` it returns nothing, because no book has that strange title.

`?` works for values only, not for the name of a table or column. If people can choose how to sort, pick from your own list:

```python
columns = {"title": "title", "year": "year"}
order = columns.get(choice, "title")
db.execute(f"SELECT id, title FROM books ORDER BY {order}")
```

## All or nothing

Some changes belong together, such as taking money from one account and adding it to another. A transaction makes sure that both happen or neither does:

```sql
BEGIN;
UPDATE accounts SET cents = cents - 500 WHERE id = 1;
UPDATE accounts SET cents = cents + 500 WHERE id = 2;
COMMIT;
```

`ROLLBACK` instead of `COMMIT` undoes everything since `BEGIN`.

## Make it fast

An index is like the one at the back of a book. The database finds the rows without reading them all. Add one for columns you often search or join by. Primary keys already have one.

Ask the database what it does:

```sql
EXPLAIN QUERY PLAN SELECT * FROM books WHERE author_id = 1;
```

`SCAN books` means it reads every row. `SEARCH books USING INDEX` means it uses the index. Each index makes adding rows a little slower, so do not add them everywhere. [Coding tips](coding-tips.md) has a measured example.

## Change the tables later

Never edit `001_start.sql` after you used it. Write the next step in a new file, called a migration, such as `migrations/002_add_rating.sql`:

```sql
BEGIN;
ALTER TABLE books ADD COLUMN rating INTEGER CHECK (rating BETWEEN 1 AND 5);
COMMIT;
```

```sh
sqlite3 -bail books.db < migrations/002_add_rating.sql
```

Save the files in git and run each one once, in order, on every copy of the database. `-bail` stops at the first error. In a bigger project, let a tool keep track of which ones ran: Django and Rails have one built in, and Drizzle does it for TypeScript.

Make a backup first. To rename or remove a column in an app that is online, add the new one, copy the data, move the code over, and remove the old one last.

## What is dangerous

| Danger | What to do |
|---|---|
| `UPDATE` or `DELETE` without `WHERE` | Run it as a `SELECT` first, and use `BEGIN` so you can `ROLLBACK` |
| `DROP TABLE` | It removes the table and all its rows. Back up first |
| `ON DELETE CASCADE` | Deleting an author also deletes their books. Use it only when you want that |
| Text glued into SQL | Always use `?` |
| Testing on the real data | Use a copy |
| The database file in git or in `public/` | Keep it out of both. It holds people's data |
| Passwords as plain text | Never. See [How to add login to an app](build/login.md) |

## Back up, and test the backup

```sh
sqlite3 books.db ".backup backup.db"
```

This is safe while the app runs. Just copying the file is not, because the copy can miss changes that are being written.

A backup you never tried is only a hope. Try it:

```sh
sqlite3 backup.db "PRAGMA integrity_check; SELECT count(*) FROM books;"
```

You should see `ok` and the right number of books. Then start the app with the copy and look at a few pages.

To restore, **stop the app**, keep the broken file, and put the copy in its place:

```sh
mv books.db broken.db
rm -f books.db-wal books.db-shm
cp backup.db books.db
```

The two extra files belong to the broken database. Left behind, they could damage the restored one.

Keep a copy on another computer or service, make one every day by itself, and keep more than one day. A mistake you notice on Friday may have been made on Monday.

## When to use PostgreSQL

Move when the app runs on more than one server, when many people write at the same time, or when your host does not keep files. Many hosts delete files on each new version, and a SQLite file with them.

| | SQLite | PostgreSQL |
|---|---|---|
| Where it is | A file next to the app | A program of its own, often at a host |
| Connect with | A file name | An address with a password, in `.env` as `DATABASE_URL` |
| Row number | `INTEGER PRIMARY KEY` | `INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY` |
| Values in code | `?` | `$1`, `$2` with `pg` in JavaScript, `%s` with `psycopg` in Python |
| `REFERENCES` check | You turn it on | Always on |
| Types | Loose. Text can end up in a number column | Strict |
| Time | Text | `TIMESTAMPTZ` |
| Back up | `.backup` | `pg_dump` |

The same query in JavaScript, after `npm install pg`:

```js
import pg from 'pg'

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })

export async function findBooks(title) {
  const result = await pool.query('SELECT id, title FROM books WHERE title = $1', [title])
  return result.rows
}
```

Back up, then restore into a **new, empty** database to test it:

```sh
pg_dump --format=custom --file=books.dump "$DATABASE_URL"
createdb books_test
pg_restore --exit-on-error --no-owner --dbname=books_test books.dump
```

Do not let the whole internet reach the database. Only your app should. Give the app its own user, not the main `postgres` one.

## If it does not work

| You see | Try |
|---|---|
| `no such table` | You opened a different file. SQLite makes a new, empty one if the name is wrong. Check the folder you start the app from |
| `FOREIGN KEY constraint failed` | The author does not exist, or you are deleting an author who still has books |
| `UNIQUE constraint failed` | There is already a row with this value |
| `database is locked` | Something else is writing. Keep transactions short. `PRAGMA busy_timeout = 5000;` waits up to five seconds |
| The change is gone after a restart | You did not commit. In Python, use `with db:` |
