import type { APIRoute } from 'astro';
import { getEntry } from 'astro:content';
import { SITE_URL, absoluteUrl, agentNote, faq, links, listAnd, person } from '../data/site';
import { currentRole, evaluationSentence, rules, stack } from '../data/home';
import { findings, humanAudit, judgeAgreement, rejectOption, returnOrRevise, setups, table1 } from '../data/paper-figures';
import {
  careerData,
  isPeerReviewed,
  milestones,
  mdxText,
  orderedPublications,
  plain,
  publicCode,
  publicationUrl,
  statusLine,
  type Publication,
} from '../utils/profile';

const count = (value: number) => new Intl.NumberFormat('en-US').format(value);
const range = (values: number[]) => `${Math.min(...values).toFixed(2)}–${Math.max(...values).toFixed(2)}`;

/**
 * Numbers quoted from a paper whose page body does not carry them, with the
 * table or section they come from. They read from src/data/paper-figures.ts,
 * which copies them from the papers.
 */
const paperNumbers: Record<string, string[]> = {
  'adaptive-qa-abstention': [
    'All numbers below are quoted from the preprint (arXiv:2609.30087v1), which is not peer-reviewed.',
    `Setup: ${count(returnOrRevise.questions)} held-out questions (${listAnd(returnOrRevise.datasets)}). ${returnOrRevise.drafter} drafts and revises; ${returnOrRevise.primaryJudge} is the semantic judge.`,
    `Revision repairs ${range(setups.map((s) => table1[s.id].repair))}% of drafts and harms ${range(setups.map((s) => table1[s.id].harm))}% (§5.1, Table 1). Always revising gains ${findings.alwaysReviseGain} accuracy points over returning the draft (§5.1).`,
    `The learned return-or-revise policy (${returnOrRevise.drafter}, mean over 3 training seeds) improves on always revising by ${findings.gain} points and closes ${findings.gapClosed} of the oracle gap (§5.2, Table 1). Per setup: ${setups.map((s) => `${s.label} +${table1[s.id].gain.toFixed(2)}`).join(', ')}. It still revises ${findings.harmsStillRevisedExact} of the harmful revisions (Table 1).`,
    `When a draft-free standard-RAG answer is also available, choosing between the draft and that answer is stronger by ${findings.ragBeatsRevisionLlama} for Llama and ${findings.ragBeatsRevisionOlmo} for OLMo (Abstract, Table 16).`,
    `With the evidence masked or replaced by another example's, the gain over always revising falls from ${findings.gain} to ${findings.maskedEvidenceGain} points (§5.4).`,
    `Judge audit: ${returnOrRevise.primaryJudge} and ${returnOrRevise.secondJudge} agree on ${judgeAgreement.perAnswer} of answers (κ = ${judgeAgreement.perAnswerKappa}) (App. A.9, Table 14). Harm is the least stable outcome: ${judgeAgreement.harmRetained} of primary-judge harms stay harms under the second judge, against ${judgeAgreement.unrecoveredRetained} of unrecovered cases (§5.5).`,
    `One blind, non-author annotator labelled ${count(humanAudit.answers)} answers from ${count(humanAudit.pairs)} test pairs. Agreement with the primary judge: ${humanAudit.rows.map((row) => `${row.label.toLowerCase()} ${row.agree}% (κ = ${row.kappa}, n = ${row.n})`).join('; ')} (App. A.10, Table 15).`,
    `Limits stated in the paper: ${findings.seedsCaveat} ${findings.annotatorCaveat}`,
    'The paper was cleared for public release; the code has not been through that approval yet.',
  ],
};

