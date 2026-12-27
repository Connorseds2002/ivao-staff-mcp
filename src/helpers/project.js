// Finds things in the project you are working on.

import fs from 'node:fs';
import path from 'node:path';

const projectFolder = () => process.env.CLAUDE_PROJECT_DIR ?? process.cwd();

/** A file or folder inside the project, and never outside it. */
export function inProject(relativePath) {
  const full = path.resolve(projectFolder(), relativePath);
  const route = path.relative(projectFolder(), full);
  if (route.startsWith('..') || path.isAbsolute(route)) {
    throw new Error(
      `"${relativePath}" is outside this project (${projectFolder()}). Use a folder inside it.`,
    );
  }
  return full;
}

/** The project's npm packages and their versions, from every package.json. */
export const packagesIn = (files) =>
  Object.assign(
    {},
    ...files
      .filter((file) => path.basename(file) === 'package.json')
      .map((file) => JSON.parse(fs.readFileSync(inProject(file), 'utf8')))
      .map((json) => ({ ...json.devDependencies, ...json.dependencies })),
  );

// before-ivao is the backup from the audit guide.
const notYourCode =
  /^(\..*|node_modules|vendor|venv|dist|build|out|coverage|before-ivao)$/;

/** Every file in a project folder, without installed packages and built files. */
export function filesIn(folder) {
  return fs
    .readdirSync(inProject(folder), { withFileTypes: true })
    .filter((item) => !item.isDirectory() || !notYourCode.test(item.name))
    .flatMap((item) => {
      const route = path.posix.join(folder, item.name);
      if (item.isDirectory()) return filesIn(route);
      return item.isFile() ? [route] : [];
    });
}
