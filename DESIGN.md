# Design System

## Visual direction

A research lab's figure wall. The reader is a research-engineering or evaluation hiring manager, so
the page argues with figures and numbers: each plate is one question, one exact figure, a caption
that names the model, the split and the source, and the status of the claim.

White plates on a cool grey wall, black ink, square corners, hairlines, no shadows. Calm, exact,
quietly confident. Not a paper-white CV, not a SaaS landing page.

## Colour roles (tokens in `src/styles/lab.css`)

- `--wall` page background (cool grey; near-black in dark), `--plate` panels (white; near-black).
- `--ink`, `--ink-2`, `--ink-3`: text, secondary text, chart ticks and tiny labels only.
- `--grid`, `--grid-2`: hairlines and quiet fills.
- `--ans` / `--ans-ink` / `--ans-tint`: answered (Okabe-Ito blue).
- `--dec` / `--dec-ink` / `--dec-tint`: declined (vermillion; Okabe-Ito orange in dark).
- Solid fill = right, hatched = wrong. Colour is never the only cue.

The answered/declined pair is the only colour on the site. Use it only for that meaning.

## Type

- Inter for text and UI; Inter Tight for headings and big numbers. Self-hosted via Astro's Fonts
  API with metric-matched fallbacks.
- Tabular numerals everywhere. Sentence-case headings, `text-wrap: balance`.
- No mono-caps labels, no numbered section labels, no italic or coloured accent words in headlines.

## Components

- **Plate** (`.plate`) in a **wall** (`.wall`, `.row.two`, `.row.wide-narrow`): the only container.
  A plate never contains a bordered card.
- **Figure head** (`.fig-head`): 2px top rule and the question the figure answers (plain title, no `Fig. N` labels).
- **Caption**: model, data, split, what the figure is not (`.conceptual` tag for illustrations).
- **Big number** (`.big`) always with its denominator (`.den`), e.g. "7,526 right of 7,868".
- **Status marks** (`.status .st`): filled square peer-reviewed, open square preprint, diamond public
  code. "Preprint, not peer-reviewed" stays attached to the preprint everywhere.
- **Controls**: native radios as a segmented group (`.seg`), square range (`.range`), text buttons.
  44px touch targets.

## Do

- Server-render every figure's default state, so pages read with JavaScript off.
- Keep figure JavaScript small and load data lazily.
- Cite the table or section beside every paper number; numbers live in `src/data/paper-figures.ts`.

## Do not

- Do not add decorative graphics, gradients, glows, blobs or pills.
- Do not show `[[TODO]]` markers on a page.
- Do not mix the demo's numbers with a paper's without saying which is which.
