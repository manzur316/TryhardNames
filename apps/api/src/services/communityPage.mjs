import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { boards, readFilters, scoreLabel } from '../../../web/src/pages/discovery.js';
import { communityMeta, profileSchema } from '../../../web/src/seo/community.js';
import { DEFAULT_OG_IMAGE, SITE_ORIGIN } from '../../../web/src/seo/constants.js';

const slugPattern = /^[a-z0-9][a-z0-9-]{0,30}[a-z0-9]$/;
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');

async function discover(mode, term, page, platform) {
  const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!key) throw new Error('Missing public configuration');
  const url = new URL('/rest/v1/rpc/discover_players', process.env.VITE_SUPABASE_URL);
  const response = await fetch(url, {
    method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json',
      ...(key.startsWith('eyJ') ? { Authorization: 'Bearer ' + key } : {}) },
    body: JSON.stringify({ mode, term, page_no: page, platform: platform || undefined }), signal: AbortSignal.timeout(6000),
  });
  if (!response.ok) throw Object.assign(new Error('Discovery unavailable'), { status: response.status });
  return response.json();
}

export function sitemap(data, part) {
  const index = !part && data.total > 1000;
  const tag = index ? 'sitemapindex' : 'urlset';
  const entries = index
    ? Array.from({ length: Math.ceil(data.total / 1000) }, (_, i) =>
      '<sitemap><loc>' + SITE_ORIGIN + '/passport-sitemap.xml?part=' + (i+1) + '</loc></sitemap>')
    : data.players.filter(slug => typeof slug === 'string' && slugPattern.test(slug)).map(slug =>
      '<url><loc>' + SITE_ORIGIN + '/id/' + slug + '</loc></url>');
  if ((!part && !index) || part === '1') {
    for (const path of ['/players', '/leaderboards']) entries.unshift('<url><loc>' + SITE_ORIGIN + path + '</loc></url>');
  }
  return '<?xml version="1.0" encoding="UTF-8"?><' + tag + ' xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + entries.join('') + '</' + tag + '>';
}

