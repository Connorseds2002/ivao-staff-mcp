// Makes the /ivao commands, one for each file in the guides folder.
//
// Each command only points to its guide, so when you change a guide you don't
// have to touch anything here.

import os from 'node:os';
import path from 'node:path';

import { writeMarkdown } from './files.js';
import { getGuides } from './guides.js';

const claudeFolder =
  process.env.CLAUDE_CONFIG_DIR ?? path.join(os.homedir(), '.claude');

export function saveCommands() {
  for (const { name, description } of getGuides()) {
    writeMarkdown(path.join(claudeFolder, 'commands', `ivao-${name}.md`), {
      description: JSON.stringify(description),
      'argument-hint': '[anything you want to add]',
      // Only the user can start these, so other projects never notice them.
      'disable-model-invocation': 'true',
      text: `Call the tool ivao_guide with the job "${name}" and follow its steps.\n\nWhat the user added: $ARGUMENTS`,
    });
  }
}
