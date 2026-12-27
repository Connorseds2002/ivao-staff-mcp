import assert from 'node:assert/strict';
import { test } from 'node:test';

import { drawBanner, sizes } from '../src/helpers/banner.js';
import { picture, render, svg } from '../src/helpers/drawing.js';

// A plain light photo, so that anything drawn on it stands out.
const photo = render(
  svg(300, 200, '<rect width="300" height="200" fill="#eee"/>'),
).asPng();

test('draws every kind of event in every size', () => {
  for (const kind of ['hq', 'multi-division', 'division', 'user']) {
    for (const [name, size] of Object.entries(sizes)) {
      const { png } = drawBanner(
        { kind, title: 'Fish & <Chips>', date: '17 JAN', photo, flags: ['hr'] },
        size,
      );
      const drawnSize = [png.readUInt32BE(16), png.readUInt32BE(20)];
      assert.deepEqual(drawnSize, [size.width, size.height], `${kind} ${name}`);
    }
  }
});

test('a User Event has no logo, the other events do', () => {
  const { width, height } = sizes.forum;
  const hasLogo = (kind) => {
    const { png } = drawBanner({ kind, title: 'Oslo', photo }, sizes.forum);
    const { pixels } = render(svg(width, height, picture(png, width, height)));
    const bottomLeft = pixels.subarray(width * 700 * 4, width * 4 * 700 + 1600);
    return bottomLeft.some((value) => value < 200);
  };
  assert.equal(hasLogo('user'), false);
  assert.equal(hasLogo('hq'), true);
  assert.equal(hasLogo('multi-division'), true);
});

test('refuses flags that do not exist', () => {
  const draw = (flag) => () =>
    drawBanner({ kind: 'hq', title: 'x', photo, flags: [flag] }, sizes.forum);
  assert.throws(draw('zz'), /There is no flag/);
  assert.throws(draw('../../x'), /There is no flag/);
});
