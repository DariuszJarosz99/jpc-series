import { mount } from "../lib/html.js";
import { PageLayout } from "../components/templates/PageLayout.js";
import { RotationNav, bindRotationNav, Hero, BlockTabs, bindBlockTabs, RulesList, SiteFooter } from "../components/organisms/index.js";
import { t } from "../locale/pl.js";
import { rewardsFrom } from "../lib/scoring.js";

/** Home page: feeds data into organisms, places them in the template and wires up behavior. */
export function renderHomePage(root, data) {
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

  bindRotationNav(root.querySelector(".rotation-nav"));
  bindBlockTabs(root.querySelector(".block-tabs"), { blocks, ctx });
}
