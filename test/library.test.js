const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const { loadFolder } = require("../lib/library");

test("loads docs from subfolders and skips everything else", async (t) => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "codexandria-"));
  t.after(() => fs.rm(root, { recursive: true }));
  const files = {
    "one.md": "# First guide\nhello",
    "deep/two.mdx": "---\ntitle: \"Second guide\"\n---\nhi",
    "plain.txt": "no title here",
    "photo.png": "x",
    "huge.md": "x".repeat(1_000_001),
    ".git/hidden.md": "# hidden",
    "node_modules/pkg/readme.md": "# package",
  };
  for (const [name, text] of Object.entries(files)) {
    await fs.mkdir(path.dirname(path.join(root, name)), { recursive: true });
    await fs.writeFile(path.join(root, name), text);
  }

  const docs = await loadFolder(root);
  assert.deepEqual(docs.map((doc) => doc.title).sort(), ["First guide", "Second guide", "plain.txt"]);
  const first = docs.find((doc) => doc.title === "First guide");
  assert.deepEqual(first, { title: "First guide", name: "one.md", path: path.join(root, "one.md"), text: files["one.md"] });
});

test("a missing folder is an error the extension can report", async () => {
  await assert.rejects(loadFolder(path.join(os.tmpdir(), "codexandria-does-not-exist")), { code: "ENOENT" });
});
