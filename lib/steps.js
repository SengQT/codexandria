const path = require("node:path");

const STEPS = [
  { name: "1. Start", files: ["start-a-project.md", "structure-a-web-app.md", "files/gitignore.md", "files/package-json.md", "use-git.md"] },
  { name: "2. Write it", files: ["how-apis-work.md", "add-a-database.md", "build/login.md", "coding-tips.md"] },
  { name: "3. Check it", files: ["debug-an-error.md", "build/tests.md"] },
  { name: "4. Put it online", files: ["build/put-it-online.md", "build/docker.md", "build/payments.md"] },
  {
    name: "Things to build",
    files: [
      "build/telegram-bot.md",
      "build/telegram-mini-app.md",
      "build/discord-bot.md",
      "build/discord-bot-features.md",
      "build/slack-bot.md",
      "build/real-time-chat.md",
      "build/browser-extension.md",
      "build/vscode-extension.md",
    ],
  },
  {
    name: "Packages",
    files: [
      "packages/npm.md",
      "packages/pip.md",
      "packages/cargo.md",
      "packages/go.md",
      "packages/nuget.md",
      "packages/maven.md",
      "packages/gradle.md",
      "packages/composer.md",
      "packages/gems.md",
      "packages/pub.md",
      "packages/swift.md",
      "packages/cpp.md",
      "packages/css.md",
      "packages/bash-tools.md",
    ],
  },
];
const ORDER = STEPS.flatMap(({ name, files }) => files.map((file) => ({ file, step: name })));

function sortBySteps(docs, guides) {
  const place = (doc) => {
    const file = path.relative(guides, doc.path).split(path.sep).join("/");
    const index = ORDER.findIndex((entry) => entry.file === file);
    if (index >= 0) return { index, step: ORDER[index].step };
    if (file.startsWith("learn/")) return { index: ORDER.length, step: "Learn a language" };
    if (file.startsWith("languages/")) return { index: ORDER.length + 1, step: "Language guides" };
    return { index: ORDER.length + 2, step: "Your documents" };
  };
  return docs
    .map((doc) => ({ doc, ...place(doc) }))
    .sort((a, b) => a.index - b.index)
    .map(({ doc, step }) => ({ ...doc, step }));
}

module.exports = { ORDER, sortBySteps };
