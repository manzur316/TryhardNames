import { languages } from '../src/seo/locales.js';

const tools = new Set(['/', '/stylish-text-generator', '/nickname-symbols', '/gamer-bio-generator',
  '/duo-name-generator', '/clan-name-generator', '/gaming-passport']);
const siteInfo = new Set(['/about', '/contact', '/privacy-policy', '/terms-of-service']);

function inline(text) {
  return text.trim().replace(/\s+/g, ' ').replace(/[\\[\]<>]/g, '\\$&');
}

// Only consume metadata from the public, canonical snapshots, never the profile sitemap.
export function buildLlmsTxt(pages) {
  const sections = new Map([
    ['Tools', []],
    ['Game and style guides', []],
    ...Object.keys(languages).filter(lang => lang !== 'en').map(lang => [languages[lang].name, []]),
    ['Optional', []],
  ]);
  for (const { route, url, title, description, lang } of pages) {
    if (!title?.trim() || !description?.trim() || !Object.hasOwn(languages, lang)) {
      throw new Error('Missing public metadata for ' + route);
    }
    let section = 'Game and style guides';
    if (lang !== 'en') section = languages[lang].name;
    else if (tools.has(route)) section = 'Tools';
    else if (siteInfo.has(route)) section = 'Optional';
    sections.get(section).push('- [' + inline(title) + '](' + url + '): ' + inline(description));
  }

  const lines = [
    '# TryhardNames',
    '',
    '> Tools and examples for choosing gaming usernames, matching duo names, clan tags and styled text.',
    '',
    'Name ideas are suggestions, not availability checks. Confirm spelling, length and supported characters in the target game.',
  ];
  for (const [section, links] of sections) {
    if (links.length) lines.push('', '## ' + section, '', ...links);
  }
  return lines.join('\n') + '\n';
}
