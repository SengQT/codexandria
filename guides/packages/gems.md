# Ruby gems: Rails, Sinatra, Nokogiri and what else to use

A package is code someone else wrote that you can use in your app. In Ruby it is called a **gem**. Bundler installs gems for one project, and it comes with Ruby. This page says how to install gems, which one is useful for what, and how the main ones look in code.

**Just starting?** You need `sinatra` for a small site or `rails` for a big one. The rest of this page is for looking things up later.

The examples on this page were run on Linux in December 2026.

## Install a gem

Run these in your project folder. For a new folder, run `bundle init` first. Installing needs internet.

| You want to | Command |
|---|---|
| Add a gem | `bundle add nokogiri` |
| Add a gem only for tests | `bundle add rspec --group test` |
| Install everything the project lists | `bundle install` |
| Remove a gem | `bundle remove nokogiri` |
| See which are old | `bundle outdated` |
| Update one gem | `bundle update nokogiri` |
| Run your program with these gems | `bundle exec ruby app.rb` |
| Install a tool for all projects | `gem install rails` |

`Gemfile` lists the gems. `Gemfile.lock` has the exact versions. Save both in git.

**Not like this:** `gem install nokogiri` and nothing in the `Gemfile`. It works on your computer only.

## Which gem for what

### Websites

| Gem | Useful for | Skip it when |
|---|---|---|
| `rails` | A website with a database, email and logins | You have a few addresses. Use Sinatra |
| `sinatra` | A small website or API | You need a database, forms and logins. Use Rails |
| `puma` | Running a Ruby website. Rails and Sinatra use it | Never, for a website |
| `devise` | Logins with many features | `bin/rails generate authentication` is enough |
| `pundit` | Rules about who may do what | Everyone may do the same |
| `pagy` | Splitting a long list into pages | The list is short |
| `sidekiq` | Slow work in the background | Rails has Solid Queue, which is enough for most |

### Data and files

| Gem | Useful for | Skip it when |
|---|---|---|
| `sqlite3` | A database in one file | Many servers share the data |
| `pg` | PostgreSQL | SQLite is enough |
| `csv` | CSV files. From Ruby 3.4 on, you must add it | You have no CSV files |
| `nokogiri` | Reading text out of a web page or XML | The site has an API |
| `faraday` | Calling an API with shared settings | One call. The built-in `net/http` is enough |
| `bcrypt` | Storing passwords safely | You use Rails, which has a line for it in the `Gemfile` |
| `image_processing` | Making images smaller. It needs libvips or ImageMagick | You never change images |

### Tools and tests

| Gem | Useful for |
|---|---|
| `thor` | Commands and options in a terminal tool |
| `terminal-table` | Tables in the terminal |
| `dotenv` | Reading a `.env` file. Keep that file out of git |
| `minitest` | Tests. Rails uses it |
| `rspec` | Tests written more like sentences |
| `rubocop` | Finding mistakes and tidying code |
| `brakeman` | Finding security mistakes in Rails |

### Already in Ruby

| You need | Use |
|---|---|
| JSON | `require "json"` |
| To call a web address | `require "net/http"` |
| Dates | `require "date"` |
| Options in a terminal tool | `require "optparse"` |
| A random id | `require "securerandom"` |

## Rails or Sinatra?

| Question | Rails | Sinatra |
|---|---|---|
| Good for | Real apps with accounts and data | A few pages, or a small API |
| Where files go | Rails decides | You decide |
| Database | Included | You add it |

[Build a Ruby app](../languages/ruby.md) uses Rails. The example here uses Sinatra.

## Sinatra

```sh
bundle add sinatra puma rackup
```

Put this in `app.rb` and run `bundle exec ruby app.rb`:

```ruby
require "sinatra"
require "json"

plants = ["Basil"]

get "/plants" do
  content_type :json
  plants.to_json
end

post "/plants" do
  name = params["name"].to_s.strip
  halt 400, "Write a name" if name.empty?
  plants << name
  redirect "/plants"
end
```

Open `http://localhost:4567/plants`. The list is lost when the server stops, so a real app uses [a database](../add-a-database.md).

## Nokogiri

```sh
bundle add nokogiri
```

```ruby
require "net/http"
require "nokogiri"

html = Net::HTTP.get(URI("https://quotes.toscrape.com"))
page = Nokogiri::HTML5(html)
puts page.at_css("h1").text.strip
page.css(".author").each { |author| puts author.text }
```

`css` finds parts of the page in the same way as a CSS file does. `quotes.toscrape.com` is made for practice. Read the rules of other websites before you collect their text.

## csv

```sh
bundle add csv
```

With this in `plants.csv`:

```
name,days
Basil,2
"Mint, green",3
```

```ruby
require "csv"

CSV.foreach("plants.csv", headers: true) do |plant|
  puts "#{plant["name"]}: every #{plant["days"]} days"
end
```

## Thor

```sh
bundle add thor
```

Put this in `plants.rb` and run `bundle exec ruby plants.rb add Basil --days 3`:

```ruby
require "thor"

class Plants < Thor
  def self.exit_on_failure? = true

  desc "add NAME", "Add a plant"
  option :days, type: :numeric, default: 2
  def add(name)
    puts "Added #{name}, water every #{options[:days]} days"
  end
end

Plants.start
```

You also get `help`, which lists the commands.

## RSpec

```sh
bundle add rspec --group test
```

Put this in `spec/price_spec.rb` and run `bundle exec rspec`:

```ruby
RSpec.describe "prices" do
  it "adds them" do
    expect([2, 3].sum).to eq(5)
  end
end
```

In a real test, call your own method in place of `sum`.

## Before you install

- Rails already has email, background jobs, file uploads and logins. Look there first.
- Check the spelling on rubygems.org. Fake gems use names that look almost right.

## If it does not work

| You see | Try |
|---|---|
| `cannot load such file -- nokogiri (LoadError)` | Run `bundle add nokogiri`, and start the program with `bundle exec` |
| `Could not find gem 'nokogirl' in rubygems repository` | The name is wrong. Look it up on rubygems.org |

## Next

- [Build and publish a Ruby app](../languages/ruby.md).
