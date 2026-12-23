const vscode = require("vscode");
const { LibraryView } = require("./lib/view");

function activate(context) {
  const library = new LibraryView(context.extensionUri);
  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider("codexandria.library", library),
    vscode.commands.registerCommand("codexandria.search", () => library.show()),
    vscode.workspace.onDidChangeConfiguration((change) => {
      if (change.affectsConfiguration("codexandria.folders")) library.reload();
    }),
  );
}

module.exports = { activate };
