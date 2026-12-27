import assert from 'node:assert/strict';
import http from 'node:http';
import { test } from 'node:test';

import { download, downloadPage } from '../src/helpers/download.js';

/** Starts a small website, gives its address to `visit`, and stops it again. */
async function withWebsite(answer, visit) {
  const website = http.createServer(answer);
  await new Promise((ready) => website.listen(0, ready));
  try {
    await visit(`http://127.0.0.1:${website.address().port}`);
  } finally {
    website.closeAllConnections();
    website.close();
  }
}

test('tries again when a website is busy', async () => {
  let visits = 0;
  const busyOnce = (_, response) => {
    visits += 1;
    response.writeHead(visits === 1 ? 503 : 200).end('hello');
  };
  await withWebsite(busyOnce, async (url) => {
    assert.equal(await (await download(url)).text(), 'hello');
    assert.equal(visits, 2);
  });
});

test('saves a page without member IDs and embedded pictures', async () => {
  const page = `<title>Rules | IVAO</title><main><h1>Rules</h1>
    <p>Ask 123456 first. ${'This page explains the rules. '.repeat(5)}</p>
    <img alt="map" src="data:image/png;base64,${'iVBOR'.repeat(999)}"></main>`;
  const answer = (_, response) =>
    response.setHeader('content-type', 'text/html').end(page);
  await withWebsite(answer, async (url) => {
    const { title, text } = await downloadPage({ url, name: 'rules' });
    assert.equal(title, 'Rules');
    assert.match(text, /^# Rules\n\nAsk \[VID\] first\./);
    assert.doesNotMatch(text, /data:|iVBOR/);
  });
});
