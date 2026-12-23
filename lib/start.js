const vscode = require("vscode");
const { listLanguages, checkName, createApp } = require("./create");

async function startApp() {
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
    await vscode.commands.executeCommand("markdown.showPreview", vscode.Uri.joinPath(folder, "README.md"));
    const answer = await vscode.window.showInformationMessage(`${name} is ready. Follow its README to start it.`, "Open App");
    if (answer) await vscode.commands.executeCommand("vscode.openFolder", folder, { forceNewWindow: true });
  } catch (error) {
    vscode.window.showErrorMessage(`Could not create the app: ${error.message}`);
  }
}

module.exports = { startApp };
