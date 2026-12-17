import { html } from "../../lib/html.js";

/** Match score "2 : 1", or a label for a match that has not been played. */
export const Score = ({ a, b, pending = false, label = "" }) =>
  pending
    ? html`<span class="score score--pending">${label}</span>`
    : html`<span class="score">
        <span class="${a > b ? "w" : "l"}">${a}</span><span class="sep">:</span><span class="${b > a ? "w" : "l"}">${b}</span>
      </span>`;
