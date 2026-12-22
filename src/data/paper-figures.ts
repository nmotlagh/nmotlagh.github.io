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
  secondJudge: 'GPT-OSS-120B',
} as const;

/**
 * Public examples only, arXiv:2609.30087v1. Figure 2 prints the questions
 * and answers. Appendix A.3 describes two other cases in prose, so those
 * questions are paraphrases. All evidence summaries are our own wording.
 * Appendix A.3 reports the policy's decisions for the Figure 2 pair only.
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
    policy: 'kept the first answer',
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
    policy: 'chose to revise',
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

export type SetupId = 'dpr' | 'bm25' | 'monot5';

export interface Setup {
  id: SetupId;
  label: string;
  /** Spoken label for screen readers. */
  spoken: string;
}

export const setups: Setup[] = [
  { id: 'dpr', label: 'DPR', spoken: 'DPR dense retrieval' },
  { id: 'bm25', label: 'BM25', spoken: 'BM25' },
  { id: 'monot5', label: 'BM25 → MonoT5', spoken: 'BM25 reranked with MonoT5' },
];

/**
 * Table 1 (Llama 3.1 8B Instruct). Accuracy in percent. Policy = the
 * development-selected full-prompt LoRA policy, mean ± SD over three training
 * seeds. All three gains carry the paper's run-level significance mark.
 */
export const table1: Record<
  SetupId,
  {
    repair: number;
    harm: number;
    ret: number;
    revise: number;
    policy: number;
    policySd: number;
    oracle: number;
    gain: number;
    gainSd: number;
    gapClosed: number;
    gapClosedSd: number;
    revisionRate: number;
    repairsRevised: number;
    harmsRevised: number;
  }
> = {
  dpr: { repair: 9.32, harm: 3.05, ret: 47.38, revise: 53.65, policy: 54.91, policySd: 0.18, oracle: 56.7, gain: 1.26, gainSd: 0.18, gapClosed: 41.4, gapClosedSd: 5.9, revisionRate: 38.8, repairsRevised: 96.0, harmsRevised: 46.4 },
  bm25: { repair: 10.58, harm: 3.33, ret: 47.38, revise: 54.63, policy: 55.96, policySd: 0.22, oracle: 57.96, gain: 1.33, gainSd: 0.22, gapClosed: 40.0, gapClosedSd: 6.5, revisionRate: 59.5, repairsRevised: 94.6, harmsRevised: 43.0 },
  monot5: { repair: 13.42, harm: 3.06, ret: 47.38, revise: 57.75, policy: 58.84, policySd: 0.1, oracle: 60.81, gain: 1.1, gainSd: 0.1, gapClosed: 35.9, gapClosedSd: 3.3, revisionRate: 35.5, repairsRevised: 94.0, harmsRevised: 38.0 },
};

export type Outcome = 'preserved' | 'repair' | 'harm' | 'unrecovered';

export const outcomes: { id: Outcome; label: string; gloss: string }[] = [
  { id: 'preserved', label: 'Preserved', gloss: 'right draft, right revision' },
  { id: 'repair', label: 'Repaired', gloss: 'wrong draft, right revision' },
  { id: 'harm', label: 'Harmed', gloss: 'right draft, wrong revision' },
  { id: 'unrecovered', label: 'Unrecovered', gloss: 'wrong draft, wrong revision' },
];

/**
 * Table 14: the primary judge's outcome for each test example (rows) against
 * the second judge's label for the same example (columns, in `outcomes`
 * order), with the paper's "Retained (%)" column. 25,870 examples per setup.
 */
export const table14: Record<SetupId, Record<Outcome, { to: [number, number, number, number]; total: number; retained: number }>> = {
  dpr: {
    preserved: { to: [10602, 227, 160, 479], total: 11468, retained: 92.4 },
    repair: { to: [20, 2257, 5, 129], total: 2411, retained: 93.6 },
    harm: { to: [13, 8, 684, 85], total: 790, retained: 86.6 },
    unrecovered: { to: [58, 29, 33, 11081], total: 11201, retained: 98.9 },
  },
  bm25: {
    preserved: { to: [10562, 238, 133, 463], total: 11396, retained: 92.7 },
    repair: { to: [18, 2578, 5, 136], total: 2737, retained: 94.2 },
    harm: { to: [17, 4, 747, 94], total: 862, retained: 86.7 },
    unrecovered: { to: [56, 29, 37, 10753], total: 10875, retained: 98.9 },
  },
  monot5: {
    preserved: { to: [10590, 276, 169, 431], total: 11466, retained: 92.4 },
    repair: { to: [18, 3275, 2, 178], total: 3473, retained: 94.3 },
    harm: { to: [21, 3, 679, 89], total: 792, retained: 85.7 },
    unrecovered: { to: [57, 45, 39, 9998], total: 10139, retained: 98.6 },
  },
};

/** App. A.9 and Table 14: agreement between the two LLM judges. */
export const judgeAgreement = {
  perAnswer: '96.46–96.74%',
  perAnswerKappa: '0.93',
  fourOutcome: '94.87–95.25%',
  fourOutcomeKappa: '0.92',
  harmRetained: '85.7–86.7%',
  unrecoveredRetained: '98.6–98.9%',
  /** A.9, verbatim. */
  stricter: 'The second judge is uniformly stricter, scoring 2.4–2.6 points fewer answers correct on every branch',
};

/** §5.5, App. A.10, Table 15: one blind, non-author annotator. */
export const humanAudit = {
  answers: 960,
  pairs: 480,
  perDataset: 160,
  unsure: 14,
  rows: [
    { label: 'Drafts', n: 472, agree: 93.2, kappa: 0.86 },
    { label: 'Revisions', n: 474, agree: 91.6, kappa: 0.83 },
    { label: 'Outcome (harm, tie, repair)', n: 470, agree: 94.5, kappa: 0.78 },
  ],
  /** §5.5: under the human labels, on the 470 pairs with two decisive labels. */
  humanRepair: 8.5,
  humanHarm: 5.7,
};

/** Abstract, §5.2, §5.4, §5.6, Table 16 and Limitations, quoted exactly. */
export const findings = {
  gain: '1.10–1.33',
  gapClosed: '35.9–41.4%',
  harmsStillRevised: '38–46%',
  harmsStillRevisedExact: '38.0–46.4%',
  ragBeatsRevisionLlama: 'about two points',
  ragBeatsRevisionOlmo: 'about four points',
  /** Table 16, return-or-RAG minus return-or-revise, Llama 3.1 8B. */
  ragMinusRevise: { dpr: 2.05, bm25: 1.95, monot5: 2.1 },
  maskedEvidenceGain: '0.18–0.25',
  alwaysReviseGain: '6.27–10.37',
  seedsCaveat: 'Training seeds vary only policy training, so they do not measure generation or judge-sampling variance.',
  annotatorCaveat: 'One annotator cannot separate annotator idiosyncrasy from judge error or estimate inter-annotator reliability.',
};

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
