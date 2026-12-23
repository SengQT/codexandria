const vscode = acquireVsCodeApi();
const query = document.getElementById("query");
const status = document.getElementById("status");
const problems = document.getElementById("problems");
const results = document.getElementById("results");
const picker = document.getElementById("picker");
const languages = document.getElementById("languages");
const tip = document.getElementById("tip");
const more = document.getElementById("more");
const PAGE = 100;

let libraryStatus = status.textContent;
let timer;
let loaded = false;
let shownQuery;
let openFirst = false;
let limit = PAGE;
let focusAt = -1;

function runSearch() {
  vscode.setState({ query: query.value });
  if (!loaded) return;
  vscode.postMessage({ type: "search", query: query.value, limit });
}

function closePicker() {
  picker.open = false;
  picker.querySelector("summary").focus();
}

function showLanguages(found) {
  const names = found.map((language) => language.name).join();
  if (names === languages.dataset.names) return;
  languages.dataset.names = names;
  languages.replaceChildren(...found.map((language) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = language.name;
    button.addEventListener("click", () => {
      closePicker();
      vscode.postMessage({ type: "open", path: language.path });
    });
    const item = document.createElement("li");
    item.append(button);
    return item;
  }));
}

function showTip(tips) {
  if (!tip.hidden || tips.length === 0) return;
  const picked = tips[Math.floor(Math.random() * tips.length)];
  tip.textContent = `Tip. ${picked.text}`;
  tip.addEventListener("click", () => vscode.postMessage({ type: "open", path: picked.path }));
  tip.hidden = false;
}

function showResults({ total, found }) {
  const focused = focusAt >= 0 ? focusAt : [...results.querySelectorAll("button")].indexOf(document.activeElement);
  focusAt = -1;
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
  shownQuery = query.value;
  if (focused >= 0) (results.querySelectorAll("button")[focused] ?? query).focus();
  if (openFirst) results.querySelector("button")?.click();
  openFirst = false;
  more.hidden = total <= found.length;
  if (!query.value.trim()) status.textContent = libraryStatus;
  else if (total === 0) status.textContent = "Nothing found. Try fewer or different words.";
  else if (total > found.length) status.textContent = `First ${found.length} of ${total} results`;
  else status.textContent = total === 1 ? "1 result" : `${total} results`;
}

window.addEventListener("message", ({ data }) => {
  if (data.type === "focus") query.select();
  if (data.type === "library") {
    loaded = true;
    libraryStatus = data.status;
    problems.textContent = data.problems.join("\n");
    showLanguages(data.languages);
    showTip(data.tips);
    runSearch();
  }
  if (data.query !== query.value) return;
  if (data.type === "results") showResults(data);
  if (data.type === "error") {
    results.replaceChildren();
    shownQuery = undefined;
    openFirst = false;
    more.hidden = true;
    status.textContent = data.message;
  }
});

query.addEventListener("input", () => {
  clearTimeout(timer);
  openFirst = false;
  limit = PAGE;
  focusAt = -1;
  timer = setTimeout(runSearch, 150);
});

document.querySelector("form").addEventListener("submit", (event) => {
  event.preventDefault();
  if (!query.value.trim()) return;
  if (shownQuery === query.value) {
    results.querySelector("button")?.click();
    return;
  }
  clearTimeout(timer);
  openFirst = true;
  runSearch();
});

document.getElementById("create").addEventListener("click", () => vscode.postMessage({ type: "create" }));

more.addEventListener("click", () => {
  focusAt = results.querySelectorAll("button").length;
  limit += PAGE;
  runSearch();
});

results.addEventListener("focusin", () => { picker.open = false; });

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && picker.open) return closePicker();
  const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
  if (!step || event.isComposing || event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) return;
  const stops = [query, ...results.querySelectorAll("button")];
  const current = stops.indexOf(document.activeElement);
  const next = current >= 0 && stops[current + step];
  if (!next) return;
  event.preventDefault();
  next.focus();
});

query.value = vscode.getState()?.query ?? "";
query.focus({ preventScroll: true });
vscode.postMessage({ type: "ready" });
