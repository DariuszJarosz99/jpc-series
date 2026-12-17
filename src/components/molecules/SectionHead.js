import { html } from "../../lib/html.js";
import { BadgeDot } from "../atoms/index.js";

export const SectionHead = ({ title }) =>
  html`<div class="section-head">${BadgeDot()}<h2>${title}</h2><div class="section-head__bar"></div></div>`;
