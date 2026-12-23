const FILLER = new Set(["a", "an", "the", "how", "what", "is", "are", "do", "does", "i", "my", "of", "to"]);

function search(query, docs) {
  const words = splitWords(query);
  const phrase = query.trim().toLowerCase();
  const found = [];
  for (const doc of docs) {
    const title = doc.title.toLowerCase();
    const text = doc.text.toLowerCase();
    if (!words.every((word) => title.includes(word) || text.includes(word))) continue;
    const titleWords = title.split(/[^\p{L}\p{N}]+/u);
    let score = title === phrase ? 1 : 0;
    for (const word of words) {
      if (titleWords.includes(word)) score += 2;
      else if (title.includes(word)) score += 1;
    }
    found.push({ doc, score });
  }
  return found.sort((a, b) => b.score - a.score).map((match) => match.doc);
}

function preview(query, doc) {
  const words = splitWords(query);
  const lines = doc.text.split("\n").filter((line) => !/^(#|title:)\s/.test(line));
  const line = lines.find((line) => words.some((word) => line.toLowerCase().includes(word)));
  return line?.trim() ?? "";
}

function splitWords(query) {
  const words = query.toLowerCase().replace(/(\w)\?+\s*$/, "$1").split(/\s+/).filter(Boolean);
  const useful = words.filter((word) => !FILLER.has(word));
  return useful.length > 0 ? useful : words;
}

module.exports = { search, preview };
