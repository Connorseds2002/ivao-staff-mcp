// Small drawing tools. Pictures are drawn as SVG text, then turned into a PNG.

import fs from 'node:fs';
import path from 'node:path';

import { Resvg } from '@resvg/resvg-js';

import { inMcp } from './files.js';

const types = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

/** A picture file placed inside the drawing. */
export function picture(file, width, height, fit = 'xMidYMid meet') {
  const type = types[path.extname(file).toLowerCase()];
  if (!type || !fs.existsSync(file)) {
    throw new Error(`Can't use ${file}. It must be a PNG, JPG or SVG file that exists.`);
  }
  const data = fs.readFileSync(file, 'base64');
  return `<image width="${width}" height="${height}" preserveAspectRatio="${fit}" href="data:${type};base64,${data}"/>`;
}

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
