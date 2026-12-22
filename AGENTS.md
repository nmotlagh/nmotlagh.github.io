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
- `home.ts`: "How I work" rules (About page), the current role at resume scope, tools.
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

- **`src/pages/index.astro`** - Homepage, a plain academic page: name, photo, `person.pitch`, current role and degree, `person.lookingFor`, contact links, then the publication list and the preprint (`PublicationCard` with `home`). No figures or results here; those live on the paper pages
- **`src/pages/about/`** - Bio, How I work, experience (`#experience`), education, service, contact (merged from the old About and Experience pages)
- **`src/pages/publications/`** - Peer-reviewed papers newest first, then the preprint, then code (`#code`, merged from the old artifacts page); `[slug].astro` is one page per paper with its figure; `_papers.ts` holds shared order and result lines; `[slug].md.ts` and `[slug].bib.ts` are per-paper Markdown and BibTeX
- **Redirects** (in `astro.config.mjs`): `/experience` → `/about/#experience`, `/artifacts` → `/publications/#code`, `/news` → `/`, `/faq` → `/about/`
- **`src/pages/404.astro`** - Custom 404 page
- **`src/pages/rss.xml.js`** - RSS feed of publications
- **`src/pages/{citations.bib,llms.txt,llms-full.txt,profile.json,resume.json}.ts`** - Machine-readable endpoints (shared helpers in `src/utils/profile.ts` and `src/utils/schema.ts`)

### Layout & Components

- **`BaseLayout.astro`** - Global shell: one reading column; inner pages get a header (name, Papers and code, About, Résumé) and a footer with profiles, theme toggle and machine-readable links; metadata and JSON-LD. Props: `title`, `description`, `structuredData`, `noindex`, `ogImage`
- **`components/figures/AbstainFigure.astro`** - Live reject-option figure (props `figNo`, `variant: 'home' | 'paper'`, `headingLevel`): threshold histogram with a keyboard slider, δ choices, readouts with counts, accuracy–coverage curve, nearest images; the paper variant adds the 1,000-image wall and the coin-flip test. Server-rendered default state; client code in `figures/abstain/controller.ts`, drawing in `src/lib/abstain-fig.ts`, the parity-verified rule in `src/lib/abstain.ts` (don't change its logic). One global threshold for all classes
- **`components/figures/ImageryFigure.astro`** - ImageCoMMuTE (WMT 2024): the swap-the-image probe with the paper's example (CSS-only toggle) and the reported scores for every model
- **`components/figures/rr/*`** - *Return or Revise?* figures (`RevisionGame`, paired outcomes, Table 1 policy results with `variant: 'home' | 'paper'`, Table 14 judge relabelling, Table 15 human audit)
- **`components/figures/SatelliteFigure.astro`** - Conceptual pipeline for the ICCV 2021 workshop paper
- **`PublicationCard.astro`** - Publication entry for the homepage (`home`) and the archive page
- **`CiteBlock.astro`** - BibTeX block with copy and download
- **`ThemeToggle.astro`** - Text light/dark button; BaseLayout binds it

Styles: `src/styles/lab.css` (tokens, header, footer, figure furniture, controls, tables); component styles are scoped. `src/assets/` holds images and SVGs.

### Theming System

The design is a plain academic page: one column, white (dark: near-black), black serif text, underlined blue links, hairlines, no shadows.

- Theme state is stored in the `data-theme` attribute on `<html>` (`"light"` or `"dark"`); initial theme from `localStorage` or `prefers-color-scheme`, set before first paint by the inline script in `BaseLayout.astro`
- One colour pair carries the decision every figure shows: `--ans` blue = answered, `--dec` vermillion = declined (Okabe-Ito; orange in dark). Solid = right, hatched = wrong, so colour is never the only cue
- Status marks: `.st` filled square = peer-reviewed, `.st.pre` open square = preprint, `.st.code` diamond = public code
- Type: DejaVu Serif, self-hosted from `public/fonts/`; tabular numerals in figures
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

The site is configured for `https://nmotlagh.github.io` in `astro.config.mjs`. That file also configures the redirects above, `build.inlineStylesheets: 'always'`, and pins two settings so Astro 7 renders the same output as Astro 5:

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
- Keep `public/resume.pdf` contents and personal contact details out of logs and PR comments.

## Content & Deployment Notes
- Update the About and Experience content in `src/content/pages/`.
- Publications belong in `src/content/publications/` with validated frontmatter.

## UI Guidelines

The site is static and text-first, with a few interactive figures. Ordinary good web practice applies and
is not listed here. These are the points that are easy to miss on this site:

- Keyboard and names: every control works from the keyboard and shows a `:focus-visible` ring. Use native
  elements before ARIA. Figures announce changes through a polite `aria-live` line, and decorative marks are
  `aria-hidden`.
- Structure: keep the skip link, and keep heading levels in order (the figure and card components take a
  `headingLevel` prop for this). Headings carry `scroll-margin-top`, and each page's `<title>` matches it.
- Status never rests on colour alone; the figures pair colour with solid or hatched fills for this reason.
- Touch: hit targets of at least 24px (44px on mobile), and browser zoom left enabled.
- Motion: honour `prefers-reduced-motion`, animate only `transform` and `opacity`, name the properties in a
  transition (no `transition: all`), and keep animations interruptible.
- Layout: check phone, laptop and ultra-wide widths; respect safe-area insets; leave no stray scrollbars; let
  text containers survive long content (`min-w-0` on flex children). Images carry `width` and `height`, and
  load lazily below the fold.
- Text: `…` rather than `...`, curly quotes, and numbers and dates formatted with `Intl`.
- Theme: a change to the wall colour also updates `color-scheme` and the two `theme-color` metas in
  `BaseLayout.astro`.
- The Theming section above overrides general habits: no drop shadows, rounded corners or colour-fade
  gradients. The hatch fills and inset hairlines in `lab.css` are built from gradients and inset shadows and
  stay.
