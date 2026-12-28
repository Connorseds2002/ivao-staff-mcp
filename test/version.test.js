import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';

import { version } from '../src/helpers/newest-version.js';

const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'version '));
after(() => fs.rmSync(folder, { recursive: true }));

const git = (command) =>
  execSync(`git -c user.name=test -c user.email=test ${command}`, {
    cwd: folder,
    stdio: 'pipe',
  });
const change = () => git('commit --allow-empty -m change');

test('the version only changes with a release, and dev counts on from there', () => {
  assert.equal(version(folder), 'unknown');
  git('init');
  change();
  git('tag v1.0.9');
  assert.equal(version(folder), '1.0.9');
  change();
  assert.equal(version(folder), '1.0.9-next1');

  // A pull request with two commits is one change.
  git('checkout -b topic');
  change();
  change();
  git('checkout -');
  git('merge --no-ff -m merge topic');
  assert.equal(version(folder), '1.0.9-next2');

  git('tag v1.0.10');
  assert.equal(version(folder), '1.0.10');
});
