import * as z from 'zod/v4';

import { download } from '../helpers/download.js';
import { findPhotos } from '../helpers/photos.js';

export const findPhoto = {
  name: 'ivao_find_photo',
  title: 'Find a free photo',
  description:
    'Finds real photos that are free to use (public domain, on Wikimedia Commons), and shows them so you can pick one. Use it for banners, posts and websites. Never use AI-made pictures or pictures from Google Images for IVAO.',
  input: {
    search: z
      .string()
      .trim()
      .min(2)
      .max(80)
      .describe('One to three words in English, such as "airport sunset"'),
  },
  readOnly: true,

  async run({ search }) {
    const photos = await findPhotos(search);
    const images = [];
    const lines = [];
    for (const { name, licence, size, page, image } of photos) {
      const small = await download(image).catch(() => undefined);
      if (!small) continue;
      images.push(Buffer.from(await small.arrayBuffer()));
      lines.push(`${images.length}. ${name}\n   ${licence}, ${size}, ${page}`);
    }
    if (!images.length) {
      return `No free photo found for "${search}". Try fewer or more general words, such as "airport" or "clouds".`;
    }
    return {
      text: `${lines.join('\n')}

Look at the photos below, in the same order, and pick the one that fits best. Leave out photos with:
- an airline, company or product logo you can read (Intellectual Property Policy 3.B)
- people you can recognise (SM.7.3)
- a real conflict (2.1.11)

Use the full name, such as "${photos[0].name}", as the photo in ivao_make_banner.`,
      images,
    };
  },
};
