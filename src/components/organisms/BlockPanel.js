import { html, mount } from "../../lib/html.js";
import { ExpansionList } from "./ExpansionList.js";
import { StandingsTable } from "./StandingsTable.js";
import { MatchList } from "./MatchList.js";

/** One block's panel: expansions on the left, standings / matches on the right. */
export const BlockPanel = ({ block, index, selected, ctx }) =>
  html`<div class="tab-panel" role="tabpanel" id="panel-${index}" aria-labelledby="tab-${index}" data-block="${index}" ${selected ? "" : html`hidden`}>
    <div class="block-grid">
      ${ExpansionList({ expansions: block.expansions, minRows: ctx.visibleExpansions })}
      <div class="view">${StandingsTable({ block, players: ctx.players, rewards: ctx.rewards })}</div>
    </div>
  </div>`;

/** Behavior: clicking an expansion shows its matches; clicking it again or "back" returns to standings. */
export function bindBlockPanel(panel, block, ctx) {
  const view = panel.querySelector(".view");
  const items = () => panel.querySelectorAll(".exp");

  // Lock page scrolling inside the panel only when its body really overflows;
  // otherwise the mouse wheel keeps scrolling the page as usual.
  const syncScrollable = () => {
    const body = view.querySelector(".view-body");
    if (body) body.classList.toggle("is-scrollable", body.scrollHeight > body.clientHeight + 1);
  };
  const show = (component) => { mount(view, component); syncScrollable(); };
  new ResizeObserver(syncScrollable).observe(view);

  const showStandings = () => {
    items().forEach((x) => x.classList.remove("is-selected"));
    show(StandingsTable({ block, players: ctx.players, rewards: ctx.rewards }));
  };

  panel.addEventListener("click", (e) => {
    const item = e.target.closest(".exp");
    if (item && !item.disabled) {
      if (item.classList.contains("is-selected")) return showStandings();
      items().forEach((x) => x.classList.toggle("is-selected", x === item));
      show(MatchList({ expansion: block.expansions[item.dataset.expansion], players: ctx.players, format: ctx.format, rewards: ctx.rewards }));
      if (window.innerWidth < 860) view.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (e.target.closest('[data-action="back"]')) showStandings();
  });
}
