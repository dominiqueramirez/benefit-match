import { describe, expect, it } from "vitest";
import deckJson from "../../public/pairs.json";
import type { Deck } from "../types";
import { buildCards, drawPairs, isMatch, shuffle, starRating } from "./game";

const deck = deckJson as Deck;

describe("drawPairs", () => {
  it("draws the requested number of unique pairs", () => {
    for (const n of [4, 6, 8]) {
      const picked = drawPairs(deck.pairs, n);
      expect(picked).toHaveLength(n);
      expect(new Set(picked.map((p) => p.id)).size).toBe(n);
    }
  });

  it("covers at least three categories when drawing from all topics", () => {
    for (let i = 0; i < 200; i++) {
      const picked = drawPairs(deck.pairs, 4);
      expect(new Set(picked.map((p) => p.category)).size).toBeGreaterThanOrEqual(3);
    }
  });

  it("keeps confusable pairs apart on Easy", () => {
    for (let i = 0; i < 200; i++) {
      const groups = drawPairs(deck.pairs, 4, { separateGroups: true })
        .map((p) => p.group)
        .filter(Boolean);
      expect(new Set(groups).size).toBe(groups.length);
    }
  });

  it("only draws from the given pool", () => {
    const pool = deck.pairs.filter((p) => p.category === "education");
    const picked = drawPairs(pool, 6);
    expect(picked.every((p) => p.category === "education")).toBe(true);
  });
});

describe("cards and matching", () => {
  it("builds one situation and one benefit card per pair", () => {
    const pairs = deck.pairs.slice(0, 6);
    const cards = buildCards(pairs);
    expect(cards).toHaveLength(12);
    for (const p of pairs) {
      const kinds = cards.filter((c) => c.pairId === p.id).map((c) => c.kind).sort();
      expect(kinds).toEqual(["benefit", "situation"]);
    }
  });

  it("matches only a situation with its own benefit", () => {
    const [a, b] = deck.pairs;
    const sa = { uid: "1", pairId: a.id, kind: "situation" as const };
    const ba = { uid: "2", pairId: a.id, kind: "benefit" as const };
    const sb = { uid: "3", pairId: b.id, kind: "situation" as const };
    const bb = { uid: "4", pairId: b.id, kind: "benefit" as const };
    expect(isMatch(sa, ba)).toBe(true);
    expect(isMatch(sa, sb)).toBe(false);
    expect(isMatch(ba, bb)).toBe(false);
    expect(isMatch(sa, bb)).toBe(false);
  });

  it("shuffle keeps every item", () => {
    const items = [1, 2, 3, 4, 5, 6];
    expect(shuffle(items).sort()).toEqual(items);
  });
});

describe("starRating", () => {
  it("rewards near-perfect games", () => {
    expect(starRating(4, 4)).toBe(3);
    expect(starRating(7, 4)).toBe(3);
    expect(starRating(10, 4)).toBe(2);
    expect(starRating(11, 4)).toBe(1);
  });
});
