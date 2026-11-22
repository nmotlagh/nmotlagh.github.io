import type { APIRoute } from 'astro';
import { SITE_URL, absoluteUrl, faq, knowsAbout, links, person } from '../data/site';
import { currentRole, evaluationSentence, rules, stack } from '../data/home';
import {
  arxivId,
  careerData,
  isPeerReviewed,
  milestones,
  orderedPublications,
  plain,
  publicCode,
  publicationUrl,
  statusOf,
} from '../utils/profile';

/**
 * A flat, stable JSON view of the profile. Cheaper for a tool-using agent to
 * consume than parsing HTML or JSON-LD out of a page.
 */
export const GET: APIRoute = async () => {
  const publications = await orderedPublications();
  const code = await publicCode();
  const { education, roles, service } = await careerData();

  const profile = {
    $schema: 'https://schema.org/Person',
    reviewed: person.updated,
    canonical: `${SITE_URL}/`,
    name: person.name,
    formalName: person.formalName,
    pitch: person.pitch,
    headline: person.headline,
    summary: person.description,
    note: 'Peer-reviewed papers are listed first; anything else carries its status. If a summary here disagrees with a linked paper, the paper is correct.',
    location: person.location,
    email: person.email,
    citizenship: person.citizenship,
    currentRole: {
      title: currentRole.title,
      organization: currentRole.org,
      context: 'Supporting the Air Force Research Laboratory',
      location: 'Dayton, Ohio',
      since: '2025-05',
      scope: [...currentRole.bullets, evaluationSentence('')],
    },
    availability: {
      status: person.availability,
      focus: person.focus,
      seeking: [...person.seeking],
      willingToRelocate: true,
      workAuthorization: person.citizenship,
      sponsorshipRequired: false,
    },
    links: { ...links, resume: `${SITE_URL}/resume.pdf` },
    publications: publications.map((entry) => ({
      title: entry.data.title,
      authors: entry.data.authors,
      venue: entry.data.venue,
      year: entry.data.year,
      status: statusOf(entry),
      peerReviewed: isPeerReviewed(entry),
      arxivId: arxivId(entry),
      datePublished: entry.data.datePublished,
      award: entry.data.award,
      doi: entry.data.doi,
      url: publicationUrl(entry),
      markdown: `${SITE_URL}/publications/${entry.id}.md`,
      bibtex: `${SITE_URL}/publications/${entry.id}.bib`,
      pdf: entry.data.pdf,
      arxiv: entry.data.arxiv,
      code: entry.data.code,
      summary: entry.data.tldr,
      tags: entry.data.tags ?? [],
    })),
    awards: [
      {
        name: 'Springer Best Paper Award',
        venue: 'ISVC 2022',
        for: 'Learning When to Say “I Don’t Know”',
      },
    ],
    code: code.map((item) => ({ name: item.name, url: item.url, summary: item.summary, stack: item.stack })),
    howIWork: rules.map((rule) => ({
      rule: rule.rule,
      detail: rule.detail,
      evidence: { label: rule.evidence.label, url: absoluteUrl(rule.evidence.href) },
    })),
    tools: [...stack],
    education: education.map((item) => ({
      degree: item.degree,
      field: item.field,
      institution: item.institution,
      location: item.location,
      timeframe: item.timeframe,
      completed: item.completed,
      notes: (item.notes ?? []).map(plain),
    })),
    experience: roles.map((item) => ({
      role: item.role,
      location: item.location,
      timeframe: item.timeframe,
      highlights: (item.bullets ?? []).map(plain),
    })),
    service,
    researchInterests: [...knowsAbout],
    milestones: await milestones(),
    faq,
    resources: {
      cv: `${SITE_URL}/resume.pdf`,
      jsonResume: `${SITE_URL}/resume.json`,
      llms: `${SITE_URL}/llms.txt`,
      llmsFull: `${SITE_URL}/llms-full.txt`,
      bibtex: `${SITE_URL}/citations.bib`,
      rss: `${SITE_URL}/rss.xml`,
      sitemap: `${SITE_URL}/sitemap-index.xml`,
    },
  };

  return new Response(JSON.stringify(profile, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
