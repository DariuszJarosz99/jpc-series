import { html } from "../../lib/html.js";
import { Score } from "../atoms/index.js";
import { t } from "../../locale/pl.js";

export const MatchRow = (m) => {
  if (!m.played) {
    return html`<div class="match match--pending">
      <span class="match__pl match__pl--a">${m.a}</span>${Score({ pending: true, label: t.matches.pending })}<span class="match__pl">${m.b}</span>
    </div>`;
  }
  return html`<div class="match">
    <span class="match__pl match__pl--a ${m.sa > m.sb ? "win" : "lose"}">${m.a}</span>
    ${Score({ a: m.sa, b: m.sb })}
    <span class="match__pl ${m.sb > m.sa ? "win" : "lose"}">${m.b}</span>
  </div>`;
};
