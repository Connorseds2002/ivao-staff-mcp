import * as z from 'zod/v4';

import { getPages, sourceLine, splitIntoRules } from '../helpers/knowledge.js';
import { topics } from '../sources.js';

// Claude Code cuts off very long answers, so long pages are read in parts.
const lettersPerPart = 20_000;

export const readPage = {
  name: 'ivao_read_page',
  title: 'Read a whole IVAO page',
  description:
    'Reads one saved IVAO page from start to finish. Use it for a whole procedure or policy, such as "event-promotion-request" or "social-media-guidelines". Leave out `page` to see every page there is.',
  input: {
    page: z.string().optional().describe('The page name, such as "rules"'),
    part: z
      .number()
      .int()
      .min(1)
      .default(1)
      .describe('Long pages come in parts. Start with 1.'),
  },
  readOnly: true,

  run({ page: name, part }) {
    const pages = getPages();
    if (!name) return listPages(pages);

    const page = pages.find((one) => one.name === name);
    if (!page) {
      throw new Error(
        `There is no page called "${name}". Leave out "page" to see the list.`,
      );
    }
    const parts = splitIntoParts(page);
    if (part > parts.length) {
      throw new Error(`"${name}" only has ${parts.length} part(s).`);
    }
    const next =
      part < parts.length ? ` Ask for part ${part + 1} to read on.` : '';
    return `${sourceLine(page)}\nPart ${part} of ${parts.length}.${next}\n\n${parts[part - 1]}`;
  },
};

const listPages = (pages) =>
  Object.entries(topics)
    .map(([topic, title]) => {
      const lines = pages
        .filter((page) => page.topic === topic)
        .map((page) => `- ${page.name}: ${page.title}`);
      return `## ${title}\n\n${lines.join('\n')}`;
    })
    .join('\n\n');

function splitIntoParts(page) {
  const parts = [''];
  for (const { text } of splitIntoRules(page)) {
    if (parts.at(-1).length + text.length > lettersPerPart) parts.push('');
    parts[parts.length - 1] += `${text}\n\n`;
  }
  return parts;
}
