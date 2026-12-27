// Draws event banners like IVAO's official template.
// The rules it follows are on https://brand.ivao.aero/event-banners/

import fs from 'node:fs';

import { box, move, picture, render, svg, widthOf, wrap, write } from './drawing.js';
import { inMcp } from './files.js';

// The sizes IVAO asks for. `covered` is the part at the top and bottom of an
// Instagram story that the app hides behind its own buttons.
export const sizes = {
  forum: { width: 1200, height: 800 },
  standard: { width: 1920, height: 1080 },
  story: { width: 1080, height: 1920, covered: 250 },
  post: { width: 1080, height: 1080 },
  discord: { width: 800, height: 320 },
};

const blue = '#0D2C99';
const lightBlue = '#3C55AC';
const grey = '#D7D7DC';
const yellow = '#F9CC2C';

const heading = { family: 'Nunito Sans', weight: 700 };
const body = { family: 'Poppins', weight: 400 };

/** Draws one banner and returns it as a PNG, plus a small preview. */
export function drawBanner(banner, { width, height, covered = 0 }) {
  // The official template is 1200x800. Other sizes are scaled from it.
  const scale = Math.sqrt((width * height) / (1200 * 800));
  const edge = 60 * scale;
  const logoHeight = Math.max(82 * scale, 62); // a division logo needs over 60px
  const logoTop = height - Math.max(edge, covered) - logoHeight;

  const backdrop = drawBackdrop(banner.background, width, height, logoTop, logoHeight);
  const logoOnDark = isDark(svg(width, height, backdrop), {
    left: edge / width,
    right: (edge + logoHeight * 3) / width,
    top: logoTop / height,
    bottom: (logoTop + logoHeight) / height,
  });

  // The space for the title block: above the logo and its clear margin.
  const top = Math.max(edge, covered);
  const room = {
    width: width - edge * 2,
    height: logoTop - logoHeight / 3 - top,
  };
  let blockScale = scale;
  let block = drawTitleBlock(banner, blockScale, room.width);
  while (block.width > room.width || block.height > room.height) {
    blockScale *= 0.95;
    block = drawTitleBlock(banner, blockScale, room.width);
  }

  const drawing = svg(
    width,
    height,
    backdrop,
    move(edge, top + (room.height - block.height) / 3, block.drawing),
    move(edge, logoTop, drawLogoRow(banner, logoHeight, room.width, logoOnDark)),
  );
  return {
    png: render(drawing).asPng(),
    preview: render(drawing, 480).asPng(),
    logoOnDark,
  };
}

/** The title plate, with the HQ label above it and the date and tags below it. */
function drawTitleBlock(banner, scale, maxWidth) {
  const padding = 28 * scale;
  const corner = 13 * scale;
  const lines = (texts, font, size) => {
    const wrapped = texts
      .filter(Boolean)
      .flatMap((text) => wrap(text, font, size, maxWidth - padding * 2));
    return { wrapped, font, size, height: wrapped.length * size * 1.3 };
  };

  const title = lines([banner.title.toUpperCase()], heading, 78 * scale);
  const details = lines([banner.subtitle, banner.date], body, 32 * scale);
  const tags = (banner.tags ?? []).map((label) => ({
    label,
    width: widthOf(label, body, 24 * scale) + 28 * scale,
  }));

  const width = Math.max(
    ...[title, details].flatMap(({ wrapped, font, size }) =>
      wrapped.map((line) => widthOf(line, font, size) + padding * 2),
    ),
    ...tags.map((tag) => tag.width),
  );

  const parts = [];
  let y = 0;
  const addLines = ({ wrapped, font, size, height }, fill, corners, colour) => {
    const boxHeight = height + 32 * scale;
    parts.push(box(0, y, width, boxHeight, fill, corners));
    wrapped.forEach((line, index) => {
      const middle = y + 16 * scale + size * 1.3 * (index + 0.5);
      parts.push(write(line, padding, middle, font, size, colour));
    });
    y += boxHeight;
  };

  if (banner.kind === 'hq') {
    const labelWidth = widthOf('HQ EVENT', heading, 36 * scale);
    parts.push(
      box(0, y, labelWidth + 110 * scale, 76 * scale, lightBlue, [corner, corner, 0, 0]),
      move(padding, y + 17 * scale, ivaoLogo('symbol', 42 * scale, 'white')),
      write('HQ EVENT', 84 * scale, y + 38 * scale, heading, 36 * scale, 'white'),
    );
    y += 76 * scale;
  }

  const under = details.wrapped.length ? 0 : corner;
  addLines(title, blue, [0, corner, under, under], 'white');
  if (details.wrapped.length) {
    addLines(details, grey, [0, 0, corner, corner], blue);
  }

  // Tags sit under the plate, against its right side, on as many rows as needed.
  const gap = 10 * scale;
  const rows = [];
  for (const tag of tags) {
    const row = rows.at(-1);
    if (row && row.width + gap + tag.width <= width) {
      row.tags.push(tag);
      row.width += gap + tag.width;
    } else {
      rows.push({ tags: [tag], width: tag.width });
    }
  }
  for (const row of rows) {
    let x = width - row.width;
    y += gap;
    for (const tag of row.tags) {
      parts.push(
        box(x, y, tag.width, 44 * scale, yellow, Array(4).fill(6 * scale)),
        write(tag.label, x + 14 * scale, y + 22 * scale, body, 24 * scale, '#000'),
      );
      x += tag.width + gap;
    }
    y += 44 * scale;
  }

  return { width, height: y, drawing: parts.join('') };
}

