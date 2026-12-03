import { useEffect, useMemo, useRef, useState } from "react";
import type { Category, CategoryId, Deck, Difficulty, GameCard, GameResult, Pair, Settings } from "./types";
import { DIFFICULTIES, buildCards, drawPairs } from "./lib/game";
import { getBestScores, loadSettings, saveBestScore, saveSettings } from "./lib/storage";
import { SiteHeader } from "./components/SiteHeader";
import { SiteFooter } from "./components/SiteFooter";
import { StartScreen } from "./components/StartScreen";
import { GameBoard } from "./components/GameBoard";
import { EndScreen } from "./components/EndScreen";

type Screen =
  | { name: "start" }
  | { name: "play"; difficulty: Difficulty; pairs: Pair[]; cards: GameCard[]; key: number }
  | { name: "end"; result: GameResult; newBest: boolean };

function isPair(p: Partial<Pair>): p is Pair {
  return Boolean(
    p.id && p.category && p.situation && p.benefit && p.explanation && p.source &&
      typeof p.url === "string" && p.url.startsWith("https://"),
  );
}

export default function App() {
  const [deck, setDeck] = useState<Deck | null>(null);
  const [error, setError] = useState(false);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [screen, setScreen] = useState<Screen>({ name: "start" });
  const [best, setBest] = useState(getBestScores);
  const main = useRef<HTMLElement>(null);

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}pairs.json`)
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json() as Promise<Deck>;
      })
      .then((d) => {
        const categoryIds = d.categories.map((c) => c.id);
        const pairs = d.pairs.filter((p) => isPair(p) && categoryIds.includes(p.category));
        setDeck({ ...d, pairs });
        setSettings(loadSettings(categoryIds));
      })
      .catch(() => setError(true));
  }, []);

  const categories = useMemo(
    () =>
      Object.fromEntries((deck?.categories ?? []).map((c) => [c.id, c])) as Record<CategoryId, Category>,
    [deck],
  );

  const updateSettings = (s: Settings) => {
    setSettings(s);
    saveSettings(s);
  };

  const startGame = (difficulty: Difficulty) => {
    if (!deck || !settings) return;
    const pool = deck.pairs.filter((p) => settings.categories.includes(p.category));
    const pairs = drawPairs(pool, DIFFICULTIES[difficulty].pairs, {
      separateGroups: difficulty === "easy",
    });
    setScreen({ name: "play", difficulty, pairs, cards: buildCards(pairs), key: Date.now() });
    main.current?.scrollIntoView({ block: "start" });
  };

  const finishGame = (result: GameResult) => {
    const newBest = saveBestScore(result.difficulty, { moves: result.moves, seconds: result.seconds });
    setBest(getBestScores());
    setScreen({ name: "end", result, newBest });
    window.scrollTo({ top: 0 });
  };

  const goHome = () => {
    setScreen({ name: "start" });
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader onHome={goHome} />
      <main ref={main} id="main" className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:py-10">
        {error && (
          <div role="alert" className="rounded-lg border-l-8 border-[#d54309] bg-[#f4e3db] p-5">
            <h1 className="text-xl font-bold">We couldn’t load the game cards</h1>
            <p className="mt-1">Check your connection and refresh the page to try again.</p>
          </div>
        )}
        {!error && (!deck || !settings) && <p>Loading cards…</p>}
        {deck && settings && screen.name === "start" && (
          <StartScreen
            categories={deck.categories}
            pairs={deck.pairs}
            settings={settings}
            best={best}
            onSettingsChange={updateSettings}
            onStart={startGame}
          />
        )}
        {deck && settings && screen.name === "play" && (
          <GameBoard
            key={screen.key}
            difficulty={screen.difficulty}
            pairs={screen.pairs}
            cards={screen.cards}
            categories={categories}
            timer={settings.timer}
            sound={settings.sound}
            onFinish={finishGame}
            onRestart={() => startGame(screen.difficulty)}
            onChangeDifficulty={goHome}
          />
        )}
        {deck && screen.name === "end" && (
          <EndScreen
            result={screen.result}
            newBest={screen.newBest}
            categories={categories}
            onPlayAgain={() => startGame(screen.result.difficulty)}
            onChangeDifficulty={goHome}
          />
        )}
      </main>
      <SiteFooter source={deck?.source} />
    </div>
  );
}
