# Gradle packages for Kotlin and Android: Compose, Room, Ktor and what else to use

A package is code someone else wrote that you can use in your app. Gradle downloads them for Kotlin and Android. This page says how to install packages, which one is useful for what, and how the main ones look in code.

**Just starting?** You need Compose for Android, and `kotlinx-coroutines-core`. The rest of this page is for looking things up later.

The Coroutines and JSON examples were run on Linux in December 2026. The Android examples, Navigation and Room, were not run.

## Install a package

Gradle has no command to add a package. You write it in `build.gradle.kts`, or in `app/build.gradle.kts` for Android:

```kotlin
dependencies {
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:1.11.0")
}
```

The three parts are who made it, its name and its version. In Android Studio, press **Sync Now** after a change. Installing needs internet.

| You write | It is for |
|---|---|
| `implementation(...)` | The app itself |
| `testImplementation(...)` | Tests on your computer |
| `androidTestImplementation(...)` | Tests on a phone |
| `ksp(...)` | A package that writes code for you, such as Room's |

| You want to | Do this |
|---|---|
| Download the packages and build | `./gradlew build` |
| Remove a package | Delete its line |
| See what is installed | `./gradlew dependencies`, or `./gradlew app:dependencies` for Android |

On Windows, use `gradlew.bat`. If your project has `gradle/libs.versions.toml`, the names and versions are there.

## Which package for what

Most names need a version at the end. Look for the newest one on the package's own page. Compose names such as `material3` get theirs from the line with `compose-bom`.

### Android screens

| Package | Useful for | Skip it when |
|---|---|---|
| `androidx.compose.material3:material3` | Buttons, lists and other parts of a screen | Never. New Android projects have it |
| `androidx.navigation:navigation-compose` | Moving between screens | The app has one screen |
| `androidx.lifecycle:lifecycle-viewmodel-compose` | Keeping data when the phone turns | `rememberSaveable` is enough |
| `io.coil-kt.coil3:coil-compose` | Images from the web. Also add `coil-network-okhttp` | The images are in the app |
| `androidx.camera:camera-camera2` | The camera inside your app. Also add `camera-lifecycle` and `camera-view` | You can open the phone's own camera app |

### Data

| Package | Useful for | Skip it when |
|---|---|---|
| `androidx.room:room-runtime` | A database on the phone. It also needs `room-compiler` and the KSP plugin | You save a few settings |
| `androidx.datastore:datastore-preferences` | Small settings, such as a theme | You save lists of things. Use Room |
| `com.squareup.retrofit2:retrofit` | Calling an API from Android. Also add `converter-gson` for JSON | You already use Ktor |
| `org.jetbrains.kotlinx:kotlinx-serialization-json` | JSON to your own classes | You have no JSON |

### Android and everywhere else

| Package | Useful for | Skip it when |
|---|---|---|
| `org.jetbrains.kotlinx:kotlinx-coroutines-core` | Waiting without blocking the app | You do one quick thing |
| `io.ktor:ktor-client-core` | Calling an API from any Kotlin program. Also add `ktor-client-cio` | An Android app that uses Retrofit |
| `io.ktor:ktor-server-core` | A web server in Kotlin. Also add `ktor-server-netty` | Your team knows Spring Boot, which also works in Kotlin |
| `com.github.ajalt.clikt:clikt` | Options in a terminal tool | You read one value from `args` |
| `io.insert-koin:koin-core` | Giving each class the parts it needs, in a big app | You can pass them yourself |

### Tests

| Package | Useful for |
|---|---|
| `kotlin("test")` | Tests in plain Kotlin |
| `junit:junit` | Tests in Android projects |
| `io.mockk:mockk` | Stand-ins for other classes in tests |

## Coroutines

This is a whole `build.gradle.kts` for a program in the terminal:

```kotlin
plugins {
    kotlin("jvm") version "2.3.0"
    kotlin("plugin.serialization") version "2.3.0"
    application
}

repositories {
    mavenCentral()
}

dependencies {
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:1.11.0")
    implementation("org.jetbrains.kotlinx:kotlinx-serialization-json:1.9.0")
    testImplementation(kotlin("test"))
}

application {
    mainClass = "MainKt"
}

tasks.test {
    useJUnitPlatform()
}
```

Put this in `src/main/kotlin/Main.kt` and run `./gradlew run`:

```kotlin
import kotlinx.coroutines.async
import kotlinx.coroutines.delay
import kotlinx.coroutines.runBlocking

suspend fun load(name: String): String {
    delay(500)
    return "$name is loaded"
}

fun main() = runBlocking {
    val basil = async { load("Basil") }
    val mint = async { load("Mint") }
    println(basil.await())
    println(mint.await())
}
```

`delay` stands in for something slow. Both start at once, so this takes half a second and not a whole one.

**Not like this:** `runBlocking` in an Android screen. It freezes the app. Use `viewModelScope.launch`.

## JSON

This needs the `plugin.serialization` line and the `kotlinx-serialization-json` line above.

```kotlin
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json

@Serializable
data class Plant(val name: String, val days: Int = 2)

fun main() {
    val plants = Json.decodeFromString<List<Plant>>("""[{"name": "Basil"}, {"name": "Mint", "days": 3}]""")
    for (plant in plants) println("${plant.name}: every ${plant.days} days")
    println(Json.encodeToString(plants[1]))
}
```

You see:

```
Basil: every 2 days
Mint: every 3 days
{"name":"Mint","days":3}
```

A value with `= 2` may be missing in the JSON. If `name` is missing, you get an error.

## Navigation in Compose

This is Android code. `PlantApp()` goes inside `setContent { }` in `MainActivity.kt`.

```kotlin
import androidx.compose.foundation.layout.Column
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController

@Composable
fun PlantApp() {
    val screens = rememberNavController()
    NavHost(navController = screens, startDestination = "list") {
        composable("list") {
            Button(onClick = { screens.navigate("plant/Basil") }) { Text("Open Basil") }
        }
        composable("plant/{name}") { entry ->
            Column {
                Text("Plant: ${entry.arguments?.getString("name")}")
                Button(onClick = { screens.popBackStack() }) { Text("Back") }
            }
        }
    }
}
```

## Room

Also Android code. This is the part that describes your data, and Room writes the rest. The Room page on developer.android.com shows the Gradle lines and how to open the database.

```kotlin
import androidx.room.Dao
import androidx.room.Database
import androidx.room.Entity
import androidx.room.Insert
import androidx.room.PrimaryKey
import androidx.room.Query
import androidx.room.RoomDatabase
import kotlinx.coroutines.flow.Flow

@Entity
data class Plant(@PrimaryKey(autoGenerate = true) val id: Int = 0, val name: String)

@Dao
interface PlantDao {
    @Query("SELECT * FROM Plant ORDER BY name")
    fun all(): Flow<List<Plant>>

    @Insert
    suspend fun add(plant: Plant)
}

@Database(entities = [Plant::class], version = 1)
abstract class PlantDatabase : RoomDatabase() {
    abstract fun plants(): PlantDao
}
```

`@Entity` is a table, and `@Dao` lists what you can do with it. `Flow` sends the list again every time it changes, so the screen stays right.

## Before you install

- Check the whole name on the package's own website. Fake packages use names that look almost right.
- Do not write `1.+` as a version. Your app can then change without you knowing.

## Next

- [Build and publish a Kotlin app](../languages/kotlin.md).
