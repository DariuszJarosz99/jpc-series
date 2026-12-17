import { html } from "../../lib/html.js";
import { ViewHead, WinnerBanner, MatchRow } from "../molecules/index.js";
import { RankingTable } from "./RankingTable.js";
import { standings, completedCount, scoredCount, blockWinners, tiebreakerMatches } from "../../lib/scoring.js";
import { t } from "../../locale/pl.js";

/** Block standings: re-rolls left (from the block file) and points from finished expansions, plus block tiebreakers; a closed block also shows its winner. */
export const StandingsTable = ({ block, players, rewards }) => {
  const rerolls = block.rerolls;
  const rows = standings(block, players, rewards).map((r) => ({ ...r, rerolls: rerolls?.[r.player] ?? "–" }));
  const tiebreakers = tiebreakerMatches(block);
  const done = completedCount(block, players);
  const meta = block.closed ? t.closedBlock.meta : t.standings.progress(done, scoredCount(block));
  return html`<div class="view-top">${ViewHead({ title: t.standings.title(block.name), meta })}</div>
    <div class="view-body">
      ${block.closed ? WinnerBanner({ winners: blockWinners(block, players, rewards) }) : ""}
      ${RankingTable({ rows, showRerolls: Boolean(rerolls) })}
      ${tiebreakers.length ? html`<div class="side-title">${t.matches.tiebreakers}</div>
        <div class="matches matches--tiebreakers">${tiebreakers.map(MatchRow)}</div>` : ""}
    </div>`;
};
