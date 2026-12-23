# Learn Kotlin: types, functions, packages and imports

This page teaches the Kotlin language from the first line. You build one small app that knows when your plants need water. It starts as one file and ends with several folders and a test. Everything here runs on your computer, without a phone. For Android, go on with [Kotlin with real things](kotlin-real-things.md) after this page.

**Jump to:** [First file](#the-first-file) · [Read a line](#how-to-read-a-line) · [Values](#values-and-types) · [If, loops, functions](#if-loops-and-functions) · [Folders](#where-things-go) · [Use code from another folder](#use-code-from-another-folder) · [Errors](#errors) · [Waiting](#waiting-for-slow-things) · [Test](#one-test) · [Tasks](#try-it-yourself) · [Problems](#if-it-does-not-work)

## The first file

Kotlin is the main language for Android apps. It is also used for web servers. You write `.kt` files. The compiler turns them into a program that Java can run.

**Install:**

1. A JDK, version 17 or newer. It runs the finished program. Get it free from `adoptium.net`.
2. The Kotlin compiler and Gradle. Gradle builds projects and downloads packages.

| System | Do this |
|---|---|
| Mac with Homebrew | `brew install kotlin gradle` |
| Windows and Linux | Download `kotlin-compiler` from `github.com/JetBrains/kotlin/releases` and Gradle from `gradle.org/releases`. Unpack both and add their `bin` folders to your `PATH` |

IntelliJ IDEA and Android Studio have both inside. There you can press the green arrow next to `main` and skip the commands.

Open a new terminal and check:

```sh
java -version
kotlinc -version
gradle --version
```

Each one must show a version number. This page was run with Kotlin 2.5.0 and Gradle 9.9.4.

Make a folder called `basics` and put this file in it:

**`basics/Hello.kt`**

```kotlin
fun main() {
    println("The fern needs water")
}
```

Open a terminal in the folder that holds `basics`. The first command builds the program, the second one runs it:

```sh
kotlinc basics/Hello.kt -include-runtime -d hello.jar
java -jar hello.jar
```

You see:

```text
The fern needs water
```

| Part | Meaning |
|---|---|
| `fun` | A function starts here. A function is a piece of code with a name |
| `main` | The name Kotlin looks for. The program starts here |
| `( )` | What the function needs. Here nothing |
| `{` and `}` | The start and the end of the function |
| `println(...)` | Shows one line of text in the terminal |
| `-include-runtime` | Puts Kotlin's own parts in the file, so Java can run it alone |

## How to read a line

```kotlin
val daysLeft: Int = countDaysLeft(7, daysAgo)
```

Read it as: "Make a value called `daysLeft`. It is a whole number. Fill it with the answer of `countDaysLeft`."

| Sign | Meaning |
|---|---|
| `val` | A name for a value that will not change. Use `var` when it must change |
| `daysLeft` | The name you chose. Start with a small letter, and use a capital for each new word |
| `:` | "Its type is" |
| `Int` | The type: a whole number. You can often leave `: Int` out, because Kotlin sees it |
| `=` | Put the value on the right into the name on the left |
| `countDaysLeft` | The function to run |
| `(` and `)` | Run it now. What it needs goes between them |
| `7` | The first value you give it |
| `,` | Splits the values |
| `daysAgo` | The second value. Kotlin uses what is inside that name |

There is no `;` at the end. Two more signs you see all the time:

- **The dot**, as in `name.length`: "from this thing, use this part".
- **`==`** asks "are these the same". It works for numbers and text.

## Values and types

| You want | Type | Example |
|---|---|---|
| Text | `String` | `"Fern"` with double quotes |
| Whole number | `Int` | `7` |
| Number with a point | `Double` | `12.5` |
| Yes or no | `Boolean` | `true` or `false` |
| A list that stays the same | `List<String>` | `listOf("Fern", "Cactus")` |
| A list that can change | `MutableList<String>` | `mutableListOf("Fern")` |
| Find a value by its key | `Map<String, Int>` | `mapOf("Fern" to 3)` |
| Text or nothing | `String?` | `null` |

**`basics/Values.kt`**

```kotlin
fun main() {
    val name = "Fern"
    val price = 12.5
    var daysAgo = 3
    daysAgo = daysAgo + 1
    println("$name costs $price, last water $daysAgo days ago")
    println("The name has ${name.length} letters")

    val plants = mutableListOf("Fern", "Cactus")
    plants.add("Basil")
    println("${plants.size} plants, the first is ${plants[0]}")

    val everyDays = mapOf("Fern" to 3, "Cactus" to 20)
    println("Fern: ${everyDays["Fern"]}")
    println("Rose: ${everyDays["Rose"]}")

    val note: String? = null
    println("Note: ${note ?: "none"}")
    println("Letters in the note: ${note?.length}")
}
```

```sh
kotlinc basics/Values.kt -include-runtime -d values.jar
java -jar values.jar
```

```text
Fern costs 12.5, last water 4 days ago
The name has 4 letters
3 plants, the first is Fern
Fern: 3
Rose: null
Note: none
Letters in the note: null
```

- `$name` inside text puts the value there. For more than a name, use `${ }`.
- Lists count from 0, so `plants[0]` is the first one.
- `val plants` means the name always points to the same list. The list itself can still grow, because it is a mutable list.

**`null` means "nothing here".** Many languages crash on it. Kotlin asks you to think about it first: a normal `String` can never be `null`. Only a type with `?` can.

| You write | Meaning |
|---|---|
| `String?` | Text or nothing |
| `note?.length` | The length, or `null` when there is no note |
| `note ?: "none"` | The note, or this instead when there is none |
| `if (note != null)` | Inside this block, Kotlin knows there is a note |
| `note!!` | "I promise it is not null." The program stops if you are wrong, so avoid it |

If you forget, the program does not build. This is `note.length` without the `?`:

```text
error: unsafe call on receiver of nullable type 'String?'. Consider using a safe call '?.' or non-null asserted call '!!.'.
```

## If, loops and functions

**`basics/Choices.kt`**

```kotlin
fun countDaysLeft(everyDays: Int, daysAgo: Int): Int {
    return everyDays - daysAgo
}

fun describe(daysLeft: Int): String = when {
    daysLeft < 0 -> "late"
    daysLeft == 0 -> "today"
    else -> "in $daysLeft days"
}

fun main() {
    for (daysAgo in listOf(2, 7, 9)) {
        val daysLeft = countDaysLeft(7, daysAgo)
        println("$daysAgo days ago: water ${describe(daysLeft)}")
    }

    var litres = 3
    while (litres > 0) {
        litres = litres - 1
        if (litres == 0) {
            println("The can is empty")
        } else {
            println("Litres left: $litres")
        }
    }
}
```

```sh
kotlinc basics/Choices.kt -include-runtime -d choices.jar
java -jar choices.jar
```

```text
2 days ago: water in 5 days
7 days ago: water today
9 days ago: water late
Litres left: 2
Litres left: 1
The can is empty
```

**A function** takes values in and gives a value back:

| Part of `fun countDaysLeft(everyDays: Int, daysAgo: Int): Int` | Meaning |
|---|---|
| `countDaysLeft` | The name you call |
| `everyDays: Int, daysAgo: Int` | What goes in: two whole numbers, in this order |
| `: Int` at the end | What comes out. Leave it out when nothing comes out |
| `return` | Stop here and give this value back |

- **`= when`** is a short form: the function is just this one answer. `when` takes the first line that is true.
- **`if`** runs its block only when the part in `( )` is true. `!=` means "not the same", `&&` means "and", `||` means "or".
- **`for (daysAgo in ...)`** runs once for each value in the list.
- **`while`** runs again as long as the part in `( )` is true. Something inside must change, or it never stops.

### Your own types

A plant is more than one value: a name, how often it needs water, and the last time it got some. Kotlin has two good ways to keep things together:

| Use | When |
|---|---|
| `data class` | Values that belong together, such as one plant |
| `class` | Something that does work, such as the list of all plants |

You make one of each in the project below. `Plant("Fern", 3)` makes a real plant from the type. That real thing is called an object. Unlike in Java, you do not write `new`.

## Where things go

An app needs folders. This is the project you build now. **Hover over a name** to see what it can contain. **Click** it to see the file.

- [`plants/`](#the-project-files "Can contain: the whole project. Not here: other projects.")
  - [`settings.gradle.kts`](#the-project-files "Can contain: the project's name. Not here: packages or code.")
  - [`build.gradle.kts`](#the-project-files "Can contain: the Kotlin version and packages from other people. Not here: passwords.")
  - [`src/main/kotlin/com/example/plants/`](#a-folder-below "Can contain: the start of the app and values that every folder uses. Not here: everything in one file.")
    - [`Main.kt`](#a-folder-below "Can contain: the main function and what the app shows. Not here: rules about plants.")
    - [`Settings.kt`](#a-folder-above "Can contain: numbers and names used in many places. Not here: passwords.")
    - [`model/`](#a-folder-above "Can contain: the things your app is about, such as Plant. Not here: printing or saving.")
    - [`care/`](#the-same-folder "Can contain: the rules and the list of plants. Not here: what the person sees.")
    - [`forecast/`](#a-package-someone-else-made "Can contain: code that gets the weather. Not here: rules about plants.")
  - [`src/test/kotlin/com/example/plants/`](#one-test "Can contain: tests, in the same folders as the code. Not here: code the app needs to run.")
  - [`build/`](#the-project-files "Can contain: what Gradle builds. Not here: your own files; Gradle can delete them.")

An Android project has the same idea, but the code is in `app/src/main/java/`.

**The habit to keep:** the folders after `src/main/kotlin/` and the first line of the file match.

| File | First line |
|---|---|
| `src/main/kotlin/com/example/plants/Main.kt` | `package com.example.plants` |
| `src/main/kotlin/com/example/plants/model/Plant.kt` | `package com.example.plants.model` |

A package is a group of code with a name. Kotlin itself reads only the `package` line, not the folder. If the two differ, the code still builds, but nobody can find anything.

### The project files

Make a folder `plants` with these two files:

**`plants/settings.gradle.kts`**

```kotlin
rootProject.name = "plants"
```

**`plants/build.gradle.kts`**

```kotlin
plugins {
    kotlin("jvm") version "2.5.0"
    application
}

repositories {
    mavenCentral()
}

dependencies {
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:1.11.0")
    testImplementation(kotlin("test"))
}

application {
    mainClass = "com.example.plants.MainKt"
}

tasks.test {
    useJUnitPlatform()
}
```

- `repositories` says where packages come from.
- `dependencies` lists the packages. `testImplementation` is only for tests.
- `mainClass` says where the app starts. `MainKt` is the file `Main.kt`.

## Use code from another folder

This is the part that confuses most people. In Kotlin it is one idea: **every class and function has a full name, which is its package plus its own name.** `import` lets you use the short name.

### The same folder

Files in the same package see each other. You write no `import`.

**`plants/src/main/kotlin/com/example/plants/care/WateringRules.kt`**

```kotlin
package com.example.plants.care

import com.example.plants.model.Plant
import java.time.LocalDate

private fun nextWatering(plant: Plant): LocalDate? =
    plant.lastWatered?.plusDays(plant.everyDays.toLong())

fun needsWater(plant: Plant, today: LocalDate): Boolean {
    val next = nextWatering(plant) ?: return true
    return next <= today
}
```

**`plants/src/main/kotlin/com/example/plants/care/PlantList.kt`**

```kotlin
package com.example.plants.care

import com.example.plants.model.Plant
import java.time.LocalDate

class PlantList {
    private val plants = mutableListOf<Plant>()

    fun add(plant: Plant) {
        check(plants.none { it.name == plant.name }) { "${plant.name} is already in the list" }
        plants.add(plant)
    }

    fun water(name: String, day: LocalDate) {
        plants.replaceAll { if (it.name == name) it.copy(lastWatered = day) else it }
    }

    fun thirsty(today: LocalDate): List<Plant> = plants.filter { needsWater(it, today) }
}
```

`PlantList` calls `needsWater(it, today)` from the other file, just by its name.

- A function outside a class, such as `needsWater`, is called a top-level function. It is normal in Kotlin.
- `{ needsWater(it, today) }` is a small function without a name. `filter` runs it for each plant, and `it` is that plant.
- `copy(lastWatered = day)` makes a new plant with one value changed.
- `private fun` can only be used in this one file. That is good for helpers.
- A plant that never got water has `null` as its last day. `?: return true` then says: it needs water.

### A folder above

`Plant` is in `model/`. It needs a number from `Settings.kt`, one folder higher.

**`plants/src/main/kotlin/com/example/plants/Settings.kt`**

```kotlin
package com.example.plants

const val MAX_DAYS = 60
```

**`plants/src/main/kotlin/com/example/plants/model/Plant.kt`**

```kotlin
package com.example.plants.model

import com.example.plants.MAX_DAYS
import java.time.LocalDate

data class Plant(val name: String, val everyDays: Int, val lastWatered: LocalDate? = null) {
    init {
        require(name.isNotBlank()) { "Write a name" }
        require(everyDays in 1..MAX_DAYS) { "Use 1 to $MAX_DAYS days" }
    }
}
```

Kotlin has no `..` for "one folder up" in an import. You always write the full name from the top:

| Part of `import com.example.plants.MAX_DAYS` | Meaning |
|---|---|
| `import` | I want to use something from another package |
| `com.example.plants` | Its package. Look at the first line of `Settings.kt` and copy it |
| `.MAX_DAYS` | The name of the thing. **Not the name of the file:** `Settings` is nowhere in this line |

`init` runs each time someone makes a plant. `require` refuses bad values. `= null` means you can leave that value out.

### A folder below

`Main.kt` uses `care/`, `model/` and `forecast/`, which are below it. The line looks the same as before: the full name from the top.

**`plants/src/main/kotlin/com/example/plants/Main.kt`**

```kotlin
package com.example.plants

import com.example.plants.care.PlantList
import com.example.plants.forecast.rainExpected
import com.example.plants.model.Plant
import java.time.LocalDate
import kotlinx.coroutines.runBlocking

fun main() = runBlocking {
    val today = LocalDate.of(2026, 12, 20)
    val plants = PlantList()
    plants.add(Plant("Fern", 3, LocalDate.of(2026, 12, 15)))
    plants.add(Plant("Cactus", 20, LocalDate.of(2026, 12, 10)))
    plants.add(Plant("Basil", 1))
    plants.water("Fern", today)

    for (plant in plants.thirsty(today)) {
        println("${plant.name} needs water")
    }

    try {
        plants.add(Plant("Rose", 90))
    } catch (error: IllegalArgumentException) {
        println("Not possible: ${error.message}")
    }

    println("Checking the weather...")
    println(if (rainExpected()) "Leave the garden, rain is coming" else "Water the garden")
}
```

You import a class (`PlantList`) and a function (`rainExpected`) in the same way. A package does not include the packages below it: `import com.example.plants.*` brings in `MAX_DAYS`, but not `PlantList`.

### A package someone else made

There are two steps: add it to `build.gradle.kts`, then import it. You already added `kotlinx-coroutines-core`, which is for [waiting](#waiting-for-slow-things). Find packages at `central.sonatype.com`.

**`plants/src/main/kotlin/com/example/plants/forecast/Rain.kt`**

```kotlin
package com.example.plants.forecast

import kotlinx.coroutines.delay

suspend fun rainExpected(): Boolean {
    delay(1000)
    return true
}
```

The name in `build.gradle.kts` (`kotlinx-coroutines-core`) and the name in the import (`kotlinx.coroutines`) are not the same. The docs of the package show the import. This file only acts like a weather service: it waits one second and says yes.

### Run the project

All files are there now. Open a terminal in `plants/`, the folder with `build.gradle.kts`:

```sh
gradle -q run
```

The first time takes longer, because Gradle downloads what it needs. `-q` hides Gradle's own messages.

```text
Basil needs water
Not possible: Use 1 to 60 days
Checking the weather...
Leave the garden, rain is coming
```

Fern is not in the list, because it got water today. In a project for more people, run `gradle wrapper` once. It adds the file `gradlew`, so others can build with `./gradlew run` without installing Gradle.

### Who may use what

| You write | Who can use it |
|---|---|
| Nothing | Everyone. In Kotlin, things are public unless you say something else |
| `internal` | Only this project part, called a module |
| `private` outside a class | Only the same file |
| `private` inside a class | Only the same class |

### Common mistakes

These messages are real. Each one also shows the file, the line and the column.

**You forgot the import** of `PlantList` in `Main.kt`:

```text
e: .../com/example/plants/Main.kt:10:18 Unresolved reference 'PlantList'.
```

Fix: add `import com.example.plants.care.PlantList`. In an editor, press Alt+Enter on the red word.

**You wrote the file name in the import**, here `import com.example.plants.Settings.MAX_DAYS`:

```text
e: .../com/example/plants/model/Plant.kt:3:27 Unresolved reference 'Settings'.
```

Fix: leave the file name out. Use the package and the name of the thing.

**The function is `private`**, here when `PlantList.kt` tries to use `nextWatering`:

```text
e: .../com/example/plants/care/PlantList.kt:18:66 Cannot access 'fun nextWatering(plant: Plant): LocalDate?': it is private in file.
```

Fix: remove `private`, or use a function that is meant for others, such as `needsWater`.

**You forgot the `()`** and wrote `val plants = PlantList`:

```text
e: .../com/example/plants/Main.kt:11:18 Classifier 'class PlantList : Any' does not have a companion object, so it cannot be used as an expression.
```

Fix: write `PlantList()` to make one.

**The package is missing in `build.gradle.kts`:**

```text
e: .../com/example/plants/forecast/Rain.kt:3:8 Unresolved reference 'kotlinx'.
```

Fix: add the `implementation(...)` line. In Android Studio, then press **Sync Now**.

## Errors

When something goes wrong, Kotlin throws an exception. That is an object with a message. If nobody catches it, the program stops and shows where it happened. This is `Plant("Rose", 90)` without `try`:

```text
Exception in thread "main" java.lang.IllegalArgumentException: Use 1 to 60 days
	at com.example.plants.model.Plant.<init>(Plant.kt:9)
	at com.example.plants.model.Plant.<init>(Plant.kt:6)
	at com.example.plants.MainKt$main$1.invokeSuspend(Main.kt:22)
```

Read it like this:

1. **The first line** has the kind of error and the message.
2. **The `at` lines** show the way to the error, the newest first. Look for your own file names: `Plant.kt` refused the value, and `Main.kt` is where it came from. More lines follow in a real run.

To go on after an error, catch it. `Main.kt` does this:

```kotlin
try {
    plants.add(Plant("Rose", 90))
} catch (error: IllegalArgumentException) {
    println("Not possible: ${error.message}")
}
```

- Kotlin tries the block after `try`. If that kind of error happens, it jumps to `catch`.
- Name the kind you expect. `Exception` also hides mistakes in your own code.
- Never leave the `catch` block empty. Then nobody knows that something went wrong.
- `require` throws `IllegalArgumentException`: the value is wrong. `check` throws `IllegalStateException`: it is not possible right now.

For text that may not be a number, you do not need `try`: `"abc".toIntOrNull()` gives `null`.

## Waiting for slow things

Asking a server takes time. Kotlin uses coroutines: code that can pause and go on later, so that a phone screen does not freeze.

| You write | Meaning |
|---|---|
| `suspend fun` | This function may pause |
| `delay(1000)` | Pause for one second. It stands in for something slow |
| `runBlocking { }` | Start here, and wait until everything inside is done. Use it in `main`, not in an Android app |

A `suspend` function can only be called from another one, or from a start such as `runBlocking`. If `main` did not have it, you would see:

```text
e: .../com/example/plants/Main.kt:28:17 Suspend function 'suspend fun rainExpected(): Boolean' can only be called from a coroutine or another suspend function.
```

The project shows `Checking the weather...` first and the answer one second later.

## One test

A test is code that checks your code. It lives in `src/test/kotlin/`, in the same package as the code it checks.

**`plants/src/test/kotlin/com/example/plants/care/WateringRulesTest.kt`**

```kotlin
package com.example.plants.care

import com.example.plants.model.Plant
import java.time.LocalDate
import kotlin.test.Test
import kotlin.test.assertFalse
import kotlin.test.assertTrue

class WateringRulesTest {
    @Test
    fun needsWaterFromTheRightDay() {
        val fern = Plant("Fern", 3, LocalDate.of(2026, 12, 1))

        assertFalse(needsWater(fern, LocalDate.of(2026, 12, 3)))
        assertTrue(needsWater(fern, LocalDate.of(2026, 12, 4)))
    }
}
```

`@Test` marks a function as a test. Run it in `plants/`:

```sh
gradle test
```

It passed when you see this at the end:

```text
BUILD SUCCESSFUL in 12s
```

Change `next <= today` to `next < today` in `WateringRules.kt` and run it again. Now it fails, and shows the test and the line:

```text
WateringRulesTest > needsWaterFromTheRightDay() FAILED
    org.opentest4j.AssertionFailedError at WateringRulesTest.kt:15
```

Change it back.

## Try it yourself

The answers are [at the end](#answers).

1. **Change a rule.** Allow up to 100 days. Change one number. Check: `gradle -q run` no longer shows `Not possible`.
2. **Add a function.** Give `PlantList` a function `count()` that gives back how many plants there are. Print it in `Main.kt` before the loop. Check: you see `3`.
3. **Add a folder.** Make the folder `report` next to `care`, with the file `Summary.kt`. Its top-level function `summary` takes a list of plants and gives back text. Use it in `Main.kt` with an `import`. Check: you see `Thirsty plants: 1`.
4. **Add a test.** Check that a plant that never got water needs some. Check: `gradle test` passes.

## If it does not work

| You see | Try |
|---|---|
| `kotlinc: command not found`, or Windows does not know `kotlinc` | Add the `bin` folder to your `PATH` and open a new terminal |
| `'val' cannot be reassigned` | The name was made with `val`. Use `var` if it must change |
| `initializer type mismatch: expected 'Int', actual 'String'` | Text and numbers are different types. Use `text.toIntOrNull()` |
| `syntax error: Expecting '}'` | A `}` is missing. Each `{` needs one |
| `Unresolved reference` | A name is spelled wrong, or an `import` is missing. Capitals count |
| `unsafe call on receiver of nullable type` | The value can be `null`. Use `?.`, `?:` or `if` |
| `does not contain a Gradle build` | You are in the wrong folder. Go to the one with `build.gradle.kts` |

## Next

- [Kotlin with real things: camera, files and more](kotlin-real-things.md)
- [Kotlin app structure, stack and publishing](../languages/kotlin.md)

## Answers

**1.** In `Settings.kt`:

```kotlin
const val MAX_DAYS = 100
```

**2.** In `PlantList.kt`, inside the class:

```kotlin
fun count(): Int = plants.size
```

In `Main.kt`, before the loop:

```kotlin
println(plants.count())
```

**3.** A new file, `src/main/kotlin/com/example/plants/report/Summary.kt`:

```kotlin
package com.example.plants.report

import com.example.plants.model.Plant

fun summary(thirsty: List<Plant>): String = "Thirsty plants: ${thirsty.size}"
```

In `Main.kt`, at the top and then in `main`:

```kotlin
import com.example.plants.report.summary
```

```kotlin
println(summary(plants.thirsty(today)))
```

**4.** In `WateringRulesTest.kt`, one more function in the class:

```kotlin
@Test
fun needsWaterWhenItNeverGotAny() {
    assertTrue(needsWater(Plant("Basil", 1), LocalDate.of(2026, 12, 1)))
}
```
