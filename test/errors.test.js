const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { loadFolder } = require("../lib/library");
const { explain } = require("../lib/errors");

const guides = loadFolder(path.join(__dirname, "..", "guides"));
const finds = async (error, message, name, exact = true) => {
  const found = explain(error, await guides);
  const match = found.find((row) => row.message === message && row.doc.name === path.normalize(name));
  assert.ok(match, `${message} in ${JSON.stringify(found.map((row) => row.message))}`);
  assert.equal(match.exact, exact);
  assert.equal(match.section, "if-it-does-not-work");
};
const guide = (table) => ({ title: "Guide", text: `# Guide\n\n## If it does not work\n\n| You see | Try |\n|---|---|\n${table}\n\n## Next\n` });
const messages = (error, table) => explain(error, [guide(table)]).map((found) => found.message);

const NODE = `node:internal/modules/cjs/loader:1607
  throw err;
  ^

Error: Cannot find module './helper'
Require stack:
- /home/you/shop/a.js
    at Module._resolveFilename (node:internal/modules/cjs/loader:1603:15)
    at require (node:internal/modules/helpers:332:16)
    at Object.<anonymous> (/home/you/shop/a.js:1:1) {
  code: 'MODULE_NOT_FOUND',
  requireStack: [ '/home/you/shop/a.js' ]
}

Node.js v26.15.1`;

const PYTHON = `Traceback (most recent call last):
  File "/home/you/shop/a.py", line 1, in <module>
    import requestz
ModuleNotFoundError: No module named 'requestz'`;

const GO = `panic: listen tcp 127.0.0.1:38897: bind: address already in use

goroutine 1 [running]:
main.main()
	/home/you/shop/main.go:3 +0x68
exit status 2`;

const RUST = `error[E0382]: borrow of moved value: \`s\`
 --> m.rs:1:57
  |
1 | fn main(){ let s=String::from("a"); let t=s; println!("{s}{t}"); }
  |                -                          -             ^ value borrowed here after move
  |
help: consider cloning the value if the performance cost is acceptable

error: aborting due to 1 previous error

For more information about this error, try \`rustc --explain E0382\`.`;

const GIT = `$ git status
fatal: not a git repository (or any of the parent directories): .git`;

const NPM = `npm error Missing script: "deploy"
npm error
npm error To see a list of scripts, run:
npm error   npm run
npm error A complete log of this run can be found in: /home/you/.npm/_logs/2026-12-23T19_40_56_023Z-debug-0.log`;

test("real errors find their fix", async () => {
  await finds(NODE, "Cannot find module or ModuleNotFoundError", "start-a-project.md");
  await finds(PYTHON, "Cannot find module or ModuleNotFoundError", "start-a-project.md");
  await finds(GO, 'EADDRINUSE or "address already in use"', "start-a-project.md");
  await finds(RUST, "borrow of moved value", "languages/rust.md");
  await finds(GIT, "not a git repository", "use-git.md");
  await finds(NPM, 'Missing script: "dev"', "files/package-json.md", false);
});

test("an error pasted on one line still matches", async () => {
  await finds(PYTHON.replaceAll("\n", " "), "Cannot find module or ModuleNotFoundError", "start-a-project.md");
});

test("unrelated text and errors no guide knows give nothing", async () => {
  assert.deepEqual(explain("The meeting moved to 404 Main Street. Please open the page and find a chair.", await guides), []);
  assert.deepEqual(explain("KettleError: water too cold in /home/you/tea.py:12", await guides), []);
});

test("other names, paths, numbers and quotes are a similar match, not an exact one", () => {
  const table = [
    "| `ReferenceError: totl is not defined` | a |",
    "| `Cannot open 'data/june.csv' on line 12` | b |",
  ].join("\n");
  const found = explain("ReferenceError: cat is not defined\nCannot open \"C:\\my files\\x.txt\" on line 7", [guide(table)]);
  assert.deepEqual(found.map(({ fix, exact }) => [fix, exact]).sort(), [["a", false], ["b", false]]);
  assert.equal(explain("ReferenceError: totl is not defined", [guide(table)])[0].exact, true);
});

test("a similar match is left out when an exact one covers the same words", () => {
  const table = "| `Cannot find module 'vscode'` | a |\n| `Cannot find module` | b |";
  assert.deepEqual(messages("Cannot find module './helper'", table), ["Cannot find module"]);
  assert.deepEqual(messages("Cannot find module 'vscode'", table), ["Cannot find module 'vscode'", "Cannot find module"]);
});

test("signs in quotes are part of the error", () => {
  assert.deepEqual(messages("SyntaxError: Unexpected token '}'", "| `Unexpected token '<'` | a |"), []);
});

test("rows that describe a problem, or are too short, are skipped", () => {
  const table = "| `initData` is empty | a |\n| `404` | b |\n| Uploads disappear | c |";
  assert.deepEqual(messages("initData 404 Uploads disappear", table), []);
});

test("a row for one program needs that program in the text", () => {
  const table = "| `Permission denied` | a |\n| `permission denied` for `docker.sock` | b |";
  assert.deepEqual(messages("bash: ./x.sh: Permission denied", table), ["Permission denied"]);
  assert.deepEqual(messages("permission denied: unix:///var/run/docker.sock", table), ["permission denied for docker.sock", "Permission denied"]);
});

test("list items, a message in the second column and links in a fix are read", () => {
  const text = "# G\n\n## If it does not work\n\n- **\"externally-managed-environment\".** Use `.venv`.\n\n### When the import does not work\n\n| Mistake | Says | Fix |\n|---|---|---|\n| No `export` | `it is not exported here` | `a \\| b`, see [this](#x) |\n";
  const found = explain("error: externally-managed-environment\nit is not exported here", [{ title: "G", text }]);
  assert.deepEqual(found.map(({ fix, section }) => [fix, section]), [
    ["Use .venv.", "if-it-does-not-work"],
    ["a | b, see this", "when-the-import-does-not-work"],
  ]);
});

test("a very long paste stays fast", async () => {
  const docs = await guides;
  for (const part of [`${NODE}\n`, "'a", "TypeError: "]) {
    const text = part.repeat(Math.ceil(1_000_000 / part.length));
    const start = performance.now();
    explain(text, docs);
    assert.ok(performance.now() - start < 3000, JSON.stringify(part.slice(0, 20)));
  }
});
