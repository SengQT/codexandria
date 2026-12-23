// THE HEART OF CODEXANDRIA. SengQT writes this file.
//
// A doc looks like this:
//   { title: "Use git", name: "use-git.md", path: "/full/path/use-git.md", text: "everything in the file" }
//
// Run `npm test` to see what works so far. test/search.test.js lists the steps in order.

/**
 * query: what the person typed, for example "git restore"
 * docs:  a list of docs
 * returns: a list with only the docs that match
 */
function search(query, docs) {
  // TODO step 1: right now this returns EVERY doc. Keep only the ones that match.
  // You already know this from Python: a loop, an if, and a list you add to.
  // Look up in ~/docs/web-mdn: "for...of", "String includes", "Array push"
  return docs;
}

/**
 * returns: the line of doc.text to show under the title in the results
 */
function preview(query, doc) {
  // TODO step 6: do this last. Which line would help someone choose?
  return "";
}

module.exports = { search, preview };
