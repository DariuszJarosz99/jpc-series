import { html } from "../../lib/html.js";

export const ProgressBar = ({ value, max }) => {
  const pct = max ? Math.round((value / max) * 100) : 0;
  return html`<div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${value}">
    <i style="width:${pct}%"></i></div>`;
};
