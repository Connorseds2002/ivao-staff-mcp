// Run once with `npm run setup`. Adds this MCP and its /ivao commands to Claude Code.
// Run it again if you move this folder.

import { execSync } from 'node:child_process';

import { saveCommands } from './helpers/commands.js';
import { inMcp } from './helpers/files.js';

const add = `claude mcp add --scope user ivao node "${inMcp('src/server.js')}"`;

try {
  execSync('claude mcp remove --scope user ivao', { stdio: 'ignore' });
} catch {
  // It wasn't added before, which is fine.
}
try {
  execSync(add, { stdio: 'ignore' });
} catch {
  console.log(`Claude Code was not found. Install it, then run:\n\n  ${add}\n`);
}
saveCommands();
console.log('Done. Open Claude Code again and type /ivao');
