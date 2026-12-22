import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { SITE_URL } from '../data/site';
import { currentRole } from '../data/home';
import { formatDate, parseDateValue } from './dates';

/**
 * Shared helpers for the machine-readable endpoints (llms.txt, llms-full.txt,
 * profile.json, resume.json, rss.xml), so they order and label the papers the
 * same way.
 */

export type Publication = CollectionEntry<'publications'>;

/**
 * Peer-reviewed papers in the order the site leads with them: the reject-option
 * rule (ISVC 2022, then its MVA 2025 extension), ImageCoMMuTE (WMT 2024), then
 * the satellite-imagery framework (ICCV 2021 workshop). Anything not listed
 * follows, newest first; preprints and manuscripts always come last.
 */
const PEER_REVIEWED_ORDER = [
  'learning-when-to-say-i-dont-know',
  'naturally-constrained-reject-option-classification',
  'assessing-imagery-in-multimodal-mt',
  'framework-for-semi-automatic-collection',
];

export const isPeerReviewed = (entry: Publication) =>
  !entry.data.preprint && entry.data.citation?.type !== 'unpublished';

/** The claim status, worded the same everywhere. */
export const statusOf = (entry: Publication) =>
  entry.data.preprint
    ? 'Preprint, not peer-reviewed'
    : entry.data.citation?.type === 'unpublished'
      ? 'Unpublished manuscript, not peer-reviewed'
      : 'Peer-reviewed';

const publishedTime = (entry: Publication) =>
  parseDateValue(entry.data.datePublished ?? `${entry.data.year}-01-01`).getTime();

export async function orderedPublications(): Promise<Publication[]> {
  const all = await getCollection('publications', ({ data }) => !data.draft);
  const rank = (entry: Publication) => {
    if (!isPeerReviewed(entry)) return PEER_REVIEWED_ORDER.length + 1;
    const index = PEER_REVIEWED_ORDER.indexOf(entry.id);
    return index === -1 ? PEER_REVIEWED_ORDER.length : index;
  };
  return all.sort(
    (a, b) => rank(a) - rank(b) || publishedTime(b) - publishedTime(a) || a.id.localeCompare(b.id),
  );
}

/** "ISVC 2022, Springer Best Paper Award" / "Machine Vision and Applications, 2025". */
export const venueLine = (entry: Publication) => {
  const { venue, year, award } = entry.data;
  const where = venue.includes(String(year)) ? venue : `${venue}, ${year}`;
  return award ? `${where}, ${award}` : where;
};

/** "arXiv:2609.30087v1" when the citation note carries it. */
export const arxivId = (entry: Publication) => entry.data.citation?.note?.match(/arXiv:\S+?(?=;|$)/)?.[0];

/** The venue line, plus the posting date and status for anything not peer-reviewed. */
export const statusLine = (entry: Publication) => {
  if (isPeerReviewed(entry)) return `${venueLine(entry)}. Peer-reviewed.`;
  const id = arxivId(entry);
  const posted = entry.data.datePublished
    ? `posted ${formatDate(entry.data.datePublished, { year: 'numeric', month: 'long', day: 'numeric' })}`
    : String(entry.data.year);
  return `${entry.data.venue}${id ? ` (${id})` : ''}, ${posted}. ${statusOf(entry)}.`;
};

export const publicationUrl = (entry: Publication) => `${SITE_URL}/publications/${entry.id}/`;

/** Strip inline HTML and Markdown emphasis from content strings. */
export const plain = (value: string) =>
  value
    .replace(/<[^>]+>/g, '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/\*(.+?)\*/g, '$1');

/** An MDX body as readable Markdown: no import/export lines, no component tags. */
export const mdxText = (body: string | undefined) =>
  (body ?? '')
    .split('\n')
    .filter((line) => !/^\s*(import|export)\s/.test(line))
    .join('\n')
    .replace(/<\/?[A-Z][\w.]*(?:\s[^>]*)?\/?>/g, '')
    // Site-relative links become absolute, so the text stands on its own.
    .replace(/\]\(\//g, `](${SITE_URL}/`)
    .replace(/\n{3,}/g, '\n\n')
    .trim();

/**
 * Education, roles and service. They live in the experience page's frontmatter;
 * fall back to the about page's in case the two pages are merged.
 */
export async function careerData() {
  const experience = await getEntry('pages', 'experience');
  const about = await getEntry('pages', 'about');
  const roles = experience?.data.items ?? about?.data.items ?? [];
  const current = roles.find((item) => item.role === `${currentRole.title} — ${currentRole.org}`);
  return {
    education: experience?.data.education ?? about?.data.education ?? [],
    roles,
    currentHighlights: (current?.bullets ?? []).map(plain),
    service: experience?.data.service ?? about?.data.service ?? [],
  };
}

/**
 * Dated milestones kept from the retired News page. Only these entries: the
 * others were submission and filler notes the new site no longer carries.
 */
const MILESTONE_IDS = ['return-or-revise-arxiv', 'phd-conferred', 'dissertation-defense', 'mva-2025', 'wmt-2024'];

export async function milestones() {
  const news = await getCollection('news', ({ id, data }) => !data.draft && MILESTONE_IDS.includes(id));
  return news
    .sort((a, b) => parseDateValue(b.data.date).getTime() - parseDateValue(a.data.date).getTime())
    .map((item) => ({
      date: item.data.date,
      title: item.data.title,
      // Only keep links that still point at a page of their own.
      url: item.data.link?.startsWith('/publications/') ? `${SITE_URL}${item.data.link}` : undefined,
    }));
}

/**
 * Public code that may not be in the artifacts collection yet: the 2026
 * re-run and rebuild. Skipped when an artifact already points at the same URL.
 */
const extraCode = [
  {
    name: 'Reject-option rule on modern backbones (2026 re-run)',
    url: 'https://github.com/nmotlagh/learning-idk/tree/modern-backbones/examples/modern-backbones',
    summary:
      'Linear probes on 4 frozen backbones (DINOv2 ViT-S/14 and ViT-B/14, DINOv3 ViT-S/16, SigLIP 2 ViT-B/16), logits from a local RTX 4090, and a fast NumPy B-CDF matched to the reference by 37 parity tests. Public code, not peer-reviewed.',
  },
  {
    name: 'Satellite imagery collection (2026 rebuild)',
    url: 'https://github.com/nmotlagh/Construction-Site-Satellite-Imagery-Collection',
    summary:
      'The ICCV 2021 workshop pipeline rebuilt in 2026 as one package with swappable history and imagery backends and a 410-test suite. Public code, not peer-reviewed.',
  },
];

/** Every public repository, from the artifacts collection plus `extraCode`. */
export async function publicCode() {
  const artifacts = (await getCollection('artifacts')).sort((a, b) => a.data.name.localeCompare(b.data.name));
  const listed = artifacts.map((entry) => ({
    name: entry.data.name,
    url: entry.data.repo,
    summary: entry.data.summary,
    stack: entry.data.stack ?? [],
    reproduce: entry.data.reproduce,
  }));
  const urls = new Set(listed.map((item) => item.url));
  return [
    ...listed,
    ...extraCode
      .filter((item) => !urls.has(item.url))
      .map((item) => ({ ...item, stack: [] as string[], reproduce: [] as string[] })),
  ];
}
