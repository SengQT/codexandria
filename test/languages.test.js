const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const { relatedTo } = require("../lib/languages");

const guides = path.resolve("guides");
const guide = (...name) => ({ title: "Guide", name: path.join(...name), path: path.join(guides, ...name) });
const note = (title, name) => ({ title, name, path: path.resolve("notes", name) });

test("a picked language hides the guides of other languages and keeps the general ones", () => {
  const related = relatedTo("python", guides);
  assert.equal(related(guide("languages", "python.md")), true);
  assert.equal(related(guide("languages", "java.md")), false);
  assert.equal(related(guide("files", "package-json.md")), false);
  assert.equal(related(guide("use-git.md")), true);
});

test("every language shows exactly one packages guide", () => {
  const packages = fs.readdirSync(path.join(__dirname, "..", "guides", "packages"));
  for (const file of fs.readdirSync(path.join(__dirname, "..", "guides", "languages"))) {
    const id = path.basename(file, ".md");
    assert.equal(packages.filter((name) => relatedTo(id, guides)(guide("packages", name))).length, 1, id);
  }
});

test("every language guide has its own filter", () => {
  for (const file of fs.readdirSync(path.join(__dirname, "..", "guides", "languages"))) {
    const id = path.basename(file, ".md");
    assert.equal(relatedTo(id, guides)(note("undefined", "undefined.md")), false, id);
  }
});

test("your own docs show when the title or path names the language as a whole word", () => {
  assert.equal(relatedTo("java", guides)(note("Java streams", "a.md")), true);
  assert.equal(relatedTo("java", guides)(note("JavaScript arrays", "a.md")), false);
  assert.equal(relatedTo("typescript", guides)(note("Arrays", "web/javascript/array.md")), true);
  assert.equal(relatedTo("cpp", guides)(note("Learn C++", "a.md")), true);
  assert.equal(relatedTo("go", guides)(note("Go to definition", "a.md")), false);
});
