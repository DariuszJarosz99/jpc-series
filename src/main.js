import { loadData } from "./lib/data.js";
import { startLiveReload } from "./lib/liveReload.js";
import { renderHomePage } from "./pages/HomePage.js";
import { t } from "./locale/pl.js";

const root = document.getElementById("app");

let page = null;     // controller of the rendered page (null until the first good load)
let current = null;  // data shown on the page

/** Draws the page with new data, keeping the visitor's view. Falls back to the old data if drawing fails. */
function show(data) {
  const previous = page?.getState() ?? null;
  try {
    page = renderHomePage(root, data, previous);
    current = data;
  } catch (err) {
    console.error(err);
    if (current) page = renderHomePage(root, current, previous);
    else showError(err);
    return;
  }
  showWarnings(data.warnings);
}

loadData()
  .then(show)
  .catch(showError)
  .finally(() => startLiveReload({ load: loadData, apply: show, signature: () => current?.signature ?? null }));

function showError(err) {
  console.error(err);
  const p = document.createElement("p");
  p.className = "load-error";
  p.textContent = `${t.errors.load} ${err.message}` +
    (location.protocol === "file:" ? ` ${t.errors.fileProtocol}` : "");
  root.replaceChildren(p);
}

/**
 * Data mistakes (typos, bad scores, duplicated pairs) are shown to everyone as a short bar above the page,
 * with the full list folded under "Szczegóły". The wrong results are not counted until they are fixed.
 */
function showWarnings(list) {
  document.querySelector(".data-warnings")?.remove();
  if (!list.length) return;
  console.warn("Data warnings:\n- " + list.join("\n- "));
  const box = document.createElement("details");
  box.className = "data-warnings";
  const summary = document.createElement("summary");
  summary.textContent = `${t.dataWarnings.title(list.length)} ${t.dataWarnings.details}`;
  const ul = document.createElement("ul");
  list.forEach((w) => { const li = document.createElement("li"); li.textContent = w; ul.append(li); });
  box.append(summary, ul);
  document.body.prepend(box);
}
