import { html } from "../../lib/html.js";
import { PokeBall, StatusPill } from "../atoms/index.js";
import { t } from "../../locale/pl.js";

/** Second line: core note, otherwise the set size and packs to open (or the old hint if "cards" is missing). */
const note = (e) => {
  if (e.status === "core") return t.expansions.core;
  if (e.cards) return t.expansions.setSize(e.cards, e.packs);
  return e.status === "upcoming" ? t.expansions.locked : t.expansions.showMatches;
};

/**
 * An expansion in the block list. "upcoming" and "core" ones are not clickable
 * (core expansions have no matches to show).
 */
export const ExpansionItem = (expansion, index) => {
  const locked = expansion.status === "upcoming" || expansion.status === "core";
  return html`<li><button type="button" class="exp exp--${expansion.status}" data-expansion="${index}" ${locked ? html`disabled` : ""}>
    <span class="exp__n">${index + 1}</span>
    <span class="exp__ico">${expansion.logo
      ? html`<img src="${expansion.logo}" alt="" loading="lazy">`
      : PokeBall({ size: "sm" })}</span>
    <span class="exp__t"><b>${expansion.name}</b><small>${note(expansion)}</small></span>
    ${StatusPill({ label: t.status[expansion.status] })}
  </button></li>`;
};
