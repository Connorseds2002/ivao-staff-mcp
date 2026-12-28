// Keeps this MCP itself up to date, so it only has to be installed once.
// GitHub makes the new versions, see .github/workflows/new-version.yml.
// It always follows main, because nothing gets in there without the owner.

import { exec, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { promisify } from 'node:util';

import { saveCommands } from './commands.js';
import { inMcp } from './files.js';
import { writeChecked } from './knowledge.js';

const run = (command) =>
  promisify(exec)(command, {
    cwd: inMcp(),
    timeout: 60_000,
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0' }, // never wait for a password
  });

/** "1.0.9" on main. On dev it counts on from there: "1.0.9-next1", "1.0.9-next2". */
export function version(folder = inMcp()) {
  const git = (...words) =>
    execFileSync('git', words, {
      cwd: folder,
      encoding: 'utf8',
      stdio: 'pipe',
    }).trim();
  try {
    const last = git('describe', '--tags', '--abbrev=0');
    const range = `${last}..HEAD`;
    const changes = git('rev-list', '--count', '--first-parent', range);
    return last.replace('v', '') + (changes === '0' ? '' : `-next${changes}`);
  } catch {
    return 'unknown'; // it was not installed with git
  }
}

/** Gets the newest version from GitHub. Returns a line about it, if there is news. */
export const getNewestVersion = () =>
  install().catch(
    (error) =>
      `The newest version of this MCP could not be installed: ${error.message}`,
  );

async function install() {
  if (!fs.existsSync(inMcp('.git'))) return '';

  await run('git fetch');
  const { stdout } = await run('git rev-list --count HEAD..origin/main');
  if (Number(stdout) === 0) return '';

  // The daily check may have saved newer IVAO pages here. Put them aside, or git
  // would refuse to replace them. The next check gets them again.
  await run(
    'git stash push --include-untracked -- knowledge assets/website-kit/tokens.css assets/website-kit/logos',
  );
  const before = version();
  await run('git merge --ff-only origin/main');
  try {
    await run('npm install --no-audit --no-fund');
  } catch (error) {
    await run('git reset --keep ORIG_HEAD'); // back to the version that works
    throw error;
  }
  writeChecked({}); // GitHub's pages can be older, so check them again today
  saveCommands();
  return `The IVAO MCP was updated from version ${before} to ${version()}. New commands show up the next time Claude Code is opened.`;
}
