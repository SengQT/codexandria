# Kotlin app structure, stack and publishing

This is how to build an app in Kotlin, from the first file to a published app. It shows which tools to use, how the folders are structured and where to publish. The main example is an Android app. [Pick another language](../structure-a-web-app.md#pick-a-language)

## What you can make

| You want to make | Recommended stack | What you need | Where to publish |
|---|---|---|---|
| An Android app for everyone | Kotlin, Jetpack Compose and Room | Windows, macOS or Linux with Android Studio; an Android phone; a Google Play account (25 USD once), a government ID, and age 18 or over | Google Play |
| An Android app for a few friends | Kotlin and Jetpack Compose | Android Studio and an Android phone | Send the signed APK file |
| A web server or API | Ktor and PostgreSQL | IntelliJ IDEA, a JDK, Docker, a GitHub account and a host account | Render |

## Recommended stack

This is for an Android app. **Hover over a name** to see what it does.

- [Android Studio](#recommended-stack "Does: writes, runs and packs Android apps. It includes the Android tools, a JDK and a phone emulator."): the official tool, and it is free.
- [Jetpack Compose](#recommended-stack "Write: screens, buttons and lists as Kotlin functions."): Google recommends it for new Android screens.
- [ViewModel](#recommended-stack "Write: what a screen remembers and what happens after a tap."): the screen keeps its data when the phone turns.
- [Room](#recommended-stack "Write: code that saves data in a database on the phone."): it checks your SQL when you build.
- [Gradle](#recommended-stack "Does: gets packages, builds the app and runs tests."): Android Studio sets it up for you.

## Folders

**Hover over a name** to see what it can contain and what does not belong there.

- [`app/src/main/java/`](#what-goes-where "Can contain: your Kotlin code; the folder may also be called kotlin. Not here: images or text files.")
  - [`app/src/main/java/com/example/app/MainActivity.kt`](#what-goes-where "Can contain: the first screen Android opens. Not here: every feature in one long file.")
  - [`app/src/main/java/com/example/app/ui/`](#what-goes-where "Can contain: screens, buttons and colours. Not here: code that saves data.")
  - [`app/src/main/java/com/example/app/data/`](#what-goes-where "Can contain: code that reads and saves data. Not here: buttons or screens.")
- [`app/src/main/res/`](#what-goes-where "Can contain: images, icons and text for each language. Not here: Kotlin code or passwords.")
- [`app/src/main/AndroidManifest.xml`](#what-goes-where "Can contain: the app's screens and the permissions it asks for. Not here: features or passwords.")
- [`app/src/test/`](#what-goes-where "Can contain: tests that run on your computer. Not here: tests that need a phone; those go in androidTest.")
- [`app/build.gradle.kts`](#what-goes-where "Can contain: Android versions and package names. Not here: app features or passwords.")

## What goes where

| Name | Can contain | Does not belong |
|---|---|---|
| `app/src/main/java/` | Your Kotlin code; the folder may also be called kotlin | Images or text files |
| `app/src/main/java/com/example/app/MainActivity.kt` | The first screen Android opens | Every feature in one long file |
| `app/src/main/java/com/example/app/ui/` | Screens, buttons and colours | Code that saves data |
| `app/src/main/java/com/example/app/data/` | Code that reads and saves data | Buttons or screens |
| `app/src/main/res/` | Images, icons and text for each language | Kotlin code or passwords |
| `app/src/main/AndroidManifest.xml` | The app's screens and the permissions it asks for | Features or passwords |
| `app/src/test/` | Tests that run on your computer | Tests that need a phone; those go in androidTest |
| `app/build.gradle.kts` | Android versions and package names | App features or passwords |

## Rules and habits

Android expects `src/main`, `res/` and `AndroidManifest.xml`. The names `ui` and `data` are habits. Make a new project in Android Studio. The command needs a phone or emulator connected.

## Start it

1. Install Android Studio from developer.android.com and open it once, so it can download the Android tools.
2. Choose **New Project**, then **Empty Activity**.
3. Choose a package name such as `com.yourname.myapp`. You cannot change it after you publish.
4. Connect a phone with **USB debugging** turned on, or make an emulator in **Device Manager**.
5. Press **Run**.

You can also use the terminal, on Windows with `gradlew.bat`:

```sh
./gradlew installDebug
```

## Get it ready

```sh
./gradlew test
./gradlew lint
```

**Target version:** new apps and updates on Google Play must target Android 16 (API level 36) or higher (checked December 2026). Set `targetSdk` in `app/build.gradle.kts`. Google raises this number, usually every year.

**Version:** raise `versionCode` in `app/build.gradle.kts` for every upload.

**Signing:** choose **Build**, then **Generate Signed App Bundle or APK**, then **Android App Bundle**. Make an upload key when it asks. Keep the key file and its passwords in a safe place outside git, with a backup.

**Secrets:** people can open an app and read keys inside it. Keep secret keys on a server.

Before you publish, check that:

- [ ] the app works on a real phone, also without internet
- [ ] it asks only for permissions it needs
- [ ] you have a privacy policy on a web page
- [ ] if people can make an account, they can delete it in the app and from a web page
- [ ] you have an icon, screenshots and a description

## Publish it

### An Android app on Google Play

A Google Play developer account costs 25 USD once (checked December 2026; check the current price).

1. Make a developer account at play.google.com/console. For a personal account, show a government ID and confirm that you have an Android phone. Use your real name and address.
2. Choose **Create app** and fill in the name, language and whether it is free.
3. Finish the setup tasks: privacy policy, **Data safety** form, content rating, target age and ads.
4. Upload the `.aab` file to **Internal testing** and try it yourself.
5. Start a **Closed testing** release.
6. **For a personal account made after 13 November 2023:** at least 12 testers must join and stay in the test for 14 days in a row.
7. Choose **Apply for production** and answer the questions about your test.
8. Make a **Production** release and send it for review. Review can take several days, so do not promise a date.

Google shows some of your details on the store page. Read what it will show before you finish.

### An app for a few friends

In **Generate Signed App Bundle or APK**, choose **APK** and send the file. Your friends must allow installs from that source.

Google is adding developer checks for apps from outside Google Play too. They began on 30 September 2026 in Brazil, Indonesia, Singapore and Thailand for apps from participating stores, and Google plans to extend them to all countries in 2027. A free limited account for students and hobbyists allows up to 50 devices (checked December 2026).

### A web server on Render

1. Make a Ktor project at start.ktor.io.
2. Listen on `0.0.0.0` and on the port in the `PORT` environment variable.
3. Add a `Dockerfile` that builds and starts the server, and put the code on GitHub.
4. In Render, create a **Web Service** from the project and choose Docker.
5. Add secrets in Render's environment settings.

There is a free plan that sleeps after 15 minutes without visitors. Check the current price of the paid plans.

## If it does not work

- **`SDK location not found`:** open the project in Android Studio once, so it writes `local.properties`.
- **The phone is not in the list:** turn on USB debugging, accept the question on the phone and try another cable.
- **Google Play says the version code was already used:** raise `versionCode` and build again.
- **Google Play says the target API level is too low:** raise `targetSdk`, test the app again and upload a new build.
