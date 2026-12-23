const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const { listExamples, findExamples, createExample } = require("../lib/examples");

const block = (file, code) => `**\`${file}\`**\n\n\`\`\`sh\n${code}\n\`\`\`\n\n`;

test("each real thing is its own example, and a first guide is one example", () => {
  const files = block("camera/run.sh", "echo hi") + block("camera/lib/photo.sh", "a") + block("files/save.sh", "b");
  const real = findExamples(`# Bash with real things: camera\n\n${files}`, "bash-real-things.md");
  assert.deepEqual(real.map(({ name, files }) => [name, files.map(({ file }) => file)]), [
    ["Bash: camera", ["run.sh", "lib/photo.sh"]],
    ["Bash: files", ["save.sh"]],
  ]);
  const first = findExamples(`# Learn Bash: words\n\n${files}`, "bash.md");
  assert.deepEqual(first.map(({ name, files }) => [name, files.length]), [["Bash: first steps", 3]]);
});

test("every example in the guides can be created and stays inside its folder", async (t) => {
  const parent = await fs.mkdtemp(path.join(os.tmpdir(), "codexandria-"));
  t.after(() => fs.rm(parent, { recursive: true }));
  for (const [index, example] of (await listExamples()).entries()) {
    for (const { file } of example.files) assert.ok(file && !path.isAbsolute(file) && !file.split("/").includes(".."), `${example.name}: ${file}`);
    const folder = await createExample(example, parent, `example-${index}`);
    const made = await fs.readdir(folder, { recursive: true, withFileTypes: true });
    assert.equal(made.filter((entry) => entry.isFile()).length, example.files.length, example.name);
  }
});
