const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const guides = path.join(__dirname, "..", "guides");
const CODE_BLOCK = /^[ \t>]*(`{3,}|~{3,}).*\n[\s\S]*?^[ \t>]*\1[ \t]*$/gm;
const TEXT_PROBLEMS = [
  ["private path", /(?:\/home\/|\/Users\/|[A-Z]:\\Users\\)(?!you\b|bot\b)\w[\w.-]*/g],
  ["TODO", /(?:^|[^\w\s])[ \t]*TODO\b.*|\bTODO[:(].*/gm],
  ["secret", /-----BEGIN [A-Z ]*PRIVATE KEY-----\s+[A-Za-z0-9+/=]{40}/g],
  ["secret", /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/g],
  ["secret", /\b(?:gh[pousr]_|github_pat_|glpat-|npm_|sk-|[sr]k_live_|whsec_|xox[abeoprs]-|xapp-|AIza)[\w-]{20,}/g],
  ["secret", /\b\d{8,10}:[\w-]{35}(?![\w-])/g],
  ["secret", /\b[MNO][\w-]{23,27}\.[\w-]{6}\.[\w-]{27,}/g],
  ["secret", /\beyJ[\w-]{10,}\.eyJ[\w-]{10,}\.[\w-]{20,}/g],
];

function headingIds(text) {
  const seen = new Map();
  return [...text.replace(CODE_BLOCK, "").matchAll(/^ {0,3}#{1,6}[ \t]+(.+?)(?:[ \t]+#+)?[ \t]*$/gm)].map(([, heading]) => {
    const id = heading
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      .toLowerCase()
      .replace(/[^\p{L}\p{M}\p{N}\p{Pc}\s-]/gu, "")
      .replace(/\s/g, "-");
    const repeats = seen.get(id) ?? 0;
    seen.set(id, repeats + 1);
    return repeats ? `${id}-${repeats}` : id;
  });
}

function brokenLinks(file, text) {
  const prose = text.replace(CODE_BLOCK, "").replace(/(`+)(?!`)[^\n]*?[^`]\1(?!`)/g, "");
  return [...prose.matchAll(/\]\(<?([^)\s>]+)/g)]
    .map(([, link]) => link)
    .filter((link) => {
      if (/^[a-z][a-z0-9+.-]*:/i.test(link)) return false;
      const [name, heading] = link.split("#").map(decodeURIComponent);
      const target = name ? path.join(path.dirname(file), name) : file;
      if (!fs.existsSync(target)) return true;
      return heading !== undefined && !headingIds(fs.readFileSync(target, "utf8")).includes(heading.toLowerCase());
    });
}

function findProblems(file) {
  const text = fs.readFileSync(file, "utf8");
  return [
    ...brokenLinks(file, text).map((link) => `broken link: ${link}`),
    ...TEXT_PROBLEMS.flatMap(([name, pattern]) => (text.match(pattern) ?? []).map((found) => `${name}: ${found.trim()}`)),
  ];
}

test("guides have working links and no private paths, TODOs or secrets", () => {
  const files = fs.readdirSync(guides, { recursive: true }).filter((file) => file.endsWith(".md"));
  const problems = files.flatMap((file) => findProblems(path.join(guides, file)).map((problem) => `${file}: ${problem}`));
  assert.deepEqual(problems, []);
});

test("each check finds its mistake in a broken copy", (t) => {
  const copy = fs.mkdtempSync(path.join(os.tmpdir(), "codexandria-"));
  t.after(() => fs.rmSync(copy, { recursive: true }));
  fs.cpSync(guides, copy, { recursive: true });
  const file = path.join(copy, "use-git.md");
  const original = fs.readFileSync(file, "utf8");
  const problemsWith = (addition) => {
    fs.writeFileSync(file, `${original}\n${addition}\n`);
    return findProblems(file);
  };

  const long = "a1B2c3D4".repeat(5);
  const mistakes = {
    "broken link": ["[a](missing.md)", "[a](#missing)", "[`a`](files/gitignore.md#missing)", "## Same\n## Same\n[a](#same-2)"],
    "private path": ["/home/alice/app", "```sh\ncd /Users/alice/app\n```", "C:\\Users\\alice\\app"],
    TODO: ["TODO", "<!-- TODO finish -->", "```js\nrun(); // TODO: test\n```"],
    secret: [
      `-----BEGIN PRIVATE KEY-----\n${long}`,
      `AKIA${"A1B2".repeat(4)}`,
      `ghp_${long}`,
      `12345678:${long.slice(0, 35)}`,
      `M${long.slice(0, 25)}.${long.slice(0, 6)}.${long.slice(0, 27)}`,
      `eyJ${long}.eyJ${long}.${long}`,
    ],
  };
  for (const [name, additions] of Object.entries(mistakes)) {
    for (const addition of additions) {
      const problems = problemsWith(addition);
      assert.equal(problems.length, 1, addition);
      assert.ok(problems[0].startsWith(`${name}: `), problems[0]);
    }
  }

  const fine = ["## Same\n## Same\n[a](#same-1)", "```md\n[a](missing.md)\n```", "`[a](missing.md)`", "[a](https://example.com/missing)", "/home/you/app"];
  for (const addition of fine) assert.deepEqual(problemsWith(addition), [], addition);
});
