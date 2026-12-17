import { html, cx } from "../../lib/html.js";
import { PokeBall } from "../atoms/index.js";

/**
 * One rotation slot = one expansion of the current block. No tooltip: on hover the slot lifts,
 * the logo zooms in and a name that does not fit scrolls slowly (see bindRotationNav).
 */
export const RotationSlot = (expansion, index) =>
  html`<div class="slot ${cx(`slot--${expansion.status}`)}">
    <span class="slot__num">${index + 1}</span>
    ${expansion.logo ? html`<img src="${expansion.logo}" alt="${expansion.name}" loading="lazy">` : PokeBall({ size: "lg" })}
    <span class="slot__name"><span class="slot__name-text">${expansion.name}</span></span>
  </div>`;
