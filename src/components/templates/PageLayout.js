import { html } from "../../lib/html.js";
import { SectionHead } from "../molecules/index.js";

/**
 * Page skeleton: nav, header, titled sections, footer. Knows nothing about the data.
 * sections: [{ id, title, content }]
 */
export const PageLayout = ({ nav, header, sections, footer }) =>
  html`${nav}
  <main class="page">
    ${header}
    ${sections.map((s) => html`<section class="page__section" id="${s.id}">${SectionHead({ title: s.title })}${s.content}</section>`)}
  </main>
  ${footer}`;
