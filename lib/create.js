const fs = require("node:fs/promises");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const TEMPLATES = path.join(ROOT, "templates");
const GUIDES = path.join(ROOT, "guides", "languages");

const RESERVED = /^(build|deps|examples|incremental|vendor|con|prn|aux|nul|com[1-9]|lpt[1-9])$/;

async function listLanguages() {
  const languages = [];
  for (const id of await fs.readdir(TEMPLATES)) {
    const guide = await fs.readFile(path.join(GUIDES, `${id}.md`), "utf8");
    languages.push({ id, name: guide.match(/^# (.+?) app structure/)[1] });
  }
  return languages.sort((a, b) => a.name.localeCompare(b.name));
}

function checkName(name) {
  if (RESERVED.test(name)) return "That name is reserved. Pick another one.";
  if (/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(name) && name.length <= 60) return undefined;
  return "Use small letters, numbers and single dashes, and start with a letter. Example: my-app";
}

async function makeFolder(parent, name) {
  const problem = checkName(name);
  if (problem) throw new Error(problem);
  const folder = path.join(parent, name);
  try {
    await fs.mkdir(folder);
  } catch (error) {
    if (error.code === "EEXIST") throw new Error(`${folder} already exists. Pick another name.`);
    throw error;
  }
  return folder;
}

async function createApp(id, parent, name) {
  if (!(await listLanguages()).some((language) => language.id === id)) throw new Error(`No starter app for ${id}`);
  const guide = await fs.readFile(path.join(GUIDES, `${id}.md`), "utf8");
  const table = guide.match(/^## What goes where\n[\s\S]*?(?=^## )/m)?.[0];
  if (!table) throw new Error(`The ${id} guide has no folder table`);
  const folder = await makeFolder(parent, name);
  await copy(path.join(TEMPLATES, id), folder, name);
  await fs.appendFile(path.join(folder, "README.md"), `\n${table.trim()}\n`);
  return folder;
}

async function copy(from, to, name) {
  for (const entry of await fs.readdir(from, { withFileTypes: true })) {
    const source = path.join(from, entry.name);
    const target = path.join(to, entry.name === "_gitignore" ? ".gitignore" : entry.name);
    if (entry.isDirectory()) {
      await fs.mkdir(target);
      await copy(source, target, name);
    } else {
      const text = await fs.readFile(source, "utf8");
      await fs.writeFile(target, text.replaceAll("{{name}}", name), { mode: (await fs.stat(source)).mode });
    }
  }
}

module.exports = { listLanguages, checkName, makeFolder, createApp };
