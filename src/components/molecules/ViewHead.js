import { html } from "../../lib/html.js";

/** Header of the right-hand block view: optional action, optional logo, title, meta text. */
export const ViewHead = ({ title, meta, action, logo }) =>
  html`<div class="view-head">${action || ""}${logo ? html`<img class="view-head__logo" src="${logo}" alt="">` : ""}<h3>${title}</h3><span class="view-head__meta">${meta}</span></div>`;
