import type { Difficulty, GameCard, Pair } from "../types";

export const DIFFICULTIES: Record<Difficulty, { label: string; pairs: number }> = {
  easy: { label: "Easy", pairs: 4 },
  medium: { label: "Medium", pairs: 6 },
  hard: { label: "Hard", pairs: 8 },
};

const MIN_CATEGORIES = 3;

export function shuffle<T>(items: readonly T[], random = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Draw `count` pairs at random. Covers at least three categories when the pool allows it,
 * and on Easy (`separateGroups`) never draws two pairs from the same confusable group.
 */
export function drawPairs(
  pool: readonly Pair[],
  count: number,
  { separateGroups = false, random = Math.random } = {},
): Pair[] {
  const shuffled = shuffle(pool, random);
  const picked: Pair[] = [];
  const usedGroups = new Set<string>();

  const canPick = (p: Pair) =>
    !picked.includes(p) && !(separateGroups && p.group && usedGroups.has(p.group));
  const pick = (p: Pair) => {
    picked.push(p);
    if (p.group) usedGroups.add(p.group);
  };

  const categories = shuffle([...new Set(shuffled.map((p) => p.category))], random);
  const seedCount = Math.min(MIN_CATEGORIES, categories.length, count);
  for (const category of categories.slice(0, seedCount)) {
    const p = shuffled.find((x) => x.category === category && canPick(x));
    if (p) pick(p);
  }

  for (const p of shuffled) {
    if (picked.length >= count) break;
    if (canPick(p)) pick(p);
  }

  // If group separation left us short (tiny pools), fill without it.
  for (const p of shuffled) {
    if (picked.length >= count) break;
    if (!picked.includes(p)) pick(p);
  }

  return picked;
}

export function buildCards(pairs: readonly Pair[], random = Math.random): GameCard[] {
  const cards = pairs.flatMap((p): GameCard[] => [
    { uid: `${p.id}:situation`, pairId: p.id, kind: "situation" },
    { uid: `${p.id}:benefit`, pairId: p.id, kind: "benefit" },
  ]);
  return shuffle(cards, random);
}

export function isMatch(a: GameCard, b: GameCard): boolean {
  return a.pairId === b.pairId && a.kind !== b.kind;
}

/** 3 stars for a near-perfect game, 1 star for finishing. */
export function starRating(moves: number, pairCount: number): 1 | 2 | 3 {
  if (moves <= Math.ceil(pairCount * 1.75)) return 3;
  if (moves <= Math.ceil(pairCount * 2.5)) return 2;
  return 1;
}
