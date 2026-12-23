const path = require("node:path");
const vscode = require("vscode");
const { loadFolder } = require("./library");
const { explain } = require("./errors");

const DEBUG_GUIDE = "Open Debug an error";

async function explainError(library) {
  try {
    const text = selectedText() || (await askForError());
    if (!text) return;
    const found = explain(text, await loadFolder(library.guides));
    const debugGuide = vscode.Uri.file(path.join(library.guides, "debug-an-error.md"));
    const guide = found.length > 0 ? await pickFix(found, debugGuide) : await offerDebugGuide(debugGuide);
    if (!guide) return;
    await vscode.commands.executeCommand("markdown.showPreview", guide);
    await library.markRead(guide.fsPath);
  } catch (error) {
    vscode.window.showErrorMessage(`Could not explain the error: ${error.message}`);
  }
}

function selectedText() {
  const editor = vscode.window.activeTextEditor;
  return editor?.document.getText(editor.selection).trim();
}

function askForError() {
  return vscode.window.showInputBox({ title: "Explain an error", prompt: "Paste the whole error message.", ignoreFocusOut: true });
}

async function pickFix(found, debugGuide) {
  const fixes = found.map(({ message, fix, exact, doc, section }) => ({
    label: message,
    description: exact ? doc.title : `Similar message, other names. ${doc.title}`,
    detail: fix,
    guide: vscode.Uri.file(doc.path).with({ fragment: section }),
  }));
  const none = { label: "None of these fit", detail: DEBUG_GUIDE, guide: debugGuide };
  const picked = await vscode.window.showQuickPick([...fixes, none], { title: "Explain an error", placeHolder: "Pick a fix to open its guide" });
  return picked?.guide;
}

async function offerDebugGuide(debugGuide) {
  const answer = await vscode.window.showInformationMessage("No guide has a fix for this error.", DEBUG_GUIDE);
  return answer && debugGuide;
}

module.exports = { explainError };
