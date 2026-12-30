import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { parse } from 'parse5';
import { getPrerenderPaths, prerenderDestination } from '../../src/seo/prerender.js';
import { absoluteUrl } from '../../src/seo/paths.js';
import { languages, localeForPath, localizedRoutes } from '../../src/seo/locales.js';
import { getSeoRouting } from '../../src/seo/routing.js';
import { communityEnabled } from '../../src/config/communityRelease.js';
import { adsenseClient, adsenseVerification } from '../../scripts/adsense.js';
import { assertIndexable, indexNowKey, indexNowUrls } from '../../scripts/indexnow.js';
import { allowsCollectionAds } from '../../src/config/adsPhase1.js';
import { gameGuides } from '../../src/seo/programmatic/gameGuides.js';
import { clanTag, rosterOptions, drawRoster, teamGames, teamStyles } from '../../src/utils/teamNames.js';

const attr = (node, name) => node.attrs?.find(a => a.name === name)?.value;
function nodes(node) { return [node, ...(node.childNodes || []).flatMap(nodes)]; }
const read = file => readFileSync(new URL('../../dist/' + file, import.meta.url), 'utf8');

test('translated pages and their originals have reciprocal language links and self canonicals', () => {
  const sitemap = read('sitemap.xml');
  const titles = new Set();
  const descriptions = new Set();
  const { rewrites } = getSeoRouting();
  assert.deepEqual(Object.keys(languages).sort(), ['de', 'en', 'es', 'fr', 'id', 'it', 'pl', 'pt-BR', 'tr']);
  assert.equal(localizedRoutes.length, 64);
  assert.equal(localeForPath('/id/roblox'), undefined);
  assert.equal(localeForPath('/id-id/roblox')?.lang, 'id');
  assert.deepEqual(localizedRoutes.filter(route => route.lang === 'pt-BR').map(r => r.path).sort(), [
    '/pt-br', '/pt-br/fortnite', '/pt-br/free-fire', '/pt-br/letras-estilizadas',
    '/pt-br/roblox', '/pt-br/roblox-rivals', '/pt-br/simbolos', '/pt-br/valorant',
  ]);
  const paths = new Set(localizedRoutes.flatMap(route => Object.values(route.paths)));
  assert.equal(paths.size, 72);
  for (const path of paths) {
    const route = localeForPath(path);
    const elements = nodes(parse(read(prerenderDestination(path).slice(1))));
    assert.equal(attr(elements.find(n => n.tagName === 'html'), 'lang'), route.lang, path);
    assert.equal(attr(elements.find(n => attr(n, 'property') === 'og:locale'), 'content'), languages[route.lang].locale);
    assert.deepEqual(elements.filter(n => attr(n, 'rel') === 'canonical').map(n => attr(n, 'href')), [absoluteUrl(path)]);
    const links = elements.filter(n => n.tagName === 'link' && attr(n, 'rel') === 'alternate');
    assert.equal(links.length, 10, path);
    assert.deepEqual(Object.keys(route.paths), Object.keys(languages), path);
    for (const [lang, url] of Object.entries({ ...route.paths, 'x-default': route.paths.en })) {
      assert.equal(attr(links.find(n => attr(n, 'hreflang') === lang), 'href'), absoluteUrl(url), path);
      assert.ok(elements.some(n => n.tagName === 'a' && attr(n, 'href') === url), path);
    }
    assert.ok(sitemap.includes('<loc>' + absoluteUrl(path) + '</loc>'), path);
    if (route.lang === 'en') continue;
    assert.equal(rewrites.find(r => r.source === path)?.destination, path + '.html');
    assert.equal(elements.filter(n => n.tagName === 'h1').length, 1);
    const title = elements.find(n => n.tagName === 'title').childNodes[0].value;
    const description = attr(elements.find(n => attr(n, 'name') === 'description'), 'content');
    assert.ok(title && !titles.has(title), path);
    assert.ok(description && !descriptions.has(description), path);
    titles.add(title);
    descriptions.add(description);
    const schemas = elements.filter(n => attr(n, 'type') === 'application/ld+json').map(n => JSON.parse(n.childNodes[0].value));
    const faq = schemas.find(s => s['@type'] === 'FAQPage' && s.inLanguage === route.lang);
    assert.ok(faq?.mainEntity.length >= 2, path);
    const main = nodes(elements.find(n => n.tagName === 'main'));
    const visible = main.map(n => n.value).join('');
    for (const question of faq.mainEntity) {
      assert.ok(visible.includes(question.name) && visible.includes(question.acceptedAnswer.text), path + ': ' + question.name);
    }
    const tabs = elements.find(n => attr(n, 'class')?.split(' ').includes('tn-local-tabs'));
    const hrefs = nodes(tabs).filter(n => n.tagName === 'a').map(n => attr(n, 'href'));
    assert.deepEqual(hrefs.sort(), localizedRoutes.filter(r => r.lang === route.lang).map(r => r.path).sort(), path);
    for (const link of main.filter(n => n.tagName === 'a')) {
      const href = attr(link, 'href');
      if (href?.startsWith('/') && localeForPath(href)) assert.equal(localeForPath(href).lang, route.lang, href);
    }
  }
  assert.doesNotMatch(read('about.html'), /hreflang=/i);
});

