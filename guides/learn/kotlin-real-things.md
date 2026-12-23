# Kotlin with real things: camera, files and more

These are small Android apps, each in its own folder. Each one uses one real thing on the phone. The screens are made with Jetpack Compose. Read [Learn Kotlin](kotlin.md) first if `package` and `import` are new to you.

| You want | Use | Go to |
|---|---|---|
| Show the camera and take a photo | CameraX | [Camera](#camera) |
| Let someone choose a photo, and keep a copy | Photo picker | [Photos and files](#photos-and-files) |
| Know roughly where the phone is | `LocationManager` | [Location](#location) |
| Keep small data after the app closes | DataStore | [Saving data](#saving-data) |
| Get data from a web address | `HttpURLConnection` | [Calling a web API](#calling-a-web-api) |
| Show a message outside the app | `NotificationManagerCompat` | [Notifications](#notifications) |

**What was not tested:** these apps were not built into a finished app and not run on a phone or emulator. The Android SDK needs a licence that each person must accept, so it was not used. What was checked: all Kotlin files were compiled against Google's published libraries and the open source Android classes, and the Gradle files of two apps were loaded. The code that saves data, copies a photo and gets the weather was run on a computer. The permission questions, the screens and the messages in the error tables were not tried on a phone.

## Before you start

1. Install Android Studio from `developer.android.com/studio`. Open it once and let it download the Android tools. It shows you their licence.
2. Open the folder of one example, such as `camera`, with **File > Open**. Open that folder, not the one above it.
3. Wait until the sync at the bottom ends. If Android Studio says that an SDK is missing, let it install that one. It asks you to agree to the licence.
4. Connect a phone with **USB debugging** turned on, or start an emulator in **Device Manager**.
5. Press **Run**.

Every example has the same few files. This is what they are for:

| File | What it is for |
|---|---|
| `settings.gradle.kts` | The project's name, and where packages come from |
| `gradle/wrapper/gradle-wrapper.properties` | Which Gradle version to use |
| `app/build.gradle.kts` | Android versions and packages |
| `app/src/main/AndroidManifest.xml` | What the app is called, and what it may ask for |
| `app/src/main/java/com/example/.../MainActivity.kt` | The start. It only opens the screen |
| `.../ui/` | What people see |
| The other folder next to `ui/` | The code that talks to the phone or saves data. It knows nothing about buttons |

The words on the screen are in the Kotlin files here, to keep the examples short. In a real app they go in `app/src/main/res/values/strings.xml`.

### How Android asks for permission

1. **You write the permission in the manifest.** Without that line, Android says no and never asks.
2. **Your app asks while it runs,** when the person presses a button that needs it. Android shows the question. You cannot change its look.
3. **The person answers.** Your code gets `true` or `false`.
4. **After a second no,** Android usually stops showing the question. Then only the phone's settings can change it, so give people a button that opens them.

The app must still work after a no. Say what is missing and go on.

## Camera

CameraX is Google's library for the camera. It works from Android 7 (API 24) and handles the differences between phones.

**What happens:**

1. The app opens and looks if it may use the camera.
2. If not, it shows the button **Use the camera**. Pressing it makes Android ask.
3. After a yes, the picture from the back camera appears.
4. **Take photo** saves a photo in the app's own folder. Other apps cannot see it, and no storage permission is needed.
5. After a no, the app says so and shows **Open settings**.
6. When the person leaves the app, CameraX turns the camera off. When they come back, it turns on again.

**Two folders do the work:** `device/PhotoCamera.kt` knows CameraX, and `ui/CameraScreen.kt` knows buttons and the permission.

**`camera/settings.gradle.kts`**

```kotlin
pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "camera"
include(":app")
```

**`camera/gradle/wrapper/gradle-wrapper.properties`**

```properties
distributionUrl=https\://services.gradle.org/distributions/gradle-9.9.4-bin.zip
```

**`camera/app/build.gradle.kts`**

```kotlin
plugins {
    id("com.android.application") version "9.5.3"
    id("org.jetbrains.kotlin.plugin.compose") version "2.5.0"
}

android {
    namespace = "com.example.camera"
    compileSdk = 37

    defaultConfig {
        applicationId = "com.example.camera"
        minSdk = 24
        targetSdk = 36
        versionCode = 1
        versionName = "1.0"
    }

    buildFeatures {
        compose = true
    }
}

dependencies {
    implementation(platform("androidx.compose:compose-bom:2026.12.00"))
    implementation("androidx.compose.material3:material3")
    implementation("androidx.activity:activity-compose:1.13.1")
    implementation("androidx.camera:camera-camera2:1.7.0")
    implementation("androidx.camera:camera-view:1.7.0")
    implementation("androidx.lifecycle:lifecycle-runtime-compose:2.11.0")
}
```

**`camera/app/src/main/AndroidManifest.xml`**

```xml
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.CAMERA" />
    <uses-feature
        android:name="android.hardware.camera"
        android:required="false" />

    <application
        android:label="Camera"
        android:theme="@android:style/Theme.Material.Light.NoActionBar">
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

**`camera/app/src/main/java/com/example/camera/MainActivity.kt`**

```kotlin
package com.example.camera

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.material3.MaterialTheme
import com.example.camera.ui.CameraScreen

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            MaterialTheme {
                CameraScreen()
            }
        }
    }
}
```

**`camera/app/src/main/java/com/example/camera/device/PhotoCamera.kt`**

```kotlin
package com.example.camera.device

import android.content.Context
import androidx.camera.core.ImageCapture
import androidx.camera.core.ImageCaptureException
import androidx.camera.view.CameraController
import androidx.camera.view.LifecycleCameraController
import androidx.core.content.ContextCompat
import androidx.lifecycle.LifecycleOwner
import java.io.File

class PhotoCamera(private val context: Context) {
    val controller = LifecycleCameraController(context).apply {
        setEnabledUseCases(CameraController.IMAGE_CAPTURE)
    }

    fun turnOn(owner: LifecycleOwner) = controller.bindToLifecycle(owner)

    fun turnOff() = controller.unbind()

    fun takePhoto(onResult: (String) -> Unit) {
        val folder = File(context.filesDir, "photos")
        if (!folder.isDirectory && !folder.mkdirs()) {
            onResult("Could not make the photo folder")
            return
        }
        val file = File(folder, "photo-${System.currentTimeMillis()}.jpg")
        controller.takePicture(
            ImageCapture.OutputFileOptions.Builder(file).build(),
            ContextCompat.getMainExecutor(context),
            object : ImageCapture.OnImageSavedCallback {
                override fun onImageSaved(results: ImageCapture.OutputFileResults) =
                    onResult("Saved ${file.name}")

                override fun onError(error: ImageCaptureException) =
                    onResult("Could not take the photo: ${error.message}")
            },
        )
    }
}
```

**`camera/app/src/main/java/com/example/camera/ui/CameraScreen.kt`**

```kotlin
package com.example.camera.ui

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.provider.Settings
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.camera.view.PreviewView
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.content.ContextCompat
import androidx.lifecycle.compose.LifecycleResumeEffect
import androidx.lifecycle.compose.LocalLifecycleOwner
import com.example.camera.device.PhotoCamera

@Composable
fun CameraScreen() {
    val context = LocalContext.current
    var allowed by remember { mutableStateOf(false) }
    var refused by remember { mutableStateOf(false) }
    val askPermission = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { answer ->
        allowed = answer
        refused = !answer
    }

    LifecycleResumeEffect(Unit) {
        allowed = ContextCompat.checkSelfPermission(context, Manifest.permission.CAMERA) ==
            PackageManager.PERMISSION_GRANTED
        onPauseOrDispose { }
    }

    Column(Modifier.safeDrawingPadding()) {
        if (allowed) {
            CameraView()
        } else {
            Button(onClick = { askPermission.launch(Manifest.permission.CAMERA) }) {
                Text("Use the camera")
            }
            if (refused) {
                Text("Without the camera you cannot take photos here.")
                Button(onClick = {
                    val app = Uri.fromParts("package", context.packageName, null)
                    context.startActivity(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, app))
                }) {
                    Text("Open settings")
                }
            }
        }
    }
}

@Composable
private fun CameraView() {
    val context = LocalContext.current
    val owner = LocalLifecycleOwner.current
    val camera = remember { PhotoCamera(context) }
    var message by remember { mutableStateOf("") }

    DisposableEffect(owner) {
        camera.turnOn(owner)
        onDispose { camera.turnOff() }
    }

    Column {
        AndroidView(
            factory = { PreviewView(it).apply { controller = camera.controller } },
            modifier = Modifier.fillMaxWidth().weight(1f),
        )
        Button(onClick = { camera.takePhoto { message = it } }) {
            Text("Take photo")
        }
        Text(message)
    }
}
```

**The important lines:**

- `import com.example.camera.device.PhotoCamera` is how the screen in `ui/` finds the class in `device/`. It is the package at the top of `PhotoCamera.kt`, plus the class name.
- `uses-permission` lets the app ask. `uses-feature` with `required="false"` keeps the app in Google Play for devices without a camera.
- `rememberLauncherForActivityResult` prepares the question. `launch(...)` shows it. The code in `{ answer -> }` runs after the person answers.
- `LifecycleResumeEffect` checks again each time the app comes to the front. That is needed when somebody changed the setting.
- `remember` keeps a value while the screen redraws. `mutableStateOf` makes the screen redraw when the value changes.
- `bindToLifecycle` ties the camera to the screen, so it is on only while the screen is in front.
- `AndroidView` puts `PreviewView`, an older kind of Android view, inside a Compose screen.
- `context.filesDir` is the app's own folder. Android deletes it when the app is removed.

**Check that it works:** press **Use the camera**, allow it, and press **Take photo**. You see `Saved photo-` and a number. In Android Studio, open **View > Tool Windows > Device Explorer** and look in `/data/data/com.example.camera/files/photos`.

**Turn the camera off:** leave the app. The green dot at the top of the screen (Android 12 and newer) goes away. To take the permission back, open the phone's **Settings > Apps > Camera > Permissions**.

| You see | Try |
|---|---|
| Android never shows the question | The `CAMERA` line is missing in the manifest, or the person said no twice. Use **Open settings** |
| A black picture | Another app uses the camera, or the camera is turned off in the quick settings. Close the other app |
| A moving pattern or a room that is not real | You use the emulator. It shows a made-up scene |

To use the front camera, add `cameraSelector = CameraSelector.DEFAULT_FRONT_CAMERA` in `apply { }`, and import `androidx.camera.core.CameraSelector`.

## Photos and files

The photo picker is a window from Android itself. The app gets only the photo that the person chooses, so it needs **no permission**.

1. The person presses **Choose a photo**, and Android opens the picker.
2. The app gets an address for that photo, called a `Uri`. If the person closes the picker, the app gets `null`.
3. The app copies the photo into its own folder, because the address stops working later.
4. The screen shows the copy, also after a restart.

`data/PhotoStore.kt` copies and checks the file. `ui/PhotosScreen.kt` shows it. Coil is a package that loads images without freezing the screen.

**`photos/settings.gradle.kts`**

```kotlin
pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "photos"
include(":app")
```

**`photos/gradle/wrapper/gradle-wrapper.properties`**

```properties
distributionUrl=https\://services.gradle.org/distributions/gradle-9.9.4-bin.zip
```

**`photos/app/build.gradle.kts`**

```kotlin
plugins {
    id("com.android.application") version "9.5.3"
    id("org.jetbrains.kotlin.plugin.compose") version "2.5.0"
}

android {
    namespace = "com.example.photos"
    compileSdk = 37

    defaultConfig {
        applicationId = "com.example.photos"
        minSdk = 24
        targetSdk = 36
        versionCode = 1
        versionName = "1.0"
    }

    buildFeatures {
        compose = true
    }
}

dependencies {
    implementation(platform("androidx.compose:compose-bom:2026.12.00"))
    implementation("androidx.compose.material3:material3")
    implementation("androidx.activity:activity-compose:1.13.1")
    implementation("io.coil-kt.coil3:coil-compose:3.7.0")
}
```

**`photos/app/src/main/AndroidManifest.xml`**

```xml
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <application
        android:label="Photos"
        android:theme="@android:style/Theme.Material.Light.NoActionBar">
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

**`photos/app/src/main/java/com/example/photos/MainActivity.kt`**

```kotlin
package com.example.photos

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.material3.MaterialTheme
import com.example.photos.ui.PhotosScreen

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            MaterialTheme {
                PhotosScreen()
            }
        }
    }
}
```

**`photos/app/src/main/java/com/example/photos/data/PhotoStore.kt`**

```kotlin
package com.example.photos.data

import java.io.File
import java.io.IOException
import java.io.InputStream
import java.util.UUID
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

private const val MAX_BYTES = 20L * 1024 * 1024

class PhotoStore(private val folder: File) {
    fun current(): File? = folder.listFiles { file -> file.name.startsWith("photo-") }?.firstOrNull()

    suspend fun replace(open: () -> InputStream?): File = withContext(Dispatchers.IO) {
        val old = current()
        val copy = File(folder, "photo-${UUID.randomUUID()}")
        val unfinished = File(folder, "unfinished")
        try {
            val input = open() ?: throw IOException("the photo cannot be opened")
            input.use { copyWithLimit(it, unfinished) }
            if (!unfinished.renameTo(copy)) throw IOException("the photo cannot be saved")
        } finally {
            unfinished.delete()
        }
        old?.delete()
        copy
    }

    private fun copyWithLimit(input: InputStream, target: File) {
        target.outputStream().use { output ->
            val part = ByteArray(8192)
            var total = 0L
            while (true) {
                val count = input.read(part)
                if (count == -1) return
                total += count
                if (total > MAX_BYTES) throw IOException("the photo is larger than 20 MB")
                output.write(part, 0, count)
            }
        }
    }
}
```

**`photos/app/src/main/java/com/example/photos/ui/PhotosScreen.kt`**

```kotlin
package com.example.photos.ui

import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts.PickVisualMedia
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import coil3.compose.AsyncImage
import com.example.photos.data.PhotoStore
import java.io.IOException
import kotlinx.coroutines.launch

@Composable
fun PhotosScreen() {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val store = remember { PhotoStore(context.filesDir) }
    var photo by remember { mutableStateOf(store.current()) }
    var message by remember { mutableStateOf("") }

    val picker = rememberLauncherForActivityResult(PickVisualMedia()) { uri ->
        if (uri != null) {
            scope.launch {
                message = try {
                    photo = store.replace { context.contentResolver.openInputStream(uri) }
                    ""
                } catch (error: IOException) {
                    "Could not save it: ${error.message}"
                }
            }
        }
    }

    Column(Modifier.safeDrawingPadding()) {
        Button(onClick = { picker.launch(PickVisualMediaRequest(PickVisualMedia.ImageOnly)) }) {
            Text("Choose a photo")
        }
        Text(message)
        photo?.let { file ->
            AsyncImage(model = file, contentDescription = "The chosen photo", modifier = Modifier.fillMaxWidth())
        }
    }
}
```

**The important lines:**

- `import com.example.photos.data.PhotoStore` connects `ui/` with `data/`.
- `PickVisualMedia.ImageOnly` shows only images. For other files, use `ActivityResultContracts.OpenDocument()` and launch it with a list of types, such as `arrayOf("application/pdf")`.
- `scope.launch` starts slow work without freezing the screen. `Dispatchers.IO` moves it to a thread for files.
- `copyWithLimit` counts the bytes and stops at 20 MB, so a huge file cannot fill the phone.
- The copy gets its final name only when it is complete. The old photo stays if something goes wrong.
- `contentDescription` is read aloud for people who cannot see the picture.

**Check that it works:** choose a photo, close the app fully and open it again. The photo is still there. **Remove it:** uninstall the app, or clear its data in the phone's settings.

| You see | Try |
|---|---|
| The picker is empty | The emulator has no photos. Open its camera app and take one, or drag an image onto the emulator |
| Nothing changes after closing the picker | That is right. The app got `null`, so it keeps the old photo |

## Location

This app asks for the **approximate** place, which is enough for weather or a city. It asks only when somebody presses the button.

1. The person presses **Where am I?** and Android asks.
2. After a yes, the app asks Android for the place once. This can take several seconds.
3. The screen shows two numbers, the latitude and the longitude.
4. After a no, the app says so.

`device/PlaceFinder.kt` talks to Android. `ui/LocationScreen.kt` shows the answer.

**`location/settings.gradle.kts`**

```kotlin
pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "location"
include(":app")
```

**`location/gradle/wrapper/gradle-wrapper.properties`**

```properties
distributionUrl=https\://services.gradle.org/distributions/gradle-9.9.4-bin.zip
```

**`location/app/build.gradle.kts`**

```kotlin
plugins {
    id("com.android.application") version "9.5.3"
    id("org.jetbrains.kotlin.plugin.compose") version "2.5.0"
}

android {
    namespace = "com.example.location"
    compileSdk = 37

    defaultConfig {
        applicationId = "com.example.location"
        minSdk = 24
        targetSdk = 36
        versionCode = 1
        versionName = "1.0"
    }

    buildFeatures {
        compose = true
    }
}

dependencies {
    implementation(platform("androidx.compose:compose-bom:2026.12.00"))
    implementation("androidx.compose.material3:material3")
    implementation("androidx.activity:activity-compose:1.13.1")
    implementation("androidx.core:core-ktx:1.20.0")
}
```

**`location/app/src/main/AndroidManifest.xml`**

```xml
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />

    <application
        android:label="Location"
        android:theme="@android:style/Theme.Material.Light.NoActionBar">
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

**`location/app/src/main/java/com/example/location/MainActivity.kt`**

```kotlin
package com.example.location

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.material3.MaterialTheme
import com.example.location.ui.LocationScreen

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            MaterialTheme {
                LocationScreen()
            }
        }
    }
}
```

**`location/app/src/main/java/com/example/location/device/PlaceFinder.kt`**

```kotlin
package com.example.location.device

