// Every IVAO page this MCP has learned from.
//
// To teach it something new: add one line to `pages`, then run `npm run update`.
//   topic  the folder it is saved in, one of the names in `topics`
//   name   what the page is called inside the MCP
//   url    a wiki page, web page, PDF or Markdown file
//   note   (optional) a warning shown every time the page is used
//   hide   (optional) text to leave out, such as a person's name, as a pattern
//
// Only add PUBLIC pages. Regulation X.2.11 and the Confidential Information
// Protection Policy (4.3) do not allow member data or internal documents here.

const wiki = 'https://wiki.ivao.aero/en';
const sod = 'https://api.sod.ivao.aero/v2/sod/public/regulations';
const brand = 'https://brand.ivao.aero';
const atmosphere = 'https://raw.githubusercontent.com/ivaoaero/atmosphere/main';
const npm = 'https://unpkg.com/@ivao';

const olderThanRegulations =
  'Written in 2020-2021. The SO Regulations (S.1 to S.9) were rewritten in May 2026. Where they differ, use the Regulations and check with specops@ivao.aero.';

// New pages in these parts of the wiki are added by themselves.
export const watched = {
  'home/ivao/': 'rules',
  'home/specialoperations/': 'special-operations',
  'home/publicrelations/': 'pr',
  'home/events/': 'events',
};
// Every older page was looked at by hand, so only newer ones are added.
export const watchedSince = '2026-12-27';
// Never added: internal pages, and pages that are mostly about people.
export const neverAdd = /\b(internal|staff|team|role-description|test|loa\b)/i;
export const wikiList = `https://wiki.ivao.aero/graphql?query=${encodeURIComponent('{pages{list(orderBy:CREATED,orderByDirection:DESC,limit:200,locale:"en"){path createdAt}}}')}`;

export const topics = {
  rules: 'IVAO Rules, Regulations and policies',
  'special-operations': 'Special Operations instructions and guidance',
  pr: 'Public Relations procedures and guidelines',
  events: 'Event types, posting events and requesting events',
  branding: 'Logos, colours, fonts and banners',
  coding: 'How IVAO writes and formats code',
};

