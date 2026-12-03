# Benefit Match

A memory game that pairs real-life situations with the VA benefits that can help. Each pair is a **Situation** card and its matching **Benefit** card. After each match, a "Did you know?" note explains the benefit and links to the official page.

> Not an official U.S. Department of Veterans Affairs website. The game doesn't decide eligibility. It uses no VA seal or logo (see 38 CFR 1.9).

## Content source

Every card comes from *Federal Benefits for Veterans, Dependents, Survivors, and Caregivers, 2026 Edition* (validated by VA as of October 10, 2026), available at <https://www.va.gov/opa/publications/>.

All cards live in [`public/pairs.json`](public/pairs.json). Each entry stores:

| Field | Meaning |
| --- | --- |
| `id` | Unique ID shared by the Situation and Benefit cards |
| `category` | One of the IDs in `categories` |
| `group` | Optional. Pairs in the same group are easy to confuse, so Easy mode keeps them apart |
| `situation` | Second person, 70 characters or fewer |
| `benefit` | 4 words or fewer |
| `explanation` | Near-verbatim text from the booklet |
| `url` | Link printed in the booklet, or the current VA.gov page when the booklet has none |
| `source.page` / `source.pdfPage` | Printed booklet page / page number in the PDF file |
| `lastChecked` | When the fact and link were last verified |

To fix a fact or add a pair, edit `pairs.json`. No code changes needed. `npm test` checks the content rules.

## Develop

```sh
npm install
npm run dev      # http://localhost:5173/benefit-match/
npm test         # game logic and content checks
npm run build    # production build in dist/
```

Built with React, TypeScript, Tailwind CSS, and Vite. Colors, type (Public Sans), and focus styles follow the [VA Design System](https://design.va.gov/) tokens.

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`, which tests, builds, and publishes to GitHub Pages. The Vite `base` in `vite.config.ts` must match the repository name (`/benefit-match/`).

## Social preview and SEO

Metadata (Open Graph, Twitter card, canonical URL, JSON-LD) is in `index.html`; `public/` holds `og-image.png` (1200×630), `apple-touch-icon.png`, `robots.txt`, and `sitemap.xml`. Both images are rendered from [`scripts/og-image.html`](scripts/og-image.html): open it in a browser and screenshot `#og` and `#touch` at 1x.
