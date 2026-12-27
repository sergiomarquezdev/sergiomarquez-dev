# Architecture

Technical architecture of the sergiomarquez.dev portfolio site.

## Data Flow

```
public/cv.{es,en}.json
        |
        v
src/data/cv.ts
  loadCv(locale)          -- reads JSON from disk at build time
  cvCache                 -- pre-loads all locales into a Record<Locale, CvData>
  getCv(locale): CvData   -- returns cached data for a locale
  getChannels(cv)         -- writing.channels in order, href from basics.urls[platform],
                             label from a constant map (Blog, LinkedIn, X, YouTube, TikTok, Instagram, GitHub)
  getChannelGroups(cv)    -- channels bucketed by platform into blog / video / profiles (fixed order),
                             with a shared description only when every member has the same one
  groupByCompany(exp)     -- consecutive roles at one company under one heading; first role is current
  projectHref(project)    -- public url, else first repo unless private
        |
        v
src/pages/{index,en/index}.astro
  getLocale(Astro.currentLocale) -> locale
  getCv(locale) -> cv
        |
        v
src/components/HomePage.astro
  Composes the sections, each with its slice of CvData as props
        |
        v
sections/Intro / sections/Projects / sections/About / sections/Experience
  (SiteHeader and SiteFooter read getCv(locale) themselves from Layout)
```

The data layer is pure functions with no side effects after initial load, making it fully testable without Astro runtime. Logic that shapes the data for a section (grouping, link choice) lives here, not in the `.astro` frontmatter, so it is covered by unit tests; components only render. Interface strings (section names, labels, 404 copy, SEO title and description) come from `t(locale, key)` in `src/i18n/index.ts`; components hold no hardcoded copy and no `locale === "en" ? … : …` ternaries (the other locale comes from `otherLocale(locale)`).

## Component Tree

```
Layout.astro                    -- <html lang>, skip link, header, <main id="main">, footer
├── BaseHead.astro              -- <head>: preloads, meta, manifest, canonical, hreflang, OG/Twitter,
│                                  JSON-LD (ProfilePage with url, inLanguage, image; Person as mainEntity)
│                                  (`noindex` prop: robots noindex, no canonical/hreflang/JSON-LD)
├── SiteHeader.astro
│   ├── SergioMark.astro        -- S/M monogram with a blue slash
│   └── LanguageSwitcher.astro  -- plain link to the other locale (lang + hreflang)
├── <main id="main">
│   └── <slot />
│       └── HomePage.astro
│           ├── sections/Intro.astro       -- identity, project shortcut and social profiles
│           │   └── Signal.astro           -- Inline canvas and no-script WebP fallback
│           ├── sections/Projects.astro    -- four featured projects followed by three more
│           ├── sections/About.astro       -- summary and channel groups
│           └── sections/Experience.astro  -- roles grouped by company (current open, earlier in <details>)
│                                             + certifications
└── SiteFooter.astro            -- EmailLink, LanguageSwitcher, copyright and back to top
```

Astro renders the navigation and all projects into the HTML. A script in `SiteHeader` enables the compact menu. The gallery needs no client script. `Signal` uses `src/signal.ts` for pointer interaction. Shared inline SVG icons live in `Icon.astro`.

### Heading outline

`h1` = name (404: "404", plus a visually hidden message in both languages). `h2` = Featured projects, Other projects, About, Experience and Contact. Each project has an `h3`. Experience uses `h3` for the company and for "Certifications", `h4` for each role.

## i18n Strategy

### Routing

Configured in `astro.config.mjs`:
- `prefixDefaultLocale: false` -- Spanish at `/`, English at `/en/`
- `src/pages/index.astro` and `src/pages/en/index.astro` are intentionally identical files
- Astro injects different `currentLocale` per route automatically

### Translation

- `src/i18n/index.ts` exports a `ui` dictionary keyed by locale
- `t(locale, key)` returns translated strings for UI labels, SEO text, ARIA labels
- Content translations live in the JSON files (`cv.es.json`, `cv.en.json`), not in the `ui` dict
- Separation: `ui` dict = interface chrome, JSON files = portfolio content

### No automatic language redirect

