/**
 * Shared profile and experience copy. Every claim traces to
 * public/resume.pdf, src/content/, or the papers (numbers live in
 * src/data/paper-figures.ts with their table or section). Don't add a claim
 * without a source.
 */

import { imagery, rejectOption } from './paper-figures';

export interface Rule {
  rule: string;
  detail: string;
  evidence: { label: string; href: string };
}

/** "How I work": each rule points at the work that shows it. */
export const rules: Rule[] = [
  {
    rule: 'Where did I draw the line?',
    detail:
      'I learned a separate threshold for each class on validation data, then froze the thresholds for testing. The interactive demo simplifies this to one threshold for all classes.',
    evidence: { label: 'Move the threshold in the demo', href: `${rejectOption.isvcPage}#fig-threshold` },
  },
  {
    rule: 'Did the image change the decision?',
    detail:
      'A picture can raise a translation’s score without changing which translation wins. I measured both effects by varying the image and tracking the model’s preference.',
    evidence: { label: 'Try the image swap', href: `${imagery.page}#imagery-fig-1` },
  },
  {
    rule: 'Does the new code make the same decisions?',
    detail:
      `I checked my NumPy implementation of the abstention rule against the original with ${rejectOption.rerun.parityTests} parity tests. The same project exports the predictions behind the interactive demo.`,
    evidence: { label: 'Read the code on GitHub', href: rejectOption.rerunCode },
  },
];

/** Current role. The timeline and profile share the highlights in experience.mdx. */
export const currentRole = {
  title: 'Computer Engineer II',
  org: 'DCS Corp',
  context: 'Supporting the Air Force Research Laboratory · Dayton, Ohio · May 2025 to present',
};

/** Tools named in the resume and publications. */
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
