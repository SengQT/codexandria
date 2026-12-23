// The steps for lib/search.js, in order.
// When you finish a step, delete its `{ todo: true }, ` so the test protects you from then on.
const test = require("node:test");
const assert = require("node:assert/strict");
const { search, preview } = require("../lib/search");

const git = { title: "Use git", text: "Save your work.\nRun git restore to undo edits." };
const db = { title: "Add a database", text: "Create a table.\nBack it up before you restore it." };
const web = { title: "Structure a web app", text: "Pages go in src/app.\nTrack changes with git." };
const docs = [db, web, git];

const titles = (found) => found.map((doc) => doc.title).sort();

test("step 1: keeps only docs whose text contains the word", { todo: true }, () => {
  assert.deepEqual(titles(search("table", docs)), ["Add a database"]);
});

test("step 2: capital letters do not matter", { todo: true }, () => {
  assert.deepEqual(titles(search("TABLE", docs)), ["Add a database"]);
});

test("step 3: the word can be in the title instead of the text", { todo: true }, () => {
  assert.deepEqual(titles(search("structure", docs)), ["Structure a web app"]);
});

test("step 4: with several words, a doc must contain all of them, in any order", { todo: true }, () => {
  assert.deepEqual(titles(search("  restore   git ", docs)), ["Use git"]);
});

test("step 5: docs with the word in the title come first", { todo: true }, () => {
  assert.deepEqual(search("git", docs).map((doc) => doc.title), ["Use git", "Structure a web app"]);
});

test("step 6: preview shows the first line that contains a searched word", { todo: true }, () => {
  assert.equal(preview("restore", git), "Run git restore to undo edits.");
});
