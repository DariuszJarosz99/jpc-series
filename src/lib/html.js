// Tiny template engine: the `html` tagged template escapes every interpolated value.
// Components return an Html object, which can be nested in other templates.

class Html {
  constructor(value) { this.value = value; }
  toString() { return this.value; }
}

const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const escape = (s) => String(s).replace(/[&<>"']/g, (c) => ESC[c]);

/** Inserts raw HTML without escaping. Use only for trusted strings. */
export const raw = (s) => new Html(String(s));

function renderValue(v) {
  if (v === null || v === undefined || v === false) return "";
  if (v instanceof Html) return v.value;
  if (Array.isArray(v)) return v.map(renderValue).join("");
  return escape(v);
}

export function html(strings, ...values) {
  let out = strings[0];
  values.forEach((v, i) => { out += renderValue(v) + strings[i + 1]; });
  return new Html(out);
}

/** Joins CSS class names, skipping falsy values. */
export const cx = (...names) => names.filter(Boolean).join(" ");

/** Renders a component into a DOM element. */
export function mount(el, view) {
  el.innerHTML = renderValue(view);
  return el;
}
