# Kotlin app structure, stack and publishing

This is how to build an app in Kotlin, from the first file to a published app. It shows which tools to use, how the folders are structured and where to publish. The main example is an Android app. [Which package to use for what](../packages/gradle.md). [Pick another language](../structure-a-web-app.md#pick-a-language)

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

**Hover over a name** to see what it can contain and what does not belong there. **Click** it to see an example.

- [`app/src/main/java/`](#appsrcmainjava "Can contain: your Kotlin code; the folder may also be called kotlin. Not here: images or text files.")
  - [`app/src/main/java/com/example/app/MainActivity.kt`](#appsrcmainjavacomexampleappmainactivitykt "Can contain: the first screen Android opens. Not here: every feature in one long file.")
  - [`app/src/main/java/com/example/app/ui/`](#appsrcmainjavacomexampleappui "Can contain: screens, buttons and colours. Not here: code that saves data.")
  - [`app/src/main/java/com/example/app/data/`](#appsrcmainjavacomexampleappdata "Can contain: code that reads and saves data. Not here: buttons or screens.")
- [`app/src/main/res/`](#appsrcmainres "Can contain: images, icons and text for each language. Not here: Kotlin code or passwords.")
- [`app/src/main/AndroidManifest.xml`](#appsrcmainandroidmanifestxml "Can contain: the app's screens and the permissions it asks for. Not here: features or passwords.")
- [`app/src/test/`](#appsrctest "Can contain: tests that run on your computer. Not here: tests that need a phone; those go in androidTest.")
- [`app/build.gradle.kts`](#appbuildgradlekts "Can contain: Android versions and package names. Not here: app features or passwords.")
- [`.gitignore`](../files/gitignore.md "Can contain: names of files git must skip. Not here: the secrets themselves.")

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
| `.gitignore` | Names of files git must skip | The secrets themselves |

## Examples

### `app/src/main/java/`

Your Kotlin code. Android Studio shows it as **kotlin+java**.

- `com/example/app/MainActivity.kt`: opens the app
- `com/example/app/ui/NoteScreen.kt`: a screen
- `com/example/app/data/NoteStore.kt`: the notes

The first line of each file names its folder, such as `package com.example.app.ui`.

**Not like this:** `logo.png` in here. Images go in `app/src/main/res/drawable/`.

### `app/src/main/java/com/example/app/MainActivity.kt`

The first screen Android opens. It only starts your own screen.

```kotlin
package com.example.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.material3.MaterialTheme
import com.example.app.data.NoteStore
import com.example.app.ui.NoteScreen

class MainActivity : ComponentActivity() {
    private val store = NoteStore()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            MaterialTheme {
                NoteScreen(store)
            }
        }
    }
}
```

**Not like this:** every button and list in this file. Give each screen its own file in `ui/`.

### `app/src/main/java/com/example/app/ui/`

What people see.

- `NoteScreen.kt`: the list of notes
- `NoteCard.kt`: one note, used many times
- `theme/`: colours and text styles

`NoteScreen.kt`:

```kotlin
package com.example.app.ui

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import com.example.app.R
import com.example.app.data.NoteStore

@Composable
fun NoteScreen(store: NoteStore) {
    var notes by remember { mutableStateOf(store.all()) }

    Column(Modifier.safeDrawingPadding()) {
        Button(onClick = { notes = store.add("New note") }) {
            Text(stringResource(R.string.add_note))
        }
        notes.forEach { note -> Text(note) }
    }
}
```

**Not like this:** database code inside `onClick`. Call a function from `data/`.

### `app/src/main/java/com/example/app/data/`

Code that reads and saves data.

- `NoteStore.kt`: gets and adds notes
- `NoteApi.kt`: calls your server

`NoteStore.kt`:

```kotlin
package com.example.app.data

class NoteStore {
    private val notes = mutableListOf<String>()

    fun all(): List<String> = notes.toList()

    fun add(text: String): List<String> {
        require(text.isNotBlank()) { "Write something first" }
        notes.add(text)
        return all()
    }
}
```

This one forgets the notes when the app closes or the phone turns. Use Room to keep them.

**Not like this:** `Text("Saved")` in here. Anything people see goes in `ui/`.

### `app/src/main/res/`

Files that are not code. Android fixes these folder names.

- `values/strings.xml`: the words in your app
- `values-fr/strings.xml`: the same words in French
- `drawable/`: images
- `mipmap-hdpi/` and similar: the app icon in different sizes

`values/strings.xml`:

```xml
<resources>
    <string name="app_name">My App</string>
    <string name="add_note">Add note</string>
</resources>
```

In Kotlin, `R.string.add_note` gets the words in the phone's language.

**Not like this:** `drawable/My Photo.png`. Use only small letters, numbers and `_`: `my_photo.png`.

### `app/src/main/AndroidManifest.xml`

Tells Android what is in the app and what it wants to use.

```xml
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.INTERNET" />

    <application
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name">
        <activity
            android:name=".MainActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>

</manifest>
```

Permissions go before `<application>`. `MAIN` and `LAUNCHER` put the app on the home screen. Android Studio adds a few more lines, such as a theme. Keep them.

**Not like this:** permissions you do not use. People trust the app less, and Google Play may ask why.

### `app/src/test/`

Tests that run on your computer, without a phone.

`java/com/example/app/NoteStoreTest.kt`:

```kotlin
package com.example.app

import com.example.app.data.NoteStore
import org.junit.Assert.assertEquals
import org.junit.Test

class NoteStoreTest {
    @Test
    fun addsANote() {
        assertEquals(listOf("Buy milk"), NoteStore().add("Buy milk"))
    }
}
```

**Not like this:** a test that taps a button. It needs a phone or emulator, so it goes in `app/src/androidTest/`.

### `app/build.gradle.kts`

The app's versions and packages. Android Studio writes most of it. These are the parts you change:

```kotlin
android {
    defaultConfig {
        applicationId = "com.example.app"
        minSdk = 24
        targetSdk = 36
        versionCode = 1
        versionName = "1.0"
    }
}

dependencies {
    implementation("androidx.navigation:navigation-compose:2.10.2")
    testImplementation("junit:junit:4.13.2")
}
```

`minSdk` is the oldest Android that can run the app. Keep the other lines Android Studio made.

**Add a package by menu.** Open **File > Project Structure > Dependencies**, press **+** and search for it.

**Or type it by hand** inside `dependencies { }`. The text has three parts with `:` between them: who made it, its name, its version. Then press **Sync Now**.

| You write | It is for |
|---|---|
| `implementation(...)` | The app itself |
| `testImplementation(...)` | Tests on your computer |
| `androidTestImplementation(...)` | Tests on a phone |

A version such as `2.10.2` means that version, unless another package needs a newer one. Do not use `2.+`: it takes any newer 2 version, so your app can change without you knowing.

You may also see `implementation(libs.junit)`. The name and version are then in `gradle/libs.versions.toml`. New projects do this, so change the version there.

| You need | Package |
|---|---|
| Move between screens | `androidx.navigation:navigation-compose` |
| Save data in a database | `androidx.room:room-runtime`, which also needs `room-compiler` and the KSP plugin |
| Save small settings | `androidx.datastore:datastore-preferences` |
| Call a server | `com.squareup.retrofit2:retrofit` |
| Show images from the web | `io.coil-kt.coil3:coil-compose` and a Coil network package |

**Not like this:** `implementation("retrofit")`. Gradle needs all three parts, or no version if another line, such as the Compose BOM, sets it.

### Passwords and keys

**A phone app cannot keep a secret from its users.** Anyone can open the app file and read what is inside. Keep secret keys on your own server, and let the app ask the server.

- **Your signing key** (`.jks`): keep it outside the project, with a backup.
- **`local.properties`:** settings for your computer. It is not in git, but a value you copy from it into the app can still be read by users.
- **A user's login token:** save it in the app's private storage, never in a shared folder.

**Not like this:** `const val API_SECRET = "..."` in a Kotlin file.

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
