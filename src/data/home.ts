/**
 * Shared profile and experience copy. Every claim traces to
 * public/resume.pdf, src/content/, or the papers (numbers live in
 * src/data/paper-figures.ts with their table or section). Don't add a claim
 * without a source.
 */

import { findings, humanAudit, imagery, judgeAgreement, rejectOption, returnOrRevise } from './paper-figures';

const int = new Intl.NumberFormat('en-US').format;
const outcomeAudit = humanAudit.rows[2];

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
    rule: 'Did the policy need the evidence?',
    detail:
      `In Return or Revise? (preprint, not peer-reviewed), I hid the retrieved passages or swapped in passages from another question. The policy’s gain over always revising fell from ${findings.gain} to ${findings.maskedEvidenceGain} accuracy points.`,
    evidence: { label: 'See the comparison', href: `${returnOrRevise.page}#rr-short` },
  },
  {
    rule: 'Which mistakes did the judges disagree on?',
    detail:
      `The second judge kept ${judgeAgreement.harmRetained} of the first judge’s “harmful” labels. When it changed that label, it usually disputed whether the draft was right in the first place. An independent human reviewer and the first judge agreed on the effect of revision for ${outcomeAudit.agree}% of ${int(outcomeAudit.n)} conclusive pairs.`,
    evidence: { label: 'Judge and human audits (preprint, not peer-reviewed)', href: `${returnOrRevise.page}#rr-judge-3` },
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
