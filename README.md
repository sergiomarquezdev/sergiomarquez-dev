# Sergio Marquez - Personal Portfolio

> **Sergio Márquez · Backend & AI engineering · ES / EN**

[![CI](https://github.com/sergiomarquezdev/sergiomarquez-dev/actions/workflows/ci.yml/badge.svg)](https://github.com/sergiomarquezdev/sergiomarquez-dev/actions/workflows/ci.yml)

My portfolio brings together voice assistants, document processing, publishing tools and games. Astro 7 generates both languages from `public/cv.{es,en}.json`.

Live Site: [sergiomarquez.dev](https://sergiomarquez.dev)

---

## Design system

A blue wave traces the S in Sergio beside the introduction. The curve responds to pointer movement and rests when the pointer leaves. The inline script draws the first frame directly on canvas. The artwork stays still on touchscreens and with reduced motion. A local WebP provides the same illustration without JavaScript. The S/M monogram also appears on the icons and social preview.

See [DESIGN.md](./DESIGN.md) for typography, colors and responsive layout, and [global.css](./src/styles/global.css) for shared tokens.

---

## Key Features

- **Bilingual (i18n)**: ES at `/`, EN at `/en/`, language switcher as a plain link with `lang`/`hreflang`, and hreflang alternates. No automatic redirect by browser language.
- **Data-driven content**: every section renders from `public/cv.{es,en}.json`; interface strings live in `src/i18n/index.ts`. Key parity between locales is enforced by tests.
- **Navigation** gives direct access to projects, biography, experience, the blog and contact. The mobile menu falls back to visible links without scripts.
- **Projects** lead with One dAIly Blog. Four featured projects pair local previews with links to the product or repository and a second resource. The ADK agent and two playable games follow. All seven are visible without scripts.
- **About and experience** group seven channels by purpose and use native disclosures for role details. Certifications follow the roles.
- **Contact** offers a direct email link, language switch and return to the top.
- **Bilingual 404**: one static `404.html` (Cloudflare serves it for any path) with the message in Spanish and English, `noindex`, no canonical, hreflang or JSON-LD.
- **Accessibility**: skip link, landmarks, no heading skips, 3px blue focus ring, links at least 24px tall, content fully visible without JavaScript.
- **SEO**: canonical, hreflang (es, en, x-default), JSON-LD `ProfilePage` with `Person` as `mainEntity` (with `homeLocation` from `basics.location`), OG/Twitter cards, sitemap (redirects are never listed), PWA manifest and `apple-touch-icon`.
- **Vanity redirects**: `/linkedin`, `/github`, `/x`, `/twitter`, `/youtube`, `/yt`, `/blog`, `/tiktok`, `/instagram` → external profiles, declared in `astro.config.mjs` (`redirects`) from `basics.urls` in `cv.es.json`. The build also writes `dist/_redirects` from the same map, so Cloudflare Pages answers each one with a single HTTP 302; the meta refresh pages with `noindex` stay as the fallback and serve `astro dev`.
- **Performance**: inlined CSS, one preloaded variable font, progressive enhancement, no build-time network calls, immutable caching for fonts (`public/_headers`).

---

## Tech Stack

- **[Astro](https://astro.build/) ^7.3.5** -- Static site generator with i18n routing
- **[@astrojs/sitemap](https://docs.astro.build/en/guides/integrations-guide/sitemap/) ^3.7.4** -- i18n sitemap generation
- **Scoped vanilla CSS** -- design tokens in `global.css` + a preflight-style reset (`reset.css`); no CSS framework
- **[TypeScript](https://www.typescriptlang.org/)** -- Type-safe JavaScript
- **[Vitest](https://vitest.dev/) ^5.0.3** -- Unit testing framework
- **Fonts** use a self-hosted Latin subset of [Space Grotesk](https://fontsource.org/fonts/space-grotesk) variable from Fontsource 5.3.0.
- **[Biome](https://biomejs.dev/)** -- Fast linting and formatting
- **[pnpm](https://pnpm.io/)** -- Package manager (local dev and Cloudflare Pages)
- **[Cloudflare Pages](https://pages.cloudflare.com/)** -- Hosting & CDN (builds with pnpm)

---

## Project Structure

```
sergiomarquez-dev/
├── .github/workflows/ci.yml     # GitHub Actions CI pipeline + CF Pages deploy hook + production check
├── .github/workflows/audit.yml  # Weekly pnpm audit (no deploy)
├── .github/dependabot.yml       # Monthly grouped GitHub Actions updates
├── .husky/                      # Git hooks (pre-commit via lint-staged)
├── .vscode/                     # Shared VS Code settings & extensions
├── docs/
│   ├── ARCHITECTURE.md          # Architecture documentation
│   └── archive/                 # Historical specs (shipped work), kept for reference
├── public/                      # Static assets served as-is
│   ├── _headers                 # Cloudflare headers: cache-control, CSP, HSTS and other security headers
│   ├── ads.txt                  # Google AdSense verification
│   ├── cv.es.json               # Portfolio data (Spanish)
│   ├── cv.en.json               # Portfolio data (English)
│   ├── projects/                # Local WebP previews of the seven projects
│   ├── fonts/                   # Space Grotesk (Latin variable WOFF2)
│   ├── favicon.ico / favicon.svg
│   ├── apple-touch-icon.png     # 180x180 iOS icon
│   ├── icon-192.{png,svg} / icon-512.png  # PWA icons
│   ├── manifest.webmanifest     # PWA manifest
│   ├── og-image.png / og-image.svg
│   ├── signal.webp              # S illustration for browsers without scripts
│   ├── Profile.pdf              # Resume PDF (not linked from the page)
│   └── robots.txt
├── src/
│   ├── components/
│   │   ├── BaseHead.astro       # Meta tags, preloads, manifest, hreflang, JSON-LD (noindex mode for 404)
│   │   ├── EmailLink.astro      # mailto link with a break opportunity after "@"
│   │   ├── HomePage.astro       # Section composition
│   │   ├── Icon.astro           # Inline SVG icons
│   │   ├── LanguageSwitcher.astro # Plain link to the other locale
│   │   ├── SergioMark.astro     # Path-based "S/M" monogram
│   │   ├── Signal.astro         # Poster and pointer response
│   │   ├── SiteHeader.astro     # Monogram, navigation and language switch
│   │   ├── SiteFooter.astro     # Email, language switch and back to top
│   │   └── sections/            # Intro, Projects, About, Experience
│   ├── data/
│   │   ├── cv.ts                # Typed loader + locale cache for cv JSON, pure view helpers
│   │   └── __tests__/           # Unit tests (cv data and helpers)
│   ├── i18n/
│   │   ├── index.ts             # Locale config, translation dict, helpers
│   │   └── __tests__/           # Unit tests (locale helpers, date formatting)
│   ├── layouts/
│   │   └── Layout.astro         # Skip link, header, <main>, footer
│   ├── pages/
│   │   ├── index.astro          # Home page (ES, default locale)
│   │   ├── en/index.astro       # Home page (EN)
│   │   └── 404.astro            # Static bilingual 404 (noindex)
│   ├── signal.ts                # Draws the S on canvas
│   └── styles/
│       ├── global.css           # Tokens, @font-face, base type, links, focus, section grid, print
│       └── reset.css            # Preflight-style CSS reset (no framework)
├── astro.config.mjs
├── biome.json
├── pnpm-workspace.yaml          # pnpm build-script approvals (esbuild)
├── skills-lock.json             # Project agent skills (taste, web-design-guidelines); restore with `npx skills experimental_install`
├── CLAUDE.md                    # Agent instructions (AGENTS.md is a synced copy)
├── AGENTS.md
├── CHANGELOG.md
├── PRODUCT.md                   # Product context for design work (impeccable)
├── DESIGN.md                    # Design system derived from the build (sidecar: .impeccable/design.json)
├── SECURITY.md                  # Vulnerability reporting policy
└── package.json
```

---

## Quick Start

### Prerequisites

- **Node.js 26** (`.nvmrc` pins 26.15.1)
- **[pnpm](https://pnpm.io/) 12** (`packageManager` pins 12.30.1; the project lockfile is `pnpm-lock.yaml`)

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/sergiomarquezdev/sergiomarquez-dev.git
   cd sergiomarquez-dev
   ```

2. **Install dependencies**

   ```bash
   pnpm install
   ```

3. **Start the development server**

   ```bash
   pnpm run dev
   ```

   - Spanish (default): `http://localhost:4321/`
   - English: `http://localhost:4321/en/`
   - Hot reload enabled for instant feedback

---

## Available Scripts

```bash
# Development
pnpm run dev            # Start development server with hot reload
pnpm run build          # Create production build
pnpm run preview        # Preview production build locally

# Quality checks
pnpm run type-check     # TypeScript validation with Astro
pnpm run lint           # Biome linting
pnpm run lint:fix       # Auto-fix linting issues
pnpm run format         # Auto-format with Biome
pnpm run format:check   # Check formatting without modifying

# Testing
pnpm run test           # Run unit tests (Vitest)
pnpm run test:watch     # Run tests in watch mode

# Full validation (mandatory before committing)
pnpm run validate       # type-check + lint + test + build
```

---

## Development Workflow

1. Update content in `public/cv.es.json` / `public/cv.en.json` or tweak components.
2. Test locally with `pnpm run dev` -- check both `/` (ES) and `/en/` (EN).
3. Run `pnpm run validate` to ensure everything passes.
4. Commit changes (pre-commit hook runs lint-staged on `src/`).
5. Push to `main` -- CI runs lint/type-check/test/build, then triggers the Cloudflare Pages deploy hook and waits until production serves the pushed commit (`/build.txt`) before smoke-testing it.

> Note: pushes touching only Markdown, `docs/` or `.vscode/` skip CI and deploy (`paths-ignore` in `ci.yml`).

---

## Performance & SEO

- **Sitemap**: Generated automatically via `@astrojs/sitemap` with i18n support; redirects are never listed
- **Hreflang**: `<link rel="alternate">` tags for ES, EN, and x-default
- **Structured data**: JSON-LD `ProfilePage` (with `Person` as `mainEntity`) via `BaseHead.astro`
- **Canonical URLs**: Per-page canonical links
- **PWA manifest**: `manifest.webmanifest` for installability
- **Fast delivery**: Static output served from Cloudflare Pages CDN with immutable caching for fonts (`public/_headers`)

---

## Contact

**Sergio Marquez**
_Backend & AI Engineer -- agents, RAG and LLMs in production_

- Website: [sergiomarquez.dev](https://sergiomarquez.dev)
- Email: [contacto@sergiomarquez.dev](mailto:contacto@sergiomarquez.dev)
- LinkedIn: [sergiomarquezp](https://www.linkedin.com/in/sergiomarquezp/)
- GitHub: [sergiomarquezdev](https://github.com/sergiomarquezdev)
- X (Twitter): [@sergiomarquezp\_](https://x.com/sergiomarquezp_)
- YouTube: [@sergio\_marquezp](https://www.youtube.com/@sergio_marquezp)
- TikTok: [@sergio\_marquezp](https://www.tiktok.com/@sergio_marquezp)

---

<div align="center">

[![Astro](https://img.shields.io/badge/Astro-FF5D01?style=for-the-badge&logo=astro&logoColor=white)](https://astro.build/)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

</div>
