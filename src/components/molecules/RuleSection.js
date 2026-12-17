import { html } from "../../lib/html.js";
import { RuleItem } from "./RuleItem.js";

/** One chapter of the rules (e.g. "Blok"): a numbered header and its points (1.1, 1.2, ...). */
export const RuleSection = ({ title, items = [] }, index) =>
  html`<section class="rule-section">
    <h3 class="rule-section__title"><span class="rule-section__num">${String(index + 1).padStart(2, "0")}</span>${title}</h3>
    ${items.map((item, i) => RuleItem(item, `${index + 1}.${i + 1}`))}
  </section>`;
