// Loads the downloaded pages, splits them into rules, and searches them.

import fs from 'node:fs';

import { pages, topics } from '../sources.js';
import { inMcp, readMarkdown } from './files.js';

export const pageFile = ({ topic, name }) =>
  inMcp('knowledge', topic, `${name}.md`);

const checkedFile = inMcp('knowledge', 'checked.json');

/** The date each page was last compared with the IVAO website. */
export const readChecked = () =>
  fs.existsSync(checkedFile)
    ? JSON.parse(fs.readFileSync(checkedFile, 'utf8'))
    : {};

export const writeChecked = (dates) =>
  fs.writeFileSync(checkedFile, `${JSON.stringify(dates, null, 2)}\n`);

/** The pages in sources.js, plus new ones that the daily check added by itself. */
export function allPages() {
  const listed = new Set(pages.map(({ name }) => name));
  const added = Object.keys(topics).flatMap((topic) =>
    fs
      .readdirSync(inMcp('knowledge', topic))
      .map((file) => ({ topic, name: file.replace('.md', '') }))
      .filter(({ name }) => !listed.has(name))
      .map((page) => ({ ...page, url: readMarkdown(pageFile(page)).url })),
  );
  return [...pages, ...added];
}

let loaded;

/** Every downloaded page. Kept in memory until forgetPages() is called. */
export function getPages() {
  if (!loaded) {
    const checked = readChecked();
    loaded = allPages()
      .filter((page) => fs.existsSync(pageFile(page)))
      .map((page) => ({
        ...page,
        ...readMarkdown(pageFile(page)),
        checked: checked[page.name],
      }));
  }
  return loaded;
}

export const forgetPages = () => {
  loaded = undefined;
};

/** One line saying where a page came from and how fresh it is. */
export const sourceLine = ({ title, url, changed, checked, note }) =>
  [
    `${title}: ${url}`,
    changed && `last changed ${changed}`,
    checked && `checked ${checked}`,
    note && `NOTE: ${note}`,
  ]
    .filter(Boolean)
    .join(' | ');

// IVAO numbers its rules as 2.1.9, S.3.9.1, SM.5.2.3 or WT.R1.
const number = String.raw`(?:[A-Z]{1,2}\.R?\d+(?:\.\d+)*|\d+(?:\.\d+)+)`;
const numberAtStart = new RegExp(
  String.raw`^\s*(?:[-*]\s+|#+\s+)?\**(?:IR )?(${number}|S\d+(?:\.\d+)+)(?![\w.]*\w)`,
);

/** Makes "s 3.9", "S3.9" and "rule S.3.9." all read as "S.3.9". */
export const tidyNumber = (text) =>
  text
    .toUpperCase()
    .replace(/^(IR|RULE|REGULATION)\s+/, '')
    .replace(/^([A-Z]{1,2})[\s.]*(?=R?\d)/, '$1.')
    .replace(/[.:]+$/, '');

const isNumber = (text) => new RegExp(`^${number}$`).test(text);

/** Splits a page wherever a heading or a numbered rule starts. */
export function splitIntoRules(page) {
  const rules = [];
  const headings = [];

  for (const line of page.text.split('\n')) {
    const heading = line.match(/^(#+) (.+)$/);
    const ruleNumber = line.match(numberAtStart)?.[1];

    if (heading) {
      const level = heading[1].length;
      headings.length = level - 1;
      headings[level - 1] = heading[2].replace(/\*/g, '').trim();
    }
    if (heading || ruleNumber || !rules.length) {
      rules.push({
        page,
        number: ruleNumber && tidyNumber(ruleNumber),
        heading: headings.filter(Boolean).join(' > '),
        text: '',
      });
    }
    rules.at(-1).text += `${line}\n`;
  }
  return rules.map((rule) => ({ ...rule, text: rule.text.trim() }));
}

const tooCommon = new Set(
  'a an and are as at be by can do does for from has have how i if in is it its may me must my need not of on or our shall should that the their there this to use we what when where which who will with you your ivao'.split(
    ' ',
  ),
);

const isOnlyHeading = (text) => /^#.*$/.test(text);

const plain = (text) => ` ${text.toLowerCase().replace(/[^a-z0-9]+/g, ' ')} `;

/**
 * Finds rules by number ("S.3.9" also returns S.3.9.1 and so on) or by words.
 * Returns the best matches first.
 */
export function findRules(query, limit = 10) {
  const all = getPages().flatMap(splitIntoRules);

  const wanted = tidyNumber(query.trim());
  if (isNumber(wanted)) {
    return all.filter(
      (rule) => rule.number === wanted || rule.number?.startsWith(`${wanted}.`),
    );
  }

  const words = [
    ...new Set(
      plain(query)
        .split(' ')
        .filter((word) => word.length > 1 && !tooCommon.has(word))
        // "banners" also finds "banner", "approve" also finds "approval"
        .map((word) =>
          word.length > 4 ? word.replace(/(ing|ed|es|e|s)$/, '') : word,
        ),
    ),
  ];
  const searchable = all.map((rule) => ({
    rule,
    heading: plain(`${rule.page.title} ${rule.heading}`),
    text: plain(rule.text),
  }));

  const scores = new Map();
  for (const word of words) {
    const found = searchable.filter(
      ({ heading, text }) =>
        text.includes(` ${word}`) || heading.includes(` ${word}`),
    );
    const rarity = Math.log(1 + searchable.length / (1 + found.length));
    for (const { rule, heading, text } of found) {
      const times = text.split(` ${word}`).length - 1;
      const inHeading = heading.includes(` ${word}`) ? 1 : 0;
      const score = rarity * (times / (times + 1) + inHeading);
      const total = scores.get(rule) ?? { score: 0, words: 0 };
      scores.set(rule, {
        score: total.score + score,
        words: total.words + 1,
      });
    }
  }

  // The Rules and Regulations are binding, so they come before guidance.
  const rank = ([rule, { score, words: matched }]) =>
    score * (matched / words.length) * (rule.page.topic === 'rules' ? 1.3 : 1);

  return [...scores]
    .filter(([rule]) => rule.number || !isOnlyHeading(rule.text))
    .sort((a, b) => rank(b) - rank(a))
    .slice(0, limit)
    .map(([rule]) => rule);
}
