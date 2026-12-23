const test = require("node:test");
const assert = require("node:assert/strict");
const { search, preview } = require("../lib/search");

const git = { title: "Use git", text: "Save your work.\nRun git restore to undo edits." };
const db = { title: "Add a database", text: "Create a table.\nBack it up before you restore it." };
const web = { title: "Structure a web app", text: "Pages go in src/app.\nTrack changes with git." };
const docs = [db, web, git];

const titles = (found) => found.map((doc) => doc.title).sort();

test("step 1: keeps only docs whose text contains the word", () => {
  assert.deepEqual(titles(search("table", docs)), ["Add a database"]);
});

test("step 2: capital letters do not matter", () => {
  assert.deepEqual(titles(search("TABLE", docs)), ["Add a database"]);
});

test("step 3: the word can be in the title instead of the text", () => {
  assert.deepEqual(titles(search("structure", docs)), ["Structure a web app"]);
});

test("step 4: with several words, a doc must contain all of them, in any order", () => {
  assert.deepEqual(titles(search("  restore   git ", docs)), ["Use git"]);
});

test("step 5: docs with the word in the title come first", () => {
  assert.deepEqual(search("git", docs).map((doc) => doc.title), ["Use git", "Structure a web app"]);
});

test("step 6: preview shows the first line that contains a searched word", () => {
  assert.equal(preview("restore", git), "Run git restore to undo edits.");
});

test("a whole word in the title beats part of a longer word", () => {
  const video = { title: "Digital video", text: "" };
  assert.deepEqual(search("git", [video, git]).map((doc) => doc.title), ["Use git", "Digital video"]);
});

test("preview does not repeat the title line", () => {
  const doc = { title: "Use git", text: "# Use git\n\nSave work with git commit." };
  assert.equal(preview("git", doc), "Save work with git commit.");
});

test("filler words and a question mark do not hide a doc", () => {
  assert.deepEqual(titles(search("How do I back up a table?", docs)), ["Add a database"]);
});

test("a search made only of filler words still works", () => {
  const howTo = { title: "How to", text: "" };
  assert.deepEqual(titles(search("how to", [git, howTo])), ["How to"]);
});

test("a title equal to the search comes first", () => {
  const branches = { title: "Git branches", text: "" };
  const exact = { title: "Git", text: "" };
  assert.deepEqual(search("git", [branches, exact]).map((doc) => doc.title), ["Git", "Git branches"]);
});
