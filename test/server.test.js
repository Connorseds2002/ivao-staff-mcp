// Starts the real server, the way Claude Code does.

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';

import { Client } from '@modelcontextprotocol/client';
import {
  getDefaultEnvironment,
  StdioClientTransport,
} from '@modelcontextprotocol/client/stdio';

import { render, svg } from '../src/helpers/drawing.js';
import { getGuides } from '../src/helpers/guides.js';
import { getPages } from '../src/helpers/knowledge.js';
import { tools } from '../src/tools/index.js';

// A project with a space in its name, like many folders on Windows.
const project = fs.mkdtempSync(path.join(os.tmpdir(), 'my project '));
const inProject = (file) => path.join(project, file);
const client = new Client({ name: 'test', version: '1.0.0' });

const call = async (name, input = {}) => {
  const answer = await client.callTool({ name, arguments: input });
  return { ...answer, text: answer.content[0].text };
};

before(() =>
  client.connect(
    new StdioClientTransport({
      command: 'node',
      args: [path.resolve('src/server.js')],
      env: {
        ...getDefaultEnvironment(),
        CLAUDE_PROJECT_DIR: project,
        IVAO_NO_CHECK: '1',
      },
    }),
  ),
);
after(async () => {
  await client.close();
  fs.rmSync(project, { recursive: true });
});

test('offers every tool', async () => {
  const listed = (await client.listTools()).tools.map(({ name }) => name);
  assert.deepEqual(
    listed,
    tools.map(({ name }) => name),
  );
});

test('makes a command for every guide', () => {
  const env = { ...process.env, CLAUDE_CONFIG_DIR: project };
  const make =
    "import('./src/helpers/commands.js').then((c) => c.saveCommands())";
  execFileSync('node', ['--eval', make], { env });
  for (const { name } of getGuides()) {
    const text = fs.readFileSync(inProject(`commands/ivao-${name}.md`), 'utf8');
    assert.match(text, /^---\ndescription: ".+"\n/);
    assert.match(text, /disable-model-invocation: true/);
    assert.match(text, /\$ARGUMENTS/);
  }
});

test('the guides only mention tools, pages and jobs that exist', () => {
  const names = new Set([
    ...tools.map(({ name }) => name),
    ...getPages().map(({ name }) => name),
    ...getGuides().map(({ name }) => name),
    ...['hq', 'multi-division', 'division', 'user', 'develop', 'before-ivao'],
  ]);
  for (const { name, text } of getGuides()) {
    for (const [, mention] of text.matchAll(/`([a-z][\w-]*)`/g)) {
      assert.ok(names.has(mention), `guides/${name}.md mentions ${mention}`);
    }
  }
});

test('looks up a rule with its source', async () => {
  const { text } = await call('ivao_find_rule', { query: '2.1.8' });
  assert.match(text, /### 2\.1\.8/);
  assert.match(text, /https:\/\/wiki\.ivao\.aero/);
});

test('reads every part of a long page', async () => {
  const { text } = await call('ivao_read_page', { page: 'regulations' });
  const parts = Number(text.match(/Part 1 of (\d+)/)[1]);
  assert.ok(parts > 1);
  const last = await call('ivao_read_page', {
    page: 'regulations',
    part: parts,
  });
  assert.doesNotMatch(last.text, /to read on/);
});

test('installs the branding once and never replaces your files', async () => {
  fs.writeFileSync(inProject('style.css'), 'body { color: #ff6600; }\n');
  const before = await call('ivao_audit_branding');
  assert.match(before.text, /#ff6600.*style\.css:1/);
  assert.match(before.text, /aren't installed in this project yet/);

  assert.match((await call('ivao_install_branding')).text, /Added \d+ files/);
  fs.writeFileSync(inProject('ivao-brand/ivao.css'), '/* mine */');
  const again = await call('ivao_install_branding');
  assert.match(again.text, /left alone: ivao\.css/);
  assert.equal(
    fs.readFileSync(inProject('ivao-brand/ivao.css'), 'utf8'),
    '/* mine */',
  );

  const { text } = await call('ivao_audit_branding');
  assert.doesNotMatch(text, /installed in this project yet|ivao-brand/);

  fs.mkdirSync(inProject('before-ivao'));
  fs.renameSync(inProject('style.css'), inProject('before-ivao/style.css'));
  const last = await call('ivao_audit_branding');
  assert.match(last.text, /Everything uses IVAO's branding/);
});

test('saves banners next to older ones', async () => {
  const photo = render(svg(300, 200, '<rect width="9" height="9"/>')).asPng();
  fs.writeFileSync(inProject('photo.png'), photo);
  const banner = { kind: 'user', title: 'Fly-in Oslo', photo: 'photo.png' };
  const first = await call('ivao_make_banner', banner);
  assert.match(first.text, /ivao-banners\/fly-in-oslo:/);
  assert.equal(first.content[1].mimeType, 'image/png');
  const second = await call('ivao_make_banner', banner);
  assert.match(second.text, /ivao-banners\/fly-in-oslo-2:/);
  assert.ok(fs.existsSync(inProject('ivao-banners/fly-in-oslo/forum.png')));
});

test('stays inside the project', async () => {
  for (const [name, input] of [
    ['ivao_install_branding', { folder: '../elsewhere' }],
    ['ivao_audit_branding', { folder: '..' }],
    ['ivao_make_banner', { kind: 'hq', title: 'x', photo: '/etc/hostname' }],
  ]) {
    const { isError, text } = await call(name, input);
    assert.ok(isError, name);
    assert.match(text, /outside this project/, name);
  }
});
