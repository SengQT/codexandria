const SECTION = /^#{2,6} (.*does not work.*)\n([\s\S]*?)(?=^#{1,6} |(?![\s\S]))/gim;
const SPAN = /`([^`]+)`|"([^"]+)"/g;
const SPANS = /^(?:`[^`]+`|"[^"]+")(?:,? or (?:`[^`]+`|"[^"]+"))*/;
const NAME = /(?<!\w)'[^']*\w[^']*'(?!\w)|\S*\/\S*|\S+\.\w+$|\S+(?= (?:is|might) not )|(?<=\s)\d+\b/g;
const MIN_LETTERS = 8;
const MAX_FOUND = 5;

function explain(pasted, docs) {
  const text = clean(pasted);
  const found = docs.flatMap(findRows).map((row) => ({ ...row, ...bestMatch(row, text) })).filter((row) => row.size);
  const exact = found.filter((row) => row.exact);
  const overlapsExact = (row) => exact.some((other) => row.start < other.end && other.start < row.end);
  return found
    .filter((row) => row.exact || !overlapsExact(row))
    .sort((a, b) => closest(a, b) || b.needs.length - a.needs.length || isGeneral(b) - isGeneral(a))
    .slice(0, MAX_FOUND);
}

function bestMatch({ errors, needs }, text) {
  if (!needs.every((need) => need.test(text))) return undefined;
  const matches = errors.map((error) => findError(error, text)).filter(Boolean);
  return matches.sort(closest)[0];
}

function closest(a, b) {
  return b.exact - a.exact || b.size - a.size;
}

function isGeneral(row) {
  return row.section === "if-it-does-not-work";
}

function findError({ exact, similar, size }, text) {
  const exactMatch = text.match(exact);
  const match = exactMatch ?? text.match(similar);
  return match && { exact: Boolean(exactMatch), size, start: match.index, end: match.index + match[0].length };
}

function findRows(doc) {
  const rows = [];
  for (const [, heading, body] of doc.text.matchAll(SECTION)) {
    const section = heading.trim().toLowerCase().replace(/\s+/g, "-");
    for (const line of body.split("\n")) {
      const cells = splitCells(line);
      const fix = cells.pop();
      const message = cells.find((cell) => readErrors(cell).length > 0);
      if (!message) continue;
      rows.push({ message: plain(message), fix: plain(fix), doc, section, errors: readErrors(message), needs: readNeeds(message) });
    }
  }
  return rows;
}

function splitCells(line) {
  if (line.startsWith("|")) return line.split(/(?<!\\)\|/).slice(1, -1).map((cell) => cell.trim());
  return line.match(/^- \*\*(.+?)[.:]?\*\*:?\s*(.+)$/)?.slice(1) ?? [];
}

function readErrors(cell) {
  const errors = cell.match(SPANS)?.[0] ?? "";
  if (!/^$|^(?:,? or| for| from| in| when| with| after) /.test(cell.slice(errors.length))) return [];
  return readSpans(errors).map(toPatterns).filter((error) => error.size >= MIN_LETTERS);
}

function readNeeds(cell) {
  const rest = cell.replace(SPANS, "");
  return /^ (?:for|with) /.test(rest) ? readSpans(rest).map((need) => whole(escape(need))) : [];
}

function readSpans(cell) {
  return [...cell.matchAll(SPAN)].map((match) => clean(match[1] ?? match[2]));
}

function toPatterns(error) {
  const names = [...error.matchAll(NAME)].map(([name]) => (name.startsWith("'") ? "'[^']{1,200}'" : "\\S{1,200}"));
  const fixed = error.split(NAME);
  const similar = fixed.map((part, index) => escape(part) + (names[index] ?? "")).join("");
  return { exact: whole(escape(error)), similar: whole(similar), size: fixed.join("").replace(/[^a-z]/gi, "").length };
}

function escape(text) {
  return text.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&");
}

function whole(pattern) {
  return new RegExp(`(?<!\\w)${pattern}(?!\\w)`, "i");
}

function clean(text) {
  return text.replace(/['"`‘’“”]+/g, "'").replace(/\s+/g, " ").trim();
}

function plain(markdown) {
  return markdown.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/\*\*|`/g, "").replaceAll("\\|", "|");
}

module.exports = { explain };
