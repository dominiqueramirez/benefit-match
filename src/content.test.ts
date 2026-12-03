import { describe, expect, it } from "vitest";
import deckJson from "../public/pairs.json";
import type { Deck } from "./types";

// Content rules from the PRD (section 5.1), checked on every test run.
const deck = deckJson as Deck;
const categoryIds = deck.categories.map((c) => c.id);

describe("pairs.json content", () => {
  it("has unique ids", () => {
    const ids = deck.pairs.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(deck.pairs.map((p) => [p.id, p] as const))("%s follows the card rules", (_, p) => {
    expect(categoryIds).toContain(p.category);
    expect(p.situation.length).toBeLessThanOrEqual(70);
    expect(p.situation).toMatch(/\byou(r|'re|’re)?\b/i);
    expect(p.benefit.split(/\s+/).length).toBeLessThanOrEqual(4);
    expect(p.explanation.length).toBeGreaterThan(0);
    expect(p.url).toMatch(/^https:\/\//);
    expect(p.source.page).toBeGreaterThan(0);
    expect(p.source.pdfPage).toBe(p.source.page + 6);
    expect(p.lastChecked).toMatch(/^\d{4}-\d{2}$/);
  });

  it("has enough pairs in the full deck for Hard mode", () => {
    expect(deck.pairs.length).toBeGreaterThanOrEqual(8);
  });

  it("uses no eligibility promises", () => {
    for (const p of deck.pairs) {
      expect(p.explanation).not.toMatch(/\byou (will|are) (get|qualify|eligible)/i);
    }
  });
});
