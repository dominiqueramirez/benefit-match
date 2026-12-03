import { useEffect, useRef } from "react";
import type { Category, CategoryId, GameResult } from "../types";
import { DIFFICULTIES, starRating } from "../lib/game";
import { CategoryIcon, StarIcon } from "./Icons";
import { formatTime } from "./GameBoard";
import { LearnMoreLink, SourceNote } from "./LearnMore";

interface Props {
  result: GameResult;
  newBest: boolean;
  categories: Record<CategoryId, Category>;
  onPlayAgain: () => void;
  onChangeDifficulty: () => void;
}

export function EndScreen({ result, newBest, categories, onPlayAgain, onChangeDifficulty }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  const stars = starRating(result.moves, result.pairs.length);

  useEffect(() => heading.current?.focus(), []);

  return (
    <div>
      <div className="rounded-lg bg-primary-darker px-5 py-8 text-center text-white sm:px-8">
        <h1 ref={heading} tabIndex={-1} className="text-4xl font-bold outline-none">
          All matched!
        </h1>
        <p className="mt-4 flex justify-center gap-1 text-warning" role="img" aria-label={`${stars} out of 3 stars`}>
          {[1, 2, 3].map((n) => (
            <StarIcon key={n} size={44} filled={n <= stars} className={n <= stars ? "" : "text-white/40"} />
          ))}
        </p>
        <p className="mt-3 text-xl">
          {DIFFICULTIES[result.difficulty].label}: {result.pairs.length} pairs in{" "}
          <strong>{result.moves} moves</strong>
          {result.seconds !== null && (
            <>
              {" "}
              and <strong>{formatTime(result.seconds)}</strong>
            </>
          )}
          .
        </p>
        {newBest && (
          <p className="mt-2 inline-block rounded-full bg-success-dark px-3 py-1 font-semibold">
            New best score for {DIFFICULTIES[result.difficulty].label}!
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" className="btn bg-white text-primary-darker hover:bg-primary-lighter" onClick={onPlayAgain}>
            Play again
          </button>
          <button
            type="button"
            className="btn text-white shadow-[inset_0_0_0_2px_#fff] hover:bg-white/10"
            onClick={onChangeDifficulty}
          >
            Change difficulty
          </button>
        </div>
      </div>

      <section aria-labelledby="learned-heading" className="mt-10">
        <h2 id="learned-heading" className="text-2xl font-bold">
          Benefits you matched
        </h2>
        <p className="mt-1 text-base-darker">
          This game doesn’t decide eligibility. Follow the links to learn if you may qualify.
        </p>
        <ul className="mt-5 grid gap-4 md:grid-cols-2">
          {result.pairs.map((p) => {
            const c = categories[p.category];
            return (
              <li key={p.id} className="flex flex-col rounded-lg border border-base-lighter bg-white p-5 shadow-sm">
                <p className="flex items-center gap-2 text-sm font-semibold" style={{ color: c.color }}>
                  <CategoryIcon category={c.icon} size={18} />
                  {c.label}
                </p>
                <h3 className="mt-1 text-xl font-bold leading-tight">{p.benefit}</h3>
                <p className="mt-2 italic text-base-darker">“{p.situation}”</p>
                <p className="mt-2 leading-relaxed">{p.explanation}</p>
                <p className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-1 pt-3">
                  <LearnMoreLink url={p.url} benefit={p.benefit} />
                  <SourceNote pair={p} />
                </p>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
