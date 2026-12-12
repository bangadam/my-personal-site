# My personal site build with [Astro](https://astro.build/)

## CV PDF

The homepage links to the [PDF CV](public/cv/muhammad-meganata-adam-cv.pdf) at `/cv/muhammad-meganata-adam-cv.pdf`.

- [The homepage](src/pages/index.astro) renders [Portfolio](src/components/portfolio/Portfolio.astro). The site and PDF share [CV data](src/data/cv.json) for the profile, contacts, roles, skills, and availability.
- `npm run cv:pdf` regenerates the committed `public/cv/*.pdf` with headless Chrome (set `CHROME_BIN` to override the browser path); deploys and builds need no browser.
- The Harvard/ATS PDF uses a standard serif stack, single column, no embedded fonts, and skill names without proficiency levels. Add an optional `education` array to `src/data/cv.json` to render an EDUCATION section: each entry needs `school`, `degree`, `location`, and `period`, with optional `details` lines. Currently absent, so the PDF omits it. Update the data and run `npm run cv:pdf` to refresh the PDF alongside the site.

## Portfolio design and motion

Light mode is the default, with a pale blue-white background, Geist Sans body text, serif headings, and blue links. The header switch remembers a light or dark theme when browser storage is available.

- [Selected work](src/components/portfolio/FeaturedWork.astro) lets visitors choose a project to preview its screenshot, description, and highlights.
- [My stack](src/components/portfolio/Stack.astro) shows tools as laptop stickers. Visitors can add, move, remove, or reset them.
- The shared styles respect the device’s reduced-motion setting. Decorative animations and transitions stop, while keyboard focus and selected items remain visible.

The [historical motion check](scripts/portfolio-motion.selfcheck.mjs) covers the old drifting background and walking mascot helpers. It does not exercise the current portfolio interactions.

### Refresh Magpie usage

Run `python3 scripts/refresh-magpie.py` locally with Magpie installed. The [dated snapshot](src/data/magpie-usage.json) covers 30 Jakarta calendar days through `asOf`, including days with zero usage.

The snapshot matches Magpie Usage with **30 days**, **All providers**, and **Tokens including cache** selected. It counts calls made through Magpie and elsewhere, including `log` and blank sources, and keeps `handed_on` amounts. Like the chart, it skips local rejections (`rejected=true`) and requests Magpie classifies as probes (`probe`, `mcp`, or `search` in the `source` column).

Each day's total is `input + output + cached`. The `cached` count combines cache reads and writes. Reasoning and cache duration subtotals are never added separately. The `magpie usage 30d` headline omits log-only calls and excludes cached tokens from its token total.

The script never saves or logs raw records and uploads nothing. The site needs no remote usage data.

## Deploy to Cloudflare Pages

This site is configured for native deployment to [Cloudflare Pages](https://pages.cloudflare.com/) via the official Astro Cloudflare adapter (`@astrojs/cloudflare`).

### One-time setup

1. Create a Pages project in the Cloudflare dashboard (Workers & Pages - Create - Pages - Direct Upload), or let the first `wrangler pages deploy` create it.
2. In GitHub repo settings, add secrets for the deploy workflow:
   - `CLOUDFLARE_API_TOKEN` - token with **Cloudflare Pages - Edit** permission (Create Additional Tokens - "Cloudflare Pages - Edit" template)
   - `CLOUDFLARE_ACCOUNT_ID` - from Cloudflare dashboard - Workers & Pages - right sidebar
   - `CF_BEACON_TOKEN` - Cloudflare Web Analytics token (see [Analytics](#analytics))

### Automatic deploy (push to `main`)

`.github/workflows/deploy-cloudflare.yml` runs `npm ci`, `npm run build`, then `wrangler pages deploy ./dist` on every push to `main` (and on manual `workflow_dispatch`).

The deploy step calls the `wrangler` version pinned in `package.json` through `npx`, so CI deploys with the same CLI a local `npm run cf:deploy` uses. It needs no third-party action, beyond `actions/checkout` and `actions/setup-node`.

### Manual deploy from your machine

```bash
npm run cf:deploy
```

(builds, then runs `wrangler pages deploy ./dist`; requires `wrangler login` first)

### Local preview with the actual Pages runtime

```bash
npm run cf:preview
```

(builds, then serves `./dist` through `wrangler pages dev` - workerd, the same runtime Cloudflare uses in production)

### How it works

- `astro.config.ts` uses `output: "hybrid"` + `adapter: cloudflare()` - all pages prerender to static HTML, with a `dist/_worker.js` emitted for any on-demand routes.
- `wrangler.toml` sets `pages_build_output_dir = "./dist"` and `compatibility_flags = ["nodejs_compat"]`.

## Analytics

Cloudflare Web Analytics (free, cookie-less). `src/layouts/Layout.astro` renders the beacon only when `PUBLIC_CF_BEACON_TOKEN` is set, so local dev stays clean.

- Get the token: Cloudflare dashboard - Analytics - Web Analytics - Add site - **Manual setup** (JS snippet). Copy the `token` value from `data-cf-beacon`.
- CI: stored as the `CF_BEACON_TOKEN` repo secret, passed to the build in `deploy-cloudflare.yml`.
- Local: add `PUBLIC_CF_BEACON_TOKEN=<token>` to `.env`.
- Do **not** also enable automatic setup for the same project: two beacons double-count pageviews.
