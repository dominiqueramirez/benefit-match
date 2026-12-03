import { PhoneIcon } from "./Icons";

export function SiteHeader({ onHome }: { onHome: () => void }) {
  return (
    <header>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:bg-white focus:p-3"
      >
        Skip to main content
      </a>

      <div className="bg-base-lightest text-sm">
        <p className="mx-auto max-w-5xl px-4 py-1.5">
          <strong>Not an official VA website.</strong> An independent learning game based on VA’s
          2026 Federal Benefits booklet.
        </p>
      </div>

      <div className="bg-primary-darker text-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-4">
          <button
            type="button"
            onClick={onHome}
            className="flex items-center gap-3 rounded text-left text-white"
          >
            <Logo />
            <span>
              <span className="block text-2xl font-bold leading-none tracking-tight">
                Benefit Match
              </span>
              <span className="mt-1 block text-sm text-primary-lighter">
                Match life situations with VA benefits
              </span>
            </span>
          </button>

          <a
            href="https://www.veteranscrisisline.net/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded border border-white/40 px-3 py-2 text-sm font-semibold text-white no-underline hover:bg-white/10 hover:text-white"
          >
            <PhoneIcon size={18} />
            <span>
              Talk to the Veterans Crisis Line now
              <span className="sr-only"> (opens in a new tab)</span>
            </span>
          </a>
        </div>
      </div>
    </header>
  );
}

function Logo() {
  return (
    <svg width="44" height="44" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <rect x="3" y="5" width="16" height="22" rx="3" fill="#fff" opacity="0.25" />
      <rect x="13" y="5" width="16" height="22" rx="3" fill="#005ea2" stroke="#fff" strokeWidth="1.5" />
      <path
        d="M17 16l3 3 5-6"
        fill="none"
        stroke="#fff"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
