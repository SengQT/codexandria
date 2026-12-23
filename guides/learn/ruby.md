# Learn Ruby: types, methods, folders and imports

This page teaches Ruby from the first line. You build a small program that remembers when the plants in a garden need water. For a whole web app made with Rails, read [Ruby app structure](../languages/ruby.md).

**On this page**

1. [Install Ruby and run a file](#install-ruby-and-run-a-file)
2. [How to read a line](#how-to-read-a-line)
3. [Values and types](#values-and-types)
4. [Choices and loops](#choices-and-loops)
5. [Methods](#methods)
6. [Blocks](#blocks)
7. [Your own classes](#your-own-classes)
8. [Where things go](#where-things-go)
9. [Use a method from another folder](#use-a-method-from-another-folder)
10. [Use a class from another folder](#use-a-class-from-another-folder)
11. [Use a gem someone else made](#use-a-gem-someone-else-made)
12. [Errors](#errors)
13. [Waiting for slow things](#waiting-for-slow-things)
14. [Write a test](#write-a-test)
15. [Try it yourself](#try-it-yourself)
16. [If it does not work](#if-it-does-not-work)

## Install Ruby and run a file

People use Ruby for websites, often with Rails, and for small programs in the terminal. This page uses the terminal, because it is the easiest way to learn.

You need Ruby 3.3 or newer. Bundler, the program that downloads packages, comes with it.

| System | How to install |
|---|---|
| Windows | RubyInstaller from `rubyinstaller.org`. Take the version with DevKit |
| Mac | `brew install ruby` with Homebrew, then follow the note it prints about `PATH`. The Ruby that comes with a Mac is too old |
| Linux | Your package manager, for example `sudo apt install ruby-full` on Ubuntu. If that is older than 3.3, see `ruby-lang.org` |

Open a new terminal and check both:

```sh
ruby --version
bundle --version
```

Make a folder named `garden` and open it in your editor. Every file on this page goes inside `garden`.

**`hello.rb`**

```ruby
garden = "Roof garden"

puts "Welcome to the #{garden}"
```

Run it from inside the `garden` folder:

```sh
ruby hello.rb
```

You see:

```text
Welcome to the Roof garden
```

`puts` prints text and starts a new line. `#{garden}` puts the value into the text. This works in double quotes, not in single quotes.

The examples were run with Ruby 4.0 on Linux. They were not run on Windows or Mac.

## How to read a line

```ruby
label = name.upcase + ": " + days.to_s
```

Start on the right side of `=`: make the name big letters, add `: `, turn the number of days into text, add it, and keep the result in `label`.

| Sign | Meaning |
|---|---|
| `label` | A variable: a name for a value. Small letters, with `_` between words |
| `=` | Put the value on the right into the name on the left. It does not mean "is equal to" |
| `.` | Ask the thing on the left to do something |
| `upcase` | A method: something a value can do. With nothing to give it, you can leave out `( )` |
| `+` | Joins two pieces of text, or adds two numbers |
| `": "` | Text. The quotes show where it starts and ends |
| `to_s` | Turns a value into text. Ruby does not join text and numbers by itself |

There is no `;` at the end. A new line ends the instruction. You will also see these:

| Sign | Meaning |
|---|---|
| `:sun` | A symbol: a short fixed name, used as a label in code |
| `[ ]` | An array, or one value from an array or a hash |
| `{ }` | A hash, which is keys with values, or a short block |
| `do ... end` | A block: lines that you give to a method |
| <code>&#124;plant&#124;</code> | The name that a block uses for the value it gets |
| `@name` | A value that an object keeps |
| `::` | Goes into a module: `Garden::Plant` |
| `?` at the end of a name | This method answers yes or no: `thirsty?` |

## Values and types

A type says what kind of value something is. In Ruby you do not write the type. Every value knows its own type, and `.class` tells you.

| Type | Example | Use it for |
|---|---|---|
| `String` | `"Basil"` | Text |
| `Integer` | `3` | Whole numbers |
| `Float` | `0.5` | Numbers with a point |
| `true` and `false` | `true` | Yes or no |
| `Symbol` | `:sun` | A label in code |
| `Array` | `["Basil", "Mint"]` | A list |
| `Hash` | `{ name: "Basil", days: 2 }` | Keys with values |
| `nil` | `nil` | Nothing here |

**`values.rb`**

```ruby
name = "Basil"
days = 2
litres = 0.5
note = nil

names = ["Basil", "Mint", "Tomato"]
names << "Chili"

plant = { name: "Basil", place: :sun }
plant[:days] = days

puts "#{name} needs #{litres} litres every #{days} days"
puts "First: #{names[0]}"
puts "How many: #{names.length}"
puts "Place: #{plant[:place]}"
puts "Note: #{note || "none"}"
puts "Colour: #{plant[:colour].inspect}"
puts days.class

p names
p plant
```

`ruby values.rb` shows:

```text
Basil needs 0.5 litres every 2 days
First: Basil
How many: 4
Place: sun
Note: none
Colour: nil
Integer
["Basil", "Mint", "Tomato", "Chili"]
{name: "Basil", place: :sun, days: 2}
```

- **Counting starts at 0.** The first item is `names[0]`.
- **`<<`** adds to the end of a list.
- **`name:` in a hash** is a symbol used as a key. To read it, write `plant[:name]`, with the `:` in front.
- **A key that does not exist** gives `nil`, not an error. `plant.fetch(:colour)` gives an error, which is better when the key must be there.
- **`||`** means "or, if that is `nil` or `false`, use this".
- **`p`** prints a value the way you would write it in code. Use it when a result surprises you.

Symbol or text? Use a symbol for names that you chose in the code, such as `:sun`. Use text for everything people type or read. `:sun == "sun"` is `false`.

## Choices and loops

**`water.rb`**

```ruby
days_left = { "Basil" => 0, "Mint" => 1, "Tomato" => 3 }

days_left.each do |name, days|
  if days == 0
    puts "#{name}: water today"
  elsif days == 1
    puts "#{name}: water tomorrow"
  else
    puts "#{name}: wait #{days} days"
  end
end

3.times do |number|
  puts "Pot #{number + 1} checked"
end

puts "Bring an umbrella" unless days_left.empty?
```

`ruby water.rb` shows:

```text
Basil: water today
Mint: water tomorrow
Tomato: wait 3 days
Pot 1 checked
Pot 2 checked
Pot 3 checked
Bring an umbrella
```

- **`each`** runs the lines up to `end` once for each item. For a hash you get the key and the value. For an array, write `names.each do |name|`.
- **`"Basil" => 0`** is how you write a hash with text as keys.
- **`if`** runs its lines only when the part after it is true. Every `if`, `do`, `def` and `class` needs its own `end`.
- **`3.times`** counts 0, 1, 2.
- **`unless`** means "if not". `if` and `unless` can also stand at the end of one line.

| Sign | True when |
|---|---|
| `==`, `!=` | The same, not the same |
| `<`, `<=`, `>`, `>=` | Smaller, smaller or same, bigger, bigger or same |
| `&&` | Both sides are true |
| <code>&#124;&#124;</code> | One side or both are true |
| `!` | Turns true into false, and false into true |

Only `nil` and `false` count as false. `0` and `""` count as true, which is different in many other languages.

## Methods

A method is a named piece of work. Values go in, and one value comes out.

**`methods.rb`**

```ruby
def litres_text(millilitres)
  "#{millilitres / 1000.0} l"
end

def water_needed(pots, each: 250)
  return 0 if pots < 1

  pots * each
end

puts litres_text(water_needed(4))
puts litres_text(water_needed(4, each: 500))
puts litres_text(water_needed(0))
```

`ruby methods.rb` shows:

```text
1.0 l
2.0 l
0.0 l
```

| Part | Meaning |
|---|---|
| `def litres_text` | Makes a method with this name |
| `(millilitres)` | One value goes in |
| The last line before `end` | Its value comes out. You do not have to write `return` |
| `return 0 if pots < 1` | Leaves early with `0` |
| `each: 250` | A named value that you may leave out. Then it is `250` |
| `1000.0` | With `.0` you get `1.5`. Two whole numbers give a whole number, so `1500 / 1000` is `1` |

If you give the wrong number of values, Ruby says so:

```text
methods.rb:1:in 'Object#litres_text': wrong number of arguments (given 0, expected 1) (ArgumentError)
```

A method sees only its own variables, not the ones outside. Pass values in through `( )`.

## Blocks

A block is a piece of code that you give to a method. You already used one with `each`. Blocks are everywhere in Ruby, and these four save the most work:

**`blocks.rb`**

```ruby
plants = [
  { name: "Tomato", days: 1 },
  { name: "Cactus", days: 14 },
  { name: "Basil", days: 2 }
]

names = plants.map { |plant| plant[:name] }
often = plants.select { |plant| plant[:days] < 3 }
sorted = plants.sort_by { |plant| plant[:days] }
total = plants.sum { |plant| plant[:days] }

p names
puts "Often: #{often.length}"
puts "First: #{sorted.first[:name]}"
puts "Total: #{total}"

def twice
  yield
  yield
end

twice { puts "Water!" }
```

`ruby blocks.rb` shows:

```text
["Tomato", "Cactus", "Basil"]
Often: 2
First: Tomato
Total: 17
Water!
Water!
```

| Method | What comes out |
|---|---|
| `map` | A new list with the result of the block for each item |
| `select` | Only the items for which the block says true |
| `sort_by` | The list in the order that the block gives |
| `sum` | All results added up |

`{ |plant| ... }` and `do |plant| ... end` do the same. Use `{ }` for one line and `do` for more. `yield` in your own method means "run the block now".

## Your own classes

A class describes one kind of thing: what it knows and what it can do. An object is one thing made from that class.

**`classes.rb`**

```ruby
class WateringCan
  attr_reader :litres

  def initialize(size)
    @size = size
    @litres = 0
  end

  def fill
    @litres = @size
  end

  def pour(amount)
    @litres -= amount unless too_much?(amount)
  end

  private

  def too_much?(amount)
    amount > @litres
  end
end

can = WateringCan.new(5)
can.fill
can.pour(2)
can.pour(10)

puts "Left: #{can.litres} litres"
```

`ruby classes.rb` shows:

```text
Left: 3 litres
```

| Part | Meaning |
|---|---|
| `WateringCan` | Class names start with a big letter and have no `_` |
| `WateringCan.new(5)` | Makes an object and runs `initialize` with `5` |
| `@litres` | A value that this object keeps. Only the object itself can reach it |
| `attr_reader :litres` | Makes the method `litres`, so that other code can read the value but not change it |
| `private` | Methods below this line are only for the object itself |

## Where things go

At the end of this page your folder has these parts. **Hover over a name** to see what it can contain. **Click it** to go to the part that explains it.

- [`garden/`](#install-ruby-and-run-a-file "Can contain: your whole project. Not here: other projects.")
  - [`main.rb`](#use-a-class-from-another-folder "Can contain: the few lines that start the program. Not here: long rules or classes.")
  - [`labels.rb`](#the-same-folder "Can contain: small methods that belong together. Not here: code that prints something when it is loaded.")
  - [`helpers/`](#a-folder-below "Can contain: more files with methods. Not here: classes, which go in lib/.")
  - [`reports/`](#a-folder-above "Can contain: scripts you start by hand. Not here: methods that other files need.")
  - [`lib/`](#use-a-class-from-another-folder "Can contain: your classes and modules. Not here: tests, pictures or passwords.")
    - [`lib/garden.rb`](#use-a-class-from-another-folder "Can contain: lines that load the files in lib/garden/. Not here: long code.")
    - [`lib/garden/`](#use-a-class-from-another-folder "Can contain: everything inside the module Garden, one class in each file. Not here: other modules.")
  - [`test/`](#write-a-test "Can contain: code that checks your code. Not here: code the program needs to run.")
  - [`Gemfile`](#use-a-gem-someone-else-made "Can contain: the packages you need, called gems. Not here: your own code or passwords.")
  - [`Gemfile.lock`](#use-a-gem-someone-else-made "Can contain: the exact versions, written by Bundler. Not here: changes by hand.")

File names use small letters and `_`. The class `WateringCan` goes in `watering_can.rb`. Save both `Gemfile` and `Gemfile.lock` in git.

## Use a method from another folder

Ruby does not look into your other files by itself. You must say which file you need. For your own files, the word is `require_relative`.

### The same folder

`labels.rb` holds the method. It only defines something, and prints nothing.

**`labels.rb`**

```ruby
def days_text(days)
  days == 1 ? "1 day" : "#{days} days"
end
```

`a ? b : c` is a short `if`: when `a` is true you get `b`, else `c`. `today.rb` uses the method.

**`today.rb`**

```ruby
require_relative "labels"

puts "Mint can wait #{days_text(1)}"
```

`ruby today.rb` shows:

```text
Mint can wait 1 day
```

This line connects the two files:

```ruby
require_relative "labels"
```

| Part | Meaning |
|---|---|
| `require_relative` | Load that file now, but only the first time. Start looking in the folder of **this** file |
| `"labels"` | The file `labels.rb`. You leave out `.rb` |

You do not export anything. After `require_relative`, the methods, classes and modules of that file can be used. Its variables cannot.

### A folder below

**`helpers/watering.rb`**

```ruby
require "date"

def days_left(last_watered, every, today)
  [(last_watered + every - today).to_i, 0].max
end
```

`require "date"` loads the part of Ruby that knows dates. A date plus a number is a later date, and a date minus a date is a number of days. `[..., 0].max` takes the bigger one, so the answer is never below 0.

**`check.rb`**

```ruby
require_relative "labels"
require_relative "helpers/watering"

last = Date.new(2026, 12, 20)
today = Date.new(2026, 12, 24)

puts "Cactus: #{days_text(days_left(last, 14, today))}"
puts "Basil: #{days_text(days_left(last, 2, today))}"
```

`ruby check.rb` shows:

```text
Cactus: 10 days
Basil: 0 days
```

To go down into a folder, write its name and a `/`.

### A folder above

**`reports/week.rb`**

```ruby
require_relative "../labels"
require_relative "../helpers/watering"

last = Date.new(2026, 12, 23)

3.times do |number|
  day = Date.new(2026, 12, 24) + number
  puts "#{day}: #{days_text(days_left(last, 2, day))}"
end
```

`ruby reports/week.rb` shows:

```text
2026-12-24: 1 day
2026-12-25: 0 days
2026-12-26: 0 days
```

`..` means "one folder up". From `reports/`, `../labels` goes up to `garden/` and finds `labels.rb`. `../helpers/watering` goes up and then down into `helpers/`. For two folders up, write `../../`.

### `require` or `require_relative`

| Write | For | Where Ruby looks |
|---|---|---|
| `require_relative "helpers/watering"` | Your own files | From the folder of the file that has this line |
| `require "date"` | Parts of Ruby, and gems | In the folders where Ruby and its gems are installed |

### Mistakes with `require_relative`

**The path is wrong.** Here `helpers/` was forgotten:

```text
cannot load such file -- /garden/watering (LoadError)
```

Ruby shows the full path it tried. Compare it with your real folders, letter by letter. Big and small letters count on Linux, also when they do not on your computer.

**You wrote `require` for your own file:**

```text
cannot load such file -- labels (LoadError)
```

There is no folder in the message. That is the sign that you need `require_relative`.

**You forgot the line:**

```text
undefined method 'days_text' for main (NoMethodError)
```

## Use a class from another folder

When a project grows, names can clash. A module is a box for names. Everything for this program goes into the module `Garden`, and the folders have the same names as the modules:

| Full name | File |
|---|---|
| `Garden::Plant` | `lib/garden/plant.rb` |
| `Garden::Bed` | `lib/garden/bed.rb` |
| `Garden::Units` | `lib/garden/units.rb` |

Ruby does not force this, but everyone does it, and Rails needs it.

**`lib/garden/plant.rb`**

```ruby
require "date"

module Garden
  class Plant
    attr_reader :name, :next_water

    def initialize(name, every:, last_watered:)
      raise ArgumentError, "every must be 1 or more, not #{every}" if every < 1

      @name = name
      @next_water = last_watered + every
    end

    def thirsty?(today)
      next_water <= today
    end
  end
end
```

`every:` with nothing after it is a named value that you must give.

**`lib/garden/bed.rb`**

```ruby
module Garden
  class Bed
    def initialize
      @plants = []
    end

    def add(plant)
      @plants << plant
    end

    def thirsty(today)
      @plants.select { |plant| plant.thirsty?(today) }
    end
  end
end
```

**`lib/garden/units.rb`**

```ruby
module Garden
  module Units
    def self.litres(millilitres)
      "#{millilitres / 1000.0} l"
    end
  end
end
```

`self.` means the method belongs to the module itself. You use it without making an object: `Garden::Units.litres(500)`.

**`lib/garden.rb`**

```ruby
require_relative "garden/bed"
require_relative "garden/plant"
require_relative "garden/units"
```

This file loads the others, so that your program needs only one line.

**`main.rb`**

```ruby
require_relative "lib/garden"

today = Date.new(2026, 12, 24)

bed = Garden::Bed.new
bed.add(Garden::Plant.new("Basil", every: 2, last_watered: today - 3))
bed.add(Garden::Plant.new("Cactus", every: 14, last_watered: today - 3))

thirsty = bed.thirsty(today)

thirsty.each { |plant| puts "Water the #{plant.name}" }
puts "Take #{Garden::Units.litres(thirsty.length * 250)}"
```

`ruby main.rb` shows:

```text
Water the Basil
Take 0.25 l
```

For the real date, write `today = Date.today`.

`Garden::Plant.new(...)`, sign by sign:

| Part | Meaning |
|---|---|
| `Garden` | The module, a box for names |
| `::` | Go into it |
| `Plant` | The class inside |
| `.new` | Make one object |

Inside `module Garden`, the files can say `Plant` without `Garden::`.

### What other files may use

| Written | Who may use it |
|---|---|
| A method under nothing special | Everyone |
| A method under `private` | Only the object itself |
| `@plants` | Only the object itself. Add an `attr_reader` to let others read it |

### Mistakes with classes

**You forgot the module name.** `Plant.new` in `main.rb` gives:

```text
uninitialized constant Plant (NameError)
```

**You used something that is not public.** `Bed` has no `attr_reader` for `@plants`, so `bed.plants` gives:

```text
undefined method 'plants' for an instance of Garden::Bed (NoMethodError)
```

**You called a private method.** `can.too_much?(1)` at the end of `classes.rb` gives:

```text
private method 'too_much?' called for an instance of WateringCan (NoMethodError)
```

## Use a gem someone else made

A package in Ruby is called a gem. Gems are listed at `rubygems.org`. You write the ones you need in a file named `Gemfile`, without an ending:

**`Gemfile`**

```ruby
source "https://rubygems.org"

gem "terminal-table", "~> 4.0"

group :test do
  gem "minitest", "~> 6.1"
end
```

`"~> 4.0"` means 4.0 or newer, but not 5. Download them by running this inside `garden`:

```sh
bundle install
```

To add another gem later, `bundle add` followed by its name writes the line for you and downloads it.

**`table.rb`**

```ruby
require "terminal-table"
require_relative "lib/garden"

today = Date.new(2026, 12, 24)
plants = [
  Garden::Plant.new("Basil", every: 2, last_watered: today),
  Garden::Plant.new("Cactus", every: 14, last_watered: today)
]

rows = plants.map { |plant| [plant.name, plant.next_water] }

puts Terminal::Table.new(headings: ["Plant", "Next water"], rows: rows)
```

Run it with `bundle exec` in front. That makes Ruby use exactly the versions in `Gemfile.lock`:

```sh
bundle exec ruby table.rb
```

```text
+--------+------------+
| Plant  | Next water |
+--------+------------+
| Basil  | 2026-12-26 |
| Cactus | 2027-01-07 |
+--------+------------+
```

The gem is `terminal-table`, and its class is `Terminal::Table`. The documentation of a gem shows the right names. If the gem is not in your `Gemfile`, you see:

```text
cannot load such file -- terminal-table (LoadError)
```

Add it to the `Gemfile` and run `bundle install`.

## Errors

When something is wrong, code can raise an error. It stops the current work. You can rescue it and do something useful.

**`errors.rb`**

```ruby
require_relative "lib/garden"

begin
  Garden::Plant.new("Basil", every: 0, last_watered: Date.new(2026, 12, 24))
rescue ArgumentError => error
  puts "Not added: #{error.message}"
end

puts "The program goes on"
```

`ruby errors.rb` shows:

```text
Not added: every must be 1 or more, not 0
The program goes on
```

- **`begin`** starts the lines that may fail.
- **`rescue ArgumentError`** runs only for that kind of error. `=> error` gives it a name.
- **`raise`**, in `plant.rb`, is what started it.

Rescue only what you can handle, and name the kind. A `rescue` with no name also hides your typing mistakes. If nobody rescues it, Ruby stops and tells you everything:

```text
/garden/lib/garden/plant.rb:8:in 'Garden::Plant#initialize': every must be 1 or more, not 0 (ArgumentError)

      raise ArgumentError, "every must be 1 or more, not #{every}" if every < 1
            ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
	from errors.rb:3:in '<main>'
```

Read it like this:

1. **`plant.rb:8`** is where it was noticed: file and line.
2. The text after `initialize':` says what is wrong, and the word in `( )` is the kind of error.
3. The lines with **`from`** say who called that code. The mistake is often there.

## Waiting for slow things

Ruby does one thing after the other. When it reads a file or asks a website, it waits before it runs the next line. To wait for several slow things at the same time, use threads.

**`slow.rb`**

```ruby
def ask_sensor(name)
  sleep 0.3
  "#{name}: wet"
end

start = Time.now
puts ask_sensor("Basil")
puts ask_sensor("Mint")
puts "One by one: #{(Time.now - start).round(1)} seconds"

start = Time.now
threads = ["Basil", "Mint"].map { |name| Thread.new { ask_sensor(name) } }
puts threads.map(&:value)
puts "Together: #{(Time.now - start).round(1)} seconds"
```

`sleep 0.3` waits 0.3 seconds. It stands for a slow website. `ruby slow.rb` shows:

```text
Basil: wet
Mint: wet
One by one: 0.6 seconds
Basil: wet
Mint: wet
Together: 0.3 seconds
```

- **`Thread.new { ... }`** starts the block and does not wait for it.
- **`value`** waits until that thread is ready and gives its result.
- **`map(&:value)`** is short for `map { |thread| thread.value }`.

Start without threads. Use them only when waiting is the problem, and do not let two threads change the same list or object.

## Write a test

A test is code that checks your code. Minitest runs tests. It is already in your `Gemfile`.

**`test/plant_test.rb`**

```ruby
require "minitest/autorun"
require_relative "../lib/garden"

class PlantTest < Minitest::Test
  def setup
    @today = Date.new(2026, 12, 24)
  end

  def test_it_is_thirsty_when_the_days_are_over
    plant = Garden::Plant.new("Basil", every: 2, last_watered: @today - 2)

    assert plant.thirsty?(@today)
    refute plant.thirsty?(@today - 1)
  end

  def test_it_refuses_zero_days
    assert_raises(ArgumentError) do
      Garden::Plant.new("Basil", every: 0, last_watered: @today)
    end
  end

  def test_it_knows_the_next_day
    plant = Garden::Plant.new("Basil", every: 2, last_watered: @today)

    assert_equal 26, plant.next_water.day
  end
end
```

Run it:

```sh
bundle exec ruby test/plant_test.rb
```

When the tests pass, you see something like this:

```text
Run options: --seed 1

# Running:

...

Finished in 0.000943s, 3180.3581 runs/s, 4240.4775 assertions/s.

3 runs, 4 assertions, 0 failures, 0 errors, 0 skips
```

Each dot is one test that passed. Tests run in a different order each time, and `seed` is the number of that order. Now change `26` to `27` and run it again. It fails and shows both numbers:

```text
  1) Failure:
PlantTest#test_it_knows_the_next_day [test/plant_test.rb:25]:
Expected: 27
  Actual: 26

3 runs, 4 assertions, 1 failures, 0 errors, 0 skips
```

- `class PlantTest < Minitest::Test` means that your class gets everything that `Minitest::Test` can do.
- Each method name starts with `test_`. `setup` runs before each of them.
- `assert` passes when the value is true, `refute` when it is false. `assert_equal` needs the expected value first.

## Try it yourself

Write each one yourself first. The [answers](#answers) are at the end.

**1. Long waits.** Make `patient.rb`. Start with `days = { "Basil" => 2, "Cactus" => 14, "Aloe" => 10 }` and print only the names with more than 7 days. Check: `ruby patient.rb` shows exactly

```text
Cactus
Aloe
```

**2. A method from another folder.** Make `helpers/greeting.rb` with a method `greeting(name)`. Use it in `reports/hello.rb`. Check: `ruby reports/hello.rb` shows

```text
Good morning, Lan
```

**3. A class in the right folder.** Make a class `Garden::Tank`. You make one with a number of litres, `Garden::Tank.new(5)`. `take(amount)` takes some out, and `left` says how much there is. When someone takes more than there is, raise an `ArgumentError` with a clear message. Check: put this in `tank.rb`:

**`tank.rb`**

```ruby
require_relative "lib/garden/tank"

tank = Garden::Tank.new(5)
tank.take(2)

puts "Left: #{tank.left}"
```

`ruby tank.rb` must show:

```text
Left: 3
```

**4. A test for your class.** Make `test/tank_test.rb` with two tests: one for taking 2 of 5, one for taking 6 of 5. Check: `bundle exec ruby test/tank_test.rb` ends with

```text
2 runs, 2 assertions, 0 failures, 0 errors, 0 skips
```

## If it does not work

| You see | Do this |
|---|---|
| `ruby: command not found`, or "is not recognized" on Windows | Ruby is not installed, or its folder is not in your `PATH`. Open a new terminal after installing |
| `No such file or directory -- hello.rb (LoadError)` | Your terminal is in the wrong folder. Go to `garden` with `cd` |
| `cannot load such file` | See [Mistakes with require_relative](#mistakes-with-require_relative) |
| `expected an 'end' to close the conditional clause` | An `end` is missing. Every `if`, `do`, `def`, `class` and `module` needs one |
| `undefined local variable or method` | The name is misspelled, or the variable is outside the method |
| `undefined method 'name' for nil` | The thing before the `.` is empty. Check where it gets its value, often a key that is not in a hash |
| `no implicit conversion of Integer into String` | You joined text and a number with `+`. Use `"#{days}"` or `days.to_s` |
| `uninitialized constant` | A class or module name is wrong, or its file is not loaded |
| `Could not find ... in locally installed gems` | Run `bundle install` |

## Answers

**1.**

**`patient.rb`**

```ruby
days = { "Basil" => 2, "Cactus" => 14, "Aloe" => 10 }

days.each do |name, number|
  puts name if number > 7
end
```

**2.** `reports/` and `helpers/` are next to each other, so go up first.

**`helpers/greeting.rb`**

```ruby
def greeting(name)
  "Good morning, #{name}"
end
```

**`reports/hello.rb`**

```ruby
require_relative "../helpers/greeting"

puts greeting("Lan")
```

**3.** The name `Garden::Tank` means the file is `lib/garden/tank.rb`. To load it together with the others, also add it to `lib/garden.rb`.

**`lib/garden/tank.rb`**

```ruby
module Garden
  class Tank
    attr_reader :left

    def initialize(litres)
      @left = litres
    end

    def take(amount)
      raise ArgumentError, "cannot take #{amount}, there are #{left}" unless amount.between?(1, left)

      @left -= amount
    end
  end
end
```

**4.**

**`test/tank_test.rb`**

```ruby
require "minitest/autorun"
require_relative "../lib/garden/tank"

class TankTest < Minitest::Test
  def test_it_knows_what_is_left
    tank = Garden::Tank.new(5)
    tank.take(2)

    assert_equal 3, tank.left
  end

  def test_it_cannot_give_more_than_it_has
    assert_raises(ArgumentError) { Garden::Tank.new(5).take(6) }
  end
end
```

## Next

- [Ruby with real things: camera, files and more](ruby-real-things.md)
- [Ruby app structure, stack and publishing](../languages/ruby.md)
