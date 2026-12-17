import { html } from "../../lib/html.js";

/** Signed, colored difference (+3 green, -2 red). */
export const DiffValue = ({ value }) =>
  html`<span class="${value > 0 ? "gd-pos" : value < 0 ? "gd-neg" : ""}">${value > 0 ? "+" : ""}${value}</span>`;
