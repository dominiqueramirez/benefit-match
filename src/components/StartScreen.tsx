import type { Category, CategoryId, Difficulty, Pair, Settings } from "../types";
import { DIFFICULTIES } from "../lib/game";
import type { BestScore } from "../lib/storage";
import { CategoryIcon, CheckIcon, SpeechIcon } from "./Icons";
import { formatTime } from "./GameBoard";

interface Props {
  categories: Category[];
  pairs: Pair[];
  settings: Settings;
  best: Partial<Record<Difficulty, BestScore>>;
  onSettingsChange: (s: Settings) => void;
  onStart: (d: Difficulty) => void;
}

export function StartScreen({ categories, pairs, settings, best, onSettingsChange, onStart }: Props) {
  const pool = pairs.filter((p) => settings.categories.includes(p.category));

  const toggleCategory = (id: CategoryId) => {
    const has = settings.categories.includes(id);
    const next = has ? settings.categories.filter((c) => c !== id) : [...settings.categories, id];
    if (next.length) onSettingsChange({ ...settings, categories: next });
  };
  const allOn = settings.categories.length === categories.length;

  return (
    <div>
      <div className="grid items-center gap-8 md:grid-cols-[1fr_auto]">
        <div>
          <h1 className="text-4xl font-bold leading-tight sm:text-5xl">Benefit Match</h1>
          <p className="mt-3 max-w-[60ch] text-xl leading-snug text-base-darker">
            Match each situation to the benefit that helps.
          </p>
          <p className="mt-3 max-w-[65ch] leading-relaxed">
            Flip two cards at a time. Each pair is one <strong>Situation</strong> card and the{" "}
            <strong>Benefit</strong> card that fits it. When you find a pair, you’ll learn a fact
            from VA’s 2026 Federal Benefits booklet and get a link to learn more.
          </p>
        </div>
        <SampleCards />
      </div>

      <section aria-labelledby="difficulty-heading" className="mt-10">
        <h2 id="difficulty-heading" className="text-2xl font-bold">
          Choose a difficulty to start
        </h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-3">
          {(Object.keys(DIFFICULTIES) as Difficulty[]).map((d) => {
            const cfg = DIFFICULTIES[d];
            const available = pool.length >= cfg.pairs;
            const score = best[d];
            return (
              <li key={d}>
                <button
                  type="button"
                  disabled={!available}
                  onClick={() => onStart(d)}
                  className="group flex h-full w-full flex-col items-start rounded-lg border-2 border-primary bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:bg-primary-lighter hover:shadow-md disabled:cursor-not-allowed disabled:border-base-light disabled:bg-base-lightest disabled:text-base-dark disabled:hover:translate-y-0 disabled:hover:shadow-sm"
                  aria-describedby={`${d}-desc`}
                >
                  <span className="text-2xl font-bold text-primary group-disabled:text-base-dark">
                    {cfg.label}
                  </span>
                  <span id={`${d}-desc`} className="mt-1 text-base-darker">
                    {cfg.pairs} pairs · {cfg.pairs * 2} cards
                    {!available && (
                      <span className="mt-1 block text-sm">
                        Pick more topics to play this level.
                      </span>
                    )}
                    {available && score && (
                      <span className="mt-2 block text-sm font-semibold text-success-darker">
                        Your best: {score.moves} moves
                        {score.seconds !== null && `, ${formatTime(score.seconds)}`}
                      </span>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="options-heading" className="mt-10 rounded-lg bg-base-lightest p-5 sm:p-6">
        <h2 id="options-heading" className="text-xl font-bold">
          Game options
        </h2>

        <fieldset className="mt-4">
          <legend className="font-semibold">Topics</legend>
          <p className="text-sm text-base-dark">
            Cards are drawn at random from the topics you pick.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={allOn}
              onClick={() =>
                onSettingsChange({ ...settings, categories: categories.map((c) => c.id) })
              }
              className={chip(allOn)}
            >
              {allOn && <CheckIcon size={16} />}
              All topics
            </button>
            {categories.map((c) => {
              const on = settings.categories.includes(c.id);
              const count = pairs.filter((p) => p.category === c.id).length;
              return (
                <label key={c.id} className={`${chip(on)} cursor-pointer`}>
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={on}
                    onChange={() => toggleCategory(c.id)}
                  />
                  <span style={{ color: on ? undefined : c.color }}>
                    <CategoryIcon category={c.icon} size={16} />
                  </span>
                  {c.label}
                  <span className="sr-only">, {count} pairs</span>
                </label>
              );
            })}
          </div>
          <p className="mt-2 text-sm text-base-dark" aria-live="polite">
            {pool.length} pairs available.
          </p>
        </fieldset>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:gap-8">
          <Toggle
            label="Show a timer"
            hint="The timer never ends the game."
            checked={settings.timer}
            onChange={(v) => onSettingsChange({ ...settings, timer: v })}
          />
          <Toggle
            label="Play sounds"
            hint="Quiet tones for flips and matches."
            checked={settings.sound}
            onChange={(v) => onSettingsChange({ ...settings, sound: v })}
          />
        </div>
      </section>
    </div>
  );
}

function chip(on: boolean) {
  return `inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-sm font-semibold transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus ${
    on
      ? "border-primary-darker bg-primary-darker text-white"
      : "border-base-light bg-white text-ink hover:border-primary"
  }`;
}

function Toggle({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className="relative mt-0.5 inline-block h-6 w-11 shrink-0 rounded-full bg-base-dark transition-colors peer-checked:bg-primary peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5"
      />
      <span>
        <span className="block font-semibold">{label}</span>
        <span className="block text-sm text-base-dark">{hint}</span>
      </span>
    </label>
  );
}

function SampleCards() {
  return (
    <div className="hidden gap-3 md:flex" aria-hidden="true">
      <div className="w-40 -rotate-3 rounded-lg bg-white p-3 shadow-md ring-2 ring-primary-alt-darkest">
        <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary-alt-darkest">
          <SpeechIcon size={16} /> Situation
        </span>
        <span className="mt-2 block leading-snug">
          Your private college charges more than the GI Bill will pay.
        </span>
      </div>
      <div className="w-40 rotate-3 rounded-lg bg-primary-darker p-3 text-white shadow-md">
        <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary-lighter">
          <span className="flex size-6 items-center justify-center rounded-full bg-white text-[#bd5727]">
            <CategoryIcon category="education" size={15} />
          </span>
          Benefit
        </span>
        <span className="mt-2 block text-lg font-bold leading-tight">Yellow Ribbon Program</span>
      </div>
    </div>
  );
}