test('game guides and text tool have distinct search snippets and crawlable links', () => {
  const titles = new Set();
  const descriptions = new Set();
  const tool = read('stylish-text-generator.html');
  assert.match(tool, /Tryhard fonts/);
  for (const slug of ['minecraft/pvp', 'roblox/rp', 'valorant/sweaty', 'cod/funny']) {
    assert.ok(tool.includes('href="/' + slug + '"'), slug);
  }
  for (const slug of [...Object.keys(gameGuides), 'roblox-names/aesthetic', 'stylish-text-generator']) {
    const html = read(slug + '.html');
    const elements = nodes(parse(html));
    const title = elements.find(n => n.tagName === 'title').childNodes[0].value;
    const description = attr(elements.find(n => attr(n, 'name') === 'description'), 'content');
    assert.ok(title && !titles.has(title), slug);
    assert.ok(description && !descriptions.has(description), slug);
    titles.add(title);
    descriptions.add(description);
    const guide = gameGuides[slug];
    if (!guide) continue;
    const heading = elements.find(n => n.tagName === 'h1');
    assert.equal(nodes(heading).map(n => n.value).join(''), guide.h1);
    assert.equal(description, guide.description);
    assert.ok(html.includes('href="/stylish-text-generator"'), slug);
    assert.ok(html.includes(guide.faqs[0].question), slug);
  }
});

test('home, compact tags and symbols lead to indexable pages without parameters', () => {
  const home = read('index.html');
  const sitemap = read('sitemap.xml');
  const { rewrites } = getSeoRouting();
  for (const slug of ['roblox/rivals', 'general/3-letter', 'general/4-letter', 'cs2/cool', 'nickname-symbols']) {
    const path = '/' + slug;
    assert.ok(home.includes('href="' + path + '"'), path);
    assert.ok(sitemap.includes('<loc>' + absoluteUrl(path) + '</loc>'), path);
    assert.equal(rewrites.find(rule => rule.source === path)?.destination, path + '.html');
    const elements = nodes(parse(read(slug + '.html')));
    assert.deepEqual(elements.filter(n => attr(n, 'rel') === 'canonical').map(n => attr(n, 'href')), [absoluteUrl(path)]);
    assert.equal(elements.filter(n => n.tagName === 'h1').length, 1);
    assert.ok(!elements.some(n => attr(n, 'name') === 'robots' && /noindex/i.test(attr(n, 'content'))));
  }
  assert.match(read('roblox-names/tryhard.html'), /href="\/roblox\/rivals"/);
  assert.match(read('nickname-symbols.html'), /FAQPage/);
});

test('IndexNow is opt-in and limited to canonical public sitemap URLs', () => {
  assert.equal(indexNowKey(''), null);
  assert.throws(() => indexNowKey('../bad-path'));
  assert.equal(indexNowKey('sample-key'), 'sample-key');
  for (const bad of ['/account', '/id/test', '/?test', '//example.com', '/api', '/404', '/cool-names']) {
    assert.throws(() => indexNowUrls(['/es', bad]));
  }
  assert.deepEqual(indexNowUrls(['/fr', '/fr', '/duo-name-generator']), [absoluteUrl('/fr'), absoluteUrl('/duo-name-generator')]);
});

