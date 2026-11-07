import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import type { CollectionEntry } from 'astro:content';
import { SITE_URL } from '../../data/site';
import { toBibtex } from '../../utils/bibtex';
import { findings, judgeAgreement, returnOrRevise } from '../../data/paper-figures';
import { isPreprint, resultLine } from './_papers';

export async function getStaticPaths() {
  const publications = await getCollection('publications', ({ data }) => !data.draft);
  return publications.map((pub) => ({ params: { slug: pub.id }, props: { pub } }));
}

/** Markdown mirror of a paper page — the same content without the page chrome. */
export const GET: APIRoute = async ({ props }) => {
  const { pub } = props as { pub: CollectionEntry<'publications'> };
  const { data } = pub;

  const linkLines = [
    data.doi && `- DOI: <https://doi.org/${data.doi}>`,
    data.pdf && `- PDF: <${data.pdf}>`,
    data.arxiv && `- arXiv: <${data.arxiv}>`,
    data.code && `- Code: <${data.code}>`,
    data.data && `- Data: <${data.data}>`,
    data.external && `- Publisher page: <${data.external}>`,
  ].filter(Boolean);

  const preprint = isPreprint(pub);
  // Return or Revise?: the page's headline numbers, read from paper-figures.ts.
  const rrResults =
    pub.id === 'adaptive-qa-abstention'
      ? `## Results (preprint, not peer-reviewed)

- Llama 3.1 8B Instruct, ${returnOrRevise.questions.toLocaleString('en-US')} test questions per retrieval setup.
- Always revising gains ${findings.alwaysReviseGain} accuracy points over returning the draft (§5.1).
- The learned policy gains ${findings.gain} points over always revising and closes ${findings.gapClosed} of the oracle gap (Table 1).
- It still revises ${findings.harmsStillRevisedExact} of the harmful revisions (Table 1, panel B).
- A draft-free standard-RAG answer as the alternative is stronger by ${findings.ragBeatsRevisionLlama} for Llama and ${findings.ragBeatsRevisionOlmo} for OLMo 3 7B (abstract, Table 16).
- With the evidence masked or swapped, the gain falls to ${findings.maskedEvidenceGain} points (§5.4).
- Two LLM judges agree on ${judgeAgreement.perAnswer} of answers (κ = ${judgeAgreement.perAnswerKappa}); only ${judgeAgreement.harmRetained} of primary-judge harms stay harms under the second judge (App. A.9, Table 14).
- ${findings.seedsCaveat}
- ${findings.annotatorCaveat}

`
      : '';

  const body = `# ${data.title}

**Status:** ${preprint ? 'Preprint, not peer-reviewed' : 'Peer-reviewed'}
**Authors:** ${data.authors.join(', ')}
**Venue:** ${data.venue} (${data.year})${data.award ? `\n**Award:** ${data.award}` : ''}
**Canonical page:** <${SITE_URL}/publications/${pub.id}/>

> ${data.tldr}

**Result:** ${resultLine(pub)}

## Links

${linkLines.join('\n')}

${
  data.highlights && data.highlights.length > 0
    ? `## Highlights\n\n${data.highlights.map((item) => `- ${item}`).join('\n')}\n`
    : ''
}
## Summary

${(pub.body ?? '').trim()}

${rrResults}
## BibTeX

\`\`\`bibtex
${toBibtex(pub)}
\`\`\`
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
};
