import { SITE_ORIGIN } from '../src/seo/constants.js';
import { getPrerenderPaths } from '../src/seo/prerender.js';
import { parse } from 'parse5';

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

// A 200 can also be a fallback page, challenge or a document canonicalized elsewhere.
export async function assertIndexable(url, response) {
  const excluded = /\b(?:noindex|none)\b/i;
  if (response.status !== 200 || !/^text\/html\b/i.test(response.headers.get('content-type'))
      || excluded.test(response.headers.get('x-robots-tag'))) {
    throw new Error('Unexpected HTTP response for ' + url);
  }
  const html = parse(await response.text()).childNodes.find(n => n.tagName === 'html');
  const head = html.childNodes.find(n => n.tagName === 'head').childNodes;
  const attr = (node, name) => node.attrs?.find(a => a.name === name)?.value;
  const links = head.filter(n => n.tagName === 'link' && attr(n, 'rel') === 'canonical');
  const robots = head.filter(n => n.tagName === 'meta' && /^(robots|bingbot)$/i.test(attr(n, 'name')));
  if (links.length !== 1 || attr(links[0], 'href') !== url || robots.some(n => excluded.test(attr(n, 'content')))) {
    throw new Error('Check canonical and robots metadata for ' + url);
  }
}
