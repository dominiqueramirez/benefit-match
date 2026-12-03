import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import type { Category, CategoryId, Difficulty, GameCard, GameResult, Pair } from "../types";
import { DIFFICULTIES, isMatch } from "../lib/game";
import { sounds } from "../lib/sound";
import { Card } from "./Card";
import { DidYouKnow } from "./DidYouKnow";

const FLIP_BACK_MS = 1500;

const gridCols: Record<Difficulty, string> = {
  easy: "grid-cols-2 sm:grid-cols-4",
  medium: "grid-cols-3 sm:grid-cols-4",
  hard: "grid-cols-4",
};

interface Props {
  difficulty: Difficulty;
  pairs: Pair[];
  cards: GameCard[];
  categories: Record<CategoryId, Category>;
  timer: boolean;
  sound: boolean;
  onFinish: (result: GameResult) => void;
  onRestart: () => void;
  onChangeDifficulty: () => void;
}

export function GameBoard({
  difficulty,
  pairs,
  cards,
  categories,
  timer,
  sound,
  onFinish,
  onRestart,
  onChangeDifficulty,
}: Props) {
  const pairById = useMemo(() => new Map(pairs.map((p) => [p.id, p])), [pairs]);
  const [faceUp, setFaceUp] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [lastMatch, setLastMatch] = useState<string | null>(null);
  const [noteOpen, setNoteOpen] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const flipBackTimer = useRef<number | undefined>(undefined);
  const finishTimer = useRef<number | undefined>(undefined);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const grid = useRef<HTMLDivElement>(null);
  const done = matched.length === pairs.length;

  useEffect(
    () => () => {
      window.clearTimeout(flipBackTimer.current);
      window.clearTimeout(finishTimer.current);
    },
    [],
  );

  useEffect(() => {
    if (!timer || startedAt === null || done) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [timer, startedAt, done]);

  const elapsed = startedAt === null ? 0 : Math.max(0, Math.floor((now - startedAt) / 1000));

  const announce = (msg: string) =>
    // Alternate a trailing space so identical messages are still read again.
    setAnnouncement((prev) => (prev === msg ? `${msg}\u00a0` : msg));

  const describe = (card: GameCard) => {
    const pair = pairById.get(card.pairId)!;
    const text = card.kind === "situation" ? `Situation: ${pair.situation}` : `Benefit: ${pair.benefit}`;
    return /[.!?]$/.test(text) ? text : `${text}.`;
  };

  const flip = (card: GameCard) => {
    if (done || matched.includes(card.pairId) || faceUp.includes(card.uid)) return;

    window.clearTimeout(flipBackTimer.current);
    if (startedAt === null) {
      setStartedAt(Date.now());
      setNow(Date.now());
    }
    if (sound) sounds.flip();

    // A third click while a non-match is showing starts a fresh turn right away.
    const open = faceUp.length === 2 ? [] : faceUp;
    if (open.length === 0) {
      setFaceUp([card.uid]);
      announce(describe(card));
      return;
    }

    const first = cards.find((c) => c.uid === open[0])!;
    setMoves((m) => m + 1);

    if (isMatch(first, card)) {
      const pair = pairById.get(card.pairId)!;
      const found = matched.length + 1;
      setMatched((m) => [...m, card.pairId]);
      setFaceUp([]);
      setLastMatch(card.pairId);
      setNoteOpen(true);
      if (sound) (found === pairs.length ? sounds.win : sounds.match)();
      announce(
        `${describe(card)} It's a match! ${pair.benefit}. ${found} of ${pairs.length} pairs found.` +
          (found === pairs.length ? " All pairs matched!" : " A Did you know note is below the board."),
      );
      if (found === pairs.length) {
        const seconds = timer && startedAt !== null ? Math.round((Date.now() - startedAt) / 1000) : null;
        const finalMoves = moves + 1;
        finishTimer.current = window.setTimeout(
          () => onFinish({ difficulty, moves: finalMoves, seconds, pairs }),
          1400,
        );
      }
      return;
    }

    setFaceUp([first.uid, card.uid]);
    announce(`${describe(card)} Not a match. The cards will flip back.`);
    flipBackTimer.current = window.setTimeout(() => setFaceUp([]), FLIP_BACK_MS);
  };

  const onKeyDown = useCallback((e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const cols = grid.current
      ? getComputedStyle(grid.current).gridTemplateColumns.split(" ").length
      : 4;
    const last = buttons.current.length - 1;
    const target: Record<string, number> = {
      ArrowRight: Math.min(index + 1, last),
      ArrowLeft: Math.max(index - 1, 0),
      ArrowDown: index + cols <= last ? index + cols : index,
      ArrowUp: index - cols >= 0 ? index - cols : index,
      Home: 0,
      End: last,
    };
    if (!(e.key in target)) return;
    e.preventDefault();
    buttons.current[target[e.key]]?.focus();
  }, []);

  const matchedPair = lastMatch ? pairById.get(lastMatch) : undefined;
  const config = DIFFICULTIES[difficulty];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold leading-tight">
            {config.label} game <span className="font-normal text-base-dark">· {config.pairs} pairs</span>
          </h1>
          <p className="mt-1 text-base-darker">
            Flip two cards at a time. Match each situation to the benefit that helps.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-secondary py-2" onClick={onRestart}>
            New game
          </button>
          <button type="button" className="btn btn-secondary py-2" onClick={onChangeDifficulty}>
            Change difficulty
          </button>
        </div>
      </div>

      <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-2 rounded-lg bg-base-lightest px-4 py-3 text-lg">
        <div className="flex gap-2">
          <dt className="text-base-dark">Moves</dt>
          <dd className="font-bold tabular-nums">{moves}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="text-base-dark">Pairs found</dt>
          <dd className="font-bold tabular-nums">
            {matched.length} of {pairs.length}
          </dd>
        </div>
        {timer && (
          <div className="flex gap-2">
            <dt className="text-base-dark">Time</dt>
            <dd className="font-bold tabular-nums">{formatTime(elapsed)}</dd>
          </div>
        )}
      </dl>

      <div
        ref={grid}
        role="group"
        aria-label={`Game board, ${cards.length} cards. Use Tab or the arrow keys to move between cards, and Enter or Space to flip.`}
        className={`mt-5 grid gap-2.5 sm:gap-4 ${gridCols[difficulty]}`}
      >
        {cards.map((card, i) => {
          const pair = pairById.get(card.pairId)!;
          const isMatched = matched.includes(card.pairId);
          return (
            <Card
              key={card.uid}
              card={card}
              pair={pair}
              category={categories[pair.category]}
              index={i}
              faceUp={isMatched || faceUp.includes(card.uid)}
              matched={isMatched}
              compact={difficulty === "hard"}
              onFlip={() => flip(card)}
              onKeyDown={(e) => onKeyDown(e, i)}
              buttonRef={(el) => {
                buttons.current[i] = el;
              }}
            />
          );
        })}
      </div>

      <div role="status" aria-live="polite" className="sr-only">
        {announcement}
      </div>

      {matchedPair && noteOpen && (
        <>
          <DidYouKnow
            pair={matchedPair}
            category={categories[matchedPair.category]}
            onClose={() => setNoteOpen(false)}
          />
          {/* Room so the phone bottom sheet never hides the last row of cards */}
          <div className="h-72 sm:hidden" aria-hidden="true" />
        </>
      )}
    </div>
  );
}

export function formatTime(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}
