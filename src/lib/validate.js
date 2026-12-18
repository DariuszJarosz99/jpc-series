// Catches common data mistakes (typos in player or expansion names, bad score format,
// duplicated matches). Returns a list of human-readable warnings for the site owner.

const SCORE = /^\d+:\d+$/;
const WINS_NEEDED = { BO1: 1, BO3: 2, BO5: 3 };

/**
 * True for a played result that can be counted: ["A", "B", "2:1"] with two different known players
 * and a score that fits the format (no draw; the winner has exactly the wins the format needs).
 * Empty scores (not played) and anything malformed return false.
 */
export function isValidResult(match, known, format) {
  if (!Array.isArray(match) || match.length !== 3) return false;
  const [a, b, raw] = match;
  const score = String(raw ?? "").trim();
  if (!known.has(a) || !known.has(b) || a === b || !SCORE.test(score)) return false;
  const [sa, sb] = score.split(":").map(Number);
  const needed = WINS_NEEDED[format];
  return sa !== sb && (!needed || Math.max(sa, sb) === needed);
}

export function validate({ season, blocks }) {
  const warnings = [];
  const known = new Set(season.players);
  const winsNeeded = WINS_NEEDED[season.format];

  for (const { id, block } of blocks) {
    const file = `data/blocks/${id}.json`;
    const names = block.expansions.map((e) => e.name);

    if (new Set(names).size !== names.length) warnings.push(`${file}: two expansions have the same name.`);
    if (block.current && !names.includes(block.current)) {
      warnings.push(`${file}: "current" is "${block.current}", but no expansion in this block has that name.`);
    }
    if (block.expansions.some((e) => e.core && e.name === block.current)) {
      warnings.push(`${file}: "current" is "${block.current}", but that expansion is marked "core".`);
    }

    for (const [player, left] of Object.entries(block.rerolls || {})) {
      if (!known.has(player)) warnings.push(`${file}: "rerolls" has unknown player "${player}".`);
      if (!Number.isInteger(left) || left < 0) warnings.push(`${file}: re-rolls of ${player} should be a whole number ≥ 0, got ${JSON.stringify(left)}.`);
    }

    checkMatches(block.tiebreakers, `${file} (block tiebreakers)`, { noDuplicates: false });

    for (const expansion of block.expansions.filter((e) => !e.core)) {
      const at = `${file} → ${expansion.name}`;
      checkMatches(expansion.matches, at, { noDuplicates: true });
      checkMatches(expansion.tiebreakers, `${at} (tiebreakers)`, { noDuplicates: false });
    }
  }
  return warnings;

  function checkMatches(list, at, { noDuplicates }) {
    const seen = new Set();
    for (const match of list || []) {
      if (!Array.isArray(match) || match.length !== 3) {
        warnings.push(`${at}: match ${JSON.stringify(match)} should look like ["Player A", "Player B", "2:1"].`);
        continue;
      }
      const [a, b, rawScore] = match;
      const score = String(rawScore ?? "").trim();
      [a, b].forEach((p) => { if (!known.has(p)) warnings.push(`${at}: unknown player "${p}" (check "players" in data/season.json).`); });
      if (a === b) warnings.push(`${at}: "${a}" plays against themselves.`);
      const key = [a, b].sort().join("|");
      if (noDuplicates && seen.has(key)) warnings.push(`${at}: match ${a} vs ${b} is listed twice (only the first one counts).`);
      seen.add(key);
      if (score === "") continue; // not played yet
      if (!SCORE.test(score)) { warnings.push(`${at}: bad score "${score}" (${a} vs ${b}), expected e.g. "2:1".`); continue; }
      const [sa, sb] = score.split(":").map(Number);
      if (sa === sb) warnings.push(`${at}: draw ${score} (${a} vs ${b}) is not possible in ${season.format}.`);
      else if (winsNeeded && Math.max(sa, sb) !== winsNeeded) warnings.push(`${at}: score ${score} (${a} vs ${b}) does not fit ${season.format}.`);
    }
  }
}
