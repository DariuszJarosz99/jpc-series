// Loads the JSON files from /data and prepares them for the components.
// Paths are relative to index.html, so the site also works under https://<user>.github.io/<repo>/.
//
//   data/season.json         season settings, players, rules and the block order ("blocks")
//   data/blocks/<id>.json    one block: name, current expansion, expansions with their matches
//
// "cards" = number of cards in the set; the page turns it into booster packs to open
// (season.box: that many cards = one box of that many packs, rounded up).
// An expansion marked "core": true is already part of the block's core cards: it has no matches,
// does not count towards the standings and is shown with the "Core" status.
//
// A match is written as ["Player A", "Player B", "2:1"] (the first number belongs to Player A).
// An empty score ("") means the match has not been played yet.
// "tiebreakers" holds extra duels (same format) played to break a tie in an expansion;
// the block file can have its own "tiebreakers" for a tie in the block standings.

import { validate } from "./validate.js";
import { isComplete, boosterPacks, DEFAULT_BOX } from "./scoring.js";

async function loadJson(path) {
  const res = await fetch(path, { cache: "no-cache" });
  if (!res.ok) throw new Error(`Could not load ${path} (${res.status})`);
  try {
    return await res.json();
  } catch (e) {
    throw new Error(`Invalid JSON in ${path}: ${e.message}`);
  }
}

/** Keeps matches that have a score (an empty score "" means not played yet). */
const playedOnly = (list) => (list || [])
  .filter((m) => Array.isArray(m) && String(m[2] ?? "").trim() !== "")
  .map(([a, b, score]) => ({ a, b, score: String(score).trim() }));

/**
 * Expansion statuses:
 * - "core": true is always core (not played, not scored);
 * - with "current": before it = played, current = current, after it = upcoming;
 * - without "current": an expansion with every result filled in is played, the rest upcoming;
 * - "finished": true marks every expansion as played.
 */
function statusFor(index, block, complete) {
  if (block.expansions[index].core) return "core";
  if (block.finished) return "played";
  const current = block.expansions.findIndex((e) => e.name === block.current);
  if (current < 0) return complete ? "played" : "upcoming";
  return index < current ? "played" : index === current ? "current" : "upcoming";
}

/** Turns a block file into the shape the components use. */
function buildBlock(id, block, players, box) {
  const expansions = block.expansions.map((e, index) => {
    const expansion = {
      name: e.name,
      logo: e.logo || "",
      cards: e.cards ?? null,
      packs: boosterPacks(e.cards, box),
      matches: playedOnly(e.matches),
      tiebreakers: playedOnly(e.tiebreakers),
    };
    return { ...expansion, status: statusFor(index, block, isComplete(expansion, players)) };
  });
  // A block is closed when nothing is current and every (non-core) expansion has all its results
  const scored = expansions.filter((e) => e.status !== "core");
  const closed = Boolean(block.finished) ||
    (!block.current && scored.length > 0 && scored.every((e) => e.status === "played"));
  return { id, name: block.name, expansions, closed, rerolls: block.rerolls || null, tiebreakers: playedOnly(block.tiebreakers) };
}

/**
 * The current block: the one with a "current" expansion; otherwise the last block
 * that has anything played; otherwise the first one.
 */
function findCurrentBlock(blocks) {
  const live = blocks.findIndex((b) => b.expansions.some((e) => e.status === "current"));
  if (live >= 0) return live;
  for (let i = blocks.length - 1; i >= 0; i--) {
    if (blocks[i].expansions.some((e) => e.status === "played")) return i;
  }
  return 0;
}

export async function loadData() {
  const season = await loadJson("data/season.json");
  const rawBlocks = await Promise.all(
    season.blocks.map(async (id) => ({ id, block: await loadJson(`data/blocks/${id}.json`) }))
  );

  const warnings = validate({ season, blocks: rawBlocks });
  const blocks = rawBlocks.map(({ id, block }) => buildBlock(id, block, season.players, season.box || DEFAULT_BOX));

  return { season, blocks, currentBlockIndex: findCurrentBlock(blocks), warnings };
}
