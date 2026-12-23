/**
 * Numbers behind the research figures, copied exactly from the papers. Each
 * block cites its table or section. Don't round, recompute or add a number here
 * without a citation; the figures and the copy both read from this file.
 */

const base = import.meta.env.BASE_URL;

/* ------------------------------------------------------------------------ */
/* Return or Revise? Learning When Revision Helps Retrieval-Augmented QA.     */
/* arXiv:2609.30087v1 (September 24, 2026). Preprint, not peer-reviewed.      */
/* ------------------------------------------------------------------------ */

export const returnOrRevise = {
  title: 'Return or Revise? Learning When Revision Helps Retrieval-Augmented QA',
  status: 'Preprint, not peer-reviewed',
  arxiv: 'https://arxiv.org/abs/2609.30087',
  pdf: 'https://arxiv.org/pdf/2609.30087',
  page: `${base}publications/adaptive-qa-abstention/`,
  questions: 25870,
  datasets: ['NQ-Open', 'TriviaQA', 'PopQA'],
  drafter: 'Llama 3.1 8B Instruct',
  primaryJudge: 'Llama 3.3 70B Instruct',
} as const;

/**
 * Public examples only, arXiv:2609.30087v1. Figure 2 prints the questions
 * and answers. Appendix A.3 describes two other cases in prose, so those
 * questions are paraphrases. All evidence summaries are our own wording.
 */
export const revisionCases = [
  {
    source: 'Figure 2',
    dataset: 'TriviaQA',
    question: 'Who was the second wife of Henry VIII?',
    draft: 'Anne Boleyn',
    evidence: 'A film synopsis names Anne Boleyn as Henry’s second wife. Later in the story, he marries Anne of Cleves.',
    revision: 'Anne of Cleves',
    outcome: 'harm',
    explanation: 'The passage confirmed the draft. The model switched to a different Anne from the very same passage.',
  },
  {
    source: 'Figure 2',
    dataset: 'NQ-Open',
    question: 'Who wrote the song Going to Kansas City?',
    draft: 'Charlie Christian',
    evidence: 'The entry for the song “Kansas City” credits the songwriting team of Jerry Leiber and Mike Stoller.',
    revision: 'Jerry Leiber and Mike Stoller',
    outcome: 'repair',
    explanation: 'The first answer was wrong. This time the model picked up the songwriting credit and fixed its mistake.',
  },
  {
    source: 'Appendix A.3',
    dataset: 'NQ-Open',
    question: 'When did the Warriors franchise win its first championship?',
    draft: '1947',
    evidence: 'The search results cover Golden State Warriors teams from 2015 through 2018.',
    revision: '2015',
    outcome: 'harm',
    explanation: 'The test counts the franchise’s first title, in 1947. The search found the right team in the wrong era.',
  },
  {
    source: 'Appendix A.3',
    dataset: 'PopQA',
    question: 'Who was one of the screenwriters of “The Terminal”?',
    draft: 'Sacha Gervasi',
    evidence: 'The search brings back passages about the film “The Terminator.”',
    revision: 'William Wisher Jr.',
    outcome: 'harm',
    explanation: 'Read the movie titles again. The model followed the search results all the way to a different film.',
  },
] as const;

export type Outcome = 'preserved' | 'repair' | 'harm' | 'unrecovered';

export const outcomes: { id: Outcome; label: string; gloss: string }[] = [
  { id: 'preserved', label: 'Preserved', gloss: 'right draft, right revision' },
  { id: 'repair', label: 'Repaired', gloss: 'wrong draft, right revision' },
  { id: 'harm', label: 'Harmed', gloss: 'right draft, wrong revision' },
  { id: 'unrecovered', label: 'Unrecovered', gloss: 'wrong draft, wrong revision' },
];

/* ------------------------------------------------------------------------ */
/* Assessing the Role of Imagery in Multimodal Machine Translation. WMT 2024. */
/* ------------------------------------------------------------------------ */

