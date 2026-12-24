# Maven packages for Java: Spring Boot, Gson and what else to use

A package is code someone else wrote that you can use in your app. Java people also say **library** or **dependency**. Maven downloads them. This page says how to install packages, which one is useful for what, and how the main ones look in code.

**Just starting?** You need Spring Boot for a website, or `gson` for a small program. The rest of this page is for looking things up later.

The examples on this page were run on Linux in December 2026.

## Install a package

Maven has no command to add a package. You write it in `pom.xml`, inside `<dependencies>`:

```xml
<dependency>
  <groupId>com.google.code.gson</groupId>
  <artifactId>gson</artifactId>
  <version>2.13.2</version>
</dependency>
```

The three parts are who made it, its name and its version. Copy them from the package's page on central.sonatype.com. Installing needs internet.

| You want to | Do this |
|---|---|
| Download the packages and build | `mvn compile` |
| Remove a package | Delete its `<dependency>` part |
| See what is installed | `mvn dependency:tree` |
| See which are old | `mvn versions:display-dependency-updates` |
| Use a package only in tests | Add `<scope>test</scope>` |

If the project has a file `mvnw`, use `./mvnw` in place of `mvn`. On Windows, use `mvnw.cmd`.

In a Spring Boot project, leave out `<version>` for packages Spring knows. It picks versions that work together.

## Which package for what

In this table, the part before `:` is the group and the part after it is the name.

### Web and data

| Package | Useful for | Skip it when |
|---|---|---|
| `org.springframework.boot:spring-boot-starter-webmvc` | A website or an API | You write a small terminal program |
| `org.springframework.boot:spring-boot-starter-validation` | Checks such as "not empty" | Nobody sends you data |
| `org.springframework.boot:spring-boot-starter-security` | Logins and roles | Everyone may see everything |
| `org.springframework.boot:spring-boot-starter-thymeleaf` | HTML pages | You only send JSON |
| `org.springframework.boot:spring-boot-starter-data-jpa` | Saving Java objects in a database | You save nothing |
| `org.springframework.boot:spring-boot-starter-mail` | Sending email | Your email service has its own package |
| `org.springframework.boot:spring-boot-starter-flyway` | Changing database tables later without losing data | You save nothing |
| `org.postgresql:postgresql` | PostgreSQL | SQLite is enough |
| `org.xerial:sqlite-jdbc` | A database in one file | Many servers share the data |

### Files and small jobs

| Package | Useful for | Skip it when |
|---|---|---|
| `com.google.code.gson:gson` | JSON in a small program | You use Spring Boot, which has Jackson |
| `org.apache.commons:commons-csv` | CSV files, also with commas inside quotes | You have no CSV files |
| `org.apache.poi:poi-ooxml` | Excel files | The file is CSV |
| `org.jsoup:jsoup` | Reading text out of a web page | The site has an API |
| `info.picocli:picocli` | Options in a terminal tool | You read one value from `args` |
| `org.bytedeco:opencv-platform` | The camera, and finding things in images | You only show images. It is very large |

### Screens, games and tests

| Package | Useful for |
|---|---|
| `org.openjfx:javafx-controls` | Desktop windows |
| `com.badlogicgames.gdx:gdx` | 2D and 3D games |
| `io.papermc.paper:paper-api` | Minecraft plugins. It needs Paper's own download address in `pom.xml` |
| `org.junit.jupiter:junit-jupiter` | Tests |
| `org.mockito:mockito-core` | Stand-ins for other classes in tests |

### Already in Java

| You need | Use |
|---|---|
| To call a web address | `java.net.http.HttpClient` |
| Dates and times | `java.time` |
| Files | `java.nio.file.Files` |
| A simple window | Swing |

Java has no JSON built in, so a package is normal for that.

## Spring Boot

Go to start.spring.io, pick Maven and Java, add **Spring Web** and **Validation**, and download the project. Or use **Create an app** in Codexandria.

Put this next to your `Application` class, in `PlantController.java`:

```java
package com.example.app;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
class PlantController {
    record Plant(@NotBlank String name) {}

    private final List<Plant> plants = new CopyOnWriteArrayList<>();

    @GetMapping("/plants")
    List<Plant> list() {
        return plants;
    }

    @PostMapping("/plants")
    @ResponseStatus(HttpStatus.CREATED)
    Plant add(@Valid @RequestBody Plant plant) {
        plants.add(plant);
        return plant;
    }
}
```

| Part | Meaning |
|---|---|
| `@RestController` | The methods here answer web requests with data |
| `@GetMapping("/plants")` | Run this method when someone opens `/plants` |
| `@RequestBody` | Make a `Plant` from the JSON that was sent |
| `@Valid` and `@NotBlank` | Refuse an empty name |

Start it with `./mvnw spring-boot:run`.

**Not like this:** a controller outside the folder of your `Application` class. Spring only looks in that folder and the folders in it.

## Gson

This needs the `<dependency>` from the top of this page. Put it in `src/main/java/ReadPlant.java`:

```java
import com.google.gson.Gson;

public class ReadPlant {
    record Plant(String name, int days) {}

    public static void main(String[] args) {
        var gson = new Gson();
        var plant = gson.fromJson("{\"name\": \"Basil\", \"days\": 2}", Plant.class);
        System.out.println(plant.name());
        System.out.println(gson.toJson(new Plant("Mint", 3)));
    }
}
```

Run it with `mvn compile exec:java -Dexec.mainClass=ReadPlant`. You see:

```
Basil
{"name":"Mint","days":3}
```

If a name is missing in the JSON, Gson gives you `null` and no error. Check for it.

## Commons CSV

```xml
<dependency>
  <groupId>org.apache.commons</groupId>
  <artifactId>commons-csv</artifactId>
  <version>1.14.1</version>
</dependency>
```

With this in `plants.csv`:

```
name,days
Basil,2
"Mint, green",3
```

Put this in `src/main/java/ReadPlants.java`, and run it in the same way as `ReadPlant`:

```java
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import org.apache.commons.csv.CSVFormat;

public class ReadPlants {
    public static void main(String[] args) throws IOException {
        var format = CSVFormat.DEFAULT.builder().setHeader().setSkipHeaderRecord(true).get();
        try (var reader = Files.newBufferedReader(Path.of("plants.csv")); var rows = format.parse(reader)) {
            for (var row : rows) {
                System.out.println(row.get("name") + ": every " + row.get("days") + " days");
            }
        }
    }
}
```

`setHeader()` with nothing in it takes the names from the first line.

## jsoup

```xml
<dependency>
  <groupId>org.jsoup</groupId>
  <artifactId>jsoup</artifactId>
  <version>1.24.1</version>
</dependency>
```

Put this in `src/main/java/ReadPage.java`:

```java
import java.io.IOException;
import org.jsoup.Jsoup;

public class ReadPage {
    public static void main(String[] args) throws IOException {
        var page = Jsoup.connect("https://quotes.toscrape.com").get();
        System.out.println(page.title());
        for (var author : page.select(".author")) {
            System.out.println(author.text());
        }
    }
}
```

`select` finds parts of the page in the same way as a CSS file does. `quotes.toscrape.com` is made for practice. Read the rules of other websites before you collect their text.

## JUnit

A Spring Boot project already has it. Put tests in `src/test/java/` and run `mvn test`:

```java
import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

class PriceTest {
    @Test
    void addsPrices() {
        assertEquals(30, Math.addExact(10, 20));
    }
}
```

In a real test, call your own method in place of `Math.addExact`.

## Before you install

- Check the group as well as the name. Fake packages use names that look almost right.
- Many projects use Gradle and not Maven. The packages are the same. See [Gradle packages](gradle.md).

## If it does not work

| You see | Try |
|---|---|
| `package org.jsoup does not exist` | Its `<dependency>` is missing in `pom.xml` |
| `Could not resolve dependencies for project` | A name or version in `pom.xml` is wrong. Copy all three parts from central.sonatype.com |

## Next

- [Build and publish a Java app](../languages/java.md).
- [Add a database](../add-a-database.md).