import android.content.Context
import android.location.LocationManager
import android.os.Build
import android.os.CancellationSignal
import androidx.core.content.ContextCompat
import androidx.core.location.LocationManagerCompat

class PlaceFinder(private val context: Context) {
    private val manager = context.getSystemService(LocationManager::class.java)

    fun find(onResult: (String) -> Unit) {
        val provider = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            LocationManager.FUSED_PROVIDER
        } else {
            LocationManager.NETWORK_PROVIDER
        }
        if (!LocationManagerCompat.isLocationEnabled(manager) || !manager.isProviderEnabled(provider)) {
            onResult("Turn on location in the phone's settings")
            return
        }
        try {
            LocationManagerCompat.getCurrentLocation(
                manager,
                provider,
                CancellationSignal(),
                ContextCompat.getMainExecutor(context),
            ) { place ->
                onResult(if (place == null) "No place found" else "${place.latitude}, ${place.longitude}")
            }
        } catch (error: SecurityException) {
            onResult("The app may not use the location")
        }
    }
}
```

**`location/app/src/main/java/com/example/location/ui/LocationScreen.kt`**

```kotlin
package com.example.location.ui

import android.Manifest
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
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
import androidx.compose.ui.platform.LocalContext
import com.example.location.device.PlaceFinder

@Composable
fun LocationScreen() {
    val context = LocalContext.current
    val finder = remember { PlaceFinder(context) }
    var message by remember { mutableStateOf("") }
    val askPermission = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { allowed ->
        if (allowed) {
            message = "Looking..."
            finder.find { message = it }
        } else {
            message = "Allow location in the phone's settings to see it here"
        }
    }

    Column(Modifier.safeDrawingPadding()) {
        Button(onClick = { askPermission.launch(Manifest.permission.ACCESS_COARSE_LOCATION) }) {
            Text("Where am I?")
        }
        Text(message)
    }
}
```

**The important lines:**

- `ACCESS_COARSE_LOCATION` is the approximate place. For a map with directions you also need `ACCESS_FINE_LOCATION`, in the manifest and in the question. The person can still choose approximate.
- If the person already said yes, `launch` shows no question and gives `true` at once.
- `getCurrentLocation` asks once and then stops, so there is nothing to turn off.
- `place` can be `null`, for example inside a building.
- Reading the place while the app is closed needs another permission and a good reason. Do not ask for it unless the app cannot work without it.

**Check that it works:** compare the numbers with a map app. In the emulator, set a place under **Extended controls > Location** first.

A place is private. Do not send it to a server or write it in a log without telling people why.

| You see | Try |
|---|---|
| `Turn on location in the phone's settings` | Location is off for the whole phone |
| `No place found` | Go near a window and try again. In the emulator, set a place |

