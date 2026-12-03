import type { Deck } from "../types";

export function SiteFooter({ source }: { source?: Deck["source"] }) {
  return (
    <footer className="mt-12 bg-primary-darker text-white [&_a]:text-white [&_a:hover]:text-primary-lighter">
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 sm:grid-cols-2">
        <div>
          <h2 className="text-lg font-bold">About this game</h2>
          <p className="mt-2 text-sm leading-relaxed">
            Benefit Match is an independent learning game. It is not an official U.S. Department
            of Veterans Affairs website and doesn’t decide who qualifies for benefits. Visit{" "}
            <a href="https://www.va.gov/" target="_blank" rel="noopener noreferrer">
              VA.gov<span className="sr-only"> (opens in a new tab)</span>
            </a>{" "}
            to learn if you’re eligible.
          </p>
          <p className="mt-3 text-sm leading-relaxed">
            Facts come from{" "}
            <a
              href={source?.url ?? "https://www.va.gov/opa/publications/"}
              target="_blank"
              rel="noopener noreferrer"
            >
              <cite className="not-italic">
                {source?.title ??
                  "Federal Benefits for Veterans, Dependents, Survivors, and Caregivers, 2026 Edition"}
              </cite>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            . {source?.note} Each “Did you know?” note lists the booklet page it comes from.
          </p>
          <p className="mt-3 text-sm leading-relaxed">
            No personal data is collected. Best scores are saved only in this browser.
          </p>
        </div>

        <div>
          <h2 className="text-lg font-bold">Need help now?</h2>
          <p className="mt-2 text-sm leading-relaxed">
            The Veterans Crisis Line offers 24/7, confidential support for Veterans and their
            loved ones. You don’t have to be enrolled in VA benefits or health care.
          </p>
          <ul className="mt-3 space-y-1 text-sm">
            <li>
              Call: <a href="tel:988">Dial 988 then press 1</a>
            </li>
            <li>
              Text: <a href="sms:838255">838255</a>
            </li>
            <li>
              Chat:{" "}
              <a
                href="https://www.veteranscrisisline.net/get-help-now/chat/"
                target="_blank"
                rel="noopener noreferrer"
              >
                VeteransCrisisLine.net/chat<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
