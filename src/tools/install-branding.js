import * as z from 'zod/v4';

import { copyNewFiles, inMcp } from '../helpers/files.js';
import { getPages } from '../helpers/knowledge.js';
import { filesIn, inProject, packagesIn } from '../helpers/project.js';

export const installBranding = {
  name: 'ivao_install_branding',
  title: 'Install the IVAO branding',
  description:
    "Copies IVAO's official colours, fonts and logos into the project, and returns the steps to switch them on. For React projects that includes installing Atmosphere, IVAO's design system from GitHub. Never replaces files that are already there. Only use it when the user wants this project to have IVAO's branding.",
  input: {
    folder: z
      .string()
      .default('ivao-brand')
      .describe(
        'Where to put the files. Pick a place where this project keeps its styles or public files, such as "src/ivao-brand" or "public/ivao-brand".',
      ),
  },

  run({ folder }) {
    const packages = packagesIn(filesIn('.'));
    const { added, different } = copyNewFiles(
      inMcp('assets/website-kit'),
      inProject(folder),
    );
    return [
      added.length
        ? `Added ${added.length} files to ${folder}.`
        : `The IVAO files were already in ${folder}.`,
      different.length &&
        `These are different from the official files, so they were left alone: ${different.join(', ')}. If nobody changed them on purpose, delete them and run this again.`,
      howToUse(packages, folder),
      `Logos: ${folder}/logos has the main IVAO logo in blue (light backgrounds) and white (dark backgrounds). Never change, recolour or decorate it. Division logos are only on the IVAO Branding shared drive, so ask the user for that file if you need it (SM.5.2.5, SM.5.2.7).`,
    ]
      .filter(Boolean)
      .join('\n\n');
  },
};

function howToUse(packages, folder) {
  const pageText = (name) =>
    getPages()
      .find((page) => page.name === name)
      .text.split('## Contributing')[0]
      .trim();
  const fonts = `Then load ${folder}/fonts.css as well, because Atmosphere does not bring the fonts. Don't load ${folder}/ivao.css, it is for sites without Atmosphere.`;

  if (packages.react) {
    return `This is a React project, so use Atmosphere. Follow IVAO's own steps below${
      packages['@ivao/atmosphere-react']
        ? `. Version ${packages['@ivao/atmosphere-react']} is already installed, so first run "npm outdated". If it is version 2, follow the page "atmosphere-upgrade"`
        : ''
    }.\n${fonts}\n\n---\n${pageText('atmosphere-react')}\n---`;
  }
  if (packages.tailwindcss) {
    return `This project uses Tailwind, so use Atmosphere's colours. Run "npm install @ivao/atmosphere-brand" and follow IVAO's own steps below.\n${fonts}\n\n---\n${pageText('atmosphere-brand')}\n---`;
  }
  return `Load ${folder}/ivao.css after the site's own CSS. In HTML that is <link rel="stylesheet" href="${folder}/ivao.css">, with the path as the browser sees it. It sets the fonts, headings and links, and has the classes ivao-button, ivao-card and ivao-dark. For everything else use the variables in ${folder}/tokens.css, such as var(--ivao-color-atmos), var(--ivao-color-ocean) and var(--ivao-font-head).`;
}