## Saving data

DataStore keeps small values, such as settings or a count. This app counts glasses of water. There is no permission question, because the data is in the app's own folder. For lists with many rows, use Room instead.

`data/WaterStore.kt` reads and saves. `ui/WaterScreen.kt` shows the number and a button.

**`water/settings.gradle.kts`**

```kotlin
pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "water"
include(":app")
```

**`water/gradle/wrapper/gradle-wrapper.properties`**

```properties
distributionUrl=https\://services.gradle.org/distributions/gradle-9.9.4-bin.zip
```

**`water/app/build.gradle.kts`**

```kotlin
plugins {
    id("com.android.application") version "9.5.3"
    id("org.jetbrains.kotlin.plugin.compose") version "2.5.0"
}

android {
    namespace = "com.example.water"
    compileSdk = 37

    defaultConfig {
        applicationId = "com.example.water"
        minSdk = 24
        targetSdk = 36
        versionCode = 1
        versionName = "1.0"
    }

    buildFeatures {
        compose = true
    }
}

dependencies {
    implementation(platform("androidx.compose:compose-bom:2026.12.00"))
    implementation("androidx.compose.material3:material3")
    implementation("androidx.activity:activity-compose:1.13.1")
    implementation("androidx.datastore:datastore-preferences:1.3.0")
    implementation("androidx.lifecycle:lifecycle-runtime-compose:2.11.0")
}
```

