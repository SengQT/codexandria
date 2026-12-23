const vscode = acquireVsCodeApi();
const query = document.getElementById("query");
const status = document.getElementById("status");
const problems = document.getElementById("problems");
const results = document.getElementById("results");

let libraryStatus = status.textContent;
let timer;

function runSearch() {
  vscode.setState({ query: query.value });
  if (query.value.trim()) {
    vscode.postMessage({ type: "search", query: query.value });
  } else {
    results.replaceChildren();
    status.textContent = libraryStatus;
  }
}

function showResults({ total, found }) {
  results.replaceChildren(...found.map((doc) => {
    const button = document.createElement("button");
    button.type = "button";
    button.title = doc.file;
    for (const part of ["title", "file", "preview"]) {
      const span = document.createElement("span");
      span.className = part;
      span.textContent = doc[part];
      button.append(span);
    }
    button.addEventListener("click", () => vscode.postMessage({ type: "open", path: doc.path }));
    const item = document.createElement("li");
    item.append(button);
    return item;
  }));
  if (total === 0) status.textContent = "Nothing found. Try fewer or different words.";
  else if (total > found.length) status.textContent = `First ${found.length} of ${total} results`;
  else status.textContent = total === 1 ? "1 result" : `${total} results`;
}

window.addEventListener("message", ({ data }) => {
  if (data.type === "focus") query.select();
  if (data.type === "library") {
    libraryStatus = data.status;
    problems.textContent = data.problems.join("\n");
    runSearch();
  }
  if (data.query !== query.value) return;
  if (data.type === "results") showResults(data);
  if (data.type === "error") {
    results.replaceChildren();
    status.textContent = data.message;
  }
});

query.addEventListener("input", () => {
  clearTimeout(timer);
  timer = setTimeout(runSearch, 150);
});

document.querySelector("form").addEventListener("submit", (event) => {
  event.preventDefault();
  results.querySelector("button")?.click();
});

document.addEventListener("keydown", (event) => {
  const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
  if (!step || event.isComposing) return;
  const stops = [query, ...results.querySelectorAll("button")];
  const next = stops[stops.indexOf(document.activeElement) + step];
  if (!next) return;
  event.preventDefault();
  next.focus();
});

query.value = vscode.getState()?.query ?? "";
query.focus();
vscode.postMessage({ type: "ready" });
