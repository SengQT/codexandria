# Learn Java: types, functions, packages and imports

This page teaches the Java language from the first line. You build one small app that remembers who borrowed your things. It starts as one file and ends with several folders and a test. To plan and publish a bigger app, read [Java app structure](../languages/java.md).

**Jump to:** [First file](#the-first-file) · [Read a line](#how-to-read-a-line) · [Values](#values-and-types) · [If, loops, methods](#if-loops-and-methods) · [Folders](#where-things-go) · [Use code from another folder](#use-code-from-another-folder) · [Errors](#errors) · [Waiting](#waiting-for-slow-things) · [Test](#one-test) · [Tasks](#try-it-yourself) · [Problems](#if-it-does-not-work)

## The first file

Java is used for web servers, tools inside companies, desktop programs and Minecraft plugins. You write `.java` files. The program `java` runs them.

**Install:**

1. A JDK, version 17 or newer. The JDK holds everything needed to build and run Java. Get it free from `adoptium.net`.
2. An editor. VS Code with **Extension Pack for Java**, or IntelliJ IDEA.
3. Later on this page you also need Maven, which builds projects and downloads packages. [Install it](#install-maven) when you get there.

Open a new terminal and check:

```sh
java -version
```

The first line shows the version, such as `openjdk version "25.0.1"`. The number at the start must be 17 or higher.

Make a folder called `basics` and put this file in it. The name must be `Hello.java`, with a capital H.

**`basics/Hello.java`**

```java
public class Hello {
  public static void main(String[] args) {
    System.out.println("Ana has the bike");
  }
}
```

Open a terminal in the folder that holds `basics` and run it:

```sh
java basics/Hello.java
```

You see:

```text
Ana has the bike
```

| Part | Meaning |
|---|---|
| `public class Hello { }` | All Java code lives inside a class. The name is the same as the file name |
| `public static void main(String[] args)` | Java starts here. Type it exactly like this |
| `{` and `}` | The start and the end of a block. Each `{` needs its own `}` |
| `System.out.println(...)` | Shows one line of text in the terminal |

You may see shorter examples with only `void main()`. They need Java 25 or newer. The long form works everywhere.

## How to read a line

```java
int daysLeft = countDaysLeft(14, daysAway);
```

Read it as: "Make a whole number called `daysLeft`. Fill it with the answer of `countDaysLeft`."

| Sign | Meaning |
|---|---|
| `int` | The type. This box can hold a whole number and nothing else |
| `daysLeft` | The name you chose. Start with a small letter, and use a capital for each new word |
| `=` | Put the value on the right into the name on the left. It does not ask "are they the same" |
| `countDaysLeft` | The name of a method. A method is a piece of code with a name. Other languages say function |
| `(` and `)` | Run the method now. What it needs goes between them |
| `14` | The first value you give it |
| `,` | Splits the values |
| `daysAway` | The second value. Java uses what is inside that name |
| `;` | The end of the instruction |

Two more signs you see all the time:

- **The dot**, as in `item.length()`: "from this thing, use this part".
- **`==`** asks "are these the same". Use it for numbers. For text, use `item.equals("Bike")`.

## Values and types

Java wants to know the type of each value. It checks them before the program runs.

| You want | Type | Example |
|---|---|---|
| Text | `String` | `"Bike"` with double quotes |
| Whole number | `int` | `5` |
| Number with a point | `double` | `249.5` |
| Yes or no | `boolean` | `true` or `false` |
| A date | `LocalDate` | `LocalDate.of(2026, 12, 1)` |
| A list of text | `List<String>` | `new ArrayList<>()` |
| Find a value by its key | `Map<String, String>` | `new HashMap<>()` |
| Nothing | `null` | See below |

**`basics/Values.java`**

```java
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class Values {
  public static void main(String[] args) {
    String item = "Bike";
    int daysAway = 5;
    double price = 249.5;
    boolean returned = false;
    LocalDate lentOn = LocalDate.of(2026, 12, 1);

    System.out.println(item + " costs " + price);
    System.out.println("Days away: " + daysAway + ", returned: " + returned);
    System.out.println("Due on " + lentOn.plusDays(14));

    List<String> items = new ArrayList<>();
    items.add("Bike");
    items.add("Tent");
    System.out.println(items.size() + " things, the first is " + items.get(0));

    Map<String, String> borrowers = new HashMap<>();
    borrowers.put("Bike", "Ana");
    System.out.println("Bike: " + borrowers.get("Bike"));
    System.out.println("Drill: " + borrowers.get("Drill"));
    System.out.println("Drill: " + borrowers.getOrDefault("Drill", "nobody"));
  }
}
```

```sh
java basics/Values.java
```

```text
Bike costs 249.5
Days away: 5, returned: false
Due on 2026-12-15
2 things, the first is Bike
Bike: Ana
Drill: null
Drill: nobody
```

- `import` at the top tells Java where a name comes from. `String` needs none. Lists, maps and dates do.
- `<String>` says what is inside the list. `Map<String, String>` has text as the key and text as the value.
- Lists count from 0, so `get(0)` is the first one.
- `+` between text and a number makes one longer text.
- To change a value later, write `daysAway = 6;` without the type. The type is only for the first time.

**`null` means "nothing here".** The map has no drill, so `get` gives `null`. You can print it, but you cannot use a dot on it. This line stops the program:

```java
System.out.println(borrowers.get("Drill").length());
```

```text
Exception in thread "main" java.lang.NullPointerException: Cannot invoke "String.length()" because the return value of "java.util.Map.get(Object)" is null
```

Ask first with `if (borrower != null)`, or use `getOrDefault`. Numbers such as `int` can never be `null`.

## If, loops and methods

**`basics/Choices.java`**

```java
import java.util.List;

public class Choices {
  static int countDaysLeft(int allowed, int daysAway) {
    return allowed - daysAway;
  }

  static String describe(int daysLeft) {
    if (daysLeft < 0) {
      return "late";
    } else if (daysLeft == 0) {
      return "due today";
    } else {
      return daysLeft + " days left";
    }
  }

  public static void main(String[] args) {
    for (int daysAway : List.of(3, 14, 20)) {
      int daysLeft = countDaysLeft(14, daysAway);
      System.out.println(daysAway + " days away: " + describe(daysLeft));
    }

    int reminders = 0;
    while (reminders < 2) {
      reminders = reminders + 1;
      System.out.println("Reminder " + reminders);
    }
  }
}
```

```sh
java basics/Choices.java
```

```text
3 days away: 11 days left
14 days away: due today
20 days away: late
Reminder 1
Reminder 2
```

**A method** takes values in and gives one value back:

| Part of `static int countDaysLeft(int allowed, int daysAway)` | Meaning |
|---|---|
| `static` | You can call it without making an object first. More on objects below |
| `int` | What comes out: a whole number. Write `void` when nothing comes out |
| `countDaysLeft` | The name you call |
| `(int allowed, int daysAway)` | What goes in: two whole numbers, in this order |
| `return` | Stop here and give this value back |

- **`if`** runs its block only when the part in `( )` is true. `!=` means "not the same", `&&` means "and", `||` means "or".
- **`for (int daysAway : ...)`** runs once for each value in the list.
- **`while`** runs again and again as long as the part in `( )` is true. Something inside must change, or it never stops.

### Your own types

A loan is more than one value: a thing, a person and two dates. Java has two good ways to keep them together:

| Use | When |
|---|---|
| `record` | Values that belong together and do not change, such as one loan |
| `class` | Something that changes or does work, such as the list of all loans |

You make one of each in the project below. `new Loan(...)` makes a real loan from the type. That real thing is called an object.

## Where things go

One file is fine for a test. An app needs folders. This is the project you build now. **Hover over a name** to see what it can contain. **Click** it to see the file.

- [`lending/`](#install-maven "Can contain: the whole project. Not here: other projects.")
  - [`pom.xml`](#install-maven "Can contain: the app's name, the Java version and packages from other people. Not here: Java code or passwords.")
  - [`src/main/java/com/example/lending/`](#a-folder-below "Can contain: the start of the app and settings that every folder uses. Not here: every class in one place.")
    - [`Main.java`](#a-folder-below "Can contain: the main method and what the app shows. Not here: rules about loans.")
    - [`Settings.java`](#a-folder-above "Can contain: numbers and names used in many places. Not here: passwords.")
    - [`model/`](#a-folder-above "Can contain: the things your app is about, such as Loan. Not here: printing or saving.")
    - [`service/`](#the-same-folder "Can contain: the rules and the work, such as lending something. Not here: what the person sees.")
    - [`export/`](#a-package-someone-else-made "Can contain: code that turns loans into a file format. Not here: rules about loans.")
  - [`src/test/java/com/example/lending/`](#one-test "Can contain: tests, in the same folders as the code. Not here: code the app needs to run.")
  - [`target/`](#install-maven "Can contain: what Maven builds. Not here: your own files; Maven can delete them.")

**The one rule:** the folders after `src/main/java/` and the first line of the file must match.

| File | First line |
|---|---|
| `src/main/java/com/example/lending/Main.java` | `package com.example.lending;` |
| `src/main/java/com/example/lending/model/Loan.java` | `package com.example.lending.model;` |

A package is a folder of Java classes. `com.example` is a habit: people use their web address backwards, so two projects do not get the same names.

### Install Maven

Maven builds the project, downloads packages and runs tests.

- **IntelliJ IDEA** has it inside. Open the `lending` folder and use the Maven window.
- **Mac with Homebrew:** `brew install maven`.
- **Ubuntu and Debian:** `sudo apt install maven`.
- **Windows:** download the zip from `maven.apache.org/download.cgi`, unpack it, and add its `bin` folder to **Path** in "Edit the system environment variables".

Check it with `mvn -version` in a new terminal. Then make the folder `lending` with this file:

**`lending/pom.xml`**

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>com.example</groupId>
  <artifactId>lending</artifactId>
  <version>1.0</version>

  <properties>
    <maven.compiler.release>17</maven.compiler.release>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
  </properties>

  <dependencies>
    <dependency>
      <groupId>org.apache.commons</groupId>
      <artifactId>commons-csv</artifactId>
      <version>1.14.1</version>
    </dependency>
    <dependency>
      <groupId>org.junit.jupiter</groupId>
      <artifactId>junit-jupiter</artifactId>
      <version>6.1.3</version>
      <scope>test</scope>
    </dependency>
  </dependencies>

  <build>
    <plugins>
      <plugin>
        <artifactId>maven-compiler-plugin</artifactId>
        <version>3.16.0</version>
      </plugin>
      <plugin>
        <artifactId>maven-surefire-plugin</artifactId>
        <version>3.7.0</version>
      </plugin>
      <plugin>
        <groupId>org.codehaus.mojo</groupId>
        <artifactId>exec-maven-plugin</artifactId>
        <version>3.8.0</version>
        <configuration>
          <mainClass>com.example.lending.Main</mainClass>
        </configuration>
      </plugin>
    </plugins>
  </build>
</project>
```

- `dependencies` lists packages from other people. The app uses `commons-csv`. Only the tests use `junit-jupiter`.
- `plugins` are tools Maven uses: one compiles, one runs tests, one starts your app.
- `mainClass` says which class starts.

## Use code from another folder

This is the part that confuses most people. In Java it is one idea: **a class has a full name, which is its package plus its own name.** `import` lets you use the short name.

### The same folder

Two classes in the same package see each other. You write no `import`.

**`lending/src/main/java/com/example/lending/service/LateMessage.java`**

```java
package com.example.lending.service;

import com.example.lending.model.Loan;
import java.time.LocalDate;

class LateMessage {
  static String about(Loan loan, LocalDate today) {
    if (loan.isLate(today)) {
      return loan.borrower() + " must bring back the " + loan.item();
    }
    return loan.borrower() + " can keep the " + loan.item() + " until " + loan.dueOn();
  }
}
```

**`lending/src/main/java/com/example/lending/service/LendingList.java`**

```java
package com.example.lending.service;

import com.example.lending.model.Loan;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

public class LendingList {
  private final List<Loan> loans = new ArrayList<>();

  public void lend(String item, String borrower, LocalDate lentOn) {
    for (Loan loan : loans) {
      if (loan.item().equals(item)) {
        throw new IllegalStateException(loan.borrower() + " already has the " + item);
      }
    }
    loans.add(new Loan(item, borrower, lentOn));
  }

  public boolean giveBack(String item) {
    return loans.removeIf(loan -> loan.item().equals(item));
  }

  public List<Loan> all() {
    return List.copyOf(loans);
  }

  public List<String> messages(LocalDate today) {
    List<String> messages = new ArrayList<>();
    for (Loan loan : loans) {
      messages.add(LateMessage.about(loan, today));
    }
    return messages;
  }
}
```

The line that connects them is `LateMessage.about(loan, today)`:

| Part | Meaning |
|---|---|
| `LateMessage` | The class in the same folder |
| `.` | Use something from it |
| `about` | The method. It is `static`, so no `new` is needed |
| `(loan, today)` | The two values it asks for |

`LateMessage` has no `public` in front of `class`. So only the `service` folder can use it. That is good for helpers.

`loan -> loan.item().equals(item)` is a tiny method without a name: "for each loan, is it this item?".

### A folder above

`Loan` is in `model/`. It needs a number from `Settings`, one folder higher.

**`lending/src/main/java/com/example/lending/Settings.java`**

```java
package com.example.lending;

public class Settings {
  public static final int LOAN_DAYS = 14;
}
```

**`lending/src/main/java/com/example/lending/model/Loan.java`**

```java
package com.example.lending.model;

import com.example.lending.Settings;
import java.time.LocalDate;

public record Loan(String item, String borrower, LocalDate lentOn) {
  public Loan {
    if (item.isBlank() || borrower.isBlank()) {
      throw new IllegalArgumentException("Write an item and a borrower");
    }
  }

  public LocalDate dueOn() {
    return lentOn.plusDays(Settings.LOAN_DAYS);
  }

  public boolean isLate(LocalDate today) {
    return today.isAfter(dueOn());
  }
}
```

Java has no `..` for "one folder up". You always write the full name from the top:

| Part of `import com.example.lending.Settings;` | Meaning |
|---|---|
| `import` | I want to use a class from another package |
| `com.example.lending` | Its package. Look at the first line of `Settings.java` and copy it |
| `.Settings` | The class. The same as the file name, without `.java` |
| `;` | The end |

In the code, `Settings.LOAN_DAYS` is then the number. `static final` means there is one of it and it never changes. A record gives you `item()`, `borrower()` and `lentOn()` for free.

`public Loan { ... }` runs each time someone makes a loan. It is the right place to refuse bad values.

### A folder below

`Main` uses `service/` and `export/`, which are below it. The line looks the same as before: the full name from the top.

**`lending/src/main/java/com/example/lending/Main.java`**

```java
package com.example.lending;

import com.example.lending.export.LoanCsv;
import com.example.lending.service.LendingList;
import java.time.LocalDate;

public class Main {
  public static void main(String[] args) {
    LendingList lending = new LendingList();
    lending.lend("bike", "Ana", LocalDate.of(2026, 12, 1));
    lending.lend("tent", "Ben", LocalDate.of(2026, 12, 15));
    lending.lend("drill", "Chi", LocalDate.of(2026, 12, 18));
    lending.giveBack("drill");

    LocalDate today = LocalDate.of(2026, 12, 20);
    for (String message : lending.messages(today)) {
      System.out.println(message);
    }

    try {
      lending.lend("tent", "Dan", today);
    } catch (IllegalStateException error) {
      System.out.println("Not possible: " + error.getMessage());
    }

    System.out.println(LoanCsv.from(lending.all()));
  }
}
```

`LendingList` is not `static`, so you make one first with `new LendingList()` and keep it in `lending`. Then `lending.lend(...)` works on that list.

A package does not include the packages below it. `import com.example.lending.*;` brings in `Settings`, but not `LendingList`.

### A package someone else made

There are two steps: add it to `pom.xml`, then import it. Find packages at `central.sonatype.com`. You already added `commons-csv`, which writes CSV, a format that Excel and other table programs open.

**`lending/src/main/java/com/example/lending/export/LoanCsv.java`**

```java
package com.example.lending.export;

import com.example.lending.model.Loan;
import java.util.List;
import java.util.StringJoiner;
import org.apache.commons.csv.CSVFormat;

public class LoanCsv {
  public static String from(List<Loan> loans) {
    StringJoiner lines = new StringJoiner("\n");
    lines.add(CSVFormat.DEFAULT.format("item", "borrower", "due"));
    for (Loan loan : loans) {
      lines.add(CSVFormat.DEFAULT.format(loan.item(), loan.borrower(), loan.dueOn()));
    }
    return lines.toString();
  }
}
```

The name in `pom.xml` (`commons-csv`) and the name in the import (`org.apache.commons.csv`) are not the same. The docs of the package show the import.

### Run the project

All files are there now. Open a terminal in `lending/`, the folder with `pom.xml`:

```sh
mvn -q compile exec:java
```

The first time takes longer, because Maven downloads what it needs. `-q` hides Maven's own messages.

```text
Ana must bring back the bike
Ben can keep the tent until 2026-12-29
Not possible: Ben already has the tent
item,borrower,due
bike,Ana,2026-12-15
tent,Ben,2026-12-29
```

### Who may use what

| You write | Who can use it |
|---|---|
| `public` | Every package |
| Nothing | Only the same package, so the same folder |
| `private` | Only the same class |

Both the class and the method must be `public` before another folder can use them. Start with `private` and open up only what others need.

### Common mistakes

These messages are real. Maven shows them after `[ERROR]`, with the file and `[line,column]`.

**You forgot the import** of `Loan` in `LendingList.java`:

```text
[ERROR] .../service/LendingList.java:[8,22] cannot find symbol
  symbol:   class Loan
  location: class com.example.lending.service.LendingList
```

Fix: add `import com.example.lending.model.Loan;`.

**You wrote the wrong package in the import**, here `models` with an `s`:

```text
[ERROR] .../service/LendingList.java:[3,34] package com.example.lending.models does not exist
```

Fix: open the other file and copy its `package` line. You get the same message for `org.apache.commons.csv` when the package is missing in `pom.xml`.

**The class is not `public`**, here when `Main` tries to use `LateMessage`:

```text
[ERROR] .../lending/Main.java:[5,35] com.example.lending.service.LateMessage is not public in com.example.lending.service; cannot be accessed from outside package
```

Fix: write `public class`, or use a class that is meant for others, such as `LendingList`.

**The class is public but the method is not**, here `messages` without `public`:

```text
[ERROR] .../lending/Main.java:[16,34] messages(java.time.LocalDate) is not public in com.example.lending.service.LendingList; cannot be accessed from outside package
```

Fix: write `public` in front of the method.

**You forgot `new`** and wrote `LendingList.all()` with the class name:

```text
[ERROR] .../lending/Main.java:[26,48] non-static method all() cannot be referenced from a static context
```

Fix: make one with `new LendingList()` and call the method on that.

**The file name and the class name differ**, here `loan.java` with a small letter:

```text
[ERROR] .../model/loan.java:[6,8] class Loan is public, should be declared in a file named Loan.java
```

Fix: rename the file to `Loan.java`.

## Errors

When something goes wrong, Java throws an exception. That is an object with a message. If nobody catches it, the program stops and shows where it happened:

```java
LocalDate.parse("2026-13-40");
```

```text
Exception in thread "main" java.time.format.DateTimeParseException: Text '2026-13-40' could not be parsed: Invalid value for MonthOfYear (valid values 1 - 12): 13
	at java.base/java.time.format.DateTimeFormatter.createError(DateTimeFormatter.java:2102)
	at java.base/java.time.format.DateTimeFormatter.parse(DateTimeFormatter.java:2037)
	at java.base/java.time.LocalDate.parse(LocalDate.java:455)
	at java.base/java.time.LocalDate.parse(LocalDate.java:440)
	at Values.main(Values.java:29)
```

Read it like this:

1. **The first line** has the kind of error and the message. Here the text is not a real date.
2. **The `at` lines** show the way to the error, the newest first. Skip the lines that start with `java.`. More lines follow in a real run; you rarely need them. The first line with your own file name is where to look.

To go on after an error, catch it. `Main.java` does this:

```java
try {
  lending.lend("tent", "Dan", today);
} catch (IllegalStateException error) {
  System.out.println("Not possible: " + error.getMessage());
}
```

- Java tries the block after `try`. If that kind of error happens, it jumps to `catch`.
- Name the kind you expect. `catch (Exception error)` also hides mistakes in your own code.
- Never leave the `catch` block empty. Then nobody knows that something went wrong.
- `throw new IllegalStateException("...")` starts an error yourself. `LendingList` does it when a thing is already lent.

Some errors, such as `IOException` for files, must be handled. Java does not compile until you catch them or write `throws IOException` after the method's `( )`.

## Waiting for slow things

A download or a big file takes time. Java can do slow work in a thread, which runs next to the rest of your program.

**`basics/Waiting.java`**

```java
import java.util.concurrent.CompletableFuture;

public class Waiting {
  static String loadBorrower() {
    try {
      Thread.sleep(2000);
    } catch (InterruptedException error) {
      throw new IllegalStateException("Stopped while loading", error);
    }
    return "Ana";
  }

  public static void main(String[] args) {
    CompletableFuture<String> borrower = CompletableFuture.supplyAsync(Waiting::loadBorrower);
    System.out.println("Loading...");
    System.out.println("Borrower: " + borrower.join());
  }
}
```

```sh
java basics/Waiting.java
```

```text
Loading...
Borrower: Ana
```

- `supplyAsync` starts the method in another thread and goes on at once. That is why `Loading...` comes first.
- `CompletableFuture<String>` is a promise: "a text will be in here later".
- `join()` waits for the answer.
- `Waiting::loadBorrower` means "this method, but do not run it yet". With `loadBorrower()` you would run it right away.
- `Thread.sleep(2000)` waits 2 seconds. Here it stands in for something slow.

You need this most in programs with a window, because a window freezes while it waits.

## One test

A test is code that checks your code. It lives in `src/test/java/`, in the same package as the class it checks.

**`lending/src/test/java/com/example/lending/model/LoanTest.java`**

```java
package com.example.lending.model;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDate;
import org.junit.jupiter.api.Test;

class LoanTest {
  @Test
  void isLateOnlyAfterTheLastDay() {
    Loan loan = new Loan("bike", "Ana", LocalDate.of(2026, 12, 1));

    assertFalse(loan.isLate(LocalDate.of(2026, 12, 15)));
    assertTrue(loan.isLate(LocalDate.of(2026, 12, 16)));
  }
}
```

`@Test` marks a method as a test. `import static` lets you write `assertTrue` without a class name in front. Run it in `lending/`:

```sh
mvn test
```

It passed when you see this near the end:

```text
[INFO] Tests run: 1, Failures: 0, Errors: 0, Skipped: 0
...
[INFO] BUILD SUCCESS
```

Change `isAfter` to `isBefore` in `Loan.java` and run it again. Now it fails, and shows the test and the line:

```text
[ERROR] Failures:
[ERROR]   LoanTest.isLateOnlyAfterTheLastDay:15 expected: <true> but was: <false>
```

Change it back.

## Try it yourself

The answers are [at the end](#answers).

1. **Change a rule.** Let people keep things for 7 days. Change one number. Check: `mvn -q compile exec:java` says that Ana must bring back the bike, and Ben can keep the tent until 2026-12-22. Then change it back to 14, because the test expects 14.
2. **Add a method.** Give `LendingList` a method `count()` that gives back how many things are lent. Print it in `Main` before the loop. Check: you see `2`.
3. **Add a folder.** Make the folder `report` next to `service`, with a class `Summary`. Its method `line` takes a `LendingList` and gives back text. Use it in `Main` with an `import`. Check: you see `2 things are lent`.
4. **Add a test.** Check that `new Loan("", "Ana", ...)` is refused. Check: `mvn test` says `Tests run: 2`.

## If it does not work

| You see | Try |
|---|---|
| `java: command not found`, or Windows does not know `java` | Install the JDK and open a new terminal |
| `error: release version 17 not supported` | Your JDK is older than 17. Install a newer one |
| `error: ';' expected` | A `;` is missing at the end of the line it shows |
| `error: reached end of file while parsing` | A `}` is missing. Each `{` needs one |
| `incompatible types: String cannot be converted to int` | Text and numbers are different types. Use `Integer.parseInt(text)` to turn text into a number |
| `variable days might not have been initialized` | Give the name a value before you use it |
| `cannot find symbol` | A name is spelled wrong, or an `import` is missing. Capitals count |
| `NullPointerException` | Something is `null`. The message says which one. Check it with `if` |
| `there is no POM in this directory` | You are in the wrong folder. Go to the one with `pom.xml` |

## Next

- [Java with real things: camera, files and more](java-real-things.md)
- [Java app structure, stack and publishing](../languages/java.md)

## Answers

**1.** In `Settings.java`:

```java
public static final int LOAN_DAYS = 7;
```

**2.** In `LendingList.java`, inside the class:

```java
public int count() {
  return loans.size();
}
```

In `Main.java`, before the loop:

```java
System.out.println(lending.count());
```

**3.** A new file, `src/main/java/com/example/lending/report/Summary.java`:

```java
package com.example.lending.report;

import com.example.lending.service.LendingList;

public class Summary {
  public static String line(LendingList lending) {
    return lending.all().size() + " things are lent";
  }
}
```

In `Main.java`, at the top and then in `main`:

```java
import com.example.lending.report.Summary;
```

```java
System.out.println(Summary.line(lending));
```

**4.** In `LoanTest.java`, one more import at the top and one more method in the class:

```java
import static org.junit.jupiter.api.Assertions.assertThrows;
```

```java
@Test
void refusesAnEmptyItem() {
  LocalDate today = LocalDate.of(2026, 12, 1);
  assertThrows(IllegalArgumentException.class, () -> new Loan("", "Ana", today));
}
```
