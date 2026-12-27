import assert from 'node:assert/strict';
import { test } from 'node:test';

import { getChecks } from '../src/helpers/audit.js';

const checks = getChecks();

const allFindings = (line, file = 'a.css') =>
  Object.values(checks)
    .flatMap((check) => check(line, file))
    .map(([what]) => what);

const wrong = {
  'color: #ff6600;': ['#ff6600'],
  'color: #f60;': ['#ff6600'],
  'background: rgb(42, 73, 130)': ["#2a4982, IVAO's old blue"],
  "color: '#2A4982'": ["#2a4982, IVAO's old blue"],
  'border: 1px solid red;': ['red'],
  "style={{ color: open ? 'green' : 'red' }}": ['green', 'red'],
  "{ background: 'navy' }": ['navy'],
  '<font color="red">': ['red'],
  'color: hsl(210, 50%, 50%);': ['hsl(210, 50%, 50%)'],
  '<p class="text-gray-700 hover:bg-blue-600">': [
    'text-gray-700',
    'bg-blue-600',
  ],
  'font-family: Arial, sans-serif;': ['Arial'],
  'font: 14px/1.4 "Open Sans", sans-serif;': ['Open Sans'],
  "--font-sans: 'Inter', sans-serif;": ['Inter'],
  "fontFamily: { sans: ['Inter', 'sans-serif'] }": ['Inter'],
  "import { Inter, Poppins } from 'next/font/google';": ['Inter'],
  '<link href="https://fonts.googleapis.com/css2?family=Poppins">': [
    'fonts.googleapis.com',
  ],
  "import p from '@ivao/atmosphere-react/tailwind.preset.ts';": [
    '@ivao/atmosphere-react/tailwind.preset…',
  ],
  'color: rgb(var(--atmos-700));': ['var(--atmos-…'],
};
for (const [line, expected] of Object.entries(wrong)) {
  test(`finds ${line}`, () => assert.deepEqual(allFindings(line), expected));
}

const right = [
  'color: #0D2C99; background: #fff;',
  'color: var(--ivao-color-atmos-700);',
  'box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);',
  'font-family: Poppins, sans-serif;',
  'font-family: var(--ivao-font-head);',
  "font-family: 'Nunito Sans', sans-serif;",
  'font-size: 14px; --font-size: 2rem;',
  '<a href="#add">Add</a>',
  '#add { display: none; }',
  '// see issue #123',
  '<div class="bg-atmos-700 text-fuselage-50 bg-semantic-red-500">',
  "import '@ivao/atmosphere-react/theme.css';",
];
for (const line of right) {
  test(`allows ${line}`, () => assert.deepEqual(allFindings(line), []));
}

test("allows Atmosphere's own colour names in React", () => {
  for (const badge of [
    '<Badge color="red">',
    "<Badge color={open ? 'green' : 'red'}>",
  ]) {
    assert.deepEqual(allFindings(badge, 'a.tsx'), []);
  }
});

test('points out home-made parts, in React only', () => {
  assert.deepEqual(allFindings('<button onClick={go}>', 'a.tsx'), ['<button>']);
  assert.deepEqual(allFindings('<Button onClick={go}>', 'a.tsx'), []);
  assert.deepEqual(allFindings('<button type="submit">', 'a.html'), []);
});

test('stays fast on a file that is one very long line', () => {
  const lines = [
    `<img src="data:image/png;base64,${'iVBORw0KGgo'.repeat(20_000)}">`,
    'x={color:a?"green":"red",font:b,label:"navy"},'.repeat(4_000),
    '-'.repeat(200_000),
  ];
  const start = Date.now();
  for (const line of lines) allFindings(line);
  assert.ok(Date.now() - start < 3_000, `took ${Date.now() - start} ms`);
});