// prettier-ignore
export const pages = [
  // Rules. The Regulations page includes the SO Regulations (S), PR (P) and Events (E).
  { topic: 'rules', name: 'rules', url: `${wiki}/home/ivao/rules` },
  { topic: 'rules', name: 'regulations', url: `${wiki}/home/ivao/regulations` },
  { topic: 'rules', name: 'suspension-table', url: `${wiki}/suspension-table` },
  { topic: 'rules', name: 'terms-of-use', url: `${wiki}/home/ivao/terms-of-use` },
  { topic: 'rules', name: 'privacy-policy', url: `${wiki}/home/ivao/privacypolicy` },
  { topic: 'rules', name: 'intellectual-property-policy', url: `${wiki}/home/ivao/intellectual-property-policy` },
  { topic: 'rules', name: 'safeguarding-policy', url: `${wiki}/home/ivao/safeguardingpolicy` },
  { topic: 'rules', name: 'confidential-information-policy', url: `${wiki}/home/ivao/confidential-information-protection-policy` },
  { topic: 'rules', name: 'vision-and-mission', url: `${wiki}/home/ivao/statements` },

  // Special Operations. SOI 1 to 7 are the documents listed on sod.ivao.aero/regulations.
  { topic: 'special-operations', name: 'so-regulations-update', url: `${wiki}/home/specialoperations/so-regulations-update` },
  { topic: 'special-operations', name: 'so-glossary', url: `${wiki}/home/specialoperations/glossary` },
  { topic: 'special-operations', name: 'so-faq', url: `${wiki}/home/specialoperations/documentation/FAQs` },
  { topic: 'special-operations', name: 'so-events', url: `${wiki}/home/specialoperations/department-procedures/div/events` },
  { topic: 'special-operations', name: 'so-event-banners', url: `${wiki}/home/specialoperations/department-procedures/circulars/banners` },
  { topic: 'special-operations', name: 'soi-1-groups', url: `${sod}/reg-soi-1/file`, note: olderThanRegulations },
  { topic: 'special-operations', name: 'soi-2-divisional-departments', url: `${sod}/reg-soi-2/file`, note: olderThanRegulations },
  { topic: 'special-operations', name: 'soi-3-so-order', url: `${sod}/reg-soi-3/file`, note: olderThanRegulations },
  { topic: 'special-operations', name: 'soi-4-airspace', url: `${sod}/reg-soi-4/file`, note: olderThanRegulations },
  { topic: 'special-operations', name: 'soi-5-international-events', url: `${sod}/reg-soi-5/file`, note: olderThanRegulations },
  { topic: 'special-operations', name: 'soi-6-tours-and-events', url: `${sod}/reg-soi-6/file`, note: olderThanRegulations },
  { topic: 'special-operations', name: 'soi-7-special-agreements', url: `${sod}/reg-soi-7/file`, note: olderThanRegulations },

  // Public Relations
  { topic: 'pr', name: 'social-media-guidelines', url: `${wiki}/home/publicrelations/procedures/socialmedia/social-media-guidelines` },
  { topic: 'pr', name: 'event-promotion-request', url: `${wiki}/home/publicrelations/procedures/socialmedia/procedure-divisional-event-promotion-request` },
  { topic: 'pr', name: 'meta-ads-request', url: `${wiki}/home/publicrelations/procedures/socialmedia/meta-ads-request-procedure` },
  { topic: 'pr', name: 'pde-financial-support', url: `${wiki}/home/publicrelations/pde-financial-support`, hide: /(?<=treasurer’s details: )[^.]+/g },
  { topic: 'pr', name: 'creator-partnership-terms', url: `${wiki}/home/publicrelations/cpp-terms-and-conditions` },
  { topic: 'pr', name: 'copyright-and-trademarks', url: `${wiki}/home/publicrelations/copyright-trademarks` },
  { topic: 'pr', name: 'ivao-factsheet', url: `${wiki}/home/publicrelations/ivao-factsheet` },

  // Events
  { topic: 'events', name: 'event-types', url: `${wiki}/home/events/typeofevents` },
  { topic: 'events', name: 'user-events', url: `${wiki}/home/events/user-events` },
  { topic: 'events', name: 'posting-events', url: `${wiki}/home/events/circulars/posting-event-network` },
  { topic: 'events', name: 'rfe-rfo-mse-request', url: `${wiki}/home/events/circulars/rfe-rfo-mse`, hide: /Jehad(’s|'s)?/g, note: 'This page says to ask 1 month ahead. Regulations E.1.5.1 and E.1.6.1 say 2 months, so use 2 months.' },

  // Branding. The wiki's own colour and font pages are left out on purpose:
  // they still describe the old brand (#2a4982, Arial, Open Sans).
  { topic: 'branding', name: 'brand-logo', url: `${brand}/logo/` },
  { topic: 'branding', name: 'brand-divisions', url: `${brand}/ivao-divisions/` },
  { topic: 'branding', name: 'brand-colours', url: `${brand}/colors/` },
  { topic: 'branding', name: 'brand-fonts', url: `${brand}/font/`, note: 'For graphics. Websites use the fonts in Atmosphere, IVAO’s design system on GitHub, where Poppins is for headings and Nunito Sans is for text.' },
  { topic: 'branding', name: 'brand-event-banners', url: `${brand}/event-banners/` },

  // Atmosphere, IVAO's own design system on GitHub (github.com/ivaoaero/atmosphere).
  { topic: 'branding', name: 'atmosphere-react', url: `${atmosphere}/components/react/README.md` },
  { topic: 'branding', name: 'atmosphere-brand', url: `${atmosphere}/brand/README.md` },
  { topic: 'branding', name: 'atmosphere-upgrade', url: `${atmosphere}/components/react/UPGRADE.md` },
  { topic: 'branding', name: 'atmosphere-components', url: `${atmosphere}/components/react/src/main.ts` },

  // Coding style
  { topic: 'coding', name: 'contributing', url: `${atmosphere}/CONTRIBUTING.md` },
  { topic: 'coding', name: 'prettier-config', url: `${npm}/prettier-config/README.md` },
  { topic: 'coding', name: 'eslint-config', url: `${npm}/eslint-config/README.md` },
  { topic: 'coding', name: 'ivao-api', url: `${wiki}/home/devops/api/documentation-v2` },
];

// Official brand files. These are saved as they are in assets/website-kit, and
// copied into a project when branding is installed there.
// prettier-ignore
export const brandFiles = [
  { file: 'tokens.css', url: `${npm}/atmosphere-brand/dist/tokens.css`, startsWith: ':root' },
  { file: 'logos/ivao-logo.svg', url: 'https://static.ivao.aero/img/logos/logo.svg', startsWith: '<' },
  { file: 'logos/ivao-logo-white.svg', url: 'https://static.ivao.aero/img/logos/logo_white.svg', startsWith: '<' },
  { file: 'logos/ivao-symbol.svg', url: 'https://static.ivao.aero/img/logos/logo_s.svg', startsWith: '<' },
  { file: 'logos/ivao-symbol-white.svg', url: 'https://static.ivao.aero/img/logos/logo_s_white.svg', startsWith: '<' },
];
