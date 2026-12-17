// Pure tournament logic (no DOM): pairings, results, standings.

export const parseScore = (score) => (score || "").split(":").map(Number);

/**
 * Orders round-robin pairings so that nobody plays two matches in a row
 * (backtracking; falls back to the plain order if no such sequence exists).
 */
export function displayOrder(players) {
  const pairs = [];
  for (let i = 0; i < players.length; i++) {
    for (let j = i + 1; j < players.length; j++) pairs.push([players[i], players[j]]);
  }
  const shares = (p, q) => p.some((x) => q.includes(x));
  const search = (seq, left) => {
    if (!left.length) return seq;
    for (let i = 0; i < left.length; i++) {
      if (seq.length && shares(left[i], seq[seq.length - 1])) continue;
      const found = search([...seq, left[i]], [...left.slice(0, i), ...left.slice(i + 1)]);
      if (found) return found;
    }
    return null;
  };
  const ordered = (players.length <= 10 && search([], pairs)) || pairs;

  // Alternate who is shown on the left so nobody is always first
  const leftCount = Object.fromEntries(players.map((p) => [p, 0]));
  return ordered.map(([a, b]) => {
    const [first, second] = leftCount[a] > leftCount[b] ? [b, a] : [a, b];
    leftCount[first]++;
    return [first, second];
  });
}

/** Tiebreaker duels of an expansion (or a block), as display rows. */
export const tiebreakerMatches = (item) => (item.tiebreakers || []).map((m) => {
  const [sa, sb] = parseScore(m.score);
  return { a: m.a, b: m.b, sa, sb, played: true };
});

/** Every round-robin pairing of an expansion with its result (if played), in display order. */
export function allMatches(expansion, players) {
  const key = (a, b) => [a, b].sort().join("|");
  const played = new Map(expansion.matches.map((m) => [key(m.a, m.b), m]));
  return displayOrder(players).map(([a, b]) => {
    const m = played.get(key(a, b));
    if (!m) return { a, b, played: false };
    const [sa, sb] = parseScore(m.score);
    return { a: m.a, b: m.b, sa, sb, played: true };
  });
}

export const DEFAULT_PLACEMENT_POINTS = [4, 3, 2, 1, 0];
export const DEFAULT_COMPENSATION_PACKS = [0, 2, 4, 6, 8];

/**
 * What each place earns: block points and compensation packs (index 0 = 1st place).
 * Built from season.json; missing lists fall back to the defaults.
 */
export const rewardsFrom = (season = {}) => ({
  points: season.placementPoints || DEFAULT_PLACEMENT_POINTS,
  packs: season.compensationPacks || DEFAULT_COMPENSATION_PACKS,
});
const DEFAULT_REWARDS = rewardsFrom();

/** Number of won duels per player in a list of played matches. */
function winsOf(list, players) {
  const into = Object.fromEntries(players.map((p) => [p, 0]));
  (list || []).forEach((m) => {
    const [sa, sb] = parseScore(m.score);
    const winner = sa > sb ? m.a : m.b;
    if (winner in into) into[winner]++;
  });
  return into;
}

/** Assigns places in a sorted list; rows that are `level` with the previous one share its place (1, 2, 2, 4). */
function withSharedPlaces(rows, level) {
  const out = [];
  rows.forEach((r, i) => {
    const prev = out[i - 1];
    out.push({ ...r, place: prev && level(rows[i - 1], r) ? prev.place : i + 1 });
  });
  return out;
}

/** An expansion counts towards the block once it is fully played; core and upcoming ones never count. */
const counts = (e, players) => e.status !== "upcoming" && e.status !== "core" && isComplete(e, players);

/** True when every round-robin pairing of the expansion has a result. */
export function isComplete(expansion, players) {
  return allMatches(expansion, players).every((m) => m.played);
}

/**
 * Table of one expansion. Only match wins count (2:0 and 2:1 are both one win);
 * tiebreaker duels (expansion.tiebreakers) separate players with the same number of wins.
 * Players still level share a place, and each earns that place's points and packs.
 */
export function expansionRanking(expansion, players, rewards = DEFAULT_REWARDS) {
  const wins = winsOf(expansion.matches, players);
  const tiebreakWins = winsOf(expansion.tiebreakers, players);

  const rows = players
    .map((p) => ({ player: p, wins: wins[p], tiebreakWins: tiebreakWins[p] }))
    .sort((a, b) => b.wins - a.wins || b.tiebreakWins - a.tiebreakWins);
  const level = (a, b) => a.wins === b.wins && a.tiebreakWins === b.tiebreakWins;
  return withSharedPlaces(rows, level).map((r) => ({
    ...r,
    points: rewards.points[r.place - 1] ?? 0,
    packs: rewards.packs[r.place - 1] ?? 0,
  }));
}

/**
 * Block standings: sum of placement points (and compensation packs) from every finished (fully played) expansion.
 * Players with equal points play tiebreaker duels (block.tiebreakers); until they do, they share a place.
 * Inside a shared place the list is ordered by better places, then total match wins (display only).
 */
export function standings(block, players, rewards = DEFAULT_REWARDS) {
  const table = Object.fromEntries(players.map((p) => [p, { player: p, points: 0, packs: 0, wins: 0, places: [] }]));
  block.expansions
    .filter((e) => counts(e, players))
    .forEach((e) => expansionRanking(e, players, rewards).forEach((r) => {
      const row = table[r.player];
      row.points += r.points;
      row.packs += r.packs;
      row.wins += r.wins;
      row.places.push(r.place);
    }));
  const tiebreakWins = winsOf(block.tiebreakers, players);
  Object.values(table).forEach((row) => { row.tiebreakWins = tiebreakWins[row.player]; });
  const bestPlaces = (p) => [...p.places].sort((x, y) => x - y);
  const sorted = Object.values(table).sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.tiebreakWins !== a.tiebreakWins) return b.tiebreakWins - a.tiebreakWins;
    const pa = bestPlaces(a), pb = bestPlaces(b);
    for (let i = 0; i < Math.min(pa.length, pb.length); i++) if (pa[i] !== pb[i]) return pa[i] - pb[i];
    return b.wins - a.wins;
  });
  // Equal points and no tiebreaker between them = same place in the block table
  return withSharedPlaces(sorted, (a, b) => a.points === b.points && a.tiebreakWins === b.tiebreakWins);
}

/** Number of expansions in the block that are fully played. */
export const completedCount = (block, players) => block.expansions.filter((e) => counts(e, players)).length;

/** Number of expansions that are played for points (core expansions are not). */
export const scoredCount = (block) => block.expansions.filter((e) => e.status !== "core").length;

/** Winners of a block: everyone sharing first place (empty if nobody has points yet). */
export function blockWinners(block, players, rewards = DEFAULT_REWARDS) {
  const rows = standings(block, players, rewards);
  return rows.filter((r) => r.place === 1 && r.points > 0).map((r) => r.player);
}

export const DEFAULT_BOX = { cards: 100, packs: 36 };

/**
 * Booster packs to open for an expansion, in proportion to its size:
 * `box.cards` cards = one box of `box.packs` packs, rounded up (50 cards = half a box).
 */
export const boosterPacks = (cards, box = DEFAULT_BOX) =>
  cards > 0 ? Math.ceil((cards / box.cards) * box.packs) : null;
