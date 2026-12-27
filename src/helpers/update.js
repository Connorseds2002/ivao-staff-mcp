// Compares every page in sources.js with the IVAO websites and saves what
// changed. It runs by itself once a day, and when you ask for it.

import fs from 'node:fs';
import path from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';

import {
  brandFiles,
  neverAdd,
  watched,
  watchedSince,
  wikiList,
} from '../sources.js';
import { download, downloadPage } from './download.js';
import { inMcp, readMarkdown, writeMarkdown } from './files.js';
import { outdatedMentions } from './guides.js';
import {
  allPages,
  forgetPages,
  pageFile,
  readChecked,
  splitIntoRules,
  writeChecked,
} from './knowledge.js';
import { getNewestVersion } from './newest-version.js';

const today = () => new Date().toISOString().slice(0, 10);

/** Gets the newest version of this MCP, and then the newest IVAO pages. */
export async function getEverythingNew() {
  return [await getNewestVersion(), await updateEverything()]
    .filter(Boolean)
    .join('\n\n');
}

/** Checks the IVAO websites, and returns a few lines saying what is new. */
export async function updateEverything() {
  const changed = [];
  const failed = [];
  const checked = readChecked();

  // If a download fails, the copy we already have is kept.
  const attempt = async (name, job) => {
    try {
      const change = await job();
      if (change) changed.push(`${name}: ${change}`);
      checked[name] = today();
    } catch (error) {
      failed.push(`${name}: ${error.message}`);
    }
  };

  let pages = allPages();
  await attempt('new pages', async () => {
    pages = [...pages, ...(await newPages(pages))];
  });

  await fiveAtATime(pages, (page) =>
    attempt(page.name, async () => {
      const file = pageFile(page);
      const fresh = await downloadPage(page).catch((error) => {
        if (!page.isNew) throw error; // new pages aren't always open to everyone
      });
      const old = fs.existsSync(file) ? readMarkdown(file) : undefined;
      if (!fresh || old?.text === fresh.text) return undefined;
      writeMarkdown(file, { url: page.url, ...fresh });
      return old ? changedRules(old, fresh) : 'added';
    }),
  );

  await fiveAtATime(brandFiles, ({ file, url, startsWith }) =>
    attempt(file, async () => {
      const target = inMcp('assets/website-kit', file);
      const answer = await (await download(url)).text();
      const fresh = answer.replaceAll('\r\n', '\n'); // Git saves it this way too
      if (!fresh.trimStart().startsWith(startsWith)) {
        throw new Error('this is not the file that was expected');
      }
      const old = fs.existsSync(target) && fs.readFileSync(target, 'utf8');
      if (old === fresh) return undefined;
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, fresh);
      return old ? 'new version' : 'added';
    }),
  );

  const total = pages.length + brandFiles.length + 1;
  if (failed.length < total) checked.everything = today();
  writeChecked(checked);
  forgetPages();

  const list = (heading, lines) =>
    lines.length
      ? [heading, ...lines.map((line) => `- ${line}`)].join('\n')
      : '';
  return [
    list('IVAO changed these since the last check:', changed),
    failed.length === total
      ? "IVAO's websites could not be reached, so the saved copy is used."
      : list('These could not be checked, so the saved copy is used:', failed),
    list('These need an edit, because IVAO no longer has:', outdatedMentions()),
  ]
    .filter(Boolean)
    .join('\n\n');
}

let triedOn;
let news = '';

/**
 * Checks everything the first time the MCP is used each day. It waits 20
 * seconds at most. After that the check carries on, and the next answer has the news.
 */
export async function updateOnceADay() {
  const isDone = triedOn === today() || readChecked().everything === today();
  if (!isDone && !process.env.IVAO_NO_CHECK) {
    triedOn = today();
    const update = getEverythingNew()
      .catch((error) => `The daily check did not work: ${error.message}`)
      .then((result) => {
        news = result;
      });
    await Promise.race([update, wait(20_000, undefined, { ref: false })]);
  }
  const latest = news;
  news = '';
  return latest;
}

/** Pages that were made on the wiki after `watchedSince` and aren't saved yet. */
async function newPages(known) {
  const answer = await (await download(wikiList)).json();
  return answer.data.pages.list
    .filter(({ createdAt }) => createdAt.slice(0, 10) >= watchedSince)
    .filter(({ path: route }) => !neverAdd.test(route))
    .flatMap(({ path: route }) => {
      const part = Object.keys(watched).find((start) =>
        route.startsWith(start),
      );
      if (!part) return [];
      const name = route.slice(part.length).replaceAll('/', '-').toLowerCase();
      return [
        {
          topic: watched[part],
          name,
          url: `https://wiki.ivao.aero/en/${route}`,
          isNew: true,
        },
      ];
    })
    .filter(({ url }) => !known.some((page) => page.url === url));
}

async function fiveAtATime(items, job) {
  for (let start = 0; start < items.length; start += 5) {
    await Promise.all(items.slice(start, start + 5).map(job));
  }
}

/** Compares two copies of a page, rule by rule. */
function changedRules(old, fresh) {
  const byNumber = (page) =>
    new Map(
      splitIntoRules(page)
        .filter((rule) => rule.number)
        .map((rule) => [rule.number, rule.text]),
    );
  const before = byNumber(old);
  const after = byNumber(fresh);
  const both = [...after.keys()].filter((number) => before.has(number));
  const changes = {
    new: [...after.keys()].filter((number) => !before.has(number)),
    changed: both.filter((number) => before.get(number) !== after.get(number)),
    removed: [...before.keys()].filter((number) => !after.has(number)),
  };
  return (
    Object.entries(changes)
      .filter(([, numbers]) => numbers.length)
      .map(([what, numbers]) => `${what} ${numbers.join(', ')}`)
      .join('; ') || 'text changed'
  );
}
