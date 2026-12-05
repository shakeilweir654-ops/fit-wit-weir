# Fit Wit Weir Coaching

Online coaching and live 1-on-1 online training website for Andre Weir / Fit
Wit Weir (Kingston, Jamaica). A single-page marketing and sign-up funnel:
hero → plan finder → pricing → comparison → how it works → challenge → coach
bio → sign-up form → FAQ → final CTA.

Rebuilt from the original hand-written single-file HTML site into a React +
TypeScript + Vite + Tailwind CSS project, keeping all existing business
information, pricing, and copy unchanged.

## Stack

- React 19 + TypeScript
- Vite 8
- Tailwind CSS v4 (CSS-first `@theme` config in `src/index.css`, no
  `tailwind.config.js` needed)

## Getting started

```bash
npm install
npm run dev       # local dev server with hot reload
npm run build     # type-check + production build to dist/
npm run preview   # preview the production build locally
npm run lint      # oxlint
```

## Project structure

```
src/
  assets/            logo.webp, coach.webp (extracted once from the original
                      base64-embedded images; each is now a real file reused
                      across sections instead of being duplicated inline)
  data/              single source of truth for content — editing here
                      updates every place that content appears
    business.ts      contact info + WhatsApp link builder
    plans.ts         the 4 paid plans, comparison table rows, form options
    quiz.ts          plan-finder question copy + the recommendation logic
    faq.ts           FAQ questions and answers
  context/           PlanSelectionContext — lets a pricing-card CTA
                      preselect a plan in the sign-up form's dropdown
  components/        one component per section (Header, Hero, PlanFinder,
                      PricingCards, ComparisonTable, HowItWorks, Challenge,
                      CoachProfile, SignupForm, Faq, Footer, WhatsAppFloat)
```

## Editing content

Almost everything you'd want to change — prices, plan features, FAQ answers,
contact details — lives in `src/data/`, not scattered across components. For
example, to change a price, edit the one `amount`/`period` field in
`src/data/plans.ts`; it updates the pricing card, the comparison table and
the sign-up form's dropdown automatically, since they all render from that
same array.

## Deployment

`npm run build` produces a static `dist/` folder — plain HTML/CSS/JS, no
server required. It can be deployed to any static host: Netlify, Vercel,
GitHub Pages, Cloudflare Pages, or uploaded via FTP/cPanel to a regular web
host. Point the host's build command at `npm run build` and its publish
directory at `dist`.

**Before going live, set the real domain in three places** — right now they
all point at `https://www.fitwitweir.example`, a placeholder that is
deliberately non-functional (`.example` is reserved by IANA so it can never
resolve to a real site):

1. `.env` → `VITE_SITE_URL` (drives the canonical link tag, Open Graph/Twitter
   URLs, and the JSON-LD in `index.html` automatically at build time)
2. `public/robots.txt` → the `Sitemap:` line
3. `public/sitemap.xml` → the `<loc>` value (and bump `<lastmod>` whenever the
   page's content changes meaningfully)

`artifact-entry.html` is a separate, minimal wrapper (not part of the app)
used only to preview this build as a Claude Artifact for sharing — it
references the exact same hashed files under `dist/assets/`. It isn't
needed for a real deploy; `dist/index.html` is the actual entry point there.

## SEO assets

- `public/og-image.png` (1200×630) is the social share preview, built from
  the real logo and coach photo — not an AI-generated or stock image. If the
  headline/copy on it ever needs updating, edit `og-build/og-template.html`
  and run `node og-build/render.mjs` to regenerate it (needs the `playwright`
  devDependency, already installed).
- The `LocalBusiness` structured data in `index.html` is hand-written to
  match `src/data/business.ts` / `plans.ts` / `challenge.ts` — if a price or
  contact detail changes there, update the JSON-LD block too. It
  deliberately has no `aggregateRating` or `review` fields, since none of
  those exist for this business.

## QA test suite

`qa/` holds an end-to-end regression suite (Playwright, against a running
`npm run preview` server on port 4321) covering navigation, the plan finder
(all 27 answer combinations), pricing consistency, registration/form
validation, responsive layout across 9 device sizes, accessibility
(keyboard nav, labels, contrast, ARIA), and performance (console/network
errors, CLS). Run it after any significant change:

```bash
npm run build && npm run preview -- --port 4321 &
for f in qa/0*.mjs; do node "$f"; done
```

Requires the `playwright` devDependency (already installed).

## Payment integration (not active)

[`docs/payments-architecture.md`](docs/payments-architecture.md) documents a
researched, not-yet-implemented plan for real payment processing — provider
options for a Jamaica-based business, the hosted-checkout + webhook-verified
architecture needed to never trust a frontend "success" message or store
card details, and open business-policy questions that need an answer before
any of it is built. `src/payments/` has matching TypeScript type
definitions and provider reference data; nothing in that folder is imported
by the live app. The WhatsApp sign-up flow is the only active registration
path.

## What this site does (and doesn't) do

- The sign-up form validates required fields, then builds a WhatsApp message
  and opens `wa.me` with it pre-filled — exactly the original workflow
  (fill form → WhatsApp → Andre sends a manual payment link). There is no
  payment processing, backend, or database: none existed in the original
  site, and none has been added.
- No testimonials, certifications, or client results are shown, because none
  were supplied — these should only be added once real, verifiable ones
  exist.
