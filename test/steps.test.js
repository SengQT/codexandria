const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { ORDER, sortBySteps } = require("../lib/steps");

const guides = path.join(__dirname, "..", "guides");

test("every guide has a place in the steps", () => {
  const files = fs
    .readdirSync(guides, { recursive: true })
    .map((file) => file.split(path.sep).join("/"))
    .filter((file) => file.endsWith(".md") && !/^(languages|learn)\//.test(file));
  assert.deepEqual(ORDER.map((entry) => entry.file).sort(), files.sort());
});

test("guides come in step order, then languages, then your own documents", () => {
  const docs = [path.resolve("notes.md"), ...["languages/go.md", "build/docker.md", "start-a-project.md"].map((file) => path.join(guides, file))];
  const sorted = sortBySteps(docs.map((file) => ({ path: file })), guides);
  assert.deepEqual(sorted.map((doc) => path.basename(doc.path)), ["start-a-project.md", "docker.md", "go.md", "notes.md"]);
  assert.deepEqual(sorted.map((doc) => doc.step), ["1. Start", "4. Put it online", "Language guides", "Your documents"]);
});
