const os = require("node:os");
const path = require("node:path");
const vscode = require("vscode");
const { loadFolder } = require("./library");
const { search, preview } = require("./search");
const { relatedTo, tipsFor } = require("./languages");
const { sortBySteps } = require("./steps");

const MAX_SHOWN_CHARS = 300;
const READ = "readGuides";

class LibraryView {
  constructor(extensionUri, state) {
    this.extensionUri = extensionUri;
    this.guides = path.join(extensionUri.fsPath, "guides");
    this.state = state;
    this.docs = [];
    this.loads = 0;
  }

  resolveWebviewView(view) {
    this.view = view;
    const media = vscode.Uri.joinPath(this.extensionUri, "media");
    view.webview.options = { enableScripts: true, localResourceRoots: [media] };
    view.webview.onDidReceiveMessage((message) => this.receive(message));
    view.webview.html = pageHtml(view.webview, media);
  }

  async show() {
    await vscode.commands.executeCommand("codexandria.library.focus");
    this.send({ type: "focus" });
  }

  receive(message) {
    if (message.type === "ready") {
      if (this.library) this.send(this.library);
      return this.reload();
    }
    if (message.type === "search") return this.search(message.query, message.limit, message.language);
    if (message.type === "create") return vscode.commands.executeCommand("codexandria.create");
    if (message.type === "example") return vscode.commands.executeCommand("codexandria.example");
    if (message.type === "open") return this.open(message.path);
  }

  async reload() {
    const load = ++this.loads;
    const { guides } = this;
    const { docs, problems } = await loadLibrary(guides);
    if (load !== this.loads) return;
    this.docs = sortBySteps(docs, guides);
    this.library = {
      type: "library",
      status: `${docs.length.toLocaleString("en")} documents, all offline`,
      problems,
      tips: findTips(docs, path.join(guides, "coding-tips.md")),
      tipsPath: path.join(guides, "coding-tips.md"),
      languages: findLanguages(docs, path.join(guides, "languages")),
    };
    this.send(this.library);
  }

  search(query, limit, language) {
    try {
      const read = this.state.get(READ, []);
      const docs = language ? this.docs.filter(relatedTo(language, this.guides)) : this.docs;
      const found = search(query, docs);
      this.send({
        type: "results",
        query,
        language,
        total: found.length,
        found: found.slice(0, limit).map((doc) => ({
          title: doc.title.slice(0, MAX_SHOWN_CHARS),
          file: this.isGuide(doc.path) ? "" : doc.name,
          step: doc.step,
          path: doc.path,
          read: read.includes(this.guideName(doc.path)),
          preview: preview(query, doc).slice(0, MAX_SHOWN_CHARS),
        })),
      });
    } catch (error) {
      console.error(error);
      this.send({ type: "error", query, language, message: `The search broke: ${error.message}` });
    }
  }

  async open(file) {
    if (!this.docs.some((doc) => doc.path === file)) return;
    const uri = vscode.Uri.file(file);
    try {
      await vscode.workspace.fs.stat(uri);
      if (file.endsWith(".md")) await vscode.commands.executeCommand("markdown.showPreview", uri);
      else await vscode.window.showTextDocument(uri);
      await this.markRead(file);
    } catch (error) {
      vscode.window.showErrorMessage(`Could not open ${path.basename(file)}: ${error.message}`);
    }
  }

  guideName(file) {
    return path.relative(this.guides, file).split(path.sep).join("/");
  }

  isGuide(file) {
    const name = this.guideName(file);
    return !name.startsWith("..") && !path.isAbsolute(name);
  }

  async markRead(file) {
    if (!this.isGuide(file)) return;
    const name = this.guideName(file);
    await this.state.update(READ, [...new Set([...this.state.get(READ, []), name])]);
    this.send({ type: "read", path: file });
  }

  send(message) {
    this.view?.webview.postMessage(message);
  }
}

function findTips(docs, file) {
  const text = docs.find((doc) => doc.path === file)?.text ?? "";
  return [...text.matchAll(/^## (.+)$/gm)].map((match) => match[1]);
}

function findLanguages(docs, folder) {
  return docs
    .filter((doc) => path.dirname(doc.path) === folder)
    .map((doc) => {
      const id = path.basename(doc.path, ".md");
      const name = doc.title.split(" app structure")[0];
      return { id, name, path: doc.path, tips: tipsFor(id, name) };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

async function loadLibrary(guides) {
  const docs = new Map();
  const problems = [];
  const setting = vscode.workspace.getConfiguration("codexandria").get("folders", []);
  const extra = Array.isArray(setting) ? setting : [];
  if (extra !== setting) problems.push("The codexandria.folders setting must be a list of folders");
  for (const folder of [guides, ...extra]) {
    try {
      const full = folder.replace(/^~(?=$|[\\/])/, os.homedir());
      if (!path.isAbsolute(full)) throw new Error("use a full path");
      for (const doc of await loadFolder(full)) docs.set(doc.path, doc);
    } catch (error) {
      const reason = error.code === "ENOENT" ? "folder not found" : error.message;
      problems.push(`Could not read ${folder}: ${reason}`);
    }
  }
  return { docs: [...docs.values()], problems };
}

function pageHtml(webview, media) {
  const file = (name) => webview.asWebviewUri(vscode.Uri.joinPath(media, name));
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src ${webview.cspSource}; style-src ${webview.cspSource}; script-src ${webview.cspSource};">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="${file("search.css")}">
  <title>Codexandria</title>
</head>
<body>
  <main>
    <header><img src="${file("icon.png")}" alt=""><h1>Codexandria</h1></header>
    <div id="top">
      <details id="picker">
        <summary id="picked">Pick a language</summary>
        <button id="all" type="button" hidden>Show all languages</button>
        <ul id="languages" role="list"></ul>
      </details>
      <form role="search">
        <input id="query" type="search" aria-label="Search the library" placeholder="What do you want to build?" autocomplete="off" spellcheck="false">
      </form>
    </div>
    <p id="status" role="status">Opening the library...</p>
    <button id="tip" type="button" hidden></button>
    <p id="problems" role="alert"></p>
    <ol id="results" role="list" aria-label="Documents"></ol>
    <button id="more" type="button" hidden>Show more</button>
    <div id="bottom">
      <button id="create" type="button">Create an app</button>
      <button id="example" type="button">Try an example</button>
    </div>
  </main>
  <script src="${file("search.js")}"></script>
</body>
</html>`;
}

module.exports = { LibraryView };
