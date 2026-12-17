import { html } from "../../lib/html.js";
import { Rank, Avatar } from "../atoms/index.js";

/**
 * Ranking row: place, player, optional re-rolls left, packs and wins, then points.
 * Podium (1–3) is highlighted once there are points.
 */
export const StandingsRow = ({ player, points, packs, rerolls, place, wins }, index, { showWins = false, showRerolls = false, showPacks = false } = {}) => {
  const rank = place ?? index + 1;
  const podium = rank <= 3 && points > 0 ? `podium-${rank}` : "";
  return html`<tr class="${podium}">
    <td class="num-col">${Rank({ value: rank })}</td>
    <td><div class="player">${Avatar({ name: player })}${player}</div></td>
    ${showRerolls ? html`<td class="packs">${rerolls}</td>` : ""}
    ${showPacks ? html`<td class="packs">${packs}</td>` : ""}
    ${showWins ? html`<td class="num-col wl"><b>${wins}</b></td>` : ""}
    <td class="pts">${points}</td>
  </tr>`;
};
