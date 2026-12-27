// Every tool Claude can use. To add one, copy a file in this folder and list it here.

import { auditBranding } from './audit-branding.js';
import { findPhoto } from './find-photo.js';
import { findRule } from './find-rule.js';
import { guide } from './guide.js';
import { installBranding } from './install-branding.js';
import { makeBanner } from './make-banner.js';
import { readPage } from './read-page.js';
import { update } from './update.js';

export const tools = [
  findRule,
  readPage,
  guide,
  auditBranding,
  installBranding,
  findPhoto,
  makeBanner,
  update,
];
