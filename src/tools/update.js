import { getEverythingNew } from '../helpers/update.js';

export const update = {
  name: 'ivao_update',
  title: 'Get the latest from IVAO',
  description:
    'Gets the newest version of this MCP and the latest IVAO pages right now, and lists the rules that changed. This already happens by itself once a day, so only use it when the user asks for the latest.',
  input: {},

  run: async () => (await getEverythingNew()) || 'Everything is up to date.',
};
