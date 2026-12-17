import { html } from "../../lib/html.js";
import { StandingsRow } from "../molecules/index.js";
import { t } from "../../locale/pl.js";

/**
 * Ranking table: place, player, (optionally) re-rolls left, packs and wins, then points.
 * rows: [{ player, points, packs, place?, wins? }] in final order.
 */
export const RankingTable = ({ rows, compact = false, showWins = false, showRerolls = false, showPacks = false }) => {
  const col = t.standings.columns;
  return html`<table class="standings ${compact ? "standings--compact" : ""}">
    <thead><tr>
      <th class="num-col">${col.rank}</th><th>${col.player}</th>
      ${showRerolls ? html`<th class="packs">${col.rerolls}</th>` : ""}
      ${showPacks ? html`<th class="packs">${col.packs}</th>` : ""}
      ${showWins ? html`<th class="num-col num-col--wide">${col.wins}</th>` : ""}
      <th class="pts">${col.points}</th>
    </tr></thead>
    <tbody>${rows.map((r, i) => StandingsRow(r, i, { showWins, showRerolls, showPacks }))}</tbody>
  </table>`;
};
