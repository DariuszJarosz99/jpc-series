import { loadData } from "./lib/data.js";
import { renderHomePage } from "./pages/HomePage.js";
import { t } from "./locale/pl.js";

const root = document.getElementById("app");
const isLocal = ["localhost", "127.0.0.1", ""].includes(location.hostname);

loadData()
  .then((data) => {
    renderHomePage(root, data);
    if (data.warnings.length) {
      console.warn("Data warnings:\n- " + data.warnings.join("\n- "));
      // During local preview, show warnings on the page so typos are caught before publishing
      if (isLocal) showWarnings(data.warnings);
    }
  })
  .catch((err) => {
    console.error(err);
    const p = document.createElement("p");
    p.className = "load-error";
    p.textContent = `${t.errors.load} ${err.message}` +
      (location.protocol === "file:" ? ` ${t.errors.fileProtocol}` : "");
    root.replaceChildren(p);
  });

function showWarnings(list) {
  const box = document.createElement("div");
  box.className = "data-warnings";
  const title = document.createElement("strong");
  title.textContent = "Data warnings (shown only on localhost)";
  const ul = document.createElement("ul");
  list.forEach((w) => { const li = document.createElement("li"); li.textContent = w; ul.append(li); });
  box.append(title, ul);
  document.body.prepend(box);
}
