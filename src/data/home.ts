/**
 * Homepage copy for the research-lab design. Every claim traces to
 * public/resume.pdf, src/content/, or the papers (numbers live in
 * src/data/paper-figures.ts with their table or section). Don't add a claim
 * without a source.
 */

const base = import.meta.env.BASE_URL;

export interface Rule {
  rule: string;
  detail: string;
  evidence: { label: string; href: string };
}

/** "How I work": each rule points at the work that shows it. */
export const rules: Rule[] = [
  {
    rule: 'Freeze the decision rule before testing.',
    detail:
      'Reject-option thresholds are learned on held-out validation data from one significance level δ, without a hand-set rejection cost or coverage target. In RAG revision, checkpoints and thresholds are picked on dev and frozen before test, including unseen PopQA.',
    evidence: { label: 'Live figure', href: `${base}#fig-threshold` },
  },
  {
    rule: 'Report every side of the tradeoff.',
    detail:
      'Selective accuracy, declined accuracy, and coverage with counts for classifiers; paired repair versus harm for RAG revision, so average accuracy never hides silent regressions.',
    evidence: { label: 'Paired outcomes', href: `${base}publications/adaptive-qa-abstention/` },
  },
  {
    rule: 'Isolate one variable at a time.',
    detail:
      'ImageCoMMuTE holds the candidate translation fixed and swaps only the image. In RAG revision, masking or swapping retrieved passages drops policy gains from 1.10–1.33 to 0.18–0.25 points.',
    evidence: { label: 'ImageCoMMuTE', href: `${base}#imagery` },
  },
  {
    rule: 'Audit automated judges against a second judge and humans.',
    detail:
      'Cross-checked 25,870 test pairs with a second LLM judge (96.46–96.74% per-answer agreement, κ = 0.93) and audited 960 answers with a blind non-author annotator (94.5% outcome agreement, κ = 0.78).',
    evidence: { label: 'Judge & human audit', href: `${base}publications/adaptive-qa-abstention/#rr-judge-3` },
  },
  {
    rule: 'Verify reimplementations with automated tests.',
    detail:
      'Checked the fast NumPy reject-option rule against its reference with 37 parity tests, and rebuilt the satellite imagery pipeline as a single package with a 410-test suite.',
    evidence: { label: 'Public code', href: `${base}publications/#code` },
  },
];

/** Current role, at exactly the resume's scope. */
export const currentRole = {
  title: 'Computer Engineer II',
  org: 'DCS Corp',
  context: 'Supporting the Air Force Research Laboratory · Dayton, Ohio · May 2025 to present',
  bullets: [
    'Develop synthetic question-answer datasets from domain-specific documents and train QA models.',
    'Own the full pipeline from data generation through training and evaluation, using Slurm in high-performance computing environments.',
  ],
  /** How the QA models are evaluated, at the method level (approved scope). No SME review: never claim one. */
  evaluation: 'qualitative review of their outputs and quantitative scoring by automatic LLM judges',
};

/** The evaluation method as a sentence: 'I' for pages, 'He' for machine-readable files, '' for resume-style scope lists. */
export const evaluationSentence = (voice: 'I' | 'He' | '') =>
  `${voice === 'I' ? 'I evaluate' : voice === 'He' ? 'He evaluates' : 'Evaluate'} the QA models with ${currentRole.evaluation}.`;

/** Tools named in the resume, publications, and about.mdx. */
export const stack = [
  'Python',
  'PyTorch',
  'Hugging Face Transformers',
  'LoRA / PEFT',
  'vLLM',
  'FAISS',
  'Slurm',
  'Singularity',
];
