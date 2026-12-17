import { html } from "../../lib/html.js";

export const Hero = ({ season, title, description }) =>
  html`<header class="hero">
    <div class="hero__eyebrow">${season}</div>
    <h1>${title.before} <em>${title.highlight}</em> ${title.after}</h1>
    <p>${description}</p>
  </header>`;
