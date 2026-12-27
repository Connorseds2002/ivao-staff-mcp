// Loads the guides. Each file in the guides folder is one slash command, and
// one job Claude can look up when you ask for it in plain words.

import fs from 'node:fs';

import { officialColours } from './colours.js';
import { inMcp, readMarkdown } from './files.js';
import { getPages, splitIntoRules } from './knowledge.js';

export function getGuides() {
  const guides = fs
    .readdirSync(inMcp('guides'))
    .filter((file) => file.endsWith('.md'))
    .map((file) => ({
      name: file.replace('.md', ''),
      ...readMarkdown(inMcp('guides', file)),
    }));

  // A guide can show every command by writing {{commands}}.
  const commands = guides
    .map(({ name, description }) => `- /ivao:${name}: ${description}`)
    .join('\n');
  return guides.map((guide) => ({
    ...guide,
    text: guide.text.replace('{{commands}}', commands),
  }));
}

/**
 * Lists every rule number and colour that is written in the guides or the
 * banner maker but no longer published by IVAO, so you know what to edit.
 */
export function outdatedMentions() {
  const numbers = getPages()
    .flatMap(splitIntoRules)
    .map((rule) => rule.number ?? '');
  // "SM.6" counts as known when there is an SM.6.1.
  const isKnown = (mention) =>
    numbers.some((number) => `${number}.`.startsWith(`${mention}.`));
  const colours = officialColours();

  const bannerMaker = 'src/helpers/banner.js';
  const files = [
    ...getGuides().map(({ name, text }) => [`guides/${name}.md`, text]),
    [bannerMaker, fs.readFileSync(inMcp(bannerMaker), 'utf8')],
  ];
  return files.flatMap(([file, text]) => {
    const rules = text.match(
      /\b(?:[A-Z]{1,2}\.R?\d+(\.\d+)*|\d+\.\d+\.\d+)\b/g,
    );
    const hexes = text.match(/#[0-9a-f]{6}\b/gi);
    return [
      ...(rules ?? []).filter((rule) => !isKnown(rule)),
      ...(hexes ?? []).filter((hex) => !colours.has(hex.toLowerCase())),
    ].map((mention) => `${file} mentions ${mention}`);
  });
}
