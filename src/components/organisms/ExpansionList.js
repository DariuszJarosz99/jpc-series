import { html } from "../../lib/html.js";
import { ExpansionItem } from "../molecules/index.js";
import { t } from "../../locale/pl.js";

/**
 * The block's expansion list. It is always at least as tall as `minRows` expansions
 * (empty space below when there are fewer) and grows when there are more.
 */
export const ExpansionList = ({ expansions, minRows }) =>
  html`<div>
    <div class="side-title">${t.expansions.listTitle}</div>
    <ul class="exp-list" style="--min-rows: ${minRows}">${expansions.map(ExpansionItem)}</ul>
  </div>`;
