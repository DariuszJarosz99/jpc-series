import { html } from "../../lib/html.js";
import { Button, ProgressBar } from "../atoms/index.js";
import { ViewHead, MatchRow } from "../molecules/index.js";
import { ExpansionResult } from "./ExpansionResult.js";
import { allMatches, tiebreakerMatches } from "../../lib/scoring.js";
import { t } from "../../locale/pl.js";

/** All round-robin matches of an expansion, with the expansion table on top (wins while in progress, final points when complete). */
export const MatchList = ({ expansion, players, format, rewards }) => {
  const matches = allMatches(expansion, players);
  const done = matches.filter((m) => m.played).length;
  const complete = done === matches.length && matches.length > 0;
  const tiebreakers = tiebreakerMatches(expansion);
  return html`<div class="view-top">${ViewHead({
      title: expansion.name,
      meta: t.matches.progress(done, matches.length, format),
      action: Button({ label: t.matches.back, action: "back", icon: "back" }),
    })}
    ${ProgressBar({ value: done, max: matches.length })}</div>
    <div class="view-body">
    ${done > 0 ? ExpansionResult({ expansion, players, rewards, complete }) : ""}
    <div class="side-title">${t.matches.title}</div>
    <div class="matches">${matches.map(MatchRow)}</div>
    ${tiebreakers.length ? html`<div class="side-title">${t.matches.tiebreakers}</div>
      <div class="matches matches--tiebreakers">${tiebreakers.map(MatchRow)}</div>` : ""}
    </div>`;
};
