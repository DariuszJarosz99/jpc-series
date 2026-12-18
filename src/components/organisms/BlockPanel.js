import { html, mount } from "../../lib/html.js";
import { ExpansionList } from "./ExpansionList.js";
import { StandingsTable } from "./StandingsTable.js";
import { MatchList } from "./MatchList.js";

/** One block's panel: expansions on the left, standings / matches on the right. */
export const BlockPanel = ({ block, index, selected, ctx }) =>
  html`<div class="tab-panel" role="tabpanel" id="panel-${index}" aria-labelledby="tab-${index}" data-block="${index}" ${selected ? "" : html`hidden`}>
    <div class="block-grid">
      ${ExpansionList({ expansions: block.expansions, minRows: ctx.visibleExpansions })}
      <div class="view">${StandingsTable({ block, players: block.players, rewards: ctx.rewards })}</div>
    </div>
  </div>`;

/**
 * Behavior: clicking an expansion shows its matches; clicking it again or "back" returns to standings.
 * Returns a small controller so the page can read and restore the open expansion after a data refresh.
 */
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
    show(StandingsTable({ block, players: block.players, rewards: ctx.rewards }));
  };

  const showExpansion = (item) => {
    items().forEach((x) => x.classList.toggle("is-selected", x === item));
    show(MatchList({ expansion: block.expansions[item.dataset.expansion], players: block.players, format: ctx.format, rewards: ctx.rewards }));
  };

  panel.addEventListener("click", (e) => {
    const item = e.target.closest(".exp");
    if (item && !item.disabled) {
      if (item.classList.contains("is-selected")) return showStandings();
      showExpansion(item);
      if (window.innerWidth < 860) view.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (e.target.closest('[data-action="back"]')) showStandings();
  });

  const body = () => view.querySelector(".view-body");
  return {
    /** Name of the open expansion (null = standings) and how far the right panel is scrolled. */
    getState() {
      const selected = panel.querySelector(".exp.is-selected");
      return {
        expansion: selected ? block.expansions[selected.dataset.expansion].name : null,
        scrollTop: body()?.scrollTop ?? 0,
      };
    },
    /** Reopens the same expansion (looked up by name) if it is still clickable. */
    setState({ expansion, scrollTop }) {
      const index = block.expansions.findIndex((x) => x.name === expansion);
      const item = index >= 0 ? panel.querySelector(`.exp[data-expansion="${index}"]`) : null;
      if (item && !item.disabled) showExpansion(item);
      if (body()) body().scrollTop = scrollTop;
    },
  };
}