**`water/app/src/main/AndroidManifest.xml`**

```xml
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <application
        android:label="Water"
        android:theme="@android:style/Theme.Material.Light.NoActionBar">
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

**`water/app/src/main/java/com/example/water/MainActivity.kt`**

```kotlin
package com.example.water

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.material3.MaterialTheme
import com.example.water.ui.WaterScreen

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            MaterialTheme {
                WaterScreen()
            }
        }
    }
}
```

**`water/app/src/main/java/com/example/water/data/WaterStore.kt`**

```kotlin
package com.example.water.data

import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.intPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

val Context.waterData: DataStore<Preferences> by preferencesDataStore("water")

private val GLASSES = intPreferencesKey("glasses")

class WaterStore(private val data: DataStore<Preferences>) {
    val glasses: Flow<Int> = data.data.map { saved -> saved[GLASSES] ?: 0 }

    suspend fun drink() {
        data.edit { saved -> saved[GLASSES] = (saved[GLASSES] ?: 0) + 1 }
    }

    suspend fun startAgain() {
        data.edit { saved -> saved.remove(GLASSES) }
    }
}
```

**`water/app/src/main/java/com/example/water/ui/WaterScreen.kt`**

```kotlin
package com.example.water.ui

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.example.water.data.WaterStore
import com.example.water.data.waterData
import java.io.IOException
import kotlinx.coroutines.launch

