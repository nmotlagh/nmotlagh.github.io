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
    rule: 'Set the rule before the test.',
    detail:
      'The reject-option rule has one setting, a significance level δ, chosen up front instead of a rejection cost or a coverage target. In Fig. 1 the threshold is learned on 10,000 held-out training images, then scored on 10,000 test images.',
    evidence: { label: 'Fig. 1', href: `${base}#fig-threshold` },
  },
  {
    rule: 'Report every side of the trade.',
    detail:
      'Coverage, accuracy on answered inputs, and accuracy on declined inputs, each with its count, so one number cannot hide the others.',
    evidence: { label: 'Fig. 1 readouts', href: `${base}#fig-threshold` },
  },
  {
    rule: 'Change one thing and hold the rest fixed.',
    detail:
      'ImageCoMMuTE holds the candidate translation fixed, swaps only the image, and compares the model’s scores for the two images.',
    evidence: { label: 'ImageCoMMuTE', href: `${base}#imagery` },
  },
  {
    rule: 'Check a reimplementation against its reference.',
    detail:
      'The 2026 re-run uses a fast NumPy version of the rule, checked against the reference implementation by 37 parity tests.',
    evidence: { label: 'Re-run code', href: 'https://github.com/nmotlagh/learning-idk/tree/modern-backbones/examples/modern-backbones' },
  },
  {
    rule: 'Write the limit down.',
    detail:
      'The WMT paper says what its metric cannot show: the diagnostics do not by themselves establish generated-translation quality or causal evidence use.',
    evidence: { label: 'WMT 2024', href: `${base}publications/assessing-imagery-in-multimodal-mt/` },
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
  /** How the QA models are evaluated, at the method level (Nick, 2026-11-08). No SME review: never claim one. */
  evaluation: 'qualitative review of their outputs and quantitative scoring by automatic LLM judges',
};

/** The evaluation method as a sentence: 'I' for pages, 'He' for machine-readable files, '' for resume-style scope lists. */
export const evaluationSentence = (voice: 'I' | 'He' | '') =>
  `${voice === 'I' ? 'I evaluate' : voice === 'He' ? 'He evaluates' : 'Evaluate'} the QA models with ${currentRole.evaluation}.`;

/** Tools named in the resume and about.mdx. */
export const stack = ['Python', 'PyTorch', 'Hugging Face Transformers', 'LoRA fine-tuning', 'vLLM', 'FAISS', 'Slurm', 'Singularity'];