/** Tables 1–2 of the WMT 2024 paper, VGAMT on the original CoMMuTE set. */
export const imagery = {
  paper: 'https://aclanthology.org/2024.wmt-1.130.pdf',
  tables: 'https://aclanthology.org/2024.wmt-1.130.pdf#page=6',
  page: `${base}publications/assessing-imagery-in-multimodal-mt/`,
  model: 'VGAMT',
  /** ImageCoMMuTE: a fixed candidate has lower perplexity with its matching image. */
  ic: 81,
  /** TextCoMMuTE: the correct candidate beats the alternative under a fixed image. */
  tc: 63,
  /** Preference flips against the mixed-image baseline. */
  favorableFlips: 13,
  unfavorableFlips: 0,
  families: 3,
  /** Text after Eq. 3: "each of the 154 tuples in CoMMuTE yields 2 TC scores … 308 individual TC scores"; IC is averaged the same way. */
  tuples: 154,
  comparisons: 308,
  /** Fig. 1 of the paper: the English source and the "deer" reading of "bucks". */
  example: { source: 'That’s lots of bucks!', candidate: 'Il y a beaucoup de cerfs !', other: 'Cela fait beaucoup de dollars !' },
  /** Tables 1–2, every model on the original CoMMuTE set (proportions as printed). */
  models: [
    { name: 'VGAMT', ic: 0.81, tc: 0.63, ipr: 0.13, inr: 0.0 },
    { name: 'CLIP-Trans', ic: 0.58, tc: 0.51, ipr: 0.01, inr: 0.0 },
    { name: 'Gated Fusion', ic: 0.51, tc: 0.5, ipr: 0.01, inr: 0.01 },
    { name: 'Gated Fusion, gate 0.25', ic: 0.51, tc: 0.52, ipr: 0.07, inr: 0.05 },
    { name: 'Gated Fusion, gate 0.5', ic: 0.5, tc: 0.5, ipr: 0.05, inr: 0.05 },
    { name: 'Gated Fusion, gate 0.75', ic: 0.5, tc: 0.49, ipr: 0.02, inr: 0.04 },
  ],
  /** Abstract, verbatim. */
  finding: 'models can indeed meaningfully interpret visual information, though they may not leverage it sufficiently in the final decision',
  /** Limitations section, paraphrased: English-French only; "an extended set of 5 images"; "the default single reference translation". */
  limits: 'English–French only, five images per set and a single reference translation',
};

/* ------------------------------------------------------------------------ */
/* Learning When to Say "I Don't Know" (ISVC 2022) and its MVA 2025 extension. */
/* ------------------------------------------------------------------------ */

export const rejectOption = {
  isvcPage: `${base}publications/learning-when-to-say-i-dont-know/`,
  mvaPage: `${base}publications/naturally-constrained-reject-option-classification/`,
  code: 'https://github.com/osu-cvl/learning-idk',
  rerunCode: 'https://github.com/nmotlagh/learning-idk/tree/modern-backbones/examples/modern-backbones',
  /** ISVC 2022 Table 3 (arXiv 2209.04944v2): B-CDF at δ = .05; ImageNet scored on its validation set
   *  with a pretrained BEiT-Large; CIFAR-100 on its test set with a NAT CNN. `declined` = reject accuracy. */
  delta: 0.05,
  imagenet: { base: 88.4, selective: 97.4, coverage: 79.7, declined: 52.7, model: 'BEiT-Large' },
  cifar100: { base: 88.3, selective: 97.8, coverage: 77.3, declined: 55.9 },
  /** ISVC 2022 §5.4, Table 5: thresholds learned on CINIC-10's 90K validation images and applied to
   *  its 90K test images (weakly trained ResNet20), test columns at δ = .05. The paper calls the
   *  transfer "nearly a one-to-one match". */
  cinic10: { base: 81.5, selective: 93.2, coverage: 72.2, val: 90000, test: 90000 },
  rerun: { backbones: 4, parityTests: 37 },
};
