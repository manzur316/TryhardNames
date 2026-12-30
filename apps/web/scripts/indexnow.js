import { SITE_ORIGIN } from '../src/seo/constants.js';
import { getPrerenderPaths } from '../src/seo/prerender.js';

export function indexNowKey(value) {
  if (!value) return null;
  if (!/^[A-Za-z0-9-]{8,128}$/.test(value)) throw new Error('Invalid INDEXNOW_KEY format');
  return value;
}

// Accept only canonical static routes. Never notify user profiles, query strings or API routes.
export function indexNowUrls(paths) {
  const allowed = new Set(getPrerenderPaths());
  if (!paths.length || paths.some(path => !allowed.has(path))) {
    throw new Error('Provide one or more exact public sitemap paths, e.g. /duo-name-generator');
  }
  return Array.from(new Set(paths), path => SITE_ORIGIN + path);
}
