# nmotlagh.github.io

Personal research and engineering website built with Astro, MDX, and typed content collections.

## Development and validation

Use Node 24 (Astro 7 needs 22.12 or newer) and the checked-in lockfile:

```bash
npm ci
npm run dev
```

The development server runs at `http://localhost:4321/`. Before publishing:

```bash
npx astro check
npm audit --audit-level=critical
npm run build
npm run preview
```

Inspect the production preview on mobile and desktop, in light and dark themes. Check navigation, keyboard focus, the theme toggle, publication links, and the resume download.

## Content map

- `src/data/site.ts`: shared identity, pitch, target roles, profile links, and FAQ text for machine-readable endpoints. Update the review date when reviewing this copy.
- `src/pages/index.astro`: the homepage, a short introduction and a plain list of papers.
- `src/data/home.ts`: "How I work" copy for About, current role (at resume scope), and stack.
- `src/data/paper-figures.ts`: paper-cited numbers shared across figures, tables, and summaries.
- `src/content/pages/`: biography, experience, education, and service.
- `src/content/publications/`: paper metadata and detail pages. Preprints use `preprint: true` and `citation.type: misc`; unpublished work uses `citation.type: unpublished`. Both are kept separate from peer-reviewed publications.
- `src/content/artifacts/`: public code and data links rendered under `/publications/#code`.
- `src/content/news/`: dated milestones included in `profile.json` and `llms-full.txt` (`/news/` redirects to `/`).
- `src/layouts/BaseLayout.astro`: navigation, footer, self-hosted fonts, and shared metadata.
- `src/styles/lab.css`: the single-column academic layout and light/dark theme tokens.

The profile JSON, JSON-LD, text summaries, publication Markdown, BibTeX, RSS, and sitemap are generated from these sources. Their routes remain available without adding technical links to the main navigation.

## Public assets

`public/resume.pdf` is generated, not edited here. Its only source is `resume.tex` in the private [nmotlagh/resume](https://github.com/nmotlagh/resume) repo, whose CI builds it and pushes it to this path (commits titled `sync resume from nmotlagh/resume@…`). Tailored application variants live in that repo's `variants/`. To change the public resume, edit `resume.tex` there; a hand-edited PDF here will be overwritten on the next build.

`src/assets/social-card.svg` is the editable source for the social preview. After changing it, regenerate the static PNG with the Sharp installation supplied by Astro:

```bash
node --input-type=module -e 'import sharp from "sharp"; await sharp("src/assets/social-card.svg").png().toFile("public/og-card.png");'
```

Keep public research descriptions tied to published evidence. Label preprints as not peer-reviewed and link their public source; describe unpublished work as unpublished. Add detailed results when an appropriate public source is available. Application plans, interview details, private audits, and employer-specific research details do not belong in this repository.

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`, which installs dependencies, runs the type check and security audit, builds `dist/`, and deploys it to GitHub Pages. Local builds and previews do not publish the site.

The canonical URL is `https://nmotlagh.github.io`. Keep this GitHub Pages deployment path.