@Composable
fun WaterScreen() {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val store = remember { WaterStore(context.waterData) }
    val glasses by store.glasses.collectAsStateWithLifecycle(initialValue = null)
    var message by remember { mutableStateOf("") }

    fun save(change: suspend () -> Unit) {
        scope.launch {
            message = try {
                change()
                ""
            } catch (error: IOException) {
                "Could not save: ${error.message}"
            }
        }
    }

    Column(Modifier.safeDrawingPadding()) {
        glasses?.let { Text("Glasses of water: $it") }
        Button(onClick = { save(store::drink) }) {
            Text("Drink one")
        }
        Button(onClick = { save(store::startAgain) }) {
            Text("Start again")
        }
        Text(message)
    }
}
```

**The important lines:**

- Two things come from the other folder: the class `WaterStore` and the value `waterData`. Each one has its own `import`.
- `Context.waterData` adds a new value to Android's `Context`. This is called an extension. Make it once, at the top of one file. Two of them for the same name stop the app.
- `intPreferencesKey("glasses")` is the name the number is saved under.
- `Flow<Int>` gives the number now, and again after each change. The screen follows it, so you never reload by hand.
- `edit` saves the change completely or not at all.

**Check that it works:** press **Drink one** a few times, close the app fully and open it again. The number is still there. **Remove it:** clear the app's data in the phone's settings.

Do not keep passwords in DataStore as they are. The file is private, but not encrypted by DataStore.

| You see | Try |
|---|---|
| `There are multiple DataStores active for the same file` | `preferencesDataStore` is used twice for one name. Keep one, and import it |
| The number is gone after an update | Did you uninstall the app first? That deletes its data |

## Calling a web API

This app asks Open-Meteo for the weather in Berlin. It needs no key. Read its terms before you use it in something you sell.

1. The person presses **Get the weather**.
2. The app sends a request. The server answers with a status number and JSON, which is text with names and values.
3. The app takes the temperature out of the JSON and shows it.

The manifest must have the `INTERNET` permission. Android gives it without asking the person.

`data/WeatherApi.kt` calls the server. `ui/WeatherScreen.kt` shows the answer. The parts for web calls and JSON come with Android, so no package is needed.

**`weather/settings.gradle.kts`**

```kotlin
pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "weather"
include(":app")
```

**`weather/gradle/wrapper/gradle-wrapper.properties`**

```properties
distributionUrl=https\://services.gradle.org/distributions/gradle-9.9.4-bin.zip
```

**`weather/app/build.gradle.kts`**

```kotlin
plugins {
    id("com.android.application") version "9.5.3"
    id("org.jetbrains.kotlin.plugin.compose") version "2.5.0"
}

