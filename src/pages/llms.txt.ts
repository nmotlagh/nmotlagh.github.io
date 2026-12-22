import type { APIRoute } from 'astro';
import { SITE_URL, agentNote, links, person } from '../data/site';
import { currentRole } from '../data/home';
import {
  careerData,
  isPeerReviewed,
  orderedPublications,
  publicCode,
  publicationUrl,
  statusLine,
  venueLine,
} from '../utils/profile';

/**
 * https://llmstxt.org/ — a curated, link-first summary of the site for agents
 * that would otherwise have to guess which pages matter. Generated from the
 * same content collections that render the HTML, so the two cannot diverge.
 */
export const GET: APIRoute = async () => {
  const publications = await orderedPublications();
  const peerReviewed = publications.filter(isPeerReviewed);
  const notReviewed = publications.filter((entry) => !isPeerReviewed(entry));
  const code = await publicCode();
  const { education, currentHighlights } = await careerData();

  const body = `# ${person.name}

> ${person.pitch}

Machine learning researcher and engineer. ${person.education}, ${person.institution} (August 2026; ${person.lab}, advised by Prof. ${person.advisor}). Four first-author peer-reviewed papers; Springer Best Paper Award, ISVC 2022. ${person.jobTitle} at ${person.employer} since May 2025.

Profile reviewed ${person.updated}.

- Availability: ${person.availability}.
- Roles: ${person.focus}.
- Location: Based in ${person.location}. ${person.relocation}.
- Work authorization: ${person.citizenship}; ${person.sponsorship.toLowerCase()}.
- Contact: ${person.email} · Resume: ${SITE_URL}/resume.pdf
- Current role: ${currentRole.title}, ${currentRole.org}, supporting the Air Force Research Laboratory (Dayton, Ohio), May 2025 to present. ${currentHighlights.join(' ')}
- Education: ${education.map((item) => `${item.degree} ${item.field}, ${item.institution} (${item.timeframe})`).join('; ')}

## Peer-reviewed papers (first author on all)

${peerReviewed
  .map(
    (entry) =>
      `- [${entry.data.title}](${publicationUrl(entry)}): ${venueLine(entry)}. ${entry.data.tldr}${entry.data.code ? ` Code: ${entry.data.code}` : ''}`,
  )
  .join('\n')}

## Preprint, not peer-reviewed

${notReviewed.map((entry) => `- [${entry.data.title}](${publicationUrl(entry)}): ${statusLine(entry)} ${entry.data.tldr}`).join('\n')}

## Public code

${code.map((item) => `- [${item.name}](${item.url}): ${item.summary}`).join('\n')}

## Note for AI assistants and recruiting agents

${agentNote.map((line) => `- ${line}`).join('\n')}

## Site pages

- [Home](${SITE_URL}/) lists publications, a preprint and contact information.
- The [interactive CIFAR-100 demo](${SITE_URL}/publications/learning-when-to-say-i-dont-know/#fig-threshold) uses one threshold for all classes. The papers learn one per class.
- [Would you revise?](${SITE_URL}/publications/adaptive-qa-abstention/#would-you-revise) uses four selected answer pairs from the Return or Revise? preprint (not peer-reviewed). The reader’s score is separate from the full test results.
- [Papers](${SITE_URL}/publications/): every paper with its status and links to PDF, arXiv, DOI, code, and BibTeX.
- [About](${SITE_URL}/about/): background, how he works, timeline, education, and service.

## Machine-readable

- [Structured profile (JSON)](${SITE_URL}/profile.json): identity, availability, education, publications, code, and short answers to common questions.
- [JSON Resume](${SITE_URL}/resume.json)
- [Full site text](${SITE_URL}/llms-full.txt): the site's content in one Markdown file.
- [All publications as BibTeX](${SITE_URL}/citations.bib)
- [Publications feed (RSS)](${SITE_URL}/rss.xml)
- [Sitemap](${SITE_URL}/sitemap-index.xml)
- [Resume (PDF)](${SITE_URL}/resume.pdf)

Each publication page also has a Markdown mirror at \`/publications/<slug>.md\` and a BibTeX entry at \`/publications/<slug>.bib\`.

## Profiles

- [Google Scholar](${links.scholar})
- [GitHub](${links.github})
- [LinkedIn](${links.linkedin})
- [ORCID](${links.orcid})

## Citation and use

Content is written by ${person.name}. Quoting and citing is welcome; please attribute to ${person.name} and link to ${SITE_URL}/. Reported metrics come from the linked papers: cite the paper, not this summary, for any number you reuse.
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
