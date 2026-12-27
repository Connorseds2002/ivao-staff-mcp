// Small drawing tools. Pictures are drawn as SVG text, then turned into a PNG.

import { Resvg } from '@resvg/resvg-js';

import { inMcp } from './files.js';

/** Which kind of picture this is, from its first letters. */
export function typeOf(data) {
  if (data[0] === 0xff && data[1] === 0xd8) return 'image/jpeg';
  if (data.toString('latin1', 1, 4) === 'PNG') return 'image/png';
  if (data.toString('utf8', 0, 1000).includes('<svg')) return 'image/svg+xml';
  throw new Error('Only PNG, JPG and SVG pictures can be used.');
}

/** A picture placed inside the drawing. */
export const picture = (data, width, height, fit = 'xMidYMid meet') =>
  `<image width="${width}" height="${height}" preserveAspectRatio="${fit}" href="data:${typeOf(data)};base64,${data.toString('base64')}"/>`;

export const move = (x, y, drawing) =>
  `<g transform="translate(${x} ${y})">${drawing}</g>`;

/** A filled box. Corners are [top left, top right, bottom right, bottom left]. */
export const box = (x, y, width, height, fill, [a, b, c, d]) =>
  `<path fill="${fill}" d="M${x + a} ${y}h${width - a - b}a${b} ${b} 0 0 1 ${b} ${b}v${height - b - c}a${c} ${c} 0 0 1 ${-c} ${c}h${c + d - width}a${d} ${d} 0 0 1 ${-d} ${-d}v${a + d - height}a${a} ${a} 0 0 1 ${a} ${-a}z"/>`;

const escape = (text) =>
  text.replace(/[&<>"]/g, (character) => `&#${character.charCodeAt(0)};`);

/** One line of text, centred on `middle` from top to bottom. */
export const write = (text, x, middle, { family, weight }, size, colour) =>
  `<text x="${x}" y="${middle + size * 0.35}" font-family="${family}" font-weight="${weight}" font-size="${size}" fill="${colour}">${escape(text)}</text>`;

const widths = new Map();

/** How wide a line of text will be. */
export function widthOf(text, font, size) {
  const key = `${font.family}: ${text}`;
  if (!widths.has(key)) {
    const drawing = svg(1, 1, write(text, 0, 0, font, 100, 'black'));
    widths.set(key, (load(drawing).getBBox()?.width ?? 0) / 100);
  }
  return widths.get(key) * size;
}

/** Splits text into lines that fit. A word longer than a line stays whole. */
export function wrap(text, font, size, maxWidth) {
  const lines = [];
  for (const word of text.trim().split(/\s+/)) {
    const longer = `${lines.at(-1)} ${word}`;
    if (lines.length && widthOf(longer, font, size) <= maxWidth) {
      lines[lines.length - 1] = longer;
    } else {
      lines.push(word);
    }
  }
  return lines;
}

export const svg = (width, height, ...parts) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${parts.join('')}</svg>`;

const load = (drawing, width) =>
  new Resvg(drawing, {
    fitTo: width ? { mode: 'width', value: width } : undefined,
    font: {
      fontFiles: ['NunitoSans-Bold.ttf', 'Poppins-Regular.ttf'].map((file) =>
        inMcp('assets/fonts', file),
      ),
      // IVAO's fonts have no Arabic, Chinese and so on, so borrow the computer's.
      loadSystemFonts: /[^\u0000-\u024f\u2000-\u206f]/.test(drawing),
    },
  });

export const render = (drawing, width) => load(drawing, width).render();
