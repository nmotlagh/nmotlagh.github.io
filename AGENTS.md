# Repository Guidelines

This is the only instruction file for this repository (Claude Code, Codex, Antigravity, Cursor).

## Architecture Overview

This is an Astro 7 static site for a personal academic portfolio deployed to GitHub Pages. It needs Node 22.12 or newer; CI uses Node 24.

### Content Collections System

The site uses Astro's typed content collections (Content Layer API), defined in `src/content.config.ts` with `glob()` loaders over `src/content/<collection>/`:

- **`pages/`** - MDX files for About and Experience sections with structured frontmatter for timeline items
- **`publications/`** - Research papers with rich metadata (authors, venue, year, DOI, links to PDF/arXiv/code/data)
- **`news/`** - Data-only collection for recent updates (title, date, optional link)
- **`artifacts/`** - Data-only collection for code repositories with reproduction steps

There is no blog collection. The `news` collection is kept as data but has no page
(`/news/` redirects home). Structured copy that isn't a content collection lives in
`src/data/`:

- `site.ts`: identity, links, `person.pitch` (Nick's hero line), roles, FAQ text and the
  agent note used by the machine-readable endpoints.
- `home.ts`: homepage copy: "How I work" rules, the current role at resume scope, tools.
- `paper-figures.ts`: every paper number shown on the site, copied exactly from the papers
  with the table or section cited. Figures and copy read from here; don't retype numbers.
- `abstain-demo.json`: real CIFAR-100 predictions for the live reject-option figure.

All frontmatter is validated against Zod schemas at build time. When adding content, match the existing schema structure.

Content Layer conventions (Astro 6+):

- An entry's `id` is its file name without the extension, so `/publications/<id>/` URLs come from `entry.id` (there is no `entry.slug`).
- Render with `render(entry)` imported from `astro:content` (not `entry.render()`).
- Import `z` from `astro/zod` (Zod 4). `entry.body` is typed as optional.
- `getCollection()` order is not guaranteed. Sort explicitly wherever order reaches the output.

### Routing & Pages

- **`src/pages/index.astro`** - Homepage, text-first: hero (name, `person.pitch`, proof line, current role, stack, status, roles, links, research index); the reject-option lead plate with the live figure (`AbstainFigure`); the *Return or Revise?* preprint plate (`PolicyTable1 variant="home"`, clearly labeled `Preprint, not peer-reviewed`, plus dual-judge and blind human audit readouts); ImageCoMMuTE (`ImageryFigure`) beside current work and How I work; contact
- **`src/pages/about/`** - Bio, How I work, experience (`#experience`), education, service, contact (merged from the old About and Experience pages)
- **`src/pages/publications/`** - Peer-reviewed papers newest first, then the preprint, then code (`#code`, merged from the old artifacts page); `[slug].astro` is one page per paper with its figure; `_papers.ts` holds shared order and result lines; `[slug].md.ts` and `[slug].bib.ts` are per-paper Markdown and BibTeX
- **Redirects** (in `astro.config.mjs`): `/experience` → `/about/#experience`, `/artifacts` → `/publications/#code`, `/news` → `/`, `/faq` → `/about/`
- **`src/pages/404.astro`** - Custom 404 page
- **`src/pages/rss.xml.js`** - RSS feed of publications
- **`src/pages/{citations.bib,llms.txt,llms-full.txt,profile.json,resume.json}.ts`** - Machine-readable endpoints (shared helpers in `src/utils/profile.ts` and `src/utils/schema.ts`)

### Layout & Components

- **`BaseLayout.astro`** - Global shell: one-row header (name, Papers, About, Resume, theme toggle; the toggle moves to the footer below 560px), footer with profiles, update date and machine-readable links; self-hosted fonts via `<Font>`; metadata and JSON-LD. Props: `title`, `description`, `structuredData`, `noindex`, `ogImage`
- **`components/figures/AbstainFigure.astro`** - Live reject-option figure (props `figNo`, `variant: 'home' | 'paper'`, `headingLevel`): threshold histogram with a keyboard slider, δ choices, readouts with counts, accuracy–coverage curve, nearest images; the paper variant adds the 1,000-image wall and the coin-flip test. Server-rendered default state; client code in `figures/abstain/controller.ts`, drawing in `src/lib/abstain-fig.ts`, the parity-verified rule in `src/lib/abstain.ts` (don't change its logic). One global threshold for all classes
- **`components/figures/ImageryFigure.astro`** - ImageCoMMuTE (WMT 2024): the swap-the-image probe with the paper's example (CSS-only toggle) and the reported scores for every model
- **`components/figures/rr/*`** - *Return or Revise?* figures (paired outcomes, Table 1 policy results with `variant: 'home' | 'paper'`, Table 14 judge relabelling, Table 15 human audit)
- **`components/figures/SatelliteFigure.astro`** - Conceptual pipeline for the ICCV 2021 workshop paper
- **`PublicationCard.astro`** - Publication entry for the archive page
- **`CiteBlock.astro`** - BibTeX block with copy and download
- **`ThemeToggle.astro`** - Text light/dark button; BaseLayout binds it

Styles: `src/styles/lab.css` (tokens, wall and plates, header, footer, figure furniture, status marks, controls, tables); component styles are scoped. `src/assets/` holds images and SVGs.

### Theming System

The design is "figure plates on a wall": white plates on a cool grey wall (dark: near-black), black ink, square corners, hairlines, no shadows.

- Theme state is stored in the `data-theme` attribute on `<html>` (`"light"` or `"dark"`); initial theme from `localStorage` or `prefers-color-scheme`, set before first paint by the inline script in `BaseLayout.astro`
- One colour pair carries the decision every figure shows: `--ans` blue = answered, `--dec` vermillion = declined (Okabe-Ito; orange in dark). Solid = right, hatched = wrong, so colour is never the only cue
- Status marks: `.st` filled square = peer-reviewed, `.st.pre` open square = preprint, `.st.code` diamond = public code
- Type: Inter (`--sans`) and Inter Tight (`--display`), self-hosted by Astro's Fonts API with metric-matched fallbacks; tabular numerals everywhere
- Avoid: cream backgrounds, accent words in headlines, numbered section labels, mono-caps labels, pills, gradients, nested cards

When adding new UI elements, use the tokens in `lab.css` rather than hardcoded colors.

### Static Assets

Files in `public/` are served as-is:

- `resume.pdf` - CV linked from nav and structured data. Generated by the `nmotlagh/resume` repo's CI; never edit it here
- `favicon.svg` - Site icon
- `.nojekyll` - Tells GitHub Pages to preserve `_astro/` build directory

### Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`:

1. `npm ci` installs dependencies (Node 24)
2. `npx astro check` type-checks; it must report 0 errors
3. `npm audit --audit-level=critical` gates the deploy on critical advisories
4. `npm run build` generates static `dist/`
5. `actions/upload-pages-artifact` and `actions/deploy-pages` publish to GitHub Pages

The site is configured for `https://nmotlagh.github.io` in `astro.config.mjs`. That file also configures the redirects above, the Fonts API (Inter and Inter Tight, downloaded from Google Fonts at build time, so the build needs network access), `build.inlineStylesheets: 'always'`, and pins two settings so Astro 7 renders the same output as Astro 5:

- `compressHTML: true`. The Astro 7 default (`'jsx'`) strips the spaces between inline elements.
- Vite `cssMinify: 'esbuild'` with the older `cssTarget` list. This lowers the modern CSS syntax that the new compiler writes into scoped styles (for example `@media (width>=…)`) so older Safari can still read it.

Astro 7's compiler keeps line breaks inside a multi-line `<>…</>` fragment as a space. Keep inline fragments such as the comma-separated author lists on one line.

## Build, Test, and Development Commands

```bash
npm install              # Install dependencies
npm run dev              # Start dev server at http://localhost:4321/
npm run build            # Build production site to dist/
npm run preview          # Serve production build locally
```

## Coding Style & Naming Conventions
- Use 2-space indentation and follow the existing formatting in `.astro`, `.ts`, and `.css` files.
- Component and layout files are PascalCase (for example, `AbstainFigure.astro`, `BaseLayout.astro`).
- Content filenames are kebab-case slugs (for example, `learning-when-to-say-i-dont-know.mdx`).
- Keep frontmatter aligned with collection schemas in `src/content.config.ts`.

## Testing Guidelines
- No automated test suite is configured.
- Validate changes by running `npm run build` and spot-checking pages with `npm run preview`.

## Commit & Pull Request Guidelines
- Commit messages are short and lowercase (for example, `updated resume`, `add interactive water landing`, `refresh palette and layout`).
- PRs should include a concise summary, list content or visual changes, and add screenshots for UI updates.
- Link related issues when applicable and mention whether `npm run build` was run.

## Content & Deployment Notes
- Update the About and Experience content in `src/content/pages/`.
- Publications belong in `src/content/publications/` with validated frontmatter.
- Pushing to `main` triggers the GitHub Pages workflow and publishes `dist/`.

## UI Guidelines
Concise rules for building accessible, fast, delightful UIs. Use MUST/SHOULD/NEVER to guide decisions.

### Interactions

#### Keyboard

- MUST: Full keyboard support per [WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/patterns/)
- MUST: Visible focus rings (`:focus-visible`; group with `:focus-within`)
- MUST: Manage focus (trap, move, return) per APG patterns
- NEVER: `outline: none` without visible focus replacement

#### Targets & Input

- MUST: Hit target ≥24px (mobile ≥44px); if visual <24px, expand hit area
- MUST: Mobile `<input>` font-size ≥16px to prevent iOS zoom
- NEVER: Disable browser zoom (`user-scalable=no`, `maximum-scale=1`)
- MUST: `touch-action: manipulation` to prevent double-tap zoom
- SHOULD: Set `-webkit-tap-highlight-color` to match design

#### Forms

- MUST: Hydration-safe inputs (no lost focus/value)
- NEVER: Block paste in `<input>`/`<textarea>`
- MUST: Loading buttons show spinner and keep original label
- MUST: Enter submits focused input; in `<textarea>`, ⌘/Ctrl+Enter submits
- MUST: Keep submit enabled until request starts; then disable with spinner
- MUST: Accept free text, validate after—don't block typing
- MUST: Allow incomplete form submission to surface validation
- MUST: Errors inline next to fields; on submit, focus first error
- MUST: `autocomplete` + meaningful `name`; correct `type` and `inputmode`
- SHOULD: Disable spellcheck for emails/codes/usernames
- SHOULD: Placeholders end with `…` and show example pattern
- MUST: Warn on unsaved changes before navigation
- MUST: Compatible with password managers & 2FA; allow pasting codes
- MUST: Trim values to handle text expansion trailing spaces
- MUST: No dead zones on checkboxes/radios; label+control share one hit target

#### State & Navigation

- MUST: URL reflects state (deep-link filters/tabs/pagination/expanded panels)
- MUST: Back/Forward restores scroll position
- MUST: Links use `<a>`/`<Link>` for navigation (support Cmd/Ctrl/middle-click)
- NEVER: Use `<div onClick>` for navigation

#### Feedback

- SHOULD: Optimistic UI; reconcile on response; on failure rollback or offer Undo
- MUST: Confirm destructive actions or provide Undo window
- MUST: Use polite `aria-live` for toasts/inline validation
- SHOULD: Ellipsis (`…`) for options opening follow-ups ("Rename…") and loading states ("Loading…")

#### Touch & Drag

- MUST: Generous targets, clear affordances; avoid finicky interactions
- MUST: Delay first tooltip; subsequent peers instant
- MUST: `overscroll-behavior: contain` in modals/drawers
- MUST: During drag, disable text selection and set `inert` on dragged elements
- MUST: If it looks clickable, it must be clickable

#### Autofocus

- SHOULD: Autofocus on desktop with single primary input; rarely on mobile

### Animation

- MUST: Honor `prefers-reduced-motion` (provide reduced variant or disable)
- SHOULD: Prefer CSS > Web Animations API > JS libraries
- MUST: Animate compositor-friendly props (`transform`, `opacity`) only
- NEVER: Animate layout props (`top`, `left`, `width`, `height`)
- NEVER: `transition: all`—list properties explicitly
- SHOULD: Animate only to clarify cause/effect or add deliberate delight
- SHOULD: Choose easing to match the change (size/distance/trigger)
- MUST: Animations interruptible and input-driven (no autoplay)
- MUST: Correct `transform-origin` (motion starts where it "physically" should)
- MUST: SVG transforms on `<g>` wrapper with `transform-box: fill-box`

### Layout

- SHOULD: Optical alignment; adjust ±1px when perception beats geometry
- MUST: Deliberate alignment to grid/baseline/edges—no accidental placement
- SHOULD: Balance icon/text lockups (weight/size/spacing/color)
- MUST: Verify mobile, laptop, ultra-wide (simulate ultra-wide at 50% zoom)
- MUST: Respect safe areas (`env(safe-area-inset-*)`)
- MUST: Avoid unwanted scrollbars; fix overflows
- SHOULD: Flex/grid over JS measurement for layout

### Content & Accessibility

- SHOULD: Inline help first; tooltips last resort
- MUST: Skeletons mirror final content to avoid layout shift
- MUST: `<title>` matches current context
- MUST: No dead ends; always offer next step/recovery
- MUST: Design empty/sparse/dense/error states
- SHOULD: Curly quotes (" "); avoid widows/orphans (`text-wrap: balance`)
- MUST: `font-variant-numeric: tabular-nums` for number comparisons
- MUST: Redundant status cues (not color-only); icons have text labels
- MUST: Accessible names exist even when visuals omit labels
- MUST: Use `…` character (not `...`)
- MUST: `scroll-margin-top` on headings; "Skip to content" link; hierarchical `<h1>`–`<h6>`
- MUST: Resilient to user-generated content (short/avg/very long)
- MUST: Locale-aware dates/times/numbers (`Intl.DateTimeFormat`, `Intl.NumberFormat`)
- MUST: Accurate `aria-label`; decorative elements `aria-hidden`
- MUST: Icon-only buttons have descriptive `aria-label`
- MUST: Prefer native semantics (`button`, `a`, `label`, `table`) before ARIA
- MUST: Non-breaking spaces: `10&nbsp;MB`, `⌘&nbsp;K`, brand names

### Content Handling

- MUST: Text containers handle long content (`truncate`, `line-clamp-*`, `break-words`)
- MUST: Flex children need `min-w-0` to allow truncation
- MUST: Handle empty states—no broken UI for empty strings/arrays

### Performance

- SHOULD: Test iOS Low Power Mode and macOS Safari
- MUST: Measure reliably (disable extensions that skew runtime)
- MUST: Track and minimize re-renders (React DevTools/React Scan)
- MUST: Profile with CPU/network throttling
- MUST: Batch layout reads/writes; avoid reflows/repaints
- MUST: Mutations (`POST`/`PATCH`/`DELETE`) target <500ms
- SHOULD: Prefer uncontrolled inputs; controlled inputs cheap per keystroke
- MUST: Virtualize large lists (>50 items)
- MUST: Preload above-fold images; lazy-load the rest
- MUST: Prevent CLS (explicit image dimensions)
- SHOULD: `<link rel="preconnect">` for CDN domains
- SHOULD: Critical fonts: `<link rel="preload" as="font">` with `font-display: swap`

### Dark Mode & Theming

- MUST: `color-scheme: dark` on `<html>` for dark themes
- SHOULD: `<meta name="theme-color">` matches page background
- MUST: Native `<select>`: explicit `background-color` and `color` (Windows fix)

### Hydration

- MUST: Inputs with `value` need `onChange` (or use `defaultValue`)
- SHOULD: Guard date/time rendering against hydration mismatch

### Design

- SHOULD: Layered shadows (ambient + direct)
- SHOULD: Crisp edges via semi-transparent borders + shadows
- SHOULD: Nested radii: child ≤ parent; concentric
- SHOULD: Hue consistency: tint borders/shadows/text toward bg hue
- MUST: Accessible charts (color-blind-friendly palettes)
- MUST: Meet contrast—prefer [APCA](https://apcacontrast.com/) over WCAG 2
- MUST: Increase contrast on `:hover`/`:active`/`:focus`
- SHOULD: Match browser UI to bg
- SHOULD: Avoid dark color gradient banding (use background images when needed)

## Cursor Cloud specific instructions

Cloud Agents run on CPU Ubuntu VMs. They can install Node, build the static
site, and preview it; they must not treat a Cloud VM as the live GitHub Pages
host.

- Use Node 24 (Astro 7 needs 22.12 or newer). Install with `npm ci`.
- Verify with `npx astro check` and `npm run build`. Spot-check with
  `npm run preview` or `npm run dev` (port 4321) when the change is visual.
- Keep `public/resume.pdf` and personal contact details out of logs and PR
  comments unless the change is specifically about that file.
- Pushing to `main` deploys via `.github/workflows/deploy.yml`. Do not invent
  a second deploy path.
