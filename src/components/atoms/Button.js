import { html } from "../../lib/html.js";

const ICONS = {
  back: html`<svg class="btn-outline__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};

/** Outline button with an optional icon. `action` goes into data-action and is handled by the owning organism. */
export const Button = ({ label, action, icon }) =>
  html`<button type="button" class="btn-outline" data-action="${action}">${icon ? ICONS[icon] : ""}<span>${label}</span></button>`;
