import { html } from "../../lib/html.js";
import { RankingTable } from "./RankingTable.js";
import { expansionRanking } from "../../lib/scoring.js";
import { t } from "../../locale/pl.js";

/**
 * Expansion table shown above the matches: places, match wins (2:0 and 2:1 both count as one)
 * and placement points. While in progress the points reflect the current places.
 */
export const ExpansionResult = ({ expansion, players, rewards, complete }) =>
  html`<section class="expansion-result ${complete ? "" : "expansion-result--live"}">
    <div class="side-title">${complete ? t.expansionResult.title : t.expansionResult.liveTitle}</div>
    ${RankingTable({ rows: expansionRanking(expansion, players, rewards), compact: true, showWins: true, showPacks: true })}
  </section>`;