android {
    namespace = "com.example.weather"
    compileSdk = 37

    defaultConfig {
        applicationId = "com.example.weather"
        minSdk = 24
        targetSdk = 36
        versionCode = 1
        versionName = "1.0"
    }

    buildFeatures {
        compose = true
    }
}

dependencies {
    implementation(platform("androidx.compose:compose-bom:2026.12.00"))
    implementation("androidx.compose.material3:material3")
    implementation("androidx.activity:activity-compose:1.13.1")
}
```

**`weather/app/src/main/AndroidManifest.xml`**

```xml
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.INTERNET" />

    <application
        android:label="Weather"
        android:theme="@android:style/Theme.Material.Light.NoActionBar">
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

**`weather/app/src/main/java/com/example/weather/MainActivity.kt`**

```kotlin
package com.example.weather

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.material3.MaterialTheme
import com.example.weather.ui.WeatherScreen

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            MaterialTheme {
                WeatherScreen()
            }
        }
    }
}
```

**`weather/app/src/main/java/com/example/weather/data/WeatherApi.kt`**

```kotlin
package com.example.weather.data

import java.io.IOException
import java.net.HttpURLConnection
import java.net.URI
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONException
import org.json.JSONObject

suspend fun temperatureAt(latitude: Double, longitude: Double): Double = withContext(Dispatchers.IO) {
    val address = "https://api.open-meteo.com/v1/forecast" +
        "?latitude=$latitude&longitude=$longitude&current=temperature_2m"
    val connection = URI(address).toURL().openConnection() as HttpURLConnection
    try {
        connection.connectTimeout = 10_000
        connection.readTimeout = 10_000
        if (connection.responseCode != 200) {
            throw IOException("the server answered ${connection.responseCode}")
        }
        val text = connection.inputStream.bufferedReader().use { it.readText() }
        JSONObject(text).getJSONObject("current").getDouble("temperature_2m")
    } catch (error: JSONException) {
        throw IOException("the answer is not the JSON we expected", error)
    } finally {
        connection.disconnect()
    }
}
```