/** The logo and flags at the bottom. Which logo is allowed depends on the event. */
function drawLogoRow({ kind, logo, flags = [] }, height, rowWidth, onDark) {
  const colour = onDark ? 'white' : blue;
  const logos = {
    hq: () => ivaoLogo('logo', height, colour),
    'multi-division': () => ivaoLogo('symbol', height, colour),
    division: () => logo && picture(logo, rowWidth * 0.6, height, 'xMinYMid meet'),
    user: () => undefined,
  };

  // Flags go right next to the symbol for several divisions, otherwise on the right.
  const besideLogo = kind === 'multi-division';
  const start = besideLogo ? height * 1.34 : rowWidth * 0.62;
  const step = Math.min(height * 0.8, (rowWidth - start) / flags.length);
  const size = step * 0.78;
  const first = besideLogo ? start : rowWidth - step * flags.length + step - size;
  const drawnFlags = flags.map((country, index) =>
    move(first + step * index, (height - size) / 2, flag(country, size)),
  );
  return [logos[kind](), ...drawnFlags].filter(Boolean).join('');
}

function flag(country, size) {
  const file = inMcp('node_modules/circle-flags/flags', `${country.toLowerCase()}.svg`);
  if (!/^[a-z]{2}$/i.test(country) || !fs.existsSync(file)) {
    throw new Error(
      `There is no flag for "${country}". Use two-letter country codes such as "hr", not division codes.`,
    );
  }
  const middle = size / 2;
  return (
    `<circle cx="${middle}" cy="${middle}" r="${middle * 1.06}" fill="white"/>` +
    picture(file, size, size)
  );
}

/** IVAO's own logo file in blue or white, the only two colours IVAO allows. */
function ivaoLogo(name, height, colour) {
  const file = inMcp('assets/website-kit/logos', `ivao-${name}.svg`);
  const logo = fs.readFileSync(file, 'utf8').replaceAll(blue, colour);
  const [, fullHeight] = logo.match(/viewBox="0 0 \S+ (\S+)"/);
  const shapes = logo.replace(/<\/?svg[^>]*>/g, '');
  return `<g fill="none" transform="scale(${height / fullHeight})">${shapes}</g>`;
}

/** Your own photo, or a sky and hills in IVAO's blues. */
function drawBackdrop(photo, width, height, logoTop, logoHeight) {
  if (photo) return picture(photo, width, height, 'xMidYMid slice');

  const hills = (above, wave, step, fill) => {
    const y = logoTop - logoHeight * above;
    const waves = `t${step * width} 0`.repeat(4);
    return `<path fill="${fill}" d="M0 ${y}q${(step * width) / 2} ${logoHeight * wave} ${step * width} 0${waves}V${height}H0z"/>`;
  };
  return `
    <linearGradient id="sky" x2="0" y2="1">
      <stop stop-color="#4f69c2"/><stop offset="0.8" stop-color="#e3e8fc"/>
    </linearGradient>
    <linearGradient id="trail">
      <stop stop-color="white" stop-opacity="0"/><stop offset="1" stop-color="white"/>
    </linearGradient>
    <rect width="${width}" height="${height}" fill="url(#sky)"/>
    <path fill="url(#trail)" d="M${width * 0.64} ${height * 0.08 + width * 0.14}l${width * 0.3} ${width * -0.14}l${logoHeight * 0.03} ${logoHeight * 0.05}z"/>
    ${hills(1.1, -0.8, 0.31, '#aab6e1')}
    ${hills(0.8, 0.7, 0.24, '#6d83cc')}
    ${hills(0.5, -0.5, 0.43, '#2d4082')}`;
}

/** Is this part of the picture dark enough for a white logo? */
function isDark(drawing, area) {
  const { pixels, width, height } = render(drawing, 100);
  let light = 0;
  let count = 0;
  for (let y = Math.floor(area.top * height); y < area.bottom * height; y++) {
    for (let x = Math.floor(area.left * width); x < area.right * width; x++) {
      const [r, g, b] = pixels.subarray((y * width + x) * 4);
      light += 0.2126 * (r / 255) ** 2.2 + 0.7152 * (g / 255) ** 2.2 + 0.0722 * (b / 255) ** 2.2;
      count += 1;
    }
  }
  // At 0.25 the blue and the white logo are equally easy to see.
  return light / count < 0.25;
}
