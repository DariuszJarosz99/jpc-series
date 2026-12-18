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
//
// A result is only counted when it is correct: a known player on both sides and a score that fits
// the format (e.g. "2:0" or "2:1" in BO3). Anything else (typo, "2-1", "1:1", "3:0") stays
// "not played" and shows up in the data warnings, so a typo never gives someone a win.
// If the same pair is listed twice in an expansion, only its first result counts.
//
// Players of a block = the players from season.json who appear in that block's matches.
// A newcomer added to season.json only joins the blocks whose file lists their pairs,
// so older blocks keep their results.

import { validate, isValidResult } from "./validate.js";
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

/**
 * Keeps correct, played results (an empty score "" means not played yet; see isValidResult).
 * With `unique`, a pair listed more than once counts only with its first result.
 */
function playedOnly(list, { known, format, unique = false }) {
  const seen = new Set();
  const out = [];
  for (const m of list || []) {
    if (!isValidResult(m, known, format)) continue;
    const [a, b, score] = m;
    const key = [a, b].sort().join("|");
    if (unique && seen.has(key)) continue;
    seen.add(key);
    out.push({ a, b, score: String(score).trim() });
  }
  return out;
}

/** Players of a block: season players who appear in its matches (all season players if it has none yet). */
function blockPlayers(block, seasonPlayers) {
  const named = new Set();
  block.expansions.filter((e) => !e.core).forEach((e) =>
    (e.matches || []).forEach((m) => { if (Array.isArray(m)) { named.add(m[0]); named.add(m[1]); } }));
  const players = seasonPlayers.filter((p) => named.has(p));
  return players.length ? players : seasonPlayers;
}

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
function buildBlock(id, block, season) {
  const box = season.box || DEFAULT_BOX;
  const players = blockPlayers(block, season.players);
  const rules = { known: new Set(players), format: season.format };
  const expansions = block.expansions.map((e, index) => {
    const expansion = {
      name: e.name,
      logo: e.logo || "",
      cards: e.cards ?? null,
      packs: boosterPacks(e.cards, box),
      matches: playedOnly(e.matches, { ...rules, unique: true }),
      tiebreakers: playedOnly(e.tiebreakers, rules),
    };
    return { ...expansion, status: statusFor(index, block, isComplete(expansion, players)) };
  });
  // A block is closed when nothing is current and every (non-core) expansion has all its results
  const scored = expansions.filter((e) => e.status !== "core");
  const closed = Boolean(block.finished) ||
    (!block.current && scored.length > 0 && scored.every((e) => e.status === "played"));
  return { id, name: block.name, players, expansions, closed, rerolls: block.rerolls || null, tiebreakers: playedOnly(block.tiebreakers, rules) };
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
  const blocks = rawBlocks.map(({ id, block }) => buildBlock(id, block, season));

  return {
    season, blocks, currentBlockIndex: findCurrentBlock(blocks), warnings,
    signature: [seasonText, ...blockTexts].join("\u0000"),
  };
}
