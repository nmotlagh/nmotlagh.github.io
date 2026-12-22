# Design System

## Visual direction

A plain academic homepage: one reading column, black serif text on white, underlined blue links, and a
simple list of papers. Nick chose this over a figure-led design. When in doubt, remove something.

The homepage has a short introduction, contact links, publications and the preprint. Results, figures
and demos belong on the paper pages.

## Colour and type

- White page, near-black in dark mode. Tokens are in `src/styles/lab.css`.
- DejaVu Serif, self-hosted from `public/fonts/`. Sentence-case headings.
- Figures use one colour pair: `--ans` blue = answered, `--dec` vermillion = declined. Solid = right,
  hatched = wrong, so colour is never the only cue.

## Do

- Server-render every figure's default state, so pages read with JavaScript off.
- Cite the table or section beside every paper number; numbers live in `src/data/paper-figures.ts`.
- Keep "Preprint, not peer-reviewed" attached to the preprint.
- Keep 44px touch targets on phones.

## Do not

- Do not add decorative graphics, gradients, cards, pills or slogans.
- Do not mix a demo's numbers with a paper's without saying which is which.
