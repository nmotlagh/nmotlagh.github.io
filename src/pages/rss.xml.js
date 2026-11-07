import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import { parseDateValue } from '../utils/dates';
import { isPeerReviewed, statusLine, statusOf, venueLine } from '../utils/profile';

/** The publications feed: one item per paper, newest first, each with its status. */
export async function GET(context) {
  const site = context.site ?? 'https://nmotlagh.github.io';
  const publications = (await getCollection('publications', ({ data }) => !data.draft)).sort(
    (a, b) =>
      parseDateValue(b.data.datePublished ?? `${b.data.year}-01-01`).getTime() -
      parseDateValue(a.data.datePublished ?? `${a.data.year}-01-01`).getTime(),
  );

  return rss({
    title: 'Publications · Nick Kashani Motlagh',
    description:
      'Papers by Nick Kashani Motlagh, newest first. Each item names its venue; anything not peer-reviewed says so.',
    site,
    xmlns: { atom: 'http://www.w3.org/2005/Atom' },
    customData: `<atom:link href="${new URL('rss.xml', site).href}" rel="self" type="application/rss+xml"/>`,
    items: publications.map((entry) => {
      const reviewed = isPeerReviewed(entry);
      return {
        title: reviewed ? entry.data.title : `${entry.data.title} (${statusOf(entry).toLowerCase()})`,
        pubDate: parseDateValue(entry.data.datePublished ?? `${entry.data.year}-01-01`),
        link: new URL(`publications/${entry.id}/`, site).href,
        description: `${reviewed ? `${venueLine(entry)}.` : statusLine(entry)} ${entry.data.tldr}`,
      };
    }),
  });
}
