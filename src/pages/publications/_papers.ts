/**
 * Shared helpers for the publication list, the paper pages and the paper card.
 * The underscore keeps this file out of the routes. Result lines read their
 * numbers from src/data/paper-figures.ts; none are retyped here.
 */
import type { CollectionEntry } from 'astro:content';
import { findings, imagery, rejectOption, returnOrRevise } from '../../data/paper-figures';

type Pub = CollectionEntry<'publications'>;

const base = import.meta.env.BASE_URL;
const int = new Intl.NumberFormat('en-US').format;

export const LEAD_AUTHOR = 'Kashani Motlagh';
export const isLeadAuthor = (author: string) => author.includes(LEAD_AUTHOR);

/** Peer-reviewed papers newest first, then the preprint. */
export const PAPER_ORDER = [
  'naturally-constrained-reject-option-classification',
  'assessing-imagery-in-multimodal-mt',
  'learning-when-to-say-i-dont-know',
  'framework-for-semi-automatic-collection',
  'adaptive-qa-abstention',
];

export const sortPapers = (entries: Pub[]) =>
  [...entries].sort((a, b) => {
    const ia = PAPER_ORDER.indexOf(a.id);
    const ib = PAPER_ORDER.indexOf(b.id);
    if (ia !== -1 || ib !== -1) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    return b.data.year - a.data.year || a.id.localeCompare(b.id);
  });

export const isPreprint = (entry: Pub) => entry.data.preprint || entry.data.citation?.type === 'unpublished';

export const paperHref = (id: string) => `${base}publications/${id}/`;
export const bibHref = (id: string) => `${base}publications/${id}.bib`;

/** One line per paper: the result, with what it is measured on. */
const resultLines: Record<string, string> = {
  'learning-when-to-say-i-dont-know': `${rejectOption.imagenet.selective}% selective accuracy at ${rejectOption.imagenet.coverage}% coverage on the ImageNet validation set; on CIFAR-100, selective accuracy rises from ${rejectOption.cifar100.base}% to ${rejectOption.cifar100.selective}% at ${rejectOption.cifar100.coverage}% coverage.`,
  'naturally-constrained-reject-option-classification':
    'Tested from 2 to 1,000 classes, on image and text benchmarks and twelve synthetic variants, with selective accuracy, reject accuracy and coverage reported separately.',
  'assessing-imagery-in-multimodal-mt': `With the translation held fixed, ${imagery.model} is less surprised by the matching image ${imagery.ic}% of the time (ImageCoMMuTE; a coin flip scores 50%). Against a blended image, the real image flips ${imagery.favorableFlips}% of choices to the right translation and ${imagery.unfavorableFlips}% to the wrong one.`,
  'framework-for-semi-automatic-collection':
    'An OpenStreetMap-guided pipeline for temporal satellite imagery, with public code and a sample dataset; rebuilt in 2026 as one package with a 410-test suite.',
  'adaptive-qa-abstention': `On ${int(returnOrRevise.questions)} held-out questions, a learned return-or-revise policy gains ${findings.gain} points over always revising and closes ${findings.gapClosed} of the oracle gap, but still revises ${findings.harmsStillRevisedExact} of the harms.`,
};

export const resultLine = (entry: Pub) => resultLines[entry.id] ?? entry.data.tldr;

/**
 * Nick's part, only where a source says it: resume.pdf and experience.mdx
 * (ISVC, MVA, WMT, ICCVW) and the preprint's own page (Return or Revise?).
 */
const myParts: Record<string, string> = {
  'learning-when-to-say-i-dont-know': 'I developed the per-class abstention method.',
  'naturally-constrained-reject-option-classification': 'I built the end-to-end training procedure (AFRL, summer 2022).',
  'assessing-imagery-in-multimodal-mt': 'I designed ImageCoMMuTE and compared three English-to-French model families.',
  'framework-for-semi-automatic-collection': 'I built the OpenStreetMap-guided collection pipeline (AFRL, summer 2020).',
  'adaptive-qa-abstention': 'I implemented the paired-outcome evaluation pipeline, fine-tuned the return-or-revise policies, and ran the experiments comparing them.',
};

export const myPart = (entry: Pub) => myParts[entry.id];

export const firstAuthor = (entry: Pub) => isLeadAuthor(entry.data.authors[0] ?? '');

export interface StatusMark {
  label: string;
  kind: 'st' | 'pre' | 'code' | 'plain';
}

export const statusMarks = (entry: Pub): StatusMark[] => {
  const { data } = entry;
  const marks: StatusMark[] = [];
  if (isPreprint(entry)) {
    marks.push({ label: 'Preprint, not peer-reviewed', kind: 'pre' });
  } else {
    const kind = data.citation?.type === 'article' ? 'Peer-reviewed journal' : /workshop/i.test(data.venue) ? 'Peer-reviewed workshop' : 'Peer-reviewed';
    marks.push({ label: kind, kind: 'st' });
  }
  if (data.award) marks.push({ label: data.award, kind: 'plain' });
  if (data.code) marks.push({ label: 'Public code', kind: 'code' });
  else if (isPreprint(entry)) marks.push({ label: 'Code not released', kind: 'plain' });
  return marks;
};

export const markClass = (m: StatusMark) => (m.kind === 'st' ? 'st' : `st ${m.kind}`);

export interface PaperLink {
  label: string;
  href: string;
  download?: boolean;
}

/** A single destination for each interactive resource across the site. */
export const paperDemo = (entry: Pub) => {
  const page = paperHref(entry.id);
  if (page === rejectOption.mvaPage) {
    return { label: 'Threshold demo', href: `${rejectOption.isvcPage}#fig-threshold` };
  }
  if (page === returnOrRevise.page) {
    return { label: 'Play “Would you revise?”', href: `${page}#would-you-revise` };
  }
  if (entry.id === 'framework-for-semi-automatic-collection' && entry.data.code) {
    return { label: 'Construction site notebook', href: `${entry.data.code}/blob/main/demo.ipynb`, notebook: true };
  }
};

/** Paper, PDF, arXiv, Code, BibTeX, in that order, each once. */
export const paperLinks = (entry: Pub): PaperLink[] => {
  const { data } = entry;
  const primary = data.external ?? data.pdf;
  const list: (PaperLink | false | undefined | '')[] = [
    primary && { label: 'Paper', href: primary },
    data.pdf && data.pdf !== primary && { label: 'PDF', href: data.pdf },
    data.arxiv && data.arxiv !== primary && { label: 'arXiv', href: data.arxiv },
    data.code && { label: 'Code', href: data.code },
    data.data && { label: 'Data', href: data.data },
    data.slides && { label: 'Slides', href: data.slides },
    { label: 'BibTeX', href: bibHref(entry.id), download: true },
  ];
  return list.filter(Boolean) as PaperLink[];
};

export const venueLine = (entry: Pub) =>
  entry.data.venue.includes(String(entry.data.year)) ? entry.data.venue : `${entry.data.venue}, ${entry.data.year}`;
