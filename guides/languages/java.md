# Java app structure, stack and publishing

This page shows how to build an app in Java, from an empty folder to a live server. The example is a web app made with Spring Boot and Maven, and you will see how it is structured. [Pick another language](../structure-a-web-app.md#pick-a-language)

## What you can make

| You want to make | Recommended stack | What you need | Where to publish |
|---|---|---|---|
| A web app or server | Spring Boot, Thymeleaf, Maven and PostgreSQL | Java 17 or newer (25 is a good choice), a GitHub account | [Render](#publish-it): free to try, paid for real use |
| A desktop app | JavaFX, Maven and jpackage | Java, and one computer for each system you support | [GitHub Releases](#a-desktop-app): free |
| A Minecraft server plugin | Paper and Gradle | The Java version your Minecraft version needs, a test server, a Hangar account | [Hangar](#a-minecraft-plugin): free |
| A library for other Java developers | Java, Maven and JUnit | A Central Portal account, a verified name, a GPG key | [Maven Central](#a-library): free |
| An Android app | Kotlin instead of Java | See the [Kotlin page](kotlin.md) | Google Play |

## Recommended stack

For a web app: **Hover over a name** to see what you write with it.

- [Spring Boot](#recommended-stack "Write: web addresses, rules, login and saving data. Files: .java."): it is widely used for Java servers and sets up most things for you.
- [Thymeleaf](#recommended-stack "Write: HTML pages with values from Java in them. Files: .html in templates/."): the pages stay close to plain HTML.
- [Maven](#recommended-stack "Write: package names and build settings. File: pom.xml."): it comes ready to use inside a new Spring project.
- [Spring Data JPA and PostgreSQL](#recommended-stack "Stores: users, posts, orders and other data."): you write short Java interfaces and need less SQL.
- [JUnit](#recommended-stack "Write: tests that check your code. Files: in src/test/java/."): it comes with a new Spring project.

## Folders

**Hover over a name** to see what it can contain.

- [`src/main/java/`](#what-goes-where "Can contain: your Java code, in folders that match the package names. Not here: tests, settings or images.")
  - [`src/main/java/com/example/app/Application.java`](#what-goes-where "Can contain: the main method that starts the app. Not here: features; keep it short.")
  - [`src/main/java/com/example/app/controller/`](#what-goes-where "Can contain: classes that answer web requests. Not here: database code.")
  - [`src/main/java/com/example/app/service/`](#what-goes-where "Can contain: the rules and real work of the app. Not here: web addresses or HTML.")
  - [`src/main/java/com/example/app/repository/`](#what-goes-where "Can contain: code that reads and saves data. Not here: rules about who may do what.")
- [`src/main/resources/`](#what-goes-where "Can contain: application.properties, templates and other files that are not Java code. Not here: Java code or real passwords.")
- [`src/test/java/`](#what-goes-where "Can contain: tests, in the same packages as the code. Not here: code the app needs to run.")
- [`target/`](#what-goes-where "Can contain: what Maven builds. Not here: your own files; Maven can delete them.")
- [`pom.xml`](#what-goes-where "Can contain: the app's name, packages and build settings. Not here: code or passwords.")

## What goes where

| Name | Can contain | Does not belong |
|---|---|---|
| `src/main/java/` | Your Java code, in folders that match the package names | Tests, settings or images |
| `src/main/java/com/example/app/Application.java` | The main method that starts the app | Features; keep it short |
| `src/main/java/com/example/app/controller/` | Classes that answer web requests | Database code |
| `src/main/java/com/example/app/service/` | The rules and real work of the app | Web addresses or HTML |
| `src/main/java/com/example/app/repository/` | Code that reads and saves data | Rules about who may do what |
| `src/main/resources/` | `application.properties`, templates and other files that are not Java code | Java code or real passwords |
| `src/test/java/` | Tests, in the same packages as the code | Code the app needs to run |
| `target/` | What Maven builds | Your own files; Maven can delete them |
| `pom.xml` | The app's name, packages and build settings | Code or passwords |

## Rules and habits

Maven expects `src/main/java`, `src/main/resources`, `src/test/java` and `pom.xml`. The names `controller`, `service` and `repository` are habits.

## Start it

1. Install a Java JDK, version 17 or newer. You can get one free from `adoptium.net`.
2. Open `start.spring.io`. Choose **Maven** and **Java**. Set Group to `com.example`, and Artifact and Name to `app`.
3. Add **Spring Web** and **Thymeleaf**. Leave out the database until you need it, because the app will not start without its address.
4. Download the zip, unpack it and open that folder in a terminal. The site names the start class after your app, such as `AppApplication.java`.
5. Run:

```sh
./mvnw spring-boot:run
```

On Windows, use `mvnw.cmd spring-boot:run`. Open `http://localhost:8080`. An error page is normal until you add a page.

To add one, make `HelloController.java` in the `controller` folder:

```java
package com.example.app.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HelloController {
  @GetMapping("/")
  public String hello() {
    return "Hello";
  }
}
```

## Get it ready

```sh
./mvnw clean package
```

This runs the tests and makes one `.jar` file in `target/`.

Read secrets from the environment. In `application.properties`, write the name and not the value:

```properties
server.port=${PORT:8080}
app.api-key=${API_KEY:}
```

- [ ] The tests pass.
- [ ] No real password is in `application.properties`.
- [ ] `target/` is in `.gitignore`.
- [ ] The app checks form input on the server.
- [ ] Pages for logged-in users check who is asking. Spring Security helps with this.

## Publish it

### A web app on Render

Render has a free plan for trying things out. A free app sleeps after 15 minutes without visitors. Always-on apps started at $7 a month, plus any database (checked December 2026). See the current price at `render.com/pricing`.

Render runs Java through Docker, which packs the app together with what it needs.

1. Make a file called `Dockerfile` next to `pom.xml`. Change `25` if `pom.xml` uses a newer Java version:

```dockerfile
FROM eclipse-temurin:25-jdk AS build
WORKDIR /app
COPY . .
RUN sh mvnw -DskipTests package

FROM eclipse-temurin:25-jre
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
CMD ["java", "-jar", "app.jar"]
```

2. Check that `application.properties` has `server.port=${PORT:8080}`. Render chooses the port.
3. Put the project on GitHub.
4. At `dashboard.render.com`, make a **Web Service** from your GitHub project and choose **Docker** as the language.
5. Add your secrets under environment variables.
6. Deploy, then open the address Render gives you.

If you use a database, keep it outside the app. Render deletes local files on each deploy, and its free databases expire after 30 days.

### A desktop app

`jpackage` comes with the JDK. It makes an installer that includes Java, so users do not have to install it.

1. Build your `.jar` and copy it, with the packages it needs, into a folder such as `dist/`.
2. Run `jpackage --name MyApp --input dist --main-jar myapp.jar`.
3. Do this on each system you support. It cannot make a Windows installer on a Mac or on Linux. On Windows it also needs the WiX tools.
4. Upload the installers to **Releases** on your GitHub project.

Windows and macOS warn people about unsigned apps. Signing costs money: a certificate for Windows, or an Apple Developer account for macOS.

### A Minecraft plugin

1. Follow the project setup at `docs.papermc.io/paper/dev/project-setup/`. Its example used Java 25 (checked December 2026).
2. Put the built `.jar` in the `plugins/` folder of a test server and try it.
3. Make an account at `hangar.papermc.io`, make a project and upload the `.jar`.

### A library

Publishing is free, but a published version can never be changed or removed.

1. Make an account at `central.sonatype.com` and verify your name, called a namespace.
2. Set up Maven to make sources and Javadoc files, and to sign every file with your GPG key.
3. Upload it, fix anything the check reports, then click **Publish**.

## If it does not work

- **"JAVA_HOME is not set" or "release version not supported":** install a JDK that is at least as new as the version in `pom.xml`, then open a new terminal.
- **"Port 8080 was already in use":** stop the other program, or start with `SERVER_PORT=8081`.
- **"Failed to configure a DataSource":** you added a database package but gave no database address. Add the address or remove the package.
- **Your page gives error 404:** put your classes in the same package as the start class, or in one below it.
