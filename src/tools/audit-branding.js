import fs from 'node:fs';
import path from 'node:path';

import * as z from 'zod/v4';

import { getChecks, isCode, isLogo } from '../helpers/audit.js';
import { inMcp } from '../helpers/files.js';
import { filesIn, inProject, packagesIn } from '../helpers/project.js';

export const auditBranding = {
  name: 'ivao_audit_branding',
  title: 'Audit the IVAO branding',
  description:
    'Goes through all the code in the project and lists every colour, font, logo and home-made part that is not IVAO\'s, with the file, the line number and what to use instead. Also checks that Atmosphere, IVAO\'s design system, is installed and set up properly. Only looks at branding, and changes nothing itself. Use ivao_guide "audit" for the steps to fix what it finds.',
  input: {
    folder: z
      .string()
      .default('.')
      .describe('The folder in the project to check. Normally all of it.'),
  },
  readOnly: true,

  run({ folder }) {
    const files = filesIn(folder);
    const code = files.filter(isCode).map((file) => ({
      file,
      text: fs.readFileSync(inProject(file), 'utf8'),
    }));
    if (!code.length) throw new Error(`There is no code in "${folder}".`);

    const sections = [
      section('Atmosphere', checkAtmosphere(packagesIn(files), code)),
      ...Object.entries(getChecks()).map(([title, check]) =>
        section(title, collect(code, check)),
      ),
      section(
        "Logos that aren't one of the official files (look at each one)",
        files.filter(isLogo).filter((file) => !isOfficialLogo(file)),
      ),
    ].filter(Boolean);

    return [
      `Checked ${code.length} code files.`,
      ...(sections.length
        ? sections
        : ["Everything uses IVAO's branding, as far as code can show."]),
    ].join('\n\n');
  },
};

const section = (title, lines) =>
  lines.length &&
  `## ${title}\n\n${firstFew(lines, 30, '\n')
    .split('\n')
    .map((line) => `- ${line}`)
    .join('\n')}`;

const firstFew = (items, limit, between) =>
  items.length > limit
    ? [...items.slice(0, limit), `and ${items.length - limit} more`].join(
        between,
      )
    : items.join(between);

/** Runs one check on every line, and puts the same finding on one line. */
function collect(code, check) {
  const found = new Map();
  for (const { file, text } of code) {
    text.split('\n').forEach((line, index) => {
      for (const [what, instead] of check(line, file)) {
        const places = found.get(`${what} → ${instead}`) ?? [];
        const place = `${file}:${index + 1}`;
        if (places.at(-1) !== place) places.push(place);
        found.set(`${what} → ${instead}`, places);
      }
    });
  }
  return [...found]
    .sort(([, a], [, b]) => b.length - a.length)
    .map(([what, places]) => `${what}: ${firstFew(places, 8, ', ')}`);
}

function checkAtmosphere(packages, code) {
  const uses = (text) => code.some((file) => file.text.includes(text));
  const installed = packages['@ivao/atmosphere-react'];
  const theme = uses('@ivao/atmosphere-react/theme.css');
  const styles = uses('@ivao/atmosphere-react/styles.css');

  if (packages.react && !installed) {
    return ['This is a React project that does not use Atmosphere yet.'];
  }
  if (installed && theme && styles) {
    return ['theme.css and styles.css are both loaded. Use only one of them.'];
  }
  if (installed && !theme && !styles) {
    return [
      `Version ${installed} is installed, but theme.css or styles.css isn't loaded.`,
    ];
  }
  if (!installed && !uses('--ivao-color-')) {
    return ["IVAO's colours and fonts aren't installed in this project yet."];
  }
  return [];
}

function isOfficialLogo(file) {
  const logo = fs.readFileSync(inProject(file));
  const official = inMcp('assets/website-kit/logos');
  return fs
    .readdirSync(official)
    .some((name) => fs.readFileSync(path.join(official, name)).equals(logo));
}