**`weather/app/src/main/java/com/example/weather/ui/WeatherScreen.kt`**

```kotlin
package com.example.weather.ui

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import com.example.weather.data.temperatureAt
import java.io.IOException
import kotlinx.coroutines.launch

@Composable
fun WeatherScreen() {
    val scope = rememberCoroutineScope()
    var message by remember { mutableStateOf("") }
    var loading by remember { mutableStateOf(false) }

    Column(Modifier.safeDrawingPadding()) {
        Button(
            enabled = !loading,
            onClick = {
                loading = true
                message = "Loading..."
                scope.launch {
                    message = try {
                        "Berlin: ${temperatureAt(52.52, 13.41)} °C"
                    } catch (error: IOException) {
                        "Could not get the weather: ${error.message}"
                    }
                    loading = false
                }
            },
        ) {
            Text("Get the weather")
        }
        Text(message)
    }
}
```

**The important lines:**

- `import com.example.weather.data.temperatureAt` brings in one function, not a class. The file name `WeatherApi` is not in the line.
- `suspend` and `withContext(Dispatchers.IO)` move the waiting away from the screen. Android stops an app that uses the network on the screen's own thread.
- Without the two timeouts, a slow server can make the app wait very long.
- A status such as 404 is not an error for `HttpURLConnection`, so the code checks `responseCode`.
- `enabled = !loading` stops people from pressing twice.
- Never put a secret key in an app. Anyone can open the app file and read it. Let your own server call services that need a key.

**Check that it works:** press the button and compare with a weather site. Then turn on airplane mode and press again. You see a message, and the app does not close.

| You see | Try |
|---|---|
| `Permission denied (missing INTERNET permission?)` | Add the `INTERNET` line to the manifest |
| `NetworkOnMainThreadException` | The call runs on the screen's thread. Keep `withContext(Dispatchers.IO)` |
| `Cleartext HTTP traffic to ... not permitted` | The address starts with `http://`. Use `https://` |

## Notifications

A notification is a message that Android shows outside your app. From Android 13 on, the app must ask first. On older versions they are on until somebody turns them off.

1. The person presses **Remind me now**.
2. If the app may not send notifications, Android asks.
3. After a yes, the message appears at the top of the phone. Tapping it opens the app.
4. After a no, the app says so.

`device/WaterReminder.kt` makes the message. `ui/ReminderScreen.kt` has the button and the question.

**`reminder/settings.gradle.kts`**

```kotlin
pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "reminder"
include(":app")
```

**`reminder/gradle/wrapper/gradle-wrapper.properties`**

```properties
distributionUrl=https\://services.gradle.org/distributions/gradle-9.9.4-bin.zip
```

**`reminder/app/build.gradle.kts`**

```kotlin
plugins {
    id("com.android.application") version "9.5.3"
    id("org.jetbrains.kotlin.plugin.compose") version "2.5.0"
}

android {
    namespace = "com.example.reminder"
    compileSdk = 37

    defaultConfig {
        applicationId = "com.example.reminder"
        minSdk = 24
        targetSdk = 36
        versionCode = 1
        versionName = "1.0"
    }

    buildFeatures {
        compose = true
    }
}

dependencies {
    implementation(platform("androidx.compose:compose-bom:2026.12.00"))
    implementation("androidx.compose.material3:material3")
    implementation("androidx.activity:activity-compose:1.13.1")
    implementation("androidx.core:core-ktx:1.20.0")
}
```

**`reminder/app/src/main/AndroidManifest.xml`**

