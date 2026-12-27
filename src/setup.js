// `npm run setup` adds this MCP and its /ivao commands to Claude Code.
// Run it again if something doesn't work, or if you moved this folder.

import { execSync } from 'node:child_process';

import { saveCommands } from './helpers/commands.js';
import { inMcp } from './helpers/files.js';
import { getNewestVersion } from './helpers/newest-version.js';

const claude = (command) =>
  execSync(`claude mcp ${command}`, { stdio: 'pipe' });

const news = await getNewestVersion();
if (news) console.log(news);

try {
  claude('remove --scope user ivao');
} catch {
  // It wasn't added before, which is fine.
}
try {
  claude(`add --scope user ivao node "${inMcp('src/server.js')}"`);
  saveCommands();
  console.log('Done. Open Claude Code again and type /ivao');
} catch (error) {
  console.log(
    `${error.message}\nClaude Code did not accept this. Install it from https://code.claude.com and run "npm run setup" again.`,
  );
  process.exitCode = 1;
}