export function renderCommunity(shell, view, data, filtered = false, mode = view) {
  const profile = view === 'profile';
  const visible = profile ? data?.indexable === true : !!data;
  const meta = visible ? communityMeta(view, data) : { title: 'Gaming Passport | TryhardNames', description: 'Gaming Passport' };
  const canonical = visible ? SITE_ORIGIN + meta.path : '';
  const robots = visible && !filtered ? 'index, follow' : 'noindex, nofollow';
  let body = '';
  let head = '<title>' + escape(meta.title) + '</title>' +
    '<meta data-react-helmet="true" name="description" content="' + escape(meta.description) + '">' +
    '<meta data-react-helmet="true" name="robots" content="' + robots + '">';
  const image = escape(meta.ogImage || DEFAULT_OG_IMAGE);
  head += '<meta data-react-helmet="true" property="og:image" content="' + image + '">' +
    '<meta data-react-helmet="true" name="twitter:card" content="summary_large_image">' +
    '<meta data-react-helmet="true" name="twitter:image" content="' + image + '">' +
    '<meta data-react-helmet="true" property="og:site_name" content="TryhardNames">';
  if (visible && profile) head += '<meta data-react-helmet="true" property="og:image:width" content="1200"><meta data-react-helmet="true" property="og:image:height" content="630"><meta data-react-helmet="true" property="og:image:type" content="image/png">';
  if (visible) {
    head += '<link data-react-helmet="true" rel="canonical" href="' + escape(canonical) + '">';
    for (const [key, value] of Object.entries({ title: meta.title, description: meta.description, url: canonical, type: meta.ogType || 'website' })) {
      head += '<meta data-react-helmet="true" property="og:' + key + '" content="' + escape(value) + '">';
      if (key !== 'type') head += '<meta data-react-helmet="true" name="twitter:' + key + '" content="' + escape(value) + '">';
    }
    if (profile) {
      const schema = profileSchema(data);
      head += '<script data-react-helmet="true" type="application/ld+json">' + JSON.stringify(schema).replaceAll('<', '\\u003c') + '</script>';
      body = '<h1>' + escape(data.alias || data.slug) + '</h1><p>@' + escape(data.slug) + '</p><p>' + escape(data.bio || '') + '</p>';
    } else {
      const board = view === 'rank' && mode !== 'rank' && boards.get(mode);
      const players = data.players.filter(p => typeof p?.slug === 'string' && slugPattern.test(p.slug) && Array.isArray(p.providers));
      const rows = players.map(p => {
        const { score, unit } = scoreLabel(view === 'recent' ? 'rank' : mode, p);
        const place = view === 'rank' && Number.isSafeInteger(p.rank) ? '#' + p.rank + ' ' : '';
        return '<li>' + place + '<a href="/id/' + p.slug + '">' + escape(p.alias || p.slug) + '</a> · ' + score + ' ' + unit + '</li>';
      });
      const empty = mode === 'following' ? 'Sign in to see players you follow.' : 'No players found.';
      body = '<h1>' + escape(board ? board[0] : meta.title.split(' | ')[0]) + '</h1><p>' + escape(board ? board[1] : meta.description) + '</p>' +
        (rows.length ? '<ul>' + rows.join('') + '</ul>' : '<p>' + empty + '</p>');
    }
  }
  return shell.replace(/<title>.*?<\/title>|<meta [^>]*name="(?:description|robots)"[^>]*>/g, '')
    // The static shell describes the home page. Only inject the current route's schema.
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '')
    .replace('</head>', () => head + '</head>')
    .replace('<div id="root"></div>', () => '<div id="root"><main>' + body + '</main></div>');
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  const { view, slug, part } = req.query;
  const card = view === 'card';
  const headOnly = req.method === 'HEAD';
  if (req.method && !['GET','HEAD'].includes(req.method)) {
    res.setHeader('Allow','GET, HEAD');
    return res.status(405).end();
  }
  if (view === 'profile' && typeof slug === 'string' && slug !== slug.toLowerCase()
    && slugPattern.test(slug.toLowerCase())) return res.redirect(301, '/id/' + slug.toLowerCase());
  if (!['sitemap','profile','recent','rank','card'].includes(view) ||
      ((view === 'profile' || card) && (typeof slug !== 'string' || !slugPattern.test(slug))) ||
      (view === 'sitemap' && part !== undefined && (typeof part !== 'string' || !/^[1-9][0-9]{0,4}$/.test(part)))) return res.status(404).end();
  const listing = view === 'recent' || view === 'rank';
  const params = new URLSearchParams();
  if (listing) {
    for (const key of ['q','platform','page','tab','scope','search','board']) {
      const value = req.query[key];
      if (typeof value === 'string') params.set(key, value);
      else if (Array.isArray(value) && typeof value[0] === 'string') params.set(key, value[0]);
    }
  }
  const filters = listing && readFilters(view === 'recent', params);
  let data;
  let status = 200;
  try {
    data = filters
      ? await discover(filters.mode, filters.term, filters.page, filters.platform)
      : await discover(card ? 'profile' : view, card || view === 'profile' ? slug : '', view === 'sitemap' && part ? Number(part)-1 : 0);
    if (card) {
      res.setHeader('X-Robots-Tag', 'noindex');
      if (data?.indexable !== true || data.slug !== slug) return res.status(404).end();
      const { passportCard } = await import('./passportCard.mjs');
      const png = await passportCard(data);
      res.setHeader('Content-Type', 'image/png');
      return res.end(headOnly ? undefined : png);
    }
    if (!data || (view === 'profile' && data.indexable && data.slug !== slug)) {
      status = 404;
      data = null;
    }
    if (data && view !== 'profile' && !Array.isArray(data.players)) throw new Error('Invalid discovery response');
    if (view === 'sitemap') {
      if (data && (!Number.isSafeInteger(data.total) || data.total < 0)) throw new Error('Invalid sitemap total');
      if (!data || (part && (data.total <= 1000 || Number(part) > Math.ceil(data.total / 1000)))) return res.status(404).end();
      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      return res.end(headOnly ? undefined : sitemap(data, part));
    }
  } catch (error) {
    if (error.status === 429) {
      res.setHeader('Retry-After','60');
      return res.status(429).end();
    }
    res.setHeader('Retry-After','120');
    if (card) return res.redirect(302, DEFAULT_OG_IMAGE);
    if (view === 'sitemap') return res.status(503).end();
    status = 503;
    data = null;
  }
  if (status !== 200 || (view === 'profile' && data?.indexable !== true)) res.setHeader('X-Robots-Tag', 'noindex');
  const shell = await readFile(join(process.cwd(), 'apps/web/dist/_app.html'), 'utf8');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  const filtered = view !== 'profile' && ['q','platform','page','tab','scope','game','search','board'].some(key => !!req.query[key]);
  res.status(status).end(headOnly ? undefined : renderCommunity(shell, view, data, filtered, filters?.mode));
}