```xml
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />

    <application
        android:label="Reminder"
        android:theme="@android:style/Theme.Material.Light.NoActionBar">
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

**`reminder/app/src/main/java/com/example/reminder/MainActivity.kt`**

```kotlin
package com.example.reminder

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.material3.MaterialTheme
import com.example.reminder.ui.ReminderScreen

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            MaterialTheme {
                ReminderScreen()
            }
        }
    }
}
```

**`reminder/app/src/main/java/com/example/reminder/device/WaterReminder.kt`**

```kotlin
package com.example.reminder.device

import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import androidx.core.app.NotificationChannelCompat
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import com.example.reminder.MainActivity

private const val CHANNEL = "water"
private const val MESSAGE_NUMBER = 1

class WaterReminder(private val context: Context) {
    private val manager = NotificationManagerCompat.from(context)

    fun isAllowed(): Boolean = manager.areNotificationsEnabled()

    fun show(): String {
        manager.createNotificationChannel(
            NotificationChannelCompat.Builder(CHANNEL, NotificationManagerCompat.IMPORTANCE_DEFAULT)
                .setName("Water reminders")
                .build(),
        )
        val openApp = PendingIntent.getActivity(
            context,
            0,
            Intent(context, MainActivity::class.java),
            PendingIntent.FLAG_IMMUTABLE,
        )
        val message = NotificationCompat.Builder(context, CHANNEL)
            .setSmallIcon(android.R.drawable.ic_popup_reminder)
            .setContentTitle("Time for water")
            .setContentText("Drink a glass and water the plants")
            .setContentIntent(openApp)
            .setAutoCancel(true)
            .build()
        return try {
            manager.notify(MESSAGE_NUMBER, message)
            "Sent"
        } catch (error: SecurityException) {
            "The app may not send notifications"
        }
    }
}
```

**`reminder/app/src/main/java/com/example/reminder/ui/ReminderScreen.kt`**

```kotlin
package com.example.reminder.ui

import android.Manifest
import android.os.Build
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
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
import androidx.compose.ui.platform.LocalContext
import com.example.reminder.device.WaterReminder

private const val REFUSED = "Allow notifications in the phone's settings to get reminders"

@Composable
fun ReminderScreen() {
    val context = LocalContext.current
    val reminder = remember { WaterReminder(context) }
    var message by remember { mutableStateOf("") }
    val askPermission = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { allowed ->
        message = if (allowed) reminder.show() else REFUSED
    }

    Column(Modifier.safeDrawingPadding()) {
        Button(onClick = {
            if (reminder.isAllowed()) {
                message = reminder.show()
            } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                askPermission.launch(Manifest.permission.POST_NOTIFICATIONS)
            } else {
                message = REFUSED
            }
        }) {
            Text("Remind me now")
        }
        Text(message)
    }
}
```

**The important lines:**

- `import com.example.reminder.MainActivity` goes one folder **up**, and `import com.example.reminder.device.WaterReminder` goes to the folder next to `ui/`. Both are written from the top.
- A **channel** is a kind of message. People can turn off each channel in the settings. Android 8 and newer show nothing without one. Making the same channel again is fine.
- `MESSAGE_NUMBER` names this message. A new one with the same number replaces the old one.
- `PendingIntent` is a promise that Android may open your app later. `FLAG_IMMUTABLE` means nobody can change it.
- `setAutoCancel(true)` removes the message after a tap.
- `TIRAMISU` is Android's name for version 13.

**Check that it works:** press the button, allow it, and pull down from the top of the screen. **Turn it off:** open the phone's **Settings > Apps > Reminder > Notifications**.

This app sends the message at once. To send one later, also when the app is closed, use WorkManager (`androidx.work:work-runtime`). For an exact minute, read about `AlarmManager` first, because it has its own rules.

| You see | Try |
|---|---|
| The app says `Sent`, but there is no message | Is the channel turned off in the settings, or is Do Not Disturb on? |
| Android never asks | The `POST_NOTIFICATIONS` line is missing in the manifest, or the person said no twice |

## If the project does not build

| You see | Try |
|---|---|
| `SDK location not found` | Open the folder in Android Studio once. It writes the file `local.properties` |
| `Unresolved reference` | An `import` is missing, or a package is missing in `app/build.gradle.kts`. Press **Sync Now** after a change |
| `Failed to install the following Android SDK packages as some licences have not been accepted` | Open **Tools > SDK Manager** in Android Studio, install the SDK it names and read the licence |

## Next

- [Learn Kotlin: types, functions, packages and imports](kotlin.md)
- [Kotlin app structure, stack and publishing](../languages/kotlin.md)
