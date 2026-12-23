const fs = require("node:fs/promises");
const path = require("node:path");

const DOC_TYPES = new Set([".md", ".mdx", ".asc", ".adoc", ".txt"]);
const MAX_BYTES = 1_000_000;
const READ_AT_ONCE = 16; // much faster than one by one, without opening too many files

/**
 * Read every document in a folder and its subfolders.
 * Each one becomes { title, name, path, text }.
 * Throws if the folder itself cannot be read; unreadable things inside it are skipped.
 */
async function loadFolder(root) {
  const files = await findFiles(root);
  const docs = [];
  for (let i = 0; i < files.length; i += READ_AT_ONCE) {
    const batch = await Promise.all(files.slice(i, i + READ_AT_ONCE).map((file) => readDoc(root, file)));
    docs.push(...batch.filter(Boolean));
  }
  return docs;
}

async function findFiles(root) {
  const files = [];
  const folders = [root];
  while (folders.length > 0) {
    const folder = folders.pop();
    let entries;
    try {
      entries = await fs.readdir(folder, { withFileTypes: true });
    } catch (error) {
      if (folder === root) throw error;
      continue;
    }
    for (const entry of entries) {
      const full = path.join(folder, entry.name);
      if (entry.isDirectory()) {
        if (!entry.name.startsWith(".") && entry.name !== "node_modules") folders.push(full);
      } else if (entry.isFile() && DOC_TYPES.has(path.extname(entry.name))) {
        files.push(full);
      }
    }
  }
  return files;
}

async function readDoc(root, file) {
  try {
    if ((await fs.stat(file)).size > MAX_BYTES) return undefined;
    const text = await fs.readFile(file, "utf8");
    return { title: findTitle(text, path.basename(file)), name: path.relative(root, file), path: file, text };
  } catch {
    return undefined; // deleted or not readable: search the rest
  }
}

// "# My title" or "title: My title", otherwise the file name
function findTitle(text, fileName) {
  const match = text.match(/^(?:#|title:)[ \t]+(.+)$/m);
  return match ? match[1].trim().replace(/^(["'])(.*)\1$/, "$2") : fileName;
}

module.exports = { loadFolder };
