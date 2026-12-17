import { html } from "../../lib/html.js";

/**
 * One point of a rules section: numbered heading on the left, content on the right.
 * Content is `text` (a paragraph), `points` (a bullet list) or both.
 */
export const RuleItem = ({ title, text, points }, number) =>
  html`<div class="rule-item">
    <h4 class="rule-item__title"><span class="rule-item__num">${number}</span>${title}</h4>
    <div class="rule-item__body">
      ${text ? html`<p>${text}</p>` : ""}
      ${points?.length ? html`<ul>${points.map((p) => html`<li>${p}</li>`)}</ul>` : ""}
    </div>
  </div>`;
