import { html } from "../../lib/html.js";

export const TabButton = ({ id, controls, label, selected }) =>
  html`<button type="button" class="tab" role="tab" id="${id}" aria-controls="${controls}" aria-selected="${String(selected)}">${label}</button>`;
