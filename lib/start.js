const fs = require("node:fs");
const path = require("node:path");
const vscode = require("vscode");
const { listLanguages, checkName, createApp } = require("./create");

const NEW_APP = "newApp";

async function startApp(context) {
  try {
    const languages = await listLanguages();
    const language = await vscode.window.showQuickPick(
      languages.map(({ id, name }) => ({ id, label: name })),
      { title: "Create an app (1 of 3)", placeHolder: "Pick a language" },
    );
    if (!language) return;
    const name = await vscode.window.showInputBox({
      title: "Create an app (2 of 3)",
      prompt: "Name of the app. A new folder gets this name.",
      placeHolder: "my-app",
      validateInput: checkName,
    });
    if (!name) return;
    const parent = await vscode.window.showOpenDialog({
      title: "Create an app (3 of 3): where should the new folder go?",
      openLabel: "Create here",
      canSelectFiles: false,
      canSelectFolders: true,
    });
    if (!parent) return;
    const folder = vscode.Uri.file(await createApp(language.id, parent[0].fsPath, name));
    await context.globalState.update(NEW_APP, folder.toString());
    await vscode.commands.executeCommand("vscode.openFolder", folder, { forceReuseWindow: true });
  } catch (error) {
    vscode.window.showErrorMessage(`Could not create the app: ${error.message}`);
  }
}

async function finishApp(context) {
  const folder = vscode.workspace.workspaceFolders?.[0]?.uri;
  if (!folder || context.globalState.get(NEW_APP) !== folder.toString()) return;
  await context.globalState.update(NEW_APP, undefined);
  await vscode.commands.executeCommand("markdown.showPreview", vscode.Uri.joinPath(folder, "README.md"));
  const terminal = vscode.window.createTerminal({ cwd: folder });
  terminal.show();
  if (fs.existsSync(path.join(folder.fsPath, "package.json"))) runWhenReady(terminal, "npm install");
}

function runWhenReady(terminal, command) {
  const run = () => {
    clearTimeout(timer);
    listener?.dispose();
    terminal.sendText(command);
  };
  const timer = setTimeout(run, 5000);
  const listener = vscode.window.onDidChangeTerminalShellIntegration?.((change) => {
    if (change.terminal === terminal) run();
  });
}

module.exports = { startApp, finishApp };
