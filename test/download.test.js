import assert from 'node:assert/strict';
import http from 'node:http';
import { test } from 'node:test';

import { download } from '../src/helpers/download.js';

test('tries again when a website is busy', async () => {
  let visits = 0;
  const website = http.createServer((_, response) => {
    visits += 1;
    response.writeHead(visits === 1 ? 503 : 200).end('hello');
  });
  await new Promise((ready) => website.listen(0, ready));
  try {
    const { port } = website.address();
    const answer = await download(`http://127.0.0.1:${port}`);
    assert.equal(await answer.text(), 'hello');
    assert.equal(visits, 2);
  } finally {
    website.closeAllConnections();
    website.close();
  }
});
