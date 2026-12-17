import { html } from "../../lib/html.js";
import { RuleSection } from "../molecules/index.js";

/**
 * League rules as one continuous document: an intro, then chapters with numbered points.
 * `rules` = { intro: string | string[], sections: [{ title, items: [{ title, text?, points? }] }] }.
 * The older flat list of { title, text, points } still works (shown as one chapter without a header).
 */
export const RulesList = ({ rules }) => {
  const { intro = [], sections = [] } = Array.isArray(rules) ? { sections: [{ title: "", items: rules }] } : rules ?? {};
  const paragraphs = [].concat(intro).filter(Boolean);
  return html`<div class="rules-doc">
    ${paragraphs.length ? html`<div class="rules-doc__intro">${paragraphs.map((p) => html`<p>${p}</p>`)}</div>` : ""}
    ${sections.map(RuleSection)}
  </div>`;
};
