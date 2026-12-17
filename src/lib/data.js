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

/**
 * Downloads a file as text. "?t=" + no-store skip every cache (browser and the GitHub Pages CDN),
 * so a fresh commit shows up on the next check.
 */
async function fetchText(path) {
  const res = await fetch(`${path}?t=${Date.now()}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Could not load ${path} (${res.status})`);
  return res.text();
}

function parseJson(text, path) {
  try {
    return JSON.parse(text);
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

/**
 * Downloads and prepares all data. Throws if any file is missing, is not valid JSON
 * or does not have the expected shape, so a half-saved file never replaces good data.
 * `signature` is the raw text of every file: equal signatures = nothing changed.
 */
export async function loadData() {
  const seasonText = await fetchText("data/season.json");
  const season = parseJson(seasonText, "data/season.json");
  if (!Array.isArray(season.blocks)) throw new Error('data/season.json: "blocks" should be a list of block files.');

  const blockTexts = await Promise.all(season.blocks.map((id) => fetchText(`data/blocks/${id}.json`)));
  const rawBlocks = season.blocks.map((id, i) => {
    const path = `data/blocks/${id}.json`;
    const block = parseJson(blockTexts[i], path);
    if (!Array.isArray(block.expansions)) throw new Error(`${path}: "expansions" should be a list.`);
    return { id, block };
  });

  const warnings = validate({ season, blocks: rawBlocks });
  const blocks = rawBlocks.map(({ id, block }) => buildBlock(id, block, season.players, season.box || DEFAULT_BOX));

  return {
    season, blocks, currentBlockIndex: findCurrentBlock(blocks), warnings,
    signature: [seasonText, ...blockTexts].join("\u0000"),
  };
}
