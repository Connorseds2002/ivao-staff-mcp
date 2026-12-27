import * as z from 'zod/v4';

import { findRules, sourceLine } from '../helpers/knowledge.js';

const longest = 2_500;

const cut = (text, page) =>
  text.length > longest
    ? `${text.slice(0, longest)}… (This is only the start. Read the rest with ivao_read_page "${page}".)`
    : text;

export const findRule = {
  name: 'ivao_find_rule',
  title: 'Find an IVAO rule',
  description:
    'Finds what IVAO says about something, by rule number ("S.3.9", "2.1.9", "SM.5.2.3") or by a few key words ("intercept consent", "division logo"). Covers the Rules, Regulations, Special Operations, Public Relations, events, branding and coding pages. Returns the exact text with its number, link and date. Use it before stating any IVAO rule. If the answer is not in the results, search again with other words.',
  input: {
    query: z
      .string()
      .trim()
      .min(1)
      .max(200)
      .describe('A rule number, or a few key words'),
  },
  readOnly: true,

  run({ query }) {
    const rules = findRules(query);
    if (!rules.length) {
      return `Nothing found for "${query}". Try other words, or read a whole page with ivao_read_page. If it really isn't there, tell the user IVAO's pages don't say, instead of guessing.`;
    }
    const answers = rules.map(
      ({ page, number, heading, text }) =>
        `### ${number ?? 'No number'} (${page.name}: ${heading})\n\n${cut(text, page.name)}`,
    );
    const sources = new Set(rules.map(({ page }) => `- ${sourceLine(page)}`));
    return [...answers, `### Sources\n\n${[...sources].join('\n')}`].join(
      '\n\n',
    );
  },
};
