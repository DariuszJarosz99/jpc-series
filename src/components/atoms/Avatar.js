import { html } from "../../lib/html.js";

/** Circle with the player's initial (first letter of the name). */
export const Avatar = ({ name }) =>
  html`<span class="avatar" aria-hidden="true">${name.trim().charAt(0).toUpperCase()}</span>`;
