import { useEffect, useState, type KeyboardEvent } from "react";
import type { Category, GameCard, Pair } from "../types";
import { CategoryIcon, CheckIcon, SpeechIcon, StarIcon } from "./Icons";

interface CardProps {
  card: GameCard;
  pair: Pair;
  category: Category;
  index: number;
  faceUp: boolean;
  matched: boolean;
  compact: boolean;
  onFlip: () => void;
  onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => void;
  buttonRef: (el: HTMLButtonElement | null) => void;
}

export function Card({
  card,
  pair,
  category,
  index,
  faceUp,
  matched,
  compact,
  onFlip,
  onKeyDown,
  buttonRef,
}: CardProps) {
  const isSituation = card.kind === "situation";
  const text = isSituation ? pair.situation : pair.benefit;
  // Face text stays out of the DOM while face down; kept briefly so the flip-back animation shows it.
  const [showFront, setShowFront] = useState(faceUp);
  useEffect(() => {
    if (faceUp) {
      setShowFront(true);
      return;
    }
    const id = window.setTimeout(() => setShowFront(false), 500);
    return () => window.clearTimeout(id);
  }, [faceUp]);
  const label = !faceUp
    ? `Card ${index + 1}, face down`
    : `Card ${index + 1}, ${isSituation ? "situation" : "benefit"}${matched ? ", matched" : ""}: ${text}`;

  return (
    <div className="card-scene h-full min-w-0">
      <button
        ref={buttonRef}
        type="button"
        aria-label={label}
        aria-disabled={faceUp || undefined}
        onClick={onFlip}
        onKeyDown={onKeyDown}
        className={`group block h-full w-full rounded-lg text-left ${
          compact ? "min-h-36" : "min-h-40 sm:min-h-44"
        } ${faceUp ? "cursor-default" : "cursor-pointer"}`}
      >
        <span className="card-inner" data-flipped={faceUp}>
          {/* Back: one design for every card, so it gives no hint */}
          <span
            className="card-face card-face--back card-back-pattern flex items-center justify-center rounded-lg shadow-md ring-1 ring-primary-darker/20 transition-transform group-hover:-translate-y-0.5 group-hover:shadow-lg"
            aria-hidden="true"
          >
            <span className="flex size-12 items-center justify-center rounded-full border-2 border-white/80 bg-white/10 text-white">
              <StarIcon size={24} />
            </span>
          </span>

          {/* Front */}
          <span
            className={`card-face card-face--front relative flex flex-col rounded-lg shadow-md ${
              compact ? "p-2 sm:p-3" : "p-3"
            } ${
              isSituation
                ? "bg-white text-ink ring-2 ring-primary-alt-darkest"
                : "bg-primary-darker text-white ring-2 ring-primary-darker"
            } ${matched ? "card-matched outline-4 outline-offset-2 outline-success-dark" : ""}`}
            aria-hidden="true"
          >
            {(showFront || faceUp) && (
              <>
                <span
                  className={`flex font-bold uppercase ${
                    compact
                      ? "flex-col items-start gap-1 text-[0.625rem] tracking-normal sm:flex-row sm:items-center sm:gap-1.5 sm:text-xs sm:tracking-wider"
                      : "items-center gap-1.5 text-xs tracking-wider"
                  } ${isSituation ? "text-primary-alt-darkest" : "text-primary-lighter"}`}
                >
                  {isSituation ? (
                    <>
                      <SpeechIcon size={16} className="shrink-0" />
                      Situation
                    </>
                  ) : (
                    <>
                      <span
                        className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white"
                        style={{ color: category.color }}
                        title={category.label}
                      >
                        <CategoryIcon category={category.icon} size={15} />
                      </span>
                      Benefit
                    </>
                  )}
                </span>

                <span
                  className={`mt-2 block break-words ${compact ? "hyphens-auto sm:hyphens-manual" : ""} ${
                    isSituation
                      ? "text-base leading-snug"
                      : `font-bold leading-tight ${compact ? "text-base sm:text-lg" : "text-lg"}`
                  }`}
                  lang="en"
                >
                  {text}
                </span>

                {matched && (
                  <span className="absolute -right-2.5 -top-2.5 flex size-7 items-center justify-center rounded-full bg-success-dark text-white shadow">
                    <CheckIcon size={16} />
                  </span>
                )}
              </>
            )}
          </span>
        </span>
      </button>
    </div>
  );
}
