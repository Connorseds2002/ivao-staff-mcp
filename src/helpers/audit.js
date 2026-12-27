// The branding checks. Each check reads one line of code and returns what is
// wrong with it, as [what it found, what to use instead].

import path from 'node:path';

import { closestColour, officialColours } from './colours.js';

const isReact = (file) => /\.[jt]sx$/.test(file);

/** Every check. IVAO's colours are loaded once here, not again for every line. */
export function getChecks() {
  const official = officialColours();
  return {
    "Colours that aren't IVAO's": (line, file) => [
      ...findColours(line, official),
      ...matches(line, namedColour)
        // <Badge color="red"> is how Atmosphere itself does it
        .filter(([text]) => !(isReact(file) && text.startsWith('color=')))
        .map(([, name, quoted]) => [name ?? quoted, 'an IVAO colour variable']),
      ...matches(line, otherColour).map(([text]) => [
        text,
        'an IVAO colour variable (this one was not compared, so look at it)',
      ]),
    ],

    "Tailwind's colours instead of IVAO's": (line) =>
      matches(line, tailwindColour).map(([text, , name]) => [
        text,
        text.replace(
          name,
          Object.keys(tailwindSwaps).find((ivao) =>
            tailwindSwaps[ivao].includes(name),
          ),
        ),
      ]),

    "Fonts that aren't IVAO's": (line) =>
      [
        ...matches(line, fontSetting).map(([, family, short]) =>
          (family ?? short).trim(),
        ),
        ...matches(line, nextFont).flatMap(([, names]) =>
          names.split(/[\s,]+/),
        ),
      ]
        .filter((font) => font && !allowedFont.test(font))
        .map((font) => [font, 'Poppins for headings, Nunito Sans for text']),

    'Fonts loaded from Google': (line) =>
      matches(line, /fonts\.(?:googleapis|gstatic)\.com/g).map(([text]) => [
        text,
        'the fonts.css from ivao_install_branding, which keeps the fonts in the project (GDPR, X.8.1.1)',
      ]),

    'Atmosphere set up the old way, from version 2': (line) =>
      oldAtmosphere
        .filter(([old]) => line.includes(old))
        .map(([old, now]) => [`${old}…`, now]),

    'Home-made parts that Atmosphere already has': (line, file) =>
      isReact(file)
        ? matches(
            line,
            /<(button|input|select|table|textarea|progress)\b/g,
          ).map(([, tag]) => [
            `<${tag}>`,
            `${tag[0].toUpperCase()}${tag.slice(1)} from @ivao/atmosphere-react`,
          ])
        : [],
  };
}

const matches = (line, pattern) => [...line.matchAll(pattern)];

// Not colours: links like "#add", and CSS that starts with an id like "#add {".
const hexColour =
  /(?<!href=\\?["'{`]*|url\(\s*["']?|[\w&])#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-]|\s*\{)/gi;
const rgbColour = /\brgba?\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})/gi;
const otherColour = /\b(?:hsla?|hwb|lab|lch|oklab|oklch)\([^)]*\)/gi;
// shortcut: only the common colour names, add the other 110 if they turn up
const names =
  '(?:dark|light|medium|deep)?-?(?:blue|green|red|gr[ae]y|orange|pink|cyan)|yellow|purple|violet|indigo|brown|navy|teal|aqua|lime|maroon|olive|gold|silver|magenta|crimson|tomato|skyblue|steelblue|royalblue|dodgerblue';
const setting = String.raw`(?:color|background|fill|stroke|border(?:-\w+)*)["']?\s*`;
// The {0,200} limits keep this fast on files that are one very long line.
const namedColour = new RegExp(
  // "color: red" and "border: 1px solid red", or "color: open ? 'green' : 'red'"
  String.raw`${setting}[:=]\s*["'{]*(?:[\w.]+\s+){0,3}(${names})\b(?!-)|["'](${names})["'](?<=${setting}:[^;]{0,200})`,
  'gi',
);

function findColours(line, official) {
  const hexes = matches(line, hexColour)
    .map(([, digits]) => digits)
    // "#123" in a comment is an issue number, "#333" is a grey
    .filter((digits) => !/^(?!(\d)\1\1)\d{3}$/.test(digits))
    .map((digits) =>
      digits.length < 5 ? digits.replace(/./g, '$&$&') : digits,
    )
    .map((digits) => `#${digits.slice(0, 6).toLowerCase()}`);
  const rgbs = matches(line, rgbColour).map(
    ([, ...parts]) =>
      `#${parts.map((part) => Number(part).toString(16).padStart(2, '0')).join('')}`,
  );
  return [...hexes, ...rgbs]
    .filter((hex) => !official.has(hex))
    .map((hex) =>
      hex === '#2a4982'
        ? [`${hex}, IVAO's old blue`, '--ivao-color-atmos (#0d2c99)']
        : [hex, closestColour(hex, official)],
    );
}

const tailwindSwaps = {
  atmos: ['blue', 'indigo', 'violet', 'purple', 'fuchsia', 'pink'],
  ocean: ['sky', 'cyan'],
  fuselage: ['slate', 'gray', 'zinc', 'neutral', 'stone'],
  'semantic-red': ['red', 'rose'],
  'semantic-yellow': ['yellow', 'amber', 'orange'],
  'semantic-green': ['green', 'emerald', 'lime', 'teal'],
};
const tailwindColour = new RegExp(
  String.raw`\b(bg|text|border(?:-[trblxy])?|ring|from|via|to|fill|stroke|divide|outline|shadow|accent|decoration|placeholder)-(${Object.values(tailwindSwaps).flat().join('|')})-\d{2,3}\b`,
  'g',
);

const fontSetting =
  /(?:font-family|fontFamily|--[\w-]{0,40}font[\w-]*)["']?\s*[:=]\s*(?:\{\s*[\w'"-]+\s*:)?["'`{[\s]*([^,;"'`\]}]+)|\bfont\s*:[^;]{0,200}?\d(?:px|rem|em|pt|%)(?:\/[\w.]+)?\s+["']?([^,;"'}]+)/g;
const nextFont = /import\s*\{([^}]+)\}\s*from\s*["']next\/font\/google["']/g;
const allowedFont =
  /^(Poppins|Nunito[ _]Sans|IBM[ _]Plex[ _]Mono|var\(|inherit|initial|unset|sans-serif|serif|monospace|system-ui|normal|bold|italic|[\d.])/i;

// From IVAO's own upgrade page, saved here as "atmosphere-upgrade".
const oldAtmosphere = [
  [
    '@ivao/atmosphere-react/tailwind.preset',
    '@ivao/atmosphere-react/theme.css',
  ],
  ['@ivao/atmosphere-react/src/', '@ivao/atmosphere-react/theme.css'],
  ['@ivao/atmosphere-react/dist/', '@ivao/atmosphere-react/styles.css'],
  ['var(--atmos-', 'var(--ivao-color-atmos-'],
  ['var(--ocean-', 'var(--ivao-color-ocean-'],
  ['var(--fuselage-', 'var(--ivao-color-fuselage-'],
];

const codeFile =
  /\.(css|scss|sass|less|html?|[cm]?[jt]sx?|vue|svelte|astro|php|twig|cshtml|razor|py)$/i;

export const isCode = (file) =>
  codeFile.test(file) && !/\.min\.\w+$/.test(file);

export const isLogo = (file) =>
  /\.(svg|png|jpe?g|webp|gif|ico)$/i.test(file) &&
  /ivao|logo/i.test(path.basename(file));
