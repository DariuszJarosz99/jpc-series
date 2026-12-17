import { html } from "../../lib/html.js";

/** Empty Poké Ball icon. size: "lg" (rotation slot) | "sm" (expansion icon) */
export const PokeBall = ({ size = "lg" } = {}) =>
  html`<span class="pokeball pokeball--${size}" aria-hidden="true"></span>`;
