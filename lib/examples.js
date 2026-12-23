const fs = require("node:fs/promises");
const path = require("node:path");
const { makeFolder } = require("./create");

const LEARN = path.join(__dirname, "..", "guides", "learn");
const FILE = /^\*\*`([^`\n]+)`\*\*\n\n```[^\n]*\n([\s\S]*?)^```$/gm;

async function listExamples() {
  const examples = [];
  for (const file of await fs.readdir(LEARN)) {
    const guide = path.join(LEARN, file);
    examples.push(...findExamples(await fs.readFile(guide, "utf8"), file).map((example) => ({ ...example, guide })));
  }
  return examples.sort((a, b) => a.name.localeCompare(b.name));
}

function findExamples(text, guideName) {
  const language = text.match(/^# (?:Learn )?(.+?)(?::| with )/)[1];
  const projects = new Map();
  for (const [, file, code] of text.matchAll(FILE)) {
    const [first, ...rest] = file.split("/");
    const [project, inside] = guideName.endsWith("-real-things.md") ? [first, rest.join("/")] : ["first steps", file];
    if (!projects.has(project)) projects.set(project, []);
    projects.get(project).push({ file: inside, code });
  }
  return [...projects].map(([project, files]) => ({ name: `${language}: ${project}`, files }));
}

async function createExample(example, parent, name) {
  const folder = await makeFolder(parent, name);
  for (const { file, code } of example.files) {
    const target = path.join(folder, file);
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.writeFile(target, code, { mode: code.startsWith("#!") ? 0o755 : 0o644 });
  }
  return folder;
}

module.exports = { listExamples, findExamples, createExample };
