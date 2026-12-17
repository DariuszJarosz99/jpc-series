import { mount } from "../lib/html.js";
import { PageLayout } from "../components/templates/PageLayout.js";
import { RotationNav, bindRotationNav, Hero, BlockTabs, bindBlockTabs, RulesList, SiteFooter } from "../components/organisms/index.js";
import { t } from "../locale/pl.js";
import { rewardsFrom } from "../lib/scoring.js";

/**
 * Home page: feeds data into organisms, places them in the template and wires up behavior.
 * `previous` is the view state returned by getState() of the last render: after a data refresh
 * the page comes back with the same tab, open expansion and scroll positions.
 * Returns { getState }.
 */
export function renderHomePage(root, data, previous = null) {
  const { season, blocks, currentBlockIndex } = data;
  const { players, rules } = season;
  // How many expansions fit at once: rotation slots and the minimum height of the expansion list
  const visibleExpansions = season.visibleExpansions ?? season.maxExpansionsPerBlock ?? 8;
  const ctx = { players, rewards: rewardsFrom(season), format: season.format, visibleExpansions };

  // The rotation and the tab opened on load both follow the current block
  const currentBlock = blocks[currentBlockIndex];

  const { before, highlight, after } = season.title;
  document.title = `${before} ${highlight} ${after} · ${season.season}`;

  mount(root, PageLayout({
    nav: RotationNav({ expansions: currentBlock.expansions, slots: visibleExpansions }),
    header: Hero(season),
    sections: [
      { id: "standings", title: t.sections.standings, content: BlockTabs({ blocks, ctx, active: currentBlockIndex }) },
      { id: "rules", title: t.sections.rules, content: RulesList({ rules }) },
    ],
    footer: SiteFooter({ text: season.footer }),
  }));

  const rotation = bindRotationNav(root.querySelector(".rotation-nav"));
  const tabs = bindBlockTabs(root.querySelector(".block-tabs"), { blocks, ctx });
  const currentExpansion = currentBlock.expansions.find((e) => e.status === "current")?.name ?? null;

  if (previous) {
    const view = { ...previous.tabs };
    // Someone who was simply watching the current block follows it when a new block starts
    if (view.blockId === previous.currentBlockId) view.blockId = currentBlock.id;
    tabs.setState(view);
    // Keep the rotation where it was, unless the current expansion moved on (then show the new one)
    if (previous.currentExpansion === currentExpansion) rotation.setScroll(previous.rotationScroll);
    window.scrollTo(0, previous.pageScroll);
  }

  return {
    getState: () => ({
      currentBlockId: currentBlock.id,
      currentExpansion,
      rotationScroll: rotation.getScroll(),
      tabs: tabs.getState(),
      pageScroll: window.scrollY,
    }),
  };
}
