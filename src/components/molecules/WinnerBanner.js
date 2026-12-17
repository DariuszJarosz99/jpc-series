import { html } from "../../lib/html.js";
import { t } from "../../locale/pl.js";

/** Banner for a closed block: trophy, "block closed" and the winner(s). */
export const WinnerBanner = ({ winners }) =>
  html`<div class="winner-banner">
    <svg class="winner-banner__icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4ZM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
    <div>
      <div class="winner-banner__label">${t.closedBlock.label}</div>
      <div class="winner-banner__name">${winners.length ? winners.join(" · ") : t.closedBlock.noWinner}</div>
    </div>
  </div>`;
