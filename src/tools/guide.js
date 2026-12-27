import * as z from 'zod/v4';

import { getGuides } from '../helpers/guides.js';

const guides = getGuides();

export const guide = {
  name: 'ivao_guide',
  title: 'IVAO step-by-step guide',
  description: `Gives the steps to follow for one IVAO job. Call it first, before starting any of these jobs:\n${guides
    .map(({ name, description }) => `- ${name}: ${description}`)
    .join('\n')}`,
  input: {
    job: z.enum(guides.map(({ name }) => name)).describe('Which job to do'),
  },
  readOnly: true,

  run: ({ job }) => getGuides().find(({ name }) => name === job).text,
};
