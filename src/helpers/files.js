// Where this MCP's own files are, and how they are read, written and copied.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const mcpFolder = fileURLToPath(new URL('../../', import.meta.url));

/** A file or folder inside this MCP. */
export const inMcp = (...parts) => path.join(mcpFolder, ...parts);

/** Copies a folder. Files that are already there are never replaced. */
export function copyNewFiles(from, to) {
  const added = [];
  const different = [];
  for (const file of fs.readdirSync(from, { recursive: true })) {
    const source = path.join(from, file);
    const target = path.join(to, file);
    if (fs.statSync(source).isDirectory()) continue;
    if (!fs.existsSync(target)) {
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.copyFileSync(source, target);
      added.push(file);
    } else if (!fs.readFileSync(source).equals(fs.readFileSync(target))) {
      different.push(file);
    }
  }
  return { added, different };
}

/** Reads a Markdown file that starts with a block of details between two --- lines. */
export function readMarkdown(file) {
  const parts = fs
    .readFileSync(file, 'utf8')
    .match(/^---\r?\n(.*?)\r?\n---\r?\n(.*)$/s);
  if (!parts) {
    throw new Error(`${file} must start with a block between two --- lines.`);
  }
  const details = parts[1].split(/\r?\n/).map((line) => {
    const colon = line.indexOf(':');
    return [line.slice(0, colon).trim(), line.slice(colon + 1).trim()];
  });
  return { ...Object.fromEntries(details), text: parts[2].trim() };
}

export function writeMarkdown(file, { text, ...details }) {
  const block = Object.entries(details)
    .filter(([, value]) => value)
    .map(([key, value]) => `${key}: ${value}`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `---\n${block.join('\n')}\n---\n\n${text}\n`);
}
