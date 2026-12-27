// Finds real photos that are free to use, on Wikimedia Commons.
//
// Only public domain photos (also called CC0) are used, because the
// Intellectual Property Policy (3.A) asks for work that is free from copyright.

import { setTimeout as wait } from 'node:timers/promises';

import { download } from './download.js';

const isFree = 'haswbstatement:P275=Q6938433|P6216=Q19652'; // CC0 or public domain
const isBigEnough = 'filemime:image/jpeg filew:>1900';

/** Up to 8 free photos, each with a small version to look at. */
export const findPhotos = (search) =>
  askCommons(500, {
    generator: 'search',
    gsrnamespace: 6,
    gsrlimit: 8,
    gsrsearch: `${search} ${isBigEnough} ${isFree}`,
  });

/** One photo by its name, in full quality, after checking its licence again. */
export async function getPhoto(name) {
  const [photo] = await askCommons(3840, { titles: name });
  if (!photo) {
    throw new Error(
      `"${name}" is not a free photo on Wikimedia Commons. Pick one with ivao_find_photo.`,
    );
  }
  return photo;
}

async function askCommons(width, question) {
  const query = new URLSearchParams({
    action: 'query',
    format: 'json',
    formatversion: 2,
    prop: 'imageinfo',
    iiprop: 'url|size|extmetadata',
    iiurlwidth: width,
    ...question,
  });

  // Commons often turns programs away for a moment, so try a few times.
  let reason;
  for (let attempt = 1; attempt <= 8; attempt++) {
    const answer = await download(
      `https://commons.wikimedia.org/w/api.php?${query}`,
    )
      .then((response) => response.json())
      .catch((error) => ({ error: { info: error.message } }));
    if (!answer.error) return readPhotos(answer);
    reason = answer.error.info;
    await wait(2000);
  }
  throw new Error(
    `Wikimedia Commons did not answer (${reason}). Try again in a minute, or use one of the user's own photos.`,
  );
}

const readPhotos = ({ query }) =>
  (query?.pages ?? [])
    .filter((page) => page.imageinfo)
    .sort((a, b) => a.index - b.index)
    .map(({ title, imageinfo: [image] }) => {
      const about = (field) =>
        (image.extmetadata[field]?.value ?? '').replace(/<[^>]+>/g, '').trim();
      return {
        name: title,
        licence: about('LicenseShortName'),
        restrictions: about('Restrictions'),
        size: `${image.width}x${image.height}`,
        page: image.descriptionurl,
        image: image.thumburl,
      };
    })
    // Restrictions are things like a trademark or a recognisable person.
    .filter(
      ({ licence, restrictions }) =>
        /^(CC0|Public domain|PD)/i.test(licence) && !restrictions,
    );
