# Java with real things: camera, files and more

Each part here is a small project that works on its own. Read [Learn Java](java.md) first if `package` and `import` are new to you.

| You want | Use | Go to |
|---|---|---|
| Show the camera and take a photo | OpenCV through JavaCPP | [Camera](#camera) |
| Read and write files, and read what the person typed | `java.nio.file.Files` | [Files and arguments](#files-and-arguments) |
| Keep data after the program stops | SQLite | [Saving data](#saving-data) |
| Get data from a web address | `HttpClient` and Gson | [Calling a web API](#calling-a-web-api) |
| A window with a timer | Swing | [A window and a timer](#a-window-and-a-timer) |

You need a JDK, version 17 or newer. The parts with a `pom.xml` also need [Maven](java.md#install-maven).

These programs were run on Linux. The camera program was run with a test video, not with a real camera. Nothing here was tried on Windows or a Mac.

## Camera

Java has no camera code of its own. OpenCV is a well known library for cameras and pictures. The package `opencv-platform` lets Java use it.

**What happens:**

1. The program opens a window and asks OpenCV for camera 0, the first camera.
2. The system decides if the program may use it. Java itself never asks.
3. If the answer is no, or there is no camera, OpenCV cannot open it. The program shows a message.
4. If the answer is yes, the program reads one picture after another and shows each one.
5. **Take photo** saves the last picture in the folder `photos`.
6. Closing the window stops the reading and turns the camera off.

**Who asks for permission:**

| System | What happens | Where to change it |
|---|---|---|
| Mac | The Mac asks once, for the program that started Java, such as Terminal or VS Code | **System Settings > Privacy & Security > Camera** |
| Windows | No question. One switch covers all desktop apps | **Settings > Privacy & security > Camera > Let desktop apps access your camera** |
| Linux | No question. Your user must be allowed to read `/dev/video0` | On many systems, the group `video` |

**Where the files go:**

- `camera/pom.xml`: the packages
- `camera/src/main/java/com/example/camera/Main.java`: only starts the program
- `camera/src/main/java/com/example/camera/device/`: talks to the camera and knows nothing about windows
- `camera/src/main/java/com/example/camera/ui/`: the window and its button

If you change to another camera library later, only `device/` changes.

**`camera/pom.xml`**

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>com.example</groupId>
  <artifactId>camera</artifactId>
  <version>1.0</version>

  <properties>
    <maven.compiler.release>17</maven.compiler.release>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
  </properties>

  <dependencies>
    <dependency>
      <groupId>org.bytedeco</groupId>
      <artifactId>opencv-platform</artifactId>
      <version>4.14.0-1.5.14</version>
    </dependency>
  </dependencies>

  <build>
    <plugins>
      <plugin>
        <groupId>org.codehaus.mojo</groupId>
        <artifactId>exec-maven-plugin</artifactId>
        <version>3.8.0</version>
        <configuration>
          <mainClass>com.example.camera.Main</mainClass>
        </configuration>
      </plugin>
    </plugins>
  </build>
</project>
```

**`camera/src/main/java/com/example/camera/device/CameraReader.java`**

```java
package com.example.camera.device;

import static org.bytedeco.opencv.global.opencv_imgcodecs.imencode;

import org.bytedeco.javacpp.BytePointer;
import org.bytedeco.opencv.opencv_core.Mat;
import org.bytedeco.opencv.opencv_videoio.VideoCapture;

public class CameraReader implements AutoCloseable {
  private final VideoCapture capture;
  private final Mat picture = new Mat();

  public CameraReader(int cameraNumber) {
    this(new VideoCapture(cameraNumber), "camera " + cameraNumber);
  }

  public CameraReader(String videoFile) {
    this(new VideoCapture(videoFile), videoFile);
  }

  private CameraReader(VideoCapture capture, String name) {
    this.capture = capture;
    if (!capture.isOpened()) {
      close();
      throw new IllegalStateException("Could not open " + name);
    }
  }

  public byte[] nextJpeg() {
    if (!capture.read(picture)) {
      return null;
    }
    try (BytePointer jpeg = new BytePointer()) {
      imencode(".jpg", picture, jpeg);
      byte[] bytes = new byte[(int) jpeg.limit()];
      jpeg.get(bytes);
      return bytes;
    }
  }

  @Override
  public void close() {
    capture.release();
    picture.close();
    capture.close();
  }
}
```

**`camera/src/main/java/com/example/camera/ui/CameraWindow.java`**

```java
package com.example.camera.ui;

import com.example.camera.device.CameraReader;
import java.awt.BorderLayout;
import java.awt.event.WindowAdapter;
import java.awt.event.WindowEvent;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.function.Supplier;
import javax.swing.ImageIcon;
import javax.swing.JButton;
import javax.swing.JFrame;
import javax.swing.JLabel;
import javax.swing.JOptionPane;
import javax.swing.SwingUtilities;

public class CameraWindow {
  private final JFrame window = new JFrame("Camera");
  private final JLabel view = new JLabel("Opening the camera...", JLabel.CENTER);
  private final JButton takePhoto = new JButton("Take photo");
  private volatile boolean open = true;
  private byte[] lastJpeg;

  public CameraWindow(Supplier<CameraReader> source) {
    takePhoto.setEnabled(false);
    takePhoto.addActionListener(event -> savePhoto());
    window.add(view, BorderLayout.CENTER);
    window.add(takePhoto, BorderLayout.SOUTH);
    window.setSize(700, 580);
    window.setDefaultCloseOperation(JFrame.DISPOSE_ON_CLOSE);
    window.addWindowListener(new WindowAdapter() {
      @Override
      public void windowClosing(WindowEvent event) {
        open = false;
      }
    });
    window.setVisible(true);
    new Thread(() -> readPictures(source)).start();
  }

  private void readPictures(Supplier<CameraReader> source) {
    try (CameraReader camera = source.get()) {
      while (open) {
        byte[] jpeg = camera.nextJpeg();
        if (jpeg == null) {
          showProblem("No more pictures");
          return;
        }
        SwingUtilities.invokeLater(() -> show(jpeg));
        Thread.sleep(20);
      }
      System.out.println("Camera is off");
    } catch (IllegalStateException | InterruptedException error) {
      showProblem(error.getMessage());
    }
  }

  private void show(byte[] jpeg) {
    lastJpeg = jpeg;
    view.setText(null);
    view.setIcon(new ImageIcon(jpeg));
    takePhoto.setEnabled(true);
  }

  private void savePhoto() {
    try {
      Path folder = Files.createDirectories(Path.of("photos"));
      Path file = folder.resolve("photo-" + System.currentTimeMillis() + ".jpg");
      Files.write(file, lastJpeg);
      System.out.println("Saved " + file);
    } catch (IOException error) {
      showProblem("Could not save the photo: " + error.getMessage());
    }
  }

  private void showProblem(String message) {
    SwingUtilities.invokeLater(() -> JOptionPane.showMessageDialog(window, message));
  }
}
```

**`camera/src/main/java/com/example/camera/Main.java`**

```java
package com.example.camera;

import com.example.camera.device.CameraReader;
import com.example.camera.ui.CameraWindow;
import javax.swing.SwingUtilities;

public class Main {
  public static void main(String[] args) {
    SwingUtilities.invokeLater(() -> {
      if (args.length == 0) {
        new CameraWindow(() -> new CameraReader(0));
      } else {
        new CameraWindow(() -> new CameraReader(args[0]));
      }
    });
  }
}
```

**The important lines:**

- `import com.example.camera.device.CameraReader;` is how the window in `ui/` finds the class in `device/`. It works because `CameraReader` and its methods are `public`.
- `new CameraReader(0)` opens the first camera. Use `1` for the second one.
- `() -> new CameraReader(0)` means "make it later". The window opens the camera in a second thread, so it does not freeze while the camera starts.
- `try (CameraReader camera = ...)` calls `close()` at the end, also after an error. That turns the camera off.
- `SwingUtilities.invokeLater` hands work to the thread that draws the window. Only that thread may touch the window.
- `volatile` lets both threads see a change of `open` at once.

**Run it** in the folder `camera`:

```sh
mvn -q compile exec:java
```

The package holds OpenCV for many systems, so the first download is about 360 MB. To get only yours, add one part. Keep the quotes, because PowerShell needs them:

```sh
mvn -q "-Djavacpp.platform=windows-x86_64" compile exec:java
```

Use `windows-x86_64` for Windows, `macosx-arm64` for a Mac with an Apple chip, `macosx-x86_64` for an Intel Mac, or `linux-x86_64` for Linux.

**Try it without a camera.** Make a test video with `ffmpeg` and give the program its name. It must be in this format, called Motion JPEG:

```sh
ffmpeg -f lavfi -i testsrc=duration=60:size=640x480:rate=30 -c:v mjpeg test.avi
mvn -q compile exec:java "-Dexec.args=test.avi"
```

The video ends with the message `No more pictures`.

**Check that it works:** you see moving pictures. Press **Take photo**. The terminal shows `Saved photos/photo-` and a number. Open that file. Then close the window. The terminal shows:

```text
Camera is off
```

The light next to the camera must go out too.

| You see | Try |
|---|---|
| `Could not open camera 0` | Close other programs that use the camera. Check the permission in the table above. Try number 1 |
| Lines with `VIDEOIO` and `can't open camera by index` | OpenCV writes these in the terminal when there is no camera. The window shows the short message |
| `Could not open test.avi` | Check the name, and that you are in the folder with the video |
| `no jniopenblas_nolapack in java.library.path` | The name after `javacpp.platform` does not fit your computer |
| `WARNING: A restricted method in java.lang.System has been called` | Newer Java versions say this for libraries like OpenCV. The program still runs. A later Java version will need the option `--enable-native-access=ALL-UNNAMED` |

Tell people when you save their picture, and do not send it anywhere without asking.

## Files and arguments

This program keeps small notes as text files. You tell it what to do with words after its name. Those words are called arguments.

No system asks for permission in a normal folder. If you may not write there, you get an `AccessDeniedException`. On a Mac, folders such as Documents and Desktop can show a question first.

One file is enough here. In a bigger project it goes in `src/main/java/com/example/app/storage/`, away from the windows.

**`files/Notes.java`**

```java
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.NoSuchFileException;
import java.nio.file.Path;
import java.util.stream.Stream;

public class Notes {
  static final Path FOLDER = Path.of("my-notes");

  static Path fileFor(String name) {
    if (!name.matches("[a-z0-9-]{1,40}")) {
      throw new IllegalArgumentException("Use 1 to 40 small letters, numbers or - in the name");
    }
    return FOLDER.resolve(name + ".txt");
  }

  static void run(String[] args) throws IOException {
    if (args.length == 3 && args[0].equals("add")) {
      Files.createDirectories(FOLDER);
      Path file = fileFor(args[1]);
      String old = Files.exists(file) ? Files.readString(file) : "";
      Files.writeString(file, old + args[2] + "\n");
      System.out.println("Saved in " + file);
    } else if (args.length == 2 && args[0].equals("read")) {
      System.out.print(Files.readString(fileFor(args[1])));
    } else if (args.length == 1 && args[0].equals("list") && Files.exists(FOLDER)) {
      try (Stream<Path> files = Files.list(FOLDER)) {
        files.sorted().forEach(file -> System.out.println(file.getFileName()));
      }
    } else {
      System.out.println("Use: add <name> <text>, read <name>, or list");
    }
  }

  public static void main(String[] args) {
    try {
      run(args);
    } catch (NoSuchFileException error) {
      System.out.println("There is no " + error.getFile());
    } catch (IOException | IllegalArgumentException error) {
      System.out.println("Not possible: " + error.getMessage());
    }
  }
}
```

Run it in the folder `files`:

```sh
java Notes.java add shopping "Buy milk"
java Notes.java add shopping "Buy bread"
java Notes.java read shopping
java Notes.java list
java Notes.java read ideas
java Notes.java read ../secret
```

```text
Saved in my-notes/shopping.txt
Saved in my-notes/shopping.txt
Buy milk
Buy bread
shopping.txt
There is no my-notes/ideas.txt
Not possible: Use 1 to 40 small letters, numbers or - in the name
```

- `args` holds the words you typed. `args[0]` is the first one.
- `Path.of("my-notes")` is a folder inside the folder you are in now. `resolve` adds a name to it, with the right `/` or `\` for your system.
- `readString` and `writeString` use UTF-8, so letters such as é and 你 work. `writeString` replaces the whole file, so the program reads the old text first.
- `fileFor` checks the name. Without it, `../secret` would open a file outside the folder.

**Check it:** open `my-notes/shopping.txt` in your editor. **Undo it:** delete the folder `my-notes`.

## Saving data

For many things that you want to search or change, use a database. SQLite keeps a whole database in one file. There is no server and no permission question.

- `saving/src/main/java/com/example/books/storage/`: the only place with SQL, the language of databases
- `saving/src/main/java/com/example/books/Main.java`: reads what you typed and shows the answer

**`saving/pom.xml`**

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>com.example</groupId>
  <artifactId>books</artifactId>
  <version>1.0</version>

  <properties>
    <maven.compiler.release>17</maven.compiler.release>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
  </properties>

  <dependencies>
    <dependency>
      <groupId>org.xerial</groupId>
      <artifactId>sqlite-jdbc</artifactId>
      <version>3.55.0.0</version>
    </dependency>
  </dependencies>

  <build>
    <plugins>
      <plugin>
        <groupId>org.codehaus.mojo</groupId>
        <artifactId>exec-maven-plugin</artifactId>
        <version>3.8.0</version>
        <configuration>
          <mainClass>com.example.books.Main</mainClass>
        </configuration>
      </plugin>
    </plugins>
  </build>
</project>
```

**`saving/src/main/java/com/example/books/storage/BookStore.java`**

```java
package com.example.books.storage;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;

public class BookStore implements AutoCloseable {
  private final Connection database;

  public BookStore(String file) throws SQLException {
    database = DriverManager.getConnection("jdbc:sqlite:" + file);
    try (Statement statement = database.createStatement()) {
      statement.execute("CREATE TABLE IF NOT EXISTS books (id INTEGER PRIMARY KEY, title TEXT NOT NULL)");
    }
  }

  public void add(String title) throws SQLException {
    try (PreparedStatement statement = database.prepareStatement("INSERT INTO books (title) VALUES (?)")) {
      statement.setString(1, title);
      statement.executeUpdate();
    }
  }

  public List<String> titles() throws SQLException {
    List<String> titles = new ArrayList<>();
    try (Statement statement = database.createStatement();
        ResultSet rows = statement.executeQuery("SELECT title FROM books ORDER BY id")) {
      while (rows.next()) {
        titles.add(rows.getString("title"));
      }
    }
    return titles;
  }

  @Override
  public void close() throws SQLException {
    database.close();
  }
}
```

**`saving/src/main/java/com/example/books/Main.java`**

```java
package com.example.books;

import com.example.books.storage.BookStore;
import java.sql.SQLException;

public class Main {
  public static void main(String[] args) {
    try (BookStore books = new BookStore("books.db")) {
      if (args.length > 0) {
        books.add(String.join(" ", args));
      }
      System.out.println(books.titles());
    } catch (SQLException error) {
      System.out.println("The database did not work: " + error.getMessage());
    }
  }
}
```

Run it twice in the folder `saving`, then once without a title:

```sh
mvn -q compile exec:java "-Dexec.args=The Hobbit"
mvn -q compile exec:java "-Dexec.args=Dune"
mvn -q compile exec:java
```

```text
[The Hobbit]
[The Hobbit, Dune]
[The Hobbit, Dune]
```

- The `?` keeps the title apart from the SQL. Never put text from a person into SQL with `+`. A title with `'` in it, such as `Charlotte's Web`, would break it, and a bad person could read or change your data.
- `getString("title")` reads one column of the row you are at.
- `try ( ... )` closes the database, also after an error.

**Check it:** the last run adds nothing and still shows both books. **Start again:** delete `books.db`. Add it to `.gitignore`.

## Calling a web API

This program asks Open-Meteo for the weather at a place. It needs no key. Read its terms before you use it in something you sell.

1. The program sends a request with the place in the address.
2. The server answers with a status number and JSON, which is text with names and values.
3. Gson turns the JSON into Java objects.

There is no permission question for the internet, but a firewall can block it.

- `weather/src/main/java/com/example/weather/api/`: the call and the types of the answer
- `weather/src/main/java/com/example/weather/Main.java`: reads the place and shows the weather

**`weather/pom.xml`**

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>com.example</groupId>
  <artifactId>weather</artifactId>
  <version>1.0</version>

  <properties>
    <maven.compiler.release>17</maven.compiler.release>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
  </properties>

  <dependencies>
    <dependency>
      <groupId>com.google.code.gson</groupId>
      <artifactId>gson</artifactId>
      <version>2.15.0</version>
    </dependency>
  </dependencies>

  <build>
    <plugins>
      <plugin>
        <groupId>org.codehaus.mojo</groupId>
        <artifactId>exec-maven-plugin</artifactId>
        <version>3.8.0</version>
        <configuration>
          <mainClass>com.example.weather.Main</mainClass>
        </configuration>
      </plugin>
    </plugins>
  </build>
</project>
```

**`weather/src/main/java/com/example/weather/api/Weather.java`**

```java
package com.example.weather.api;

public record Weather(double temperature_2m, double wind_speed_10m) {}
```

**`weather/src/main/java/com/example/weather/api/WeatherClient.java`**

```java
package com.example.weather.api;

import com.google.gson.Gson;
import com.google.gson.JsonParseException;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

public class WeatherClient {
  private record Answer(Weather current) {}

  private final HttpClient client =
      HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();

  public Weather at(double latitude, double longitude) throws IOException, InterruptedException {
    URI address = URI.create("https://api.open-meteo.com/v1/forecast?latitude=" + latitude
        + "&longitude=" + longitude + "&current=temperature_2m,wind_speed_10m");
    HttpRequest request = HttpRequest.newBuilder(address).timeout(Duration.ofSeconds(10)).build();
    HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
    if (response.statusCode() != 200) {
      throw new IOException("the server answered " + response.statusCode());
    }
    try {
      Answer answer = new Gson().fromJson(response.body(), Answer.class);
      if (answer == null || answer.current() == null) {
        throw new IOException("the answer has no weather in it");
      }
      return answer.current();
    } catch (JsonParseException error) {
      throw new IOException("the answer is not the JSON we expected", error);
    }
  }
}
```

**`weather/src/main/java/com/example/weather/Main.java`**

```java
package com.example.weather;

import com.example.weather.api.Weather;
import com.example.weather.api.WeatherClient;
import java.io.IOException;

public class Main {
  public static void main(String[] args) throws InterruptedException {
    try {
      Weather weather = new WeatherClient().at(Double.parseDouble(args[0]), Double.parseDouble(args[1]));
      System.out.println(weather.temperature_2m() + " °C, wind " + weather.wind_speed_10m() + " km/h");
    } catch (ArrayIndexOutOfBoundsException | NumberFormatException error) {
      System.out.println("Give two numbers, such as 52.52 13.41");
    } catch (IOException error) {
      System.out.println("Could not get the weather: " + error.getMessage());
    }
  }
}
```

Run it in the folder `weather`. The numbers are the latitude and longitude of Berlin:

```sh
mvn -q compile exec:java "-Dexec.args=52.52 13.41"
```

```text
4.5 °C, wind 9.5 km/h
```

Your numbers differ, because the weather does. Now try a place that does not exist, `"-Dexec.args=99 13.41"`:

```text
Could not get the weather: the server answered 400
```

- The names in the record are the same as in the JSON. That is how Gson knows where each value goes.
- Without a `timeout`, a slow server can make your program wait forever.
- `send` does not fail on 400 or 500, so check `statusCode()` yourself.
- Never write a secret key in the code. Read it with `System.getenv("WEATHER_KEY")`.

**Check it:** open the same address in a browser and compare the numbers.

## A window and a timer

Swing comes with Java and works on Windows, Mac and Linux. This window counts down minutes for tea. In a bigger project, windows go in a folder such as `ui/`.

**`window/TeaTimer.java`**

```java
import java.awt.FlowLayout;
import java.time.Duration;
import java.time.Instant;
import javax.swing.JButton;
import javax.swing.JFrame;
import javax.swing.JLabel;
import javax.swing.JTextField;
import javax.swing.SwingUtilities;
import javax.swing.Timer;

public class TeaTimer {
  private final JTextField minutes = new JTextField("3", 4);
  private final JLabel status = new JLabel("Ready");
  private final Timer timer = new Timer(200, event -> showTimeLeft());
  private Instant end;

  TeaTimer() {
    JLabel label = new JLabel("Minutes:");
    label.setLabelFor(minutes);
    JButton start = new JButton("Start");
    start.addActionListener(event -> start());

    JFrame window = new JFrame("Tea timer");
    window.setLayout(new FlowLayout());
    window.add(label);
    window.add(minutes);
    window.add(start);
    window.add(status);
    window.getRootPane().setDefaultButton(start);
    window.setSize(420, 100);
    window.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
    window.setVisible(true);
  }

  private void start() {
    timer.stop();
    try {
      int count = Integer.parseInt(minutes.getText().strip());
      if (count < 1 || count > 60) {
        status.setText("Use 1 to 60");
        return;
      }
      end = Instant.now().plus(Duration.ofMinutes(count));
      timer.start();
    } catch (NumberFormatException error) {
      status.setText("Write a whole number");
    }
  }

  private void showTimeLeft() {
    Duration left = Duration.between(Instant.now(), end);
    if (left.isNegative()) {
      timer.stop();
      status.setText("Tea is ready");
    } else {
      status.setText(String.format("%d:%02d", left.toMinutes(), left.toSecondsPart()));
    }
  }

  public static void main(String[] args) {
    SwingUtilities.invokeLater(TeaTimer::new);
  }
}
```

```sh
java window/TeaTimer.java
```

- `addActionListener` says what happens after a click. `event -> start()` runs the method `start`.
- `Timer(200, ...)` runs the code every 200 milliseconds. It compares with the clock each time, so it stays right even when the computer is busy.
- Never use `Thread.sleep` in a click. The window cannot draw or react until it ends.
- `EXIT_ON_CLOSE` stops the program when you close the window.

**Check it:** write `1`, press Enter and wait for `Tea is ready`. Write `abc` and you see `Write a whole number`.

The program must stay open for the timer to work. For something that must run every day, let the system start your program: Task Scheduler on Windows, `cron` or a systemd timer on Linux, `launchd` on a Mac.

| You see | Try |
|---|---|
| `HeadlessException` | This computer or terminal has no screen, such as a server or a container |
| The window freezes | Slow work runs in the click. Move it to a thread, as in [Camera](#camera) |

## Next

- [Learn Java: types, functions, packages and imports](java.md)
- [Java app structure, stack and publishing](../languages/java.md)
