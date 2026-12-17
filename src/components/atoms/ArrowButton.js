import { html } from "../../lib/html.js";

const PATHS = { left: "M10 3 5 8l5 5", right: "M6 3l5 5-5 5" };

/** Square icon button with a chevron. `action` goes into data-action and is handled by the owning organism. */
export const ArrowButton = ({ direction, label, action }) =>
  html`<button type="button" class="arrow-btn" data-action="${action}" aria-label="${label}">
    <svg viewBox="0 0 16 16" aria-hidden="true"><path d="${PATHS[direction]}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
  </button>`;
