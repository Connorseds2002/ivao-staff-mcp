// IVAO's official colours, read from the files IVAO publishes.

import fs from 'node:fs';

import { inMcp } from './files.js';
import { getPages } from './knowledge.js';

/** Every official colour and its name: '#0d2c99' is '--ivao-color-atmos-700'. */
export function officialColours() {
  const tokens = fs.readFileSync(
    inMcp('assets/website-kit/tokens.css'),
    'utf8',
  );
  const guide = getPages().find((page) => page.name === 'brand-colours').text;
  return new Map([
    ['#ffffff', 'white'],
    ['#000000', 'black'],
    ...[...guide.matchAll(/#[0-9a-f]{6}/gi)].map(([hex]) => [
      hex.toLowerCase(),
      'in the brand guide',
    ]),
    ...[...tokens.matchAll(/(--ivao-color-[\w-]+): (#[0-9a-f]{6})/gi)].map(
      ([, name, hex]) => [hex.toLowerCase(), name],
    ),
  ]);
}

/** The Atmosphere colour that looks most like this one. */
export function closestColour(hex, official) {
  const parts = (colour) =>
    [1, 3, 5].map((start) => parseInt(colour.slice(start, start + 2), 16));
  const wanted = parts(hex);
  const distance = (colour) =>
    Math.hypot(...parts(colour).map((value, index) => value - wanted[index]));

  // Product colours belong to Aurora, Altitude and Artifice only.
  const [closest, name] = [...official]
    .filter(([, name]) => /^--ivao-color-(?!product)/.test(name))
    .sort(([a], [b]) => distance(a) - distance(b))[0];
  return `${name} (${closest})`;
}
