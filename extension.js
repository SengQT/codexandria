const vscode = require("vscode");
const { LibraryView } = require("./lib/view");
const { startApp, startExample, finishProject } = require("./lib/start");
const { explainError } = require("./lib/explain");

function activate(context) {
  const library = new LibraryView(context.extensionUri, context.globalState);
  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider("codexandria.library", library),
    vscode.commands.registerCommand("codexandria.search", () => library.show()),
    vscode.commands.registerCommand("codexandria.create", () => startApp(context)),
    vscode.commands.registerCommand("codexandria.example", () => startExample(context)),
    vscode.commands.registerCommand("codexandria.explainError", () => explainError(library)),
    vscode.workspace.onDidChangeConfiguration((change) => {
      if (change.affectsConfiguration("codexandria.folders")) library.reload();
    }),
  );
  return finishProject(context);
}

module.exports = { activate };
