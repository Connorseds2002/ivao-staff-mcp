import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  findRules,
  getPages,
  splitIntoRules,
  tidyNumber,
} from '../src/helpers/knowledge.js';
import { neverAdd } from '../src/sources.js';

const numbersIn = (text) =>
  splitIntoRules({ text })
    .map(({ number }) => number)
    .filter(Boolean);

test('reads every way IVAO writes a rule number', () => {
  const page = `# Rules
-   **2.1.9**: Be nice.
-   **2.3.10:** Follow local procedures.
**S.3.9** Ask first.
    -   **S.3.9.1.1** Unresponsive aircraft.
-   **S5.12.1** A typing mistake that IVAO made.
#### SM.5.2.8.

Divisions must not use the HQ logo.
**WT.R12 - RMK/WORLDTOUR** Put it in the remarks.
### **F.5.3 Virtual Airlines:** Must be active.
4.3. Keep it safe.
In 2.5 hours you land. Version 3.1 is out.`;
  assert.deepEqual(numbersIn(page), [
    ...['2.1.9', '2.3.10', 'S.3.9', 'S.3.9.1.1', 'S.5.12.1'],
    ...['SM.5.2.8', 'WT.R12', 'F.5.3', '4.3'],
  ]);
});

test('keeps the lists and text that belong to a rule', () => {
  const [rule, next] = splitIntoRules({
    text: '**X.8.1.1** The website shall;\n\n-   Show the logo\n-   Be GDPR compliant\n\n**X.8.1.2** Next.',
  });
  assert.match(rule.text, /Show the logo\n-   Be GDPR compliant$/);
  assert.equal(next.text, '**X.8.1.2** Next.');
});

test('understands a rule number however it is typed', () => {
  for (const typed of ['s 3.9', 'S3.9', 'rule S.3.9', 'Regulation S.3.9.']) {
    assert.equal(tidyNumber(typed), 'S.3.9', typed);
  }
});

// These use the saved IVAO pages, so that a broken download is never published.
test('the saved pages still contain the rules', () => {
  const count = (name) =>
    numbersIn(getPages().find((page) => page.name === name).text).length;
  assert.ok(count('regulations') > 250, 'regulations');
  assert.ok(count('rules') > 40, 'rules');
  assert.ok(count('social-media-guidelines') > 20, 'social media');
  assert.ok(findRules('sandbagging').length, 'search by word');
  assert.equal(findRules('xyzzy plugh').length, 0);
});

test('the saved pages contain no member IDs', () => {
  for (const { name, text } of getPages()) {
    assert.doesNotMatch(text, /(?<![\w#.=/-])\d{6}(?!\w)/, name);
  }
});

test('adds new wiki pages, but no internal ones or lists of staff', () => {
  for (const route of ['events/photo-contest', 'ivao/latest-rules']) {
    assert.doesNotMatch(`home/${route}`, neverAdd);
  }
  for (const route of ['events/internal/x', 'ivao/staff-list', 'pr/my-team']) {
    assert.match(`home/${route}`, neverAdd);
  }
});
