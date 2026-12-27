// The MCP itself. Claude Code starts this file for you.
// It offers every tool in src/tools, and every guide in guides as a /ivao command.

import { McpServer } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import * as z from 'zod/v4';

import { typeOf } from './helpers/drawing.js';
import { getGuides } from './helpers/guides.js';
import { version } from './helpers/newest-version.js';
import { updateOnceADay } from './helpers/update.js';
import { tools } from './tools/index.js';

// Claude reads this at the start of every chat, so it decides when the MCP is used.
const instructions = `This server knows IVAO's rules, Special Operations, branding, coding style and Public Relations.

WHEN TO USE IT
- Only when the user calls it: they mention IVAO, use an /ivao command, or this project's CLAUDE.md says it is an IVAO project.
- Never add IVAO branding, rules or wording to any other work, even if a tool here looks useful for it.
- When the user does call it, IVAO's branding, rules and style are the default for that piece of work, so they don't have to ask for the branding separately. Stop when they move on to something else.

HOW TO USE IT
- Start with ivao_guide for the job at hand, and follow its steps.
- Look up every rule before you mention it, and never rely on memory. Quote it word for word with its number and link, then explain it in plain words.
- If IVAO's pages don't say, tell the user so. Don't stretch a rule to cover something it doesn't say (B.1.6).
- The Rules and Regulations are binding. Other pages are guidance. If two pages disagree, follow the Regulations and tell the user.
- Use real photos only, never AI-made pictures.
- Never send, post or publish anything yourself. The user does that from their own IVAO account.
- Never save member IDs, names or emails of members in files (X.2.11).
- Answers can end with news about rules that IVAO changed. Tell the user about it in a line or two.
- The user may not be a programmer. Use plain words and keep it short.`;

function createServer() {
  const server = new McpServer(
    { name: 'ivao', version: version() },
    { instructions },
  );

  for (const { name, title, description, input, readOnly, run } of tools) {
    server.registerTool(
      name,
      {
        title,
        description,
        inputSchema: z.object(input),
        annotations: {
          readOnlyHint: Boolean(readOnly),
          destructiveHint: false,
        },
      },
      async (values) => {
        const news = name === 'ivao_update' ? '' : await updateOnceADay();
        const answer = await run(values);
        const { text, images = [] } =
          typeof answer === 'string' ? { text: answer } : answer;
        return {
          content: [
            {
              type: 'text',
              text: [text, news].filter(Boolean).join('\n\n---\n'),
            },
            ...images.map((data) => ({
              type: 'image',
              data: data.toString('base64'),
              mimeType: typeOf(data),
            })),
          ],
        };
      },
    );
  }

  for (const { name, title, description } of getGuides()) {
    server.registerPrompt(
      name,
      {
        title,
        description,
        argsSchema: z.object({
          details: z
            .string()
            .optional()
            .describe('What it is about, if you like'),
        }),
      },
      ({ details }) => {
        const { text } = getGuides().find((guide) => guide.name === name);
        return {
          messages: [
            {
              role: 'user',
              content: {
                type: 'text',
                text: details ? `${text}\n\nThe user added: ${details}` : text,
              },
            },
          ],
        };
      },
    );
  }

  return server;
}

serveStdio(createServer);