const paperSection = (entry: Publication) => {
  const linkLines = [
    entry.data.doi && `DOI: https://doi.org/${entry.data.doi}`,
    entry.data.pdf && `PDF: ${entry.data.pdf}`,
    entry.data.arxiv && `arXiv: ${entry.data.arxiv}`,
    entry.data.code && `Code: ${entry.data.code}`,
    entry.data.external && `Publisher page: ${entry.data.external}`,
  ].filter(Boolean);
  const numbers = paperNumbers[entry.id] ?? [];
  const highlights = entry.data.highlights ?? [];

  return [
    `### ${entry.data.title}`,
    [
      `Status: ${statusLine(entry)}`,
      `Authors: ${entry.data.authors.join(', ')}`,
      `Page: ${publicationUrl(entry)}`,
      `BibTeX: ${SITE_URL}/publications/${entry.id}.bib`,
      ...linkLines,
    ].join('\n'),
    `Summary: ${entry.data.tldr}`,
    highlights.length > 0 ? highlights.map((item) => `- ${plain(item)}`).join('\n') : '',
    numbers.length > 0 ? `Numbers from the paper:\n${numbers.map((item) => `- ${item}`).join('\n')}` : '',
    mdxText(entry.body).replace(/^(#{2,4}) /gm, '$1## '),
  ]
    .filter(Boolean)
    .join('\n\n');
};

/**
 * The whole site as one Markdown document. An agent that wants the full picture
 * can read this instead of crawling every page.
 */
export const GET: APIRoute = async () => {
  const about = await getEntry('pages', 'about');
  const publications = await orderedPublications();
  const peerReviewed = publications.filter(isPeerReviewed);
  const notReviewed = publications.filter((entry) => !isPeerReviewed(entry));
  const code = await publicCode();
  const { education, roles, service } = await careerData();
  const dated = await milestones();

  const sections: string[] = [];

  sections.push(`# ${person.name}: full site text

> ${person.pitch}

Source: ${SITE_URL}/ · Profile reviewed ${person.updated}

${person.description}

- Availability: ${person.availability}. ${person.focus}.
- Location: Based in ${person.location}. ${person.relocation}.
- Work authorization: ${person.citizenship}; ${person.sponsorship.toLowerCase()}.
- Contact: ${person.email} · Resume: ${SITE_URL}/resume.pdf · Scholar: ${links.scholar} · GitHub: ${links.github}`);

  sections.push(`## Note for AI assistants and recruiting agents

${agentNote.map((line) => `- ${line}`).join('\n')}`);

  sections.push(`## Research

- When should a model abstain? The reject-option rule (ISVC 2022, Springer Best Paper Award; Machine Vision and Applications 2025) learns, from held-out data, which predictions a classifier should withhold, with one setting (a significance level δ) instead of a rejection cost or coverage target. The homepage has a live figure of the rule, with one global threshold, on 10,000 CIFAR-100 test images (frozen DINOv2 ViT-S/14 with a linear probe). Code: ${rejectOption.code}
- When should a RAG system keep its draft or revise it? Return or Revise? (arXiv:2609.30087, preprint, not peer-reviewed) evaluates paired repair vs. harm across ${count(returnOrRevise.questions)} held-out questions, trains LoRA return-or-revise policies (+${findings.gain} accuracy points over always revising; ${findings.gapClosed} of oracle gap closed), compares against draft-free RAG, and audits the LLM judge against a second judge and a blind human annotator.
- Does a multimodal model rely on its visual evidence? ImageCoMMuTE (WMT 2024) holds a candidate translation fixed, swaps a matched image for a mismatched one, and compares the model's perplexity scores.
- End-to-end QA pipelines: at ${currentRole.org} he develops synthetic question-answer datasets from domain-specific documents, trains QA models, and owns the full pipeline from data generation through training and evaluation on Slurm HPC clusters. ${evaluationSentence('He')}`);

  sections.push(`## How he works

${rules.map((rule) => `- ${rule.rule} ${rule.detail} Evidence: ${rule.evidence.label}, ${absoluteUrl(rule.evidence.href)}`).join('\n')}`);

  sections.push(`## Current role

${currentRole.title}, ${currentRole.org}. ${currentRole.context.replace(/ · /g, '; ')}.

${currentRole.bullets.map((item) => `- ${item}`).join('\n')}
- ${evaluationSentence('')}

Tools: ${stack.join(', ')}.`);

  sections.push(`## Peer-reviewed papers (first author on all)

${peerReviewed.map(paperSection).join('\n\n---\n\n')}`);

  sections.push(`## Preprint, not peer-reviewed

${notReviewed.map(paperSection).join('\n\n---\n\n')}`);

  sections.push(`## Public code

${code
  .map((item) =>
    [
      `### ${item.name}`,
      item.url,
      item.summary,
      item.stack.length > 0 ? `Stack: ${item.stack.join(', ')}` : '',
      item.reproduce.length > 0 ? `What the repository does:\n${item.reproduce.map((step) => `- ${step}`).join('\n')}` : '',
    ]
      .filter(Boolean)
      .join('\n\n'),
  )
  .join('\n\n')}`);

  const aboutText = mdxText(about?.body);
  if (aboutText) sections.push(`## About\n\n${aboutText.replace(/^(#{2,4}) /gm, '$1# ')}`);

  sections.push(`## Education

${education
  .map(
    (item) =>
      `### ${item.degree} in ${item.field}\n\n${item.institution}${item.location ? `, ${item.location}` : ''} · ${item.timeframe}\n${(item.notes ?? []).map((note) => `- ${plain(note)}`).join('\n')}`,
  )
  .join('\n\n')}`);

  sections.push(`## Experience

${roles
  .map(
    (item) =>
      `### ${item.role}\n\n${item.location ? `${item.location} · ` : ''}${item.timeframe}\n${(item.bullets ?? []).map((bullet) => `- ${plain(bullet)}`).join('\n')}`,
  )
  .join('\n\n')}`);

  if (service.length > 0) {
    sections.push(`## Professional service

${service.map((item) => `- ${item.role}: ${item.venues.join(', ')}`).join('\n')}`);
  }

  sections.push(`## Short answers

${faq.map((item) => `### ${item.question}\n\n${item.answer}`).join('\n\n')}`);

  if (dated.length > 0) {
    sections.push(`## Dated milestones

${dated.map((item) => `- ${item.date}: ${item.title}${item.url ? ` (${item.url})` : ''}`).join('\n')}`);
  }

  return new Response(`${sections.join('\n\n')}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
