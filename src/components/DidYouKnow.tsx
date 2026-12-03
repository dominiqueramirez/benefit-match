import type { Category, Pair } from "../types";
import { CategoryIcon, CloseIcon } from "./Icons";
import { LearnMoreLink, SourceNote } from "./LearnMore";

interface Props {
  pair: Pair;
  category: Category;
  onClose: () => void;
}

/** Shown after each match. Never blocks play: a sticky strip on desktop, a dismissible bottom sheet on phones. */
export function DidYouKnow({ pair, category, onClose }: Props) {
  return (
    <section
      key={pair.id}
      aria-labelledby="dyk-heading"
      className="sheet-in fixed inset-x-0 bottom-0 z-30 max-h-[40vh] overflow-y-auto border-t-4 border-primary bg-primary-alt-lightest px-4 pb-5 pt-4 shadow-[0_-4px_16px_rgb(0_0_0/0.15)] sm:sticky sm:bottom-4 sm:z-20 sm:mt-6 sm:max-h-[40vh] sm:rounded-lg sm:border-l-8 sm:border-t-0 sm:border-primary sm:px-6 sm:py-5 sm:shadow-lg"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-primary-alt-darkest">
            <span
              className="flex size-6 items-center justify-center rounded-full bg-white"
              style={{ color: category.color }}
            >
              <CategoryIcon category={category.icon} size={15} />
            </span>
            Did you know?
          </p>
          <h2 id="dyk-heading" className="mt-1 text-xl font-bold leading-tight">
            {pair.benefit}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="-mr-1 rounded p-1 text-base-dark hover:bg-black/5"
        >
          <CloseIcon size={22} />
          <span className="sr-only">Close note</span>
        </button>
      </div>
      <p className="mt-2 max-w-[72ex] leading-relaxed">{pair.explanation}</p>
      <p className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1">
        <LearnMoreLink url={pair.url} benefit={pair.benefit} />
        <SourceNote pair={pair} />
      </p>
    </section>
  );
}
