// Run with `npm run update` to check the IVAO websites right now.

import { updateEverything } from './helpers/update.js';

console.log((await updateEverything()) || 'Everything is up to date.');
