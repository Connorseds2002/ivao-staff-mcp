import { updateEverything } from '../helpers/update.js';

export const update = {
  name: 'ivao_update',
  title: 'Get the latest from IVAO',
  description:
    'Checks every saved IVAO page and brand file against the IVAO websites right now, saves what changed and lists the changed rule numbers. This already happens by itself once a day, so only use it when the user asks for the latest.',
  input: {},

  run: async () => (await updateEverything()) || 'Everything is up to date.',
};