test('IndexNow rejects soft errors, wrong canonicals and robots exclusions before submitting', async () => {
  const target = absoluteUrl('/duo-name-generator');
  const html = read('duo-name-generator.html');
  const response = (body, headers = {}, status = 200) =>
    new Response(body, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', ...headers } });
  await assertIndexable(target, response(html));
  for (const bad of [response(html, {}, 404), response('challenge'), response(read('index.html')),
    response(html, { 'X-Robots-Tag': 'noindex' }), response(html, { 'Content-Type': 'text/plain' }),
    response(html.replace('</head>', '<meta name="bingbot" content="none"></head>')),
    response(html.replace('index, follow', 'noindex, follow'))]) {
    await assert.rejects(assertIndexable(target, bad));
  }
});

test('team tools replace legacy redirects with linked, indexable tools', () => {
  const { redirects, rewrites } = getSeoRouting();
  for (const mode of ['duo', 'clan']) {
    const path = '/' + mode + '-name-generator';
    assert.ok(!redirects.some(rule => rule.source === path));
    assert.equal(rewrites.find(rule => rule.source === path)?.destination, path + '.html');
    assert.ok(read('sitemap.xml').includes('<loc>' + absoluteUrl(path) + '</loc>'));
    for (const file of ['index.html', 'fortnite/' + mode + '.html', 'general/best.html']) {
      assert.ok(read(file).split('<main')[1].split('</main>')[0].includes('href="' + path + '"'), file + path);
    }
    const html = read(path.slice(1) + '.html');
    assert.match(html, /FAQPage/);
    assert.equal(nodes(parse(html)).filter(n => n.tagName === 'bdi').length, 12);
  }
});

test('all game and style combinations produce six distinct matches within limits', () => {
  for (const game of ['any', ...teamGames]) for (const style of Object.keys(teamStyles)) {
    for (const short of [true, false]) for (const prefix of [true, false]) {
      const pool = rosterOptions({ mode: 'duo', game, style, short, prefix });
      const batch = drawRoster(pool, [...pool[0]], () => 0);
      assert.equal(new Set(batch.map(String)).size, 6);
      assert.ok(!batch.includes(pool[0]));
      for (const [a, b] of pool) {
        assert.notEqual(a, b);
        assert.ok(Math.max(a.length, b.length) <= (short ? 8 : 12));
        assert.equal(prefix ? a.slice(0, 2) : a.slice(-2), prefix ? b.slice(0, 2) : b.slice(-2));
      }
    }
    for (const word of ['', 'Q', 'Guard']) {
      const pool = rosterOptions({ mode: 'clan', game, style, word });
      assert.equal(new Set(drawRoster(pool, pool[0])).size, 6);
      for (const name of pool) {
        assert.ok(name.startsWith(word));
        for (const size of [2, 3, 4]) assert.equal(clanTag(name, size).length, size);
      }
    }
  }
});

test('Free Fire has one discoverable canonical page and a permanent legacy alias', () => {
  const route = '/free-fire-tryhard-names';
  assert.ok(getPrerenderPaths().includes(route));
  assert.ok(read('sitemap.xml').includes('<loc>' + absoluteUrl(route) + '</loc>'));
  assert.ok(read('index.html').includes('href="' + route + '"'));
  assert.match(read('free-fire-tryhard-names.html'), /GlooShift/);
  assert.deepEqual(getSeoRouting().redirects.find(r => r.source === '/free-fire-names'),
    { source: '/free-fire-names', destination: route, permanent: true });
});

test('AdSense verification is optional and never serves ads or exposes private surfaces', () => {
  assert.equal(adsenseVerification(), null);
  for (const id of ['pub-0000000000000000', 'pub-123', 'pub-1234567890123456">']) {
    assert.throws(() => adsenseVerification(id));
  }
  const sample = adsenseVerification('ca-pub-1234567890123456');
  assert.deepEqual(sample, adsenseVerification('pub-1234567890123456'));
  assert.equal(sample.adsTxt, 'google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0\n');
  assert.equal(sample.meta, '<meta name="google-adsense-account" content="ca-pub-1234567890123456">');
  const configured = adsenseVerification(process.env.ADSENSE_PUBLISHER_ID);
  assert.equal(existsSync(new URL('../../dist/ads.txt', import.meta.url)), Boolean(configured));
  const home = read('index.html');
  assert.equal(home.match(/google-adsense-account/g)?.length || 0, configured ? 1 : 0);
  if (configured) {
    assert.ok(home.includes(configured.meta));
    assert.equal(read('ads.txt'), configured.adsTxt);
  }
  assert.doesNotMatch(home, /adsbygoogle/);
  assert.doesNotMatch(read('_app.html'), /google-adsense-account|adsbygoogle/);
});

test('display requires an explicit switch and the matching publisher', () => {
  const env = { ADSENSE_PUBLISHER_ID: 'pub-6167882091783844' };
  for (const value of [undefined, '', '1', 'false', 'TRUE']) {
    assert.equal(adsenseClient({ ...env, ADSENSE_ENABLED: value }), null);
  }
  assert.equal(adsenseClient({ ...env, ADSENSE_ENABLED: 'true' }), 'ca-' + env.ADSENSE_PUBLISHER_ID);
  for (const id of [undefined, 'pub-1234567890123456']) {
    assert.throws(() => adsenseClient({ ADSENSE_ENABLED: 'true', ADSENSE_PUBLISHER_ID: id }));
  }
});

test('only real name collections can request ads; prerender never requests an impression', () => {
  for (const path of ['/', '/account', '/id/sample', '/auth/callback', '/gaming-passport', '/players', '/sign-in',
    '/sign-up', '/leaderboards', '/favorites', '/roblox-names/missing', '/missing/genre', '/404',
    '/terms-of-service', '/privacy-policy', '/contact', '/nickname-symbols', '/stylish-text-generator']) {
    assert.equal(allowsCollectionAds(path), false, path);
  }
  for (const path of ['/valorant/sweaty', '/roblox/cute', '/general/best', '/gamer-names/pro/',
    '/gamer-names', '/roblox-names', '/roblox-names/tryhard', '/free-fire-tryhard-names']) {
    assert.equal(allowsCollectionAds(path), true, path);
  }
  for (const path of getPrerenderPaths()) {
    assert.doesNotMatch(read(prerenderDestination(path).slice(1)), /adsbygoogle|tn-collection-ad/, path);
  }
});

test('public support points to email, not the retired form endpoint', () => {
  const html = read('contact.html');
  assert.match(html, /mailto:support@tryhardnames\.com/);
  assert.doesNotMatch(html, /<form\b/);
});

test('llms.txt lists only live static canonicals once, with the same metadata as the public HTML', () => {
  const file = read('llms.txt');
  assert.match(file, /^# TryhardNames\n\n> /);
  assert.doesNotMatch(file, /No description available|\/tryhardmetrics|\/comingsoon|\/id\/|\/account\b|\/auth\/|\/api\//i);
  const entries = file.split('\n').filter(line => line.startsWith('- '));
  const routes = getPrerenderPaths();
  const sitemap = read('sitemap.xml');
  const { rewrites, redirects } = getSeoRouting();
  assert.equal(entries.length, routes.length);
  const urls = new Set();
  for (const entry of entries) {
    const match = entry.match(/^- \[(.+)\]\((https:\/\/www\.tryhardnames\.com\/[a-z0-9/-]*)\): (.+)$/);
    assert.ok(match, entry);
    const [, title, url, description] = match;
    const route = new URL(url).pathname;
    assert.ok(!urls.has(url) && routes.includes(route) && sitemap.includes('<loc>' + url + '</loc>'), url);
    urls.add(url);
    assert.ok(!redirects.some(r => r.source === route), url);
    const destination = prerenderDestination(route);
    if (route !== '/') assert.equal(rewrites.find(r => r.source === route)?.destination, destination);
    const html = parse(read(destination.slice(1)));
    const head = html.childNodes.find(n => n.tagName === 'html').childNodes.find(n => n.tagName === 'head');
    const meta = name => attr(head.childNodes.find(n => attr(n, 'name') === name), 'content');
    const plain = text => text.replace(/\\([\\[\]<>])/g, '$1');
    assert.equal(plain(title), head.childNodes.find(n => n.tagName === 'title').childNodes[0].value, route);
    assert.equal(plain(description), meta('description').trim().replace(/\s+/g, ' '), route);
    assert.equal(meta('robots'), 'index, follow', route);
    assert.equal(attr(head.childNodes.find(n => attr(n, 'rel') === 'canonical'), 'href'), url);
  }
  assert.deepEqual(urls, new Set(routes.map(absoluteUrl)));
  for (const { lang, path } of localizedRoutes) {
    const section = file.split('## ' + languages[lang].name + '\n')[1].split('\n## ')[0];
    assert.ok(section.includes('(' + absoluteUrl(path) + ')'), path);
  }
});

test('public discovery allows crawling and the home verification remains site-specific', () => {
  const rules = read('robots.txt').split(/\r?\n/).filter(line => /^(User-agent|Disallow|Allow):/i.test(line));
  assert.deepEqual(rules, ['User-agent: *', 'Allow: /']);
  assert.ok(read('robots.txt').includes('Sitemap: ' + absoluteUrl('/sitemap.xml')));
  assert.equal(read('index.html').match(/name="msvalidate\.01"/g)?.length, 1);
  assert.doesNotMatch(read('_app.html'), /msvalidate\.01|application\/ld\+json/);
});

test('website and tool entities refer to the visible content, language and canonical page', () => {
  const tools = ['/', '/stylish-text-generator', '/nickname-symbols', '/gamer-bio-generator',
    '/duo-name-generator', '/clan-name-generator', ...localizedRoutes.map(r => r.path)];
  for (const route of tools) {
    const all = nodes(parse(read(prerenderDestination(route).slice(1))));
    const text = el => nodes(el).map(n => n.value).join('');
    const schema = all.filter(n => attr(n, 'type') === 'application/ld+json').map(n => JSON.parse(text(n)));
    const apps = schema.filter(s => s['@type'] === 'WebApplication');
    assert.equal(apps.length, 1, route);
    const [app] = apps;
    assert.equal(app.name, text(all.find(n => n.tagName === 'h1')), route);
    assert.equal(app.url, absoluteUrl(route));
    assert.equal(app.inLanguage, attr(all.find(n => n.tagName === 'html'), 'lang'));
    assert.equal(app.description, attr(all.find(n => attr(n, 'name') === 'description'), 'content'));
    assert.equal(app.publisher.name, 'TryhardNames');
    const sites = schema.filter(s => s['@type'] === 'WebSite');
    assert.equal(sites.length, route === '/' ? 1 : 0);
    if (route === '/') {
      assert.equal(sites[0].url, absoluteUrl('/'));
      assert.equal(sites[0].name, app.publisher.name);
    }
    if (route === '/' || route === '/duo-name-generator' || route === '/clan-name-generator') {
      const faq = schema.find(s => s['@type'] === 'FAQPage');
      const details = all.filter(n => n.tagName === 'details').map(text);
      for (const question of faq.mainEntity) {
        assert.ok(details.includes(question.name + question.acceptedAnswer.text), question.name);
      }
    }
  }
});

test('every public snapshot has content and unique metadata in the initial HTML', () => {
  const titles = new Set();
  const descriptions = new Set();
  for (const route of getPrerenderPaths()) {
    const html = read(prerenderDestination(route).slice(1));
    assert.doesNotMatch(html, /Minecraft Minecraft|Gaming Gaming|RP RP Names|horizons-console-error|parseStackFrameLine/i, route);
    const all = nodes(parse(html));
    const matching = (name, value) => all.filter(node => attr(node, name) === value);
    assert.equal(all.filter(node => node.tagName === 'h1').length, 1, route);
    assert.equal(all.filter(node => node.tagName === 'title').length, 1, route);
    assert.equal(matching('name', 'description').length, 1, route);
    const title = all.find(node => node.tagName === 'title').childNodes[0].value;
    const description = attr(matching('name', 'description')[0], 'content');
    assert.ok(title && !titles.has(title), route);
    assert.ok(description && !descriptions.has(description), route);
    titles.add(title);
    descriptions.add(description);
    assert.equal(matching('name', 'robots').length, 1, route);
    assert.equal(attr(matching('name', 'robots')[0], 'content'), 'index, follow', route);
    assert.equal(matching('rel', 'canonical').length, 1, route);
    assert.equal(attr(matching('rel', 'canonical')[0], 'href'), absoluteUrl(route), route);
    assert.equal(matching('id', 'root').length, 1, route);
    assert.equal(attr(matching('id', 'root')[0], 'data-prerendered'), 'true', route);
    assert.ok(nodes(matching('id', 'root')[0]).filter(node => node.nodeName === '#text').map(node => node.value).join('').length > 500, route);
    for (const script of matching('type', 'application/ld+json')) {
      assert.doesNotThrow(() => JSON.parse(script.childNodes.map(node => node.value).join('')), route);
    }
    assert.doesNotMatch(html, /steam_passport_writer|postgres(?:ql)?:\/\/|sb_secret_|RGAPI-/i, route);
  }
});

test('private and live profile routes never receive a public content snapshot', () => {
  const all = nodes(parse(read('_app.html')));
  assert.equal(attr(all.find(node => attr(node, 'name') === 'robots'), 'content'), 'noindex, nofollow');
  const root = all.find(node => attr(node, 'id') === 'root');
  assert.equal(root.childNodes.length, 0);
  assert.equal(all.filter(node => attr(node, 'rel') === 'canonical').length, 0);
  assert.equal(all.filter(node => attr(node, 'data-prerendered') !== undefined).length, 0);
  const routing = getSeoRouting();
  for (const source of ['/account', '/sign-in', '/sign-up', '/auth/callback', '/favorites']) {
    assert.equal(routing.rewrites.find(rule => rule.source === source)?.destination, '/_app.html');
    assert.ok(!existsSync(new URL('../../dist' + source + '.html', import.meta.url)), source);
  }
  assert.equal(routing.rewrites.find(rule => rule.source.startsWith('/id/:slug')).destination,
    communityEnabled ? '/api/index.mjs?view=profile&slug=:slug' : '/_app.html');
  assert.equal(read('robots.txt').includes('/passport-sitemap.xml'),communityEnabled);
});

test('legacy game links use the same permanent destinations as client navigation', async () => {
  const { getClosestValidRoute } = await import('../../src/core/utils/routeValidator.js');
  const routes = getSeoRouting();
  for (const [source, destination] of [['/valorant-names','/valorant/tryhard'], ['/cool-names','/gamer-names/cool']]) {
    assert.equal(getClosestValidRoute(source), destination);
    assert.deepEqual(routes.redirects.find(rule => rule.source === source), { source, destination, permanent: true });
    assert.ok(getPrerenderPaths().includes(destination));
  }
});

test('Gaming Passport initially contains a public guide, with no workspace or account controls', () => {
  const html = read('gaming-passport.html');
  assert.match(html, /How Gaming Passport works/);
  assert.equal(html.includes('href="/players"'),communityEnabled);
  assert.equal(html.includes('href="/leaderboards"'),communityEnabled);
  assert.doesNotMatch(html, /gp-workspace|gp-inspector|Private preview|gp-bio|Save Passport|passport_progress_action/);
});

test('HTML aliases permanently redirect to their clean canonical URL', () => {
  const routing = getSeoRouting();
  for (const route of getPrerenderPaths()) {
    const destination = prerenderDestination(route);
    assert.deepEqual(routing.redirects.find(rule => rule.source === destination),
      { source: destination, destination: route, permanent: true });
    if (route !== '/') assert.equal(routing.rewrites.find(rule => rule.source === route)?.destination, destination);
  }
});

test('community pages serve consent-aware HTML before React loads', async () => {
  const { renderCommunity, sitemap } = await import('../../../api/src/services/communityPage.mjs');
  const shell = read('_app.html');
  const profile = { alias: 'Example </script><img src=x>', slug: 'test-player', bio: 'Public $& <example>' };
  const hidden = renderCommunity(shell, 'profile', { ...profile, indexable: false });
  assert.match(hidden, /noindex, nofollow/);
  assert.doesNotMatch(hidden, /Example|test-player|ProfilePage/);
  const html = renderCommunity(shell, 'profile', { ...profile, indexable: true });
  assert.match(html, /<h1>Example &lt;/);
  assert.match(html, /Public \$&amp; &lt;example&gt;/);
  assert.match(html, /ProfilePage/);
  assert.match(html, /rel="canonical" href="https:\/\/www.tryhardnames.com\/id\/test-player"/);
  assert.doesNotMatch(html, /<img src=x>|noindex/);
  assert.equal(html.match(/name="robots"/g).length, 1);
  const listing = renderCommunity(shell, 'recent', { players: [{ ...profile, providers: ['osu'] }] });
  assert.match(listing, /href="\/id\/test-player"/);
  assert.doesNotMatch(listing, /<img src=x>/);
  const xml = sitemap({ total: 1, players: ['test-player', '<unsafe>'] });
  assert.match(xml, /\/id\/test-player/);
  assert.doesNotMatch(xml, /unsafe/);
  assert.match(sitemap({ total: 1001 }), /passport-sitemap.xml\?part=2/);
});
