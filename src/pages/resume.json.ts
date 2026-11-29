import type { APIRoute } from 'astro';
import { SITE_URL, links, person } from '../data/site';
import { careerData, isPeerReviewed, orderedPublications, plain, publicCode, publicationUrl, statusOf } from '../utils/profile';

/**
 * The profile in the open JSON Resume format (https://jsonresume.org/schema),
 * for tools and agents that parse resumes rather than pages. Built from the
 * same content collections as the HTML, so the two cannot drift apart.
 */

const MONTHS: Record<string, string> = {
  jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06',
  jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12',
};

/** "Aug 2021" -> "2021-08", "2020" -> "2020", "Present" -> undefined. */
const isoDate = (part: string | undefined) => {
  if (!part) return undefined;
  const month = part.match(/([A-Za-z]{3})[a-z]*\s+(\d{4})/);
  if (month && MONTHS[month[1].toLowerCase()]) return `${month[2]}-${MONTHS[month[1].toLowerCase()]}`;
  const year = part.match(/\d{4}/);
  return year ? year[0] : undefined;
};

/** Split a timeframe like "May 2025 — Present" or "Summers 2022–2024" into ISO start/end. */
const dates = (timeframe: string) => {
  const [start, end] = timeframe.split(/\s*[—–-]\s*/);
  const startDate = isoDate(start);
  // A single year ("Summer 2019") is both start and end; "Present" leaves the end open.
  const endDate = end === undefined ? startDate : isoDate(end);
  return { startDate, ...(endDate ? { endDate } : {}) };
};

export const GET: APIRoute = async () => {
  const publications = await orderedPublications();
  const code = await publicCode();
  const { education, roles } = await careerData();

  const resume = {
    $schema: 'https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json',
    basics: {
      name: person.name,
      label: 'Machine learning researcher and engineer',
      email: person.email,
      url: `${SITE_URL}/`,
      summary: `${person.pitch} PhD in Computer Science and Engineering, ${person.institution} (2026). Four first-author peer-reviewed papers and a Springer Best Paper Award. ${person.availability}. ${person.focus}. ${person.relocation}. ${person.citizenship}; ${person.sponsorship.toLowerCase()}.`,
      location: { city: 'Columbus', region: 'Ohio', countryCode: 'US' },
      profiles: [
        { network: 'GitHub', username: 'nmotlagh', url: links.github },
        { network: 'LinkedIn', username: 'nicholas-kashani-motlagh', url: links.linkedin },
        { network: 'Google Scholar', url: links.scholar },
        { network: 'ORCID', username: '0000-0001-6229-6212', url: links.orcid },
      ],
    },
    work: roles.map((item) => {
      const [role, org] = item.role.split(/\s+—\s+/);
      // Teaching roles name the course after the dash; the employer is in the location.
      const teaching = /Teaching Associate/.test(role) && org !== undefined && org !== 'Ohio State University';
      return {
        name: teaching ? (item.location ?? '').split(' · ')[0] : (org ?? item.location),
        position: teaching ? `${role}, ${org}` : role,
        location: item.location,
        ...dates(item.timeframe),
        highlights: (item.bullets ?? []).map(plain),
      };
    }),
    education: education.map((item) => {
      const gpa = (item.notes ?? []).join(' ').match(/GPA (\d\.\d+)/);
      return {
        institution: item.institution,
        area: item.field,
        studyType: item.degree,
        ...dates(item.timeframe),
        ...(gpa ? { score: gpa[1] } : {}),
      };
    }),
    awards: [
      {
        title: 'Springer Best Paper Award',
        date: '2022',
        awarder: 'International Symposium on Visual Computing (ISVC 2022)',
        summary: 'For "Learning When to Say \'I Don\'t Know\'".',
      },
    ],
    publications: publications.map((entry) => ({
      name: entry.data.title,
      publisher: entry.data.venue,
      releaseDate: entry.data.datePublished ?? String(entry.data.year),
      url: publicationUrl(entry),
      summary: isPeerReviewed(entry) ? entry.data.tldr : `${statusOf(entry)}. ${entry.data.tldr}`,
    })),
    // Verified skills across resume, publications, and public repositories.
    skills: [
      { name: 'Languages & Frameworks', keywords: ['Python', 'PyTorch', 'NumPy', 'Hugging Face Transformers'] },
      { name: 'Post-Training & Serving', keywords: ['LoRA / PEFT', 'vLLM', 'Synthetic QA datasets', 'Distributed training'] },
      { name: 'Retrieval & Evaluation', keywords: ['RAG', 'FAISS', 'DPR', 'BM25', 'MonoT5', 'LLM-as-judge', 'Selective prediction', 'Model calibration'] },
      { name: 'Infrastructure', keywords: ['Slurm', 'Singularity', 'Linux HPC', 'Git'] },
    ],
    projects: code.map((item) => ({
      name: item.name,
      description: item.summary,
      ...(item.stack.length > 0 ? { keywords: item.stack } : {}),
      url: item.url,
    })),
    meta: {
      canonical: `${SITE_URL}/resume.json`,
      version: 'v1.0.0',
      lastModified: person.updated,
    },
  };

  return new Response(JSON.stringify(resume, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
