const path = require("node:path");

const JAVASCRIPT = "javascript|js|node|nodejs|npm|react|nextjs";
const WORDS = {
  bash: "bash|shell|posix|zsh",
  cpp: "c\\+\\+|cpp|cmake",
  csharp: "c#|csharp|dotnet|\\.net",
  dart: "dart|flutter",
  go: "golang",
  "html-css": "html|css|svg|aria|accessibility",
  java: "java|maven|gradle|spring",
  javascript: JAVASCRIPT,
  kotlin: "kotlin|android|gradle",
  php: "php|laravel|composer",
  python: "python|pip|flask|django",
  ruby: "ruby|rails|gem",
  rust: "rust|cargo",
  swift: "swift|swiftui|xcode|ios",
  typescript: `typescript|ts|${JAVASCRIPT}`,
};
const ONLY_FOR = {
  "structure-a-web-app.md": ["typescript", "javascript"],
  [path.join("files", "package-json.md")]: ["typescript", "javascript"],
};
const TIPS = { typescript: ["TypeScript", "JavaScript"], bash: ["Bash"] };

function relatedTo(id, guides) {
  const words = new RegExp(`(?<![\\p{L}\\p{N}])(?:${WORDS[id]})(?![\\p{L}\\p{N}+#])`, "iu");
  return (doc) => {
    const inside = path.relative(guides, doc.path);
    if (inside.startsWith("..") || path.isAbsolute(inside)) return words.test(`${doc.title}\n${doc.name}`);
    if (path.dirname(inside) === "languages") return path.basename(inside, ".md") === id;
    if (path.dirname(inside) === "learn") return [id, `${id}-real-things`].includes(path.basename(inside, ".md"));
    return ONLY_FOR[inside]?.includes(id) ?? true;
  };
}

function tipsFor(id, name) {
  return TIPS[id] ?? [name];
}

module.exports = { relatedTo, tipsFor };
