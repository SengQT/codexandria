const os = require("node:os");
const path = require("node:path");
const vscode = require("vscode");
const { loadFolder } = require("./lib/library");
const { search, preview } = require("./lib/search");

const MAX_RESULTS = 200;

// VS Code calls this the first time the command runs.
function activate(context) {
  const guides = path.join(context.extensionPath, "guides");
  context.subscriptions.push(
    vscode.commands.registerCommand("codexandria.search", () => searchLibrary(guides)),
  );
}

async function searchLibrary(guides) {
  const query = await vscode.window.showInputBox({
    title: "Codexandria",
    prompt: "What do you want to build or look up?",
    placeHolder: "git restore",
  });
  if (!query?.trim()) return;

  const docs = await vscode.window.withProgress(
    { location: vscode.ProgressLocation.Notification, title: "Searching the library..." },
    () => loadLibrary([guides, ...userFolders()]),
  );

  const found = search(query, docs);
  if (found.length === 0) {
    vscode.window.showInformationMessage(`Nothing in the library matches "${query}".`);
    return;
  }

  const items = found.slice(0, MAX_RESULTS).map((doc) => ({
    label: doc.title,
    description: doc.name,
    detail: preview(query, doc),
    doc,
  }));
  const picked = await vscode.window.showQuickPick(items, {
    title: found.length > MAX_RESULTS
      ? `First ${MAX_RESULTS} of ${found.length} results for "${query}"`
      : `Results for "${query}"`,
    matchOnDescription: true,
    matchOnDetail: true,
  });
  if (picked) await openDoc(picked.doc);
}

function userFolders() {
  return vscode.workspace.getConfiguration("codexandria").get("folders", [])
    .map((folder) => folder.replace(/^~(?=$|[\\/])/, os.homedir()));
}

// shortcut: re-reads every file on each search, so new notes always show up; cache it if big folders feel slow
async function loadLibrary(folders) {
  const docs = [];
  for (const folder of folders) {
    try {
      if (!path.isAbsolute(folder)) throw new Error("use a full path");
      docs.push(...await loadFolder(folder));
    } catch (error) {
      vscode.window.showWarningMessage(`Codexandria could not read "${folder}": ${error.message}`);
    }
  }
  return docs;
}

async function openDoc(doc) {
  const uri = vscode.Uri.file(doc.path);
  if (doc.path.endsWith(".md")) await vscode.commands.executeCommand("markdown.showPreview", uri);
  else await vscode.window.showTextDocument(uri);
}

module.exports = { activate };
