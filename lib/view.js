const os = require("node:os");
const path = require("node:path");
const vscode = require("vscode");
const { loadFolder } = require("./library");
const { search, preview } = require("./search");

const MAX_RESULTS = 100;

class LibraryView {
  constructor(extensionUri) {
    this.extensionUri = extensionUri;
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
    if (message.type === "ready") return this.reload();
    if (message.type === "search") return this.search(message.query);
    if (message.type === "open") return this.open(message.path);
  }

  async reload() {
    const load = ++this.loads;
    const { docs, problems } = await loadLibrary(path.join(this.extensionUri.fsPath, "guides"));
    if (load !== this.loads) return;
    this.docs = docs;
    this.send({ type: "library", status: `${docs.length.toLocaleString("en")} documents, all offline`, problems });
  }

  search(query) {
    try {
      const found = search(query, this.docs);
      this.send({
        type: "results",
        query,
        total: found.length,
        found: found.slice(0, MAX_RESULTS).map((doc) => ({
          title: doc.title,
          file: doc.name,
          path: doc.path,
          preview: preview(query, doc),
        })),
      });
    } catch (error) {
      console.error(error);
      this.send({ type: "error", query, message: `The search broke: ${error.message}` });
    }
  }

  async open(file) {
    if (!this.docs.some((doc) => doc.path === file)) return;
    const uri = vscode.Uri.file(file);
    if (file.endsWith(".md")) await vscode.commands.executeCommand("markdown.showPreview", uri);
    else await vscode.window.showTextDocument(uri);
  }

  send(message) {
    this.view?.webview.postMessage(message);
  }
}

async function loadLibrary(guides) {
  const docs = [];
  const problems = [];
  const extra = vscode.workspace.getConfiguration("codexandria").get("folders", []);
  for (const folder of [guides, ...extra]) {
    try {
      const full = folder.replace(/^~(?=$|[\\/])/, os.homedir());
      if (!path.isAbsolute(full)) throw new Error("use a full path");
      for (const doc of await loadFolder(full)) docs.push(doc);
    } catch (error) {
      const reason = error.code === "ENOENT" ? "folder not found" : error.message;
      problems.push(`Could not read ${folder}: ${reason}`);
    }
  }
  return { docs, problems };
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
    <form role="search">
      <input id="query" type="search" aria-label="Search the library" placeholder="What do you want to build?" autocomplete="off" spellcheck="false">
    </form>
    <p id="status" role="status">Opening the library...</p>
    <p id="problems" role="alert"></p>
    <ol id="results" role="list" aria-label="Results"></ol>
  </main>
  <script src="${file("search.js")}"></script>
</body>
</html>`;
}

module.exports = { LibraryView };
