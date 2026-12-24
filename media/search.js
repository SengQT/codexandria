const vscode = acquireVsCodeApi();
const query = document.getElementById("query");
const status = document.getElementById("status");
const problems = document.getElementById("problems");
const results = document.getElementById("results");
const picker = document.getElementById("picker");
const languages = document.getElementById("languages");
const picked = document.getElementById("picked");
const all = document.getElementById("all");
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
let language = vscode.getState()?.language;
let openSteps = vscode.getState()?.openSteps ?? ["1. Start"];
let tips = [];
let tipsPath;

function saveState() {
  vscode.setState({ query: query.value, language, openSteps });
}

function runSearch() {
  saveState();
  if (!loaded) return;
  vscode.postMessage({ type: "search", query: query.value, limit, language: language?.id });
}

function closePicker() {
  picker.open = false;
  picked.focus();
}

function pickLanguage(next) {
  language = next;
  shownQuery = undefined;
  limit = PAGE;
  clearTimeout(timer);
  showPicked();
  showTip();
  closePicker();
  runSearch();
}

function showPicked() {
  picked.textContent = language ? `Language: ${language.name}` : "Pick a language";
  all.hidden = !language;
}

function showLanguages(found) {
  if (language) language = found.find(({ id }) => id === language.id);
  showPicked();
  const names = found.map(({ name }) => name).join();
  if (names === languages.dataset.names) return;
  languages.dataset.names = names;
  languages.replaceChildren(...found.map((choice) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = choice.name;
    button.addEventListener("click", () => {
      pickLanguage(choice);
      vscode.postMessage({ type: "open", path: choice.path });
    });
    const item = document.createElement("li");
    item.append(button);
    return item;
  }));
}

function showTip() {
  const related = tips.filter((text) => !language || language.tips.includes(text.split(":")[0]));
  tip.hidden = related.length === 0;
  tip.textContent = `Tip. ${related[Math.floor(Math.random() * related.length)]}`;
}

function stepGroup(step, items) {
  const heading = document.createElement("h2");
  heading.textContent = step;
  const summary = document.createElement("summary");
  summary.append(heading);
  const list = document.createElement("ul");
  list.role = "list";
  list.append(...items);
  const group = document.createElement("details");
  group.open = openSteps.includes(step);
  group.append(summary, list);
  group.addEventListener("toggle", () => {
    openSteps = openSteps.filter((name) => name !== step);
    if (group.open) openSteps.push(step);
    saveState();
  });
  const item = document.createElement("li");
  item.append(group);
  return item;
}

function visibleStops() {
  return [...results.querySelectorAll("summary, button")].filter((stop) => stop.checkVisibility());
}

function showResults({ total, found }) {
  const focused = visibleStops().indexOf(document.activeElement);
  const items = found.map((doc) => {
    const button = document.createElement("button");
    button.type = "button";
    button.title = doc.file ? `${doc.title}\n${doc.path}` : doc.title;
    for (const part of ["title", "file", "preview"].filter((part) => doc[part])) {
      const span = document.createElement("span");
      span.className = part;
      span.textContent = doc[part];
      button.append(span);
    }
    button.addEventListener("click", () => vscode.postMessage({ type: "open", path: doc.path }));
    const item = document.createElement("li");
    item.append(button);
    return item;
  });
  if (query.value.trim()) results.replaceChildren(...items);
  else {
    const steps = [...new Set(found.map((doc) => doc.step))];
    results.replaceChildren(...steps.map((step) => stepGroup(step, items.filter((_, index) => found[index].step === step))));
  }
  shownQuery = query.value;
  if (focusAt >= 0) {
    const next = results.querySelectorAll("button")[focusAt];
    const group = next?.closest("details");
    if (group) group.open = true;
    (next ?? query).focus();
  } else if (focused >= 0) (visibleStops()[focused] ?? query).focus();
  focusAt = -1;
  if (openFirst) results.querySelector("button")?.click();
  openFirst = false;
  more.hidden = total <= found.length;
  if (!query.value.trim()) status.textContent = language ? `${language.name}: ${total.toLocaleString("en")} documents` : libraryStatus;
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
    tipsPath = data.tipsPath;
    if (tips.length === 0) {
      tips = data.tips;
      showTip();
    }
    runSearch();
  }
  if (data.query !== query.value || data.language !== language?.id) return;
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

all.addEventListener("click", () => pickLanguage(undefined));
tip.addEventListener("click", () => vscode.postMessage({ type: "open", path: tipsPath }));

document.getElementById("create").addEventListener("click", () => vscode.postMessage({ type: "create" }));
document.getElementById("example").addEventListener("click", () => vscode.postMessage({ type: "example" }));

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
  const stops = [query, ...visibleStops()];
  const current = stops.indexOf(document.activeElement);
  const next = current >= 0 && stops[current + step];
  if (!next) return;
  event.preventDefault();
  next.focus();
});

query.value = vscode.getState()?.query ?? "";
query.focus({ preventScroll: true });
vscode.postMessage({ type: "ready" });