There is no locale detection script. Every visitor (and every crawler) gets the URL they asked for; the switcher in the header and the footer links to the other locale's home with `lang` and `hreflang`. Google advises against redirecting by browser language, and the old inline redirect sent any English browser, Googlebot included, from `/` to `/en/`.

### Hreflang

`BaseHead.astro` emits three `<link rel="alternate">` tags:
- `hreflang="es"` pointing to `/`
- `hreflang="en"` pointing to `/en/`
- `hreflang="x-default"` pointing to `/` (Spanish as fallback)

## Design System

### Tokens and motion

Shared colors, spacing, focus states and type sizes live in `src/styles/global.css`. See [DESIGN.md](../DESIGN.md) for visual guidelines. The decorative signal draws its initial frame with the same inline canvas code as the interaction. Only browsers with scripting disabled fetch the WebP inside `noscript`. Pointer movement adjusts the control points of 122 cubic paths. Animation frames stop when the curves settle. Touch input and reduced motion keep the initial frame static.

### Project screenshots

Each CV lists seven projects in display order. `Projects.astro` preserves that order within the featured and secondary lists. The four featured entries include a localized `resource` link. `projectHref()` picks the public destination shared by the preview and title. A video links to the specific YouTube Short without loading an external player.

Every `project.image` supplies a local WebP, intrinsic dimensions and localized alternative text. The search form and ADK screenshots show example inputs without a backend response. The AceStream screenshot shows the offline player controls. The video preview combines three stills from the Google Lens episode. Both languages share the assets in `public/projects/`. Screenshots load lazily and are hidden in print.

### Fonts and layout

BaseHead preloads the versioned Latin Space Grotesk variable WOFF2 in `public/fonts/`. A metric-adjusted fallback keeps the line box stable during the swap. The centered container is capped at 110rem. At 54rem and below the navigation can collapse and the biography and experience stack. At 46rem and below the signal follows the text.

### CSS Reset

`src/styles/reset.css` is a preflight-style modern reset (box-sizing, zeroed margins, list/media/form normalization, `[hidden]` enforcement) imported at the top of `global.css`. Components use scoped styles without a CSS framework.

### Scoped Styles

Each `.astro` component uses `<style>` blocks for component-specific styles. Global styles (tokens, fonts, base type, links, focus, selection, reduced motion, `.display` (the name and the 404 code), `.container`, the section grid) live in `global.css`.

### Brand assets

The favicon, install icons, Apple touch icon and social preview share the S/M mark. The social preview ships as a 1200 × 630 PNG. Render the SVG in a browser with access to the local font and signal image before capturing it. To refresh `public/signal.webp`, call `draw(ctx, 0, 0)` on a 1440 × 1140 canvas, fill black behind the result using `destination-over` and export WebP at quality 0.92. Screen blending removes the black background.

## Testing Strategy

### What is Tested

