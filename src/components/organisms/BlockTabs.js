import { html } from "../../lib/html.js";
import { TabButton } from "../molecules/index.js";
import { BlockPanel, bindBlockPanel } from "./BlockPanel.js";

/** Tabs = season blocks. `active` is the index of the tab opened on load. */
export const BlockTabs = ({ blocks, ctx, active = 0 }) =>
  html`<div class="block-tabs">
    <div class="tabs" role="tablist">${blocks.map((b, i) =>
      TabButton({ id: `tab-${i}`, controls: `panel-${i}`, label: b.name, selected: i === active }))}</div>
    ${blocks.map((block, index) => BlockPanel({ block, index, selected: index === active, ctx }))}
  </div>`;

/** Behavior of the tabs. Returns a controller to read and restore the view state (open tab, open expansions, scroll). */
export function bindBlockTabs(root, { blocks, ctx }) {
  const tabs = [...root.querySelectorAll(".tab")];
  const panels = [...root.querySelectorAll(".tab-panel")];
  const tablist = root.querySelector(".tabs");

  const select = (tab) => {
    tabs.forEach((t) => t.setAttribute("aria-selected", String(t === tab)));
    panels.forEach((p) => { p.hidden = p.id !== tab.getAttribute("aria-controls"); });
  };
  tablist.addEventListener("click", (e) => {
    const tab = e.target.closest(".tab");
    if (tab) select(tab);
  });
  // Left/right arrow keys switch tabs (ARIA tabs pattern)
  tablist.addEventListener("keydown", (e) => {
    const i = tabs.indexOf(document.activeElement);
    if (i < 0 || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    const next = tabs[(i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
    next.focus();
    select(next);
  });

  // With many blocks the tab row scrolls: start with the opened tab in view
  const opened = tabs.find((t) => t.getAttribute("aria-selected") === "true");
  if (opened) tablist.scrollLeft = opened.offsetLeft - tablist.offsetLeft - 40;

  const controllers = panels.map((p) => bindBlockPanel(p, blocks[p.dataset.block], ctx));

  return {
    getState() {
      const open = tabs.findIndex((t) => t.getAttribute("aria-selected") === "true");
      const panelStates = {};
      controllers.forEach((c, i) => { panelStates[blocks[i].id] = c.getState(); });
      return { blockId: blocks[open]?.id ?? null, tabsScroll: tablist.scrollLeft, panels: panelStates };
    },
    setState({ blockId, tabsScroll, panels: panelStates }) {
      const index = blocks.findIndex((b) => b.id === blockId);
      if (index >= 0) select(tabs[index]);
      tablist.scrollLeft = tabsScroll;
      controllers.forEach((c, i) => { const s = panelStates[blocks[i].id]; if (s) c.setState(s); });
    },
  };
}
