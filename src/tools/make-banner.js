import fs from 'node:fs';
import path from 'node:path';

import * as z from 'zod/v4';

import { drawBanner, sizes } from '../helpers/banner.js';
import { download } from '../helpers/download.js';
import { getPhoto } from '../helpers/photos.js';
import { inProject } from '../helpers/project.js';

export const makeBanner = {
  name: 'ivao_make_banner',
  title: 'Make an IVAO event banner',
  description:
    "Makes event banners that follow IVAO's official template, in every size IVAO asks for, and saves them as PNG files in the project. The right logo is added for the kind of event. Needs a real photo for the background: find one with ivao_find_photo, or use one from the user. Shows a small version of each banner, so look at them before you show the user.",
  input: {
    kind: z
      .enum(['hq', 'multi-division', 'division', 'user'])
      .describe(
        'Who runs the event. hq: IVAO HQ. multi-division: several divisions together. division: one division. user: a member who is not staff.',
      ),
    title: z.string().trim().min(1).max(60).describe('The name of the event'),
    subtitle: z
      .string()
      .max(80)
      .optional()
      .describe(
        'A short line under the title, such as "Real Flight Operations"',
      ),
    date: z
      .string()
      .max(60)
      .optional()
      .describe('The date and UTC time, such as "17 JAN | 18z - 22z"'),
    tags: z
      .array(z.string().trim().min(1).max(30))
      .max(6)
      .optional()
      .describe('Short yellow labels, such as airport codes'),
    flags: z
      .array(z.string())
      .max(10)
      .optional()
      .describe(
        'Two-letter country codes, such as ["hr", "it"]. Not division codes.',
      ),
    photo: z
      .string()
      .describe(
        'The name of a photo from ivao_find_photo, starting with "File:", or the path of a photo the user has in this project',
      ),
    logo: z
      .string()
      .optional()
      .describe(
        'Only for kind "division": the path of the official division logo in this project (PNG, JPG or SVG)',
      ),
    sizes: z
      .array(z.enum(Object.keys(sizes)))
      .min(1)
      .optional()
      .describe('Leave out to get every size'),
  },

  async run({ photo, logo, sizes: wanted, ...banner }) {
    // User Events have one official size.
    const names =
      banner.kind === 'user' ? ['forum'] : (wanted ?? Object.keys(sizes));
    const background = await loadPhoto(photo);
    const details = {
      ...banner,
      photo: background.data,
      logo: logo && readPicture(logo),
    };
    const drawn = names.map((name) => ({
      name,
      ...drawBanner(details, sizes[name]),
    }));

    const folder = newFolder(banner.title);
    const save = (file, data) =>
      fs.writeFileSync(inProject(`${folder}/${file}`), data);
    drawn.forEach(({ name, png }) => save(`${name}.png`, png));
    save('photo-source.txt', background.source);

    const files = names.map(
      (name) => `- ${name}.png (${sizes[name].width}x${sizes[name].height})`,
    );
    return {
      text: `Saved in ${folder}:\n${files.join('\n')}\n- photo-source.txt (proof that the photo may be used, keep it)\n\n${reminders(details, drawn[0].logoOnDark)}`,
      images: drawn.map(({ preview }) => preview),
    };
  },
};

function reminders({ kind, date, logo }, logoOnDark) {
  const version = logoOnDark ? 'white' : 'blue';
  return [
    'Look at each banner: is all the text easy to read, and is the photo fine at every size? If you can read a company name or recognise a person in it, use another photo.',
    !date && 'There is no date and time on it yet.',
    kind === 'hq' &&
      'The HQ logo and label are only for events that HQ approved (SM.5.2.8).',
    kind === 'division' &&
      (logo
        ? `Check that the logo is easy to see. This photo needs the ${version} version.`
        : `The division logo is missing. Ask the user to get the ${version} version from the IVAO Branding shared drive, save it in this project, and make the banner again. Never draw one (SM.5.2.7).`),
  ]
    .filter(Boolean)
    .map((line) => `- ${line}`)
    .join('\n');
}

async function loadPhoto(photo) {
  if (!photo.startsWith('File:')) {
    return { data: readPicture(photo), source: `Own photo: ${photo}\n` };
  }
  const { name, licence, page, image } = await getPhoto(photo);
  const response = await download(image);
  return {
    data: Buffer.from(await response.arrayBuffer()),
    source: `${name}\nLicence: ${licence}\nSource: ${page}\nDownloaded: ${new Date().toISOString().slice(0, 10)}\n`,
  };
}

function readPicture(file) {
  if (!fs.existsSync(inProject(file))) {
    throw new Error(`"${file}" is not in this project.`);
  }
  return fs.readFileSync(inProject(file));
}

/** Makes a folder for these banners. Older banners are never replaced. */
function newFolder(title) {
  const name = title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'banner';
  let folder = path.posix.join('ivao-banners', name);
  for (let count = 2; fs.existsSync(inProject(folder)); count++) {
    folder = path.posix.join('ivao-banners', `${name}-${count}`);
  }
  fs.mkdirSync(inProject(folder), { recursive: true });
  return folder;
}