- **cv.ts** (`src/data/__tests__/cv.test.ts`): structure across locales, structural and recursive key parity between ES and EN, https URLs, known channel platforms, `getChannels()` resolving every channel to an https link with a label, and no `Stack:` line left inside `highlights`.
- **cv.ts helpers** (same file): `getChannelGroups()` (every channel once, same groups in ES and EN, shared description only when identical), the seven project destinations in both locales, the four featured resources, preview files, the direct video link, `groupByCompany()` (grouping, only the first role current, a returning company opens a new group, input not mutated), and `projectHref()` (public URL first, private repositories excluded).
- **i18n** (`src/i18n/__tests__/i18n.test.ts`): `getLocale()` fallback, `otherLocale()`, `homePath()`, and `formatDate()` (year-only and invalid dates kept as-is, month names per locale, and the first day of a month formatted in UTC so the build machine's time zone cannot shift it back a month; that test sets `process.env.TZ` west of UTC itself, so it catches the regression on CI and on any local machine).

### Why These

The loader trusts `JSON.parse` (no runtime schema), so these tests are the safety net that catches typos and drift in `cv.es.json` / `cv.en.json` before the build.

### What is Not Tested (and Why)

- **Astro components**: Require browser/DOM environment. Astro's rendering pipeline is covered by the build step in `pnpm run validate`.
- **The `ui` dictionary in i18n/index.ts**: Pure lookup table with TypeScript enforcement. Type errors catch missing keys at compile time (the helpers next to it are tested, see above).
- **Vanity redirects**: declared in `astro.config.mjs`; `dist/_redirects` is generated from the same map. Verified by build success and, after deploy, by `curl -sI https://sergiomarquez.dev/yt` (expect `302` with the YouTube `location`).

### Test Utilities

When a test needs to narrow an optional value, define a local `assertDefined<T>()` in that test file instead of using `!` (Biome's `noNonNullAssertion`). No shared helper: YAGNI until a second consumer exists.

## Build & Deploy

### Local Development

- **pnpm** as package manager and script runner
- `pnpm run dev` starts Astro dev server at `localhost:4321`
- `pnpm run validate` runs the full pipeline: type-check + lint + test + build

### CI (GitHub Actions)

`.github/workflows/ci.yml` runs on push/PR to `main`:
1. Checkout + setup Node (`.nvmrc`) + setup pnpm
2. `pnpm install --frozen-lockfile`
3. `pnpm audit --audit-level=moderate` (fail-open on registry errors, no advisory exclusions)
4. `biome ci src/ --error-on-warnings` (PR annotations)
5. `pnpm run type-check`
6. `pnpm run test`
7. `pnpm run build`
8. On `main`: trigger the Cloudflare Pages deploy hook, then wait (up to 7 minutes) until `https://sergiomarquez.dev/build.txt` serves the pushed commit and smoke-test `/`, `/en/`, `/yt` (302) and a 404. `build.txt` is written at build time by the `build-marker` integration in `astro.config.mjs` from `CF_PAGES_COMMIT_SHA`; the check exists because a deploy hook builds the branch head, and a 2xx from the hook only means the build was queued.

`.github/workflows/audit.yml` runs `pnpm audit` against the lockfile every Monday (and on demand), so advisories published while the repo is idle still surface. It never deploys.

### Production (Cloudflare Pages)

- Builds `main` when the CI deploy hook fires (automatic git deploys are disabled), with Node from `.nvmrc` and pnpm from `packageManager` (the v3 build image detects both; no `NODE_VERSION`/`PNPM_VERSION` variables are set). Non-production branches get public preview deployments (`noindex`). `pnpm-lock.yaml` is the only lockfile
- `public/_headers` sets the security headers and immutable cache-control for `/fonts/*`
- `"prepare": "husky || true"` prevents CI failure from missing git hooks

### Pre-commit Hooks

- Husky + lint-staged
- Runs `biome check --write` on staged files in `src/` only
- Scoped to avoid linting lockfiles and root config files

## Design Decisions

### Why No Content Collections

Astro Content Collections are designed for Markdown/MDX content with frontmatter. The CV data is structured JSON served as static assets from `public/`. Using Content Collections would add unnecessary abstraction for a single JSON file per locale.

### Why Config Redirects

The 9 vanity links (`/linkedin`, `/github`, `/x`, `/twitter`, `/youtube`, `/yt`, `/blog`, `/tiktok`, `/instagram`) live in the `redirects` map of `astro.config.mjs`, with destinations read from `basics.urls` in `cv.es.json`. With static output Astro emits a meta refresh page with `noindex` and a canonical to the target, and the sitemap never lists redirects, so no filter is needed. On top of that, the `cloudflare-redirects` integration in the same file writes `dist/_redirects` at `astro:build:done` from the same map (each path with and without trailing slash, status 302): Cloudflare Pages answers a short link with one real redirect before any asset is served, instead of 308 to the trailing slash plus the meta refresh page. The URLs still live only in the JSON; the meta refresh pages remain the fallback and are what `astro dev` serves. 302, not 301, because the destinations follow the JSON and may change.

### Why CSS Custom Properties (and No Framework)

CSS custom properties in `global.css` serve as the canonical design tokens, consumed directly by scoped `<style>` blocks in Astro components. Tailwind was removed once an audit showed zero utility classes in the markup — only its preflight mattered, now replaced by `src/styles/reset.css`. This keeps the token layer readable, the CSS payload minimal, and one less dependency to track.
