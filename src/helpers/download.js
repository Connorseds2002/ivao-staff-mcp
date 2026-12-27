// Downloads a page and turns it into clean Markdown.
// Handles IVAO wiki pages, other web pages, PDFs and Markdown files.

import { setTimeout as wait } from 'node:timers/promises';

import Turndown from 'turndown';
import { gfm } from 'turndown-plugin-gfm';
import { extractText, getDocumentProxy } from 'unpdf';

const turndown = new Turndown({ headingStyle: 'atx', bulletListMarker: '-' });
turndown.use(gfm);
turndown.remove(['script', 'style', 'nav', 'footer']);
turndown.escape = (text) => text;
turndown.addRule('no heading anchors', {
  filter: (node) => node.classList?.contains('toc-anchor'),
  replacement: () => '',
});
turndown.addRule('emoji pictures as text', {
  filter: (node) =>
    node.nodeName === 'IMG' && node.getAttribute('src')?.includes('twemoji'),
  replacement: (_, node) => node.getAttribute('alt') ?? '',
});

/** Fetches a link, and fails with a clear reason if it can't. */
export async function download(url) {
  let response;
  for (let attempt = 1; ; attempt++) {
    response = await fetch(url, {
      signal: AbortSignal.timeout(30_000),
      headers: { 'user-agent': 'page-reader/1.0' }, // Wikimedia wants a name here
    });
    const isBusy = response.status === 429 || response.status >= 500;
    if (!isBusy || attempt === 5) break;
    await wait(attempt * 2000);
  }
  if (!response.ok) throw new Error(`the website answered ${response.status}`);
  return response;
}

/** Returns { title, changed, text } for one entry in sources.js. */
export async function downloadPage({ url, name, hide }) {
  const response = await download(url);
  const type = response.headers.get('content-type') ?? '';

  let page;
  if (type.includes('pdf')) page = await readPdf(await response.arrayBuffer());
  else if (type.includes('html')) page = readHtml(await response.text(), url);
  else page = { text: await response.text() };

  const text = tidy(
    hide ? page.text.replace(hide, '[see the page]') : page.text,
  );
  if (text.length < 100) throw new Error('the page came back empty');

  const firstHeading = text.match(/^#+ (.+)$/m)?.[1];
  return {
    title: page.title ?? firstHeading ?? name,
    changed: page.changed,
    text,
  };
}

function readHtml(html, url) {
  // The wiki keeps its text in <template slot="contents">, the brand site in <article>.
  const content = [
    /<template slot="contents">(.*?)<\/template>/s,
    /<article[^>]*>(.*)<\/article>/s,
    /<main[^>]*>(.*)<\/main>/s,
    /<body[^>]*>(.*)<\/body>/s,
  ]
    .map((pattern) => html.match(pattern)?.[1])
    .find(Boolean);
  if (!content) throw new Error('no text was found on the page');

  const fullLinks = content.replace(
    /(href|src)="\/(?!\/)/g,
    `$1="${new URL(url).origin}/`,
  );
  return {
    title:
      turndown.turndown(html.match(/<title>([^<|]+)/)?.[1] ?? '') || undefined,
    changed: html.match(
      /(?:updated-at="|modified_time" content=")([\d-]{10})/,
    )?.[1],
    text: turndown.turndown(fullLinks),
  };
}

async function readPdf(data) {
  const pdf = await getDocumentProxy(new Uint8Array(data));
  const { text: sheets } = await extractText(pdf, { mergePages: false });
  const isChangeLogOrContents = (sheet) => /Amendments By|\.{20}/.test(sheet);
  const pageHeader =
    /^(International Virtual|HQ Special|Special Operations HQ).*\n/gm;
  return {
    title: sheets[0]
      .match(/(Special Operations Instruction No \d).*\s+(\w.+)/)
      ?.slice(1)
      .join(': '),
    text: sheets
      .map((sheet, index) => `## Page ${index + 1}\n\n${sheet}`)
      .filter((sheet) => !isChangeLogOrContents(sheet))
      .join('\n\n')
      .replace(pageHeader, ''),
  };
}

function tidy(text) {
  return text
    .replace(/\r/g, '')
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t]+$/gm, '')
    .replace(/^(#+) +/gm, '$1 ')
    .replace(/(?<![\w#.=/-])\d{6}(?!\w)/g, '[VID]') // member IDs, see X.2.11
    .replace(/[?&]ouid=\d+/g, '') // Google account IDs in Google Drive links
    .replace(/!\[[^\]]*\]\(data:[^)]*\)/g, '') // pictures stored inside the text
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
