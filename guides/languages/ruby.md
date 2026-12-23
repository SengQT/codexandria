# Ruby app structure, stack and publishing

This page shows how to build an app in Ruby, from an empty folder to a live website. The example is a web app made with Ruby on Rails, and you will see how it is structured. [Pick another language](../structure-a-web-app.md#pick-a-language)

## What you can make

| You want to make | Recommended stack | What you need | Where to publish |
|---|---|---|---|
| A web app | Ruby on Rails and PostgreSQL | Ruby 3.2 or newer, PostgreSQL, a GitHub account. On Windows, use WSL | [Render](#publish-it): free to try, paid for real use |
| A terminal tool | Ruby and Thor, shared as a gem | Ruby, a RubyGems.org account | [RubyGems.org](#a-gem-or-terminal-tool): free |
| A gem for other Ruby developers | Ruby, Bundler and Minitest | Ruby, a RubyGems.org account | [RubyGems.org](#a-gem-or-terminal-tool): free |

## Recommended stack

For a web app: **Hover over a name** to see what you write with it.

- [Ruby on Rails](#recommended-stack "Write: web addresses, pages, login and saving data. Files: .rb."): it makes most choices for you, so you can start quickly.
- [ERB](#recommended-stack "Write: HTML pages with values from Ruby in them. Files: .html.erb."): it comes with Rails.
- [Hotwire](#recommended-stack "Write: pages that update without a full reload, with very little JavaScript."): it comes with Rails.
- [SQLite, then PostgreSQL](#recommended-stack "Stores: users, posts, orders and other data."): SQLite is easy to start with. PostgreSQL works on hosts that delete local files.
- [Minitest](#recommended-stack "Write: tests that check your code. Files: in test/."): it comes with Rails.

## Folders

**Hover over a name** to see what it can contain.

- [`app/`](#what-goes-where "Can contain: most of your own code. Not here: settings, tests or passwords.")
  - [`app/controllers/`](#what-goes-where "Can contain: classes that answer web requests. Not here: long HTML or long rules.")
  - [`app/models/`](#what-goes-where "Can contain: classes for your data and its rules. Not here: HTML.")
  - [`app/views/`](#what-goes-where "Can contain: pages that make the HTML. Not here: database code.")
- [`config/routes.rb`](#what-goes-where "Can contain: which web address runs which code. Not here: features.")
- [`db/migrate/`](#what-goes-where "Can contain: steps that create or change tables. Not here: the data itself, or passwords.")
- [`public/`](#what-goes-where "Can contain: files anyone may download. Not here: passwords or private files.")
- [`test/`](#what-goes-where "Can contain: code that checks your code. Not here: code the app needs to run.")
- [`Gemfile`](#what-goes-where "Can contain: the packages your app needs, called gems. Not here: app code or passwords.")

## What goes where

| Name | Can contain | Does not belong |
|---|---|---|
| `app/` | Most of your own code | Settings, tests or passwords |
| `app/controllers/` | Classes that answer web requests | Long HTML or long rules |
| `app/models/` | Classes for your data and its rules | HTML |
| `app/views/` | Pages that make the HTML | Database code |
| `config/routes.rb` | Which web address runs which code | Features |
| `db/migrate/` | Steps that create or change tables | The data itself, or passwords |
| `public/` | Files anyone may download | Passwords or private files |
| `test/` | Code that checks your code | Code the app needs to run |
| `Gemfile` | The packages your app needs, called gems | App code or passwords |

## Rules and habits

Rails finds code by its name and folder, so `PostsController` must be in `app/controllers/posts_controller.rb`.

## Start it

1. Install Ruby 3.2 or newer. The guide at `guides.rubyonrails.org/install_ruby_on_rails.html` shows how for each system. On Windows, it uses WSL, which runs Linux inside Windows.
2. Run:

```sh
gem install rails
rails new myapp --skip-solid
cd myapp
bin/rails server
```

Open `http://localhost:3000`. `--skip-solid` leaves out some extra parts, which makes the first publish easier.

To make a page with a form and a table, run:

```sh
bin/rails generate scaffold Post title:string
bin/rails db:migrate
```

Then open `http://localhost:3000/posts`.

## Get it ready

```sh
bin/rails test
bin/brakeman
```

`bin/brakeman` looks for common security mistakes.

Run `bin/rails credentials:edit` to store secrets. Rails locks them in a file that is safe to save in git. The key, `config/master.key`, is not. Never put it on GitHub, and keep a copy somewhere safe.

- [ ] The tests pass.
- [ ] `config/master.key` is not on GitHub.
- [ ] `config/routes.rb` has a `root` line, so `/` shows a page.
- [ ] Controllers use `params.expect` or `permit` to choose which form fields they accept.
- [ ] Pages for logged-in users check who is asking.

## Publish it

### A web app on Render

Render has a free plan for trying things out. A free app sleeps after 15 minutes without visitors, and a free database expires after 30 days and is deleted 14 days later. Always-on apps started at $7 a month, plus the database (checked December 2026). See the current price at `render.com/pricing`.

1. Install PostgreSQL on your computer, then switch to it. Render deletes local files on each deploy, so SQLite would lose your data.

```sh
bin/rails db:system:change --to=postgresql
bundle install
bin/rails db:prepare
```

2. Make a file called `bin/render-build.sh`:

```sh
#!/usr/bin/env bash
set -o errexit
bundle install
bin/rails assets:precompile
bin/rails assets:clean
bin/rails db:migrate
```

3. Run `chmod a+x bin/render-build.sh`, then put the project on GitHub.
4. At `dashboard.render.com`, make a **Postgres** database and copy its internal address.
5. Make a **Web Service** from your GitHub project. Set the build command to `bin/render-build.sh` and the start command to `bin/rails server`.
6. Add these settings under environment variables: `DATABASE_URL` is the database address, `RAILS_MASTER_KEY` is the text in `config/master.key`, and `WEB_CONCURRENCY` is `2`.
7. Deploy, then open the address Render gives you.

### A gem or terminal tool

Publishing is free. A published name and version cannot be used for different code later, so check them first.

1. Run `bundle gem mytool --exe`. Leave out `--exe` if it is not a terminal tool.
2. Fill in every TODO in `mytool.gemspec`.
3. Make an account at `rubygems.org` and turn on multi-factor login.
4. Run `gem build mytool.gemspec`, then `gem push mytool-0.1.0.gem`.
5. Other people install it with `gem install mytool`.

## If it does not work

- **It cannot connect to the database:** start PostgreSQL, then check the user name and password in `config/database.yml`.
- **"Migrations are pending":** run `bin/rails db:migrate`.
- **`render-build.sh` is not found or not allowed to run:** check that it is in `bin/` on GitHub and that you ran `chmod a+x`.
- **The live app stops with a decryption error:** `RAILS_MASTER_KEY` is missing or does not match `config/master.key`.
