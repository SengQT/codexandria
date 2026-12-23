# {{name}}

A small app for the terminal, on macOS, Linux or Windows. It is not an Android app yet.

## Start it

Install JDK 25 from adoptium.net and Gradle 9 from gradle.org/install. Check them with `java -version` and `gradle -version`: the Gradle in some Linux package lists is too old.

```sh
gradle run
```

It prints a greeting. Put new code in its own file in `app/src/main/java/com/example/app/data/`.

Run the tests with `gradle test`.

## Make it an Android app

1. In Android Studio, make a **New Project** with **Empty Activity** and the package name `com.example.app`. Google Play refuses `com.example`, so for an app you will publish, choose your own name and change it in the copied files too.
2. Copy the `data` folder from here into `app/src/main/java/com/example/app/` there.
3. In `MainActivity.kt`, add `import com.example.app.data.greet` and show `Text(greet("{{name}}"))`.

Do not copy `Main.kt` or the Gradle files: Android Studio makes its own. The table below shows the Android app.
