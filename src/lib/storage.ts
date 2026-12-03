import type { CategoryId, Difficulty, Settings } from "../types";

// Everything stays in this browser's localStorage; nothing is sent anywhere.
const BEST_KEY = "benefit-match:best";
const SETTINGS_KEY = "benefit-match:settings";

export interface BestScore {
  moves: number;
  seconds: number | null;
}

type BestScores = Partial<Record<Difficulty, BestScore>>;

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be unavailable (private mode, quota); the game still works.
  }
}

export function getBestScores(): BestScores {
  return read<BestScores>(BEST_KEY, {});
}

/** Saves the score if it beats the stored one. Returns true when it's a new best. */
export function saveBestScore(difficulty: Difficulty, score: BestScore): boolean {
  const all = getBestScores();
  const prev = all[difficulty];
  const better =
    !prev ||
    score.moves < prev.moves ||
    (score.moves === prev.moves &&
      score.seconds !== null &&
      (prev.seconds === null || score.seconds < prev.seconds));
  if (better) write(BEST_KEY, { ...all, [difficulty]: score });
  return better;
}

export function loadSettings(allCategories: CategoryId[]): Settings {
  const saved = read<Partial<Settings>>(SETTINGS_KEY, {});
  const categories = (saved.categories ?? []).filter((c) => allCategories.includes(c));
  return {
    timer: saved.timer ?? false,
    sound: saved.sound ?? false,
    categories: categories.length ? categories : allCategories,
  };
}

export function saveSettings(settings: Settings) {
  write(SETTINGS_KEY, settings);
}
