const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const { listLanguages, checkName, createApp } = require("../lib/create");

test("every starter app has a gitignore, a filled-in name and a guide to its folders", async (t) => {
  const parent = await fs.mkdtemp(path.join(os.tmpdir(), "codexandria-"));
  t.after(() => fs.rm(parent, { recursive: true }));
  for (const { id } of await listLanguages()) {
    const folder = await createApp(id, parent, `my-${id}`);
    const files = await fs.readdir(folder, { recursive: true });
    assert.ok(files.includes(".gitignore"), id);
    assert.ok(!files.includes("_gitignore"), id);
    const readme = await fs.readFile(path.join(folder, "README.md"), "utf8");
    assert.match(readme, new RegExp(`^# my-${id}\\n`));
    assert.match(readme, /## What goes where\n\n\| Name \| Can contain \| Does not belong \|/);
    for (const file of files) {
      const full = path.join(folder, file);
      if ((await fs.stat(full)).isFile()) assert.doesNotMatch(await fs.readFile(full, "utf8"), /\{\{name\}\}/, full);
    }
  }
});

test("every language guide has a title the picker can read", async () => {
  const folder = path.join(__dirname, "..", "guides", "languages");
  for (const file of await fs.readdir(folder)) {
    assert.match(await fs.readFile(path.join(folder, file), "utf8"), /^# .+? app structure/, file);
  }
});

test("an existing folder is never touched", async (t) => {
  const parent = await fs.mkdtemp(path.join(os.tmpdir(), "codexandria-"));
  t.after(() => fs.rm(parent, { recursive: true }));
  await fs.mkdir(path.join(parent, "mine"));
  await assert.rejects(createApp("typescript", parent, "mine"), /already exists/);
  assert.deepEqual(await fs.readdir(path.join(parent, "mine")), []);
});

test("names that are unsafe or invalid are refused", () => {
  for (const name of ["", "../up", "My App", "a/b", "-x", "a--b", ".hidden", "build", "vendor", "con"]) assert.ok(checkName(name), name);
  assert.equal(checkName("my-app2"), undefined);
});
