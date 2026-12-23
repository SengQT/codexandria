const fs = require("node:fs");
const path = require("node:path");
const vscode = require("vscode");
const { listLanguages, checkName, createApp } = require("./create");
const { listExamples, createExample } = require("./examples");

const NEW_PROJECT = "newProject";

function startApp(context) {
  return startProject(context, "Create an app", "Pick a language", listLanguages, async (language, parent, name) => {
    const folder = await createApp(language.id, parent, name);
    return { folder, guide: path.join(folder, "README.md") };
  });
}

function startExample(context) {
  return startProject(context, "Try an example", "Pick an example, or type a language", listExamples, async (example, parent, name) => ({
    folder: await createExample(example, parent, name),
    guide: example.guide,
  }));
}

async function startProject(context, title, placeHolder, list, create) {
  try {
    const choices = (await list()).map((choice) => ({ choice, label: choice.name }));
    const picked = await vscode.window.showQuickPick(choices, { title: `${title} (1 of 3)`, placeHolder });
    if (!picked) return;
    const name = await vscode.window.showInputBox({
      title: `${title} (2 of 3)`,
      prompt: "A new folder gets this name.",
      placeHolder: "my-app",
      validateInput: checkName,
    });
    if (!name) return;
    const parent = await vscode.window.showOpenDialog({
      title: `${title} (3 of 3): where should the new folder go?`,
      openLabel: "Create here",
      canSelectFiles: false,
      canSelectFolders: true,
    });
    if (!parent) return;
    const { folder, guide } = await create(picked.choice, parent[0].fsPath, name);
    const uri = vscode.Uri.file(folder);
    await context.globalState.update(NEW_PROJECT, { folder: uri.toString(), guide });
    await vscode.commands.executeCommand("vscode.openFolder", uri, { forceReuseWindow: true });
  } catch (error) {
    vscode.window.showErrorMessage(`Could not create the folder: ${error.message}`);
  }
}

async function finishProject(context) {
  const folder = vscode.workspace.workspaceFolders?.[0]?.uri;
  const project = context.globalState.get(NEW_PROJECT);
  if (!folder || project?.folder !== folder.toString()) return;
  await context.globalState.update(NEW_PROJECT, undefined);
  await vscode.commands.executeCommand("markdown.showPreview", vscode.Uri.file(project.guide));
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

module.exports = { startApp, startExample, finishProject };
